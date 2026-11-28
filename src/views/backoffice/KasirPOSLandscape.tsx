import React, { useState, useMemo, useEffect } from 'react';
import { 
  Search, 
  ScanLine, 
  Plus, 
  Minus, 
  Trash2, 
  Printer, 
  CheckCircle2, 
  QrCode, 
  Banknote, 
  CreditCard, 
  Package, 
  Sparkles, 
  Maximize2, 
  RotateCcw,
  Percent,
  Check,
  Clock,
  UserCheck
} from 'lucide-react';
import { POSProduct, POSTransaction } from '../../types';
import { formatCurrency } from '../../utils/formatters';
import { usePOSContext } from '../../context/POSContext';
import { ReceiptPrintModal, ReceiptData } from './ReceiptPrintModal';

interface CartItem {
  product: POSProduct;
  quantity: number;
}

export const KasirPOSLandscape: React.FC = () => {
  const { 
    products, 
    categories, 
    addTransaction, 
    transactions,
    isPrinterConnected,
    connectedPrinterName 
  } = usePOSContext();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('Semua');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerName, setCustomerName] = useState('Pelanggan Umum');
  
  // Payment Options
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'QRIS' | 'DEBIT'>('CASH');
  const [cashGiven, setCashGiven] = useState<string>('');
  const [manualDiscount, setManualDiscount] = useState<number>(0);
  const [includeTax, setIncludeTax] = useState<boolean>(false);
  
  // Modals & Feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [lastReceiptData, setLastReceiptData] = useState<ReceiptData | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }));

  // Clock ticker
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  // Filtered Products
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.category.toLowerCase().includes(searchQuery.toLowerCase());
      const matchCat = activeCategory === 'Semua' || p.category.toLowerCase() === activeCategory.toLowerCase();
      return matchSearch && matchCat;
    });
  }, [products, searchQuery, activeCategory]);

  // Cart operations
  const addToCart = (product: POSProduct) => {
    if (product.stock <= 0) {
      showToast(`Stok "${product.name}" telah habis!`);
      return;
    }

    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) {
          showToast(`Stok maksimal tersedia hanya ${product.stock} unit.`);
          return prev;
        }
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    showToast(`+1 ${product.name}`);
  };

  const updateCartQty = (productId: string, delta: number) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === productId);
      if (!existing) return prev;
      const newQty = existing.quantity + delta;
      if (newQty <= 0) {
        return prev.filter((item) => item.product.id !== productId);
      }
      if (newQty > existing.product.stock) {
        showToast(`Stok maksimum hanya ${existing.product.stock} unit.`);
        return prev;
      }
      return prev.map((item) =>
        item.product.id === productId ? { ...item, quantity: newQty } : item
      );
    });
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const clearCart = () => {
    if (cart.length === 0) return;
    setCart([]);
    setCashGiven('');
    setManualDiscount(0);
    showToast('Keranjang kasir telah dikosongkan.');
  };

  // Calculation
  const subtotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  }, [cart]);

  const taxAmount = useMemo(() => {
    return includeTax ? Math.round(subtotal * 0.11) : 0;
  }, [subtotal, includeTax]);

  const grandTotal = useMemo(() => {
    const afterDiscount = Math.max(0, subtotal - manualDiscount);
    return afterDiscount + taxAmount;
  }, [subtotal, manualDiscount, taxAmount]);

  const cashParsed = parseInt(cashGiven.replace(/\D/g, ''), 10) || 0;
  const changeAmount = paymentMethod === 'CASH' ? Math.max(0, cashParsed - grandTotal) : 0;
  const isCashSufficient = paymentMethod !== 'CASH' || (cashParsed >= grandTotal && grandTotal > 0);

  // Quick cash buttons
  const setQuickCash = (amount: number) => {
    setCashGiven(amount.toString());
  };

  // Next order queue number
  const nextOrderNumber = transactions.length + 1;

  // Process checkout
  const handleProcessTransaction = () => {
    if (cart.length === 0) {
      showToast('Keranjang masih kosong. Pilih produk terlebih dahulu.');
      return;
    }

    if (paymentMethod === 'CASH' && cashParsed < grandTotal) {
      showToast('Nominal tunai yang dibayarkan masih kurang.');
      return;
    }

    // Record Transaction
    const completedTx = addTransaction({
      customerName: customerName.trim() || 'Pelanggan Umum',
      totalAmount: grandTotal,
      subtotal,
      finalTotal: grandTotal,
      discountAmount: manualDiscount,
      discountReason: manualDiscount > 0 ? 'Potongan Langsung Kasir' : undefined,
      status: 'LUNAS',
      paymentStatus: 'LUNAS',
      paymentMethod: paymentMethod === 'CASH' ? 'Tunai (Cash)' : paymentMethod === 'QRIS' ? 'QRIS Digital' : 'Kartu Debit/Kredit',
      items: cart.map((it) => ({
        productId: it.product.id,
        productName: it.product.name,
        quantity: it.quantity,
        price: it.product.price,
        unitPrice: it.product.price,
        subtotal: it.product.price * it.quantity,
        lineTotal: it.product.price * it.quantity
      }))
    });

    // Prepare receipt data
    const receipt: ReceiptData = {
      orderNumber: completedTx.orderNumber,
      transactionId: completedTx.id,
      customerName: completedTx.customerName,
      paymentMethod: completedTx.paymentMethod,
      cashierName: 'Kasir Resmi Skincareku',
      date: new Date(),
      items: cart.map((i) => ({
        name: i.product.name,
        quantity: i.quantity,
        price: i.product.price,
        subtotal: i.product.price * i.quantity
      })),
      subtotal,
      discount: manualDiscount,
      tax: taxAmount,
      total: grandTotal,
      cashReceived: paymentMethod === 'CASH' ? cashParsed : grandTotal,
      change: changeAmount
    };

    setLastReceiptData(receipt);
    setShowReceiptModal(true);

    // Reset current POS cart
    setCart([]);
    setCashGiven('');
    setManualDiscount(0);
    setCustomerName('Pelanggan Umum');
    showToast(`Transaksi #${completedTx.orderNumber} berhasil dicatat!`);
  };

  return (
    <div className="flex-1 bg-[#FAF8F5] flex flex-col xl:flex-row h-full min-h-0 overflow-hidden relative select-none">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 right-8 z-[100] bg-[#173325] text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-2 border border-emerald-500/30 text-xs font-bold animate-in fade-in slide-in-from-top-4">
          <CheckCircle2 size={16} className="text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* =========================================================================
          BAGIAN KIRI & TENGAH: GRID PRODUK & KATALOG KASIR (LANDSCAPE ORIENTED)
          ========================================================================= */}
      <div className="flex-1 flex flex-col h-full overflow-hidden border-r border-stone-200">
        
        {/* Top Control Bar: Search & Categories */}
        <div className="p-4 bg-white border-b border-stone-200 flex flex-col gap-3 shrink-0 shadow-2xs">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#2D5A43] text-2xl font-bold">point_of_sale</span>
                <h2 className="text-lg font-black text-stone-900 tracking-tight">Kasir POS Skincare</h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  Antrian #{nextOrderNumber}
                </span>
              </div>
              <p className="text-xs text-stone-500 mt-0.5 flex items-center gap-2">
                <span>Layout Landscape Desktop PC</span>
                <span>•</span>
                <span className="flex items-center gap-1 font-semibold text-stone-600">
                  <Clock size={12} /> {currentTime} WIB
                </span>
                <span>•</span>
                <span className="text-emerald-700 font-bold">
                  {isPrinterConnected ? `🖨️ ${connectedPrinterName}` : '🖨️ Thermal 58mm/80mm Ready'}
                </span>
              </p>
            </div>

            {/* Quick Action Pills */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-stone-500 bg-stone-100 px-3 py-1.5 rounded-xl border border-stone-200">
                {filteredProducts.length} Produk Siap Jual
              </span>
            </div>
          </div>

          {/* Search Box & Barcode Scanner Button */}
          <div className="flex gap-2">
            <div className="flex-1 bg-stone-50 border border-stone-200 rounded-2xl flex items-center px-4 py-2.5 focus-within:border-[#2D5A43] focus-within:ring-2 focus-within:ring-[#2D5A43]/15 transition">
              <Search className="text-stone-400 mr-2.5 shrink-0" size={18} />
              <input
                type="text"
                placeholder="Cari ID / Nama Skincare / Bahan Aktif (Ketik instan)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent border-none outline-none text-xs font-semibold text-stone-800 placeholder:text-stone-400"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="text-stone-400 hover:text-stone-600 text-xs font-bold px-1"
                >
                  ✕
                </button>
              )}
            </div>

            <button 
              onClick={() => showToast('Pemindai barcode laser / kamera USB aktif.')}
              className="px-4 py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-2xl border border-stone-200 flex items-center gap-2 text-xs font-bold transition active:scale-95 shrink-0"
              title="Scan Barcode Produk"
            >
              <ScanLine size={18} className="text-[#2D5A43]" />
              <span className="hidden sm:inline">Scan SKU</span>
            </button>
          </div>

          {/* Category Horizontal Filter Chips */}
          <div className="flex overflow-x-auto gap-1.5 pb-1 no-scrollbar hide-scrollbar">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`whitespace-nowrap px-3.5 py-1.5 rounded-xl text-xs font-bold transition border shrink-0 ${
                  activeCategory.toLowerCase() === cat.toLowerCase()
                    ? 'bg-[#2D5A43] text-white border-[#2D5A43] shadow-xs'
                    : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Product Cards Grid: Responsif Landscape (3-4 Kolom Desktop) */}
        <div className="flex-1 overflow-y-auto p-4 bg-[#FAF8F5]">
          {filteredProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <Package size={48} className="text-stone-300 mb-3" />
              <h3 className="font-bold text-sm text-stone-800">Tidak ada produk skincare yang cocok</h3>
              <p className="text-xs text-stone-500 mt-1 max-w-sm">
                Coba ubah kata kunci pencarian atau pilih kategori lain di atas.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-4 gap-3.5">
              {filteredProducts.map((prod) => {
                const inCart = cart.find((i) => i.product.id === prod.id);
                const isOutOfStock = prod.stock <= 0;
                const isLowStock = prod.stock > 0 && prod.stock <= 10;

                return (
                  <div
                    key={prod.id}
                    onClick={() => !isOutOfStock && addToCart(prod)}
                    className={`group bg-white rounded-2xl border transition-all duration-150 flex flex-col justify-between overflow-hidden shadow-xs hover:shadow-md cursor-pointer relative ${
                      inCart
                        ? 'border-[#2D5A43] ring-2 ring-[#2D5A43]/20'
                        : 'border-stone-200/90 hover:border-[#2D5A43]/50'
                    } ${isOutOfStock ? 'opacity-60 grayscale cursor-not-allowed' : 'active:scale-[0.98]'}`}
                  >
                    {/* Image Area */}
                    <div className="relative aspect-[4/3] bg-stone-100 overflow-hidden flex items-center justify-center">
                      {prod.image_url || prod.imageUrl ? (
                        <img
                          src={prod.image_url || prod.imageUrl}
                          alt={prod.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-stone-400 bg-stone-50">
                          <Package size={28} className="text-[#2D5A43]/40" />
                          <span className="text-[10px] font-bold text-stone-400 mt-1">Skincareku</span>
                        </div>
                      )}

                      {/* ABC Badge */}
                      <span className={`absolute top-2 left-2 text-[10px] font-black px-2 py-0.5 rounded-md shadow-xs ${
                        prod.abcClass === 'A'
                          ? 'bg-emerald-600 text-white'
                          : prod.abcClass === 'B'
                          ? 'bg-amber-400 text-stone-900'
                          : 'bg-stone-300 text-stone-800'
                      }`}>
                        Kelas {prod.abcClass}
                      </span>

                      {/* Stock Indicator Badge */}
                      <span className={`absolute top-2 right-2 text-[10px] font-bold px-2 py-0.5 rounded-md shadow-xs ${
                        isOutOfStock
                          ? 'bg-rose-600 text-white'
                          : isLowStock
                          ? 'bg-amber-500 text-white animate-pulse'
                          : 'bg-black/60 text-white backdrop-blur-xs'
                      }`}>
                        {isOutOfStock ? 'Habis' : `Stok: ${prod.stock}`}
                      </span>

                      {/* In Cart Indicator Overlay */}
                      {inCart && (
                        <div className="absolute inset-x-0 bottom-0 bg-[#2D5A43]/90 text-white text-[11px] font-bold py-1 px-2.5 flex items-center justify-between backdrop-blur-xs">
                          <span>Di Keranjang:</span>
                          <span className="bg-white text-[#2D5A43] w-5 h-5 rounded-full flex items-center justify-center font-black text-xs">
                            {inCart.quantity}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Product Details */}
                    <div className="p-3 flex flex-col flex-1 justify-between">
                      <div>
                        <div className="flex items-center justify-between text-[10px] text-stone-400 font-mono mb-0.5">
                          <span>{prod.id}</span>
                          <span className="font-sans text-stone-500">{prod.category}</span>
                        </div>
                        <h4 className="font-bold text-xs text-stone-900 line-clamp-2 leading-snug">
                          {prod.name}
                        </h4>
                      </div>

                      <div className="mt-2.5 pt-2 border-t border-stone-100 flex items-center justify-between">
                        <div>
                          <span className="text-xs font-black text-[#2D5A43]">
                            {formatCurrency(prod.price)}
                          </span>
                        </div>

                        {/* Add Button */}
                        <button
                          type="button"
                          disabled={isOutOfStock}
                          onClick={(e) => {
                            e.stopPropagation();
                            addToCart(prod);
                          }}
                          className={`w-7 h-7 rounded-lg flex items-center justify-center text-white transition active:scale-90 ${
                            isOutOfStock
                              ? 'bg-stone-300 cursor-not-allowed'
                              : 'bg-[#2D5A43] hover:bg-[#224433] shadow-xs'
                          }`}
                          title="Tambah ke Keranjang"
                        >
                          <Plus size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* =========================================================================
          BAGIAN KANAN: PANEL KERANJANG STRUK (DESKTOP LANDSCAPE SIDEBAR)
          ========================================================================= */}
      <div className="w-full xl:w-[420px] 2xl:w-[460px] bg-white border-l border-stone-200 flex flex-col h-full shadow-lg shrink-0">
        
        {/* Panel Header */}
        <div className="p-4 border-b border-stone-200 bg-white flex items-center justify-between shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#2D5A43]">receipt_long</span>
              <h3 className="font-black text-sm text-stone-900">Keranjang Kasir</h3>
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                {cart.reduce((total, i) => total + i.quantity, 0)} item
              </span>
            </div>
            <p className="text-[11px] text-stone-400">Order No. #{nextOrderNumber} • Struk Kasir</p>
          </div>

          <button
            onClick={clearCart}
            disabled={cart.length === 0}
            className="text-[11px] font-bold text-rose-600 hover:text-rose-700 disabled:opacity-40 flex items-center gap-1 transition"
          >
            <RotateCcw size={13} />
            <span>Kosongkan</span>
          </button>
        </div>

        {/* Customer Input Field */}
        <div className="px-4 py-2.5 bg-stone-50 border-b border-stone-200 flex items-center gap-2 shrink-0">
          <UserCheck size={16} className="text-stone-400 shrink-0" />
          <input
            type="text"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Nama Pelanggan / ID Member / Meja..."
            className="bg-transparent text-xs font-bold text-stone-800 w-full outline-none placeholder:text-stone-400 placeholder:font-normal"
          />
        </div>

        {/* Cart Items List Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5 bg-stone-50/50">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-stone-400">
              <span className="material-symbols-outlined text-4xl text-stone-300 mb-2">shopping_basket</span>
              <p className="text-xs font-bold text-stone-600">Keranjang Kasir Kosong</p>
              <p className="text-[11px] text-stone-400 mt-1 max-w-[200px]">
                Pilih produk skincare dari grid di sebelah kiri untuk memulai transaksi.
              </p>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.product.id}
                className="bg-white p-3 rounded-2xl border border-stone-200 shadow-2xs flex items-center justify-between gap-2.5"
              >
                <div className="min-w-0 flex-1">
                  <h4 className="font-bold text-xs text-stone-900 truncate">
                    {item.product.name}
                  </h4>
                  <div className="flex items-center gap-2 text-[10px] text-stone-400 mt-0.5">
                    <span className="font-mono">{item.product.id}</span>
                    <span>•</span>
                    <span className="font-bold text-[#2D5A43]">
                      {formatCurrency(item.product.price)}
                    </span>
                  </div>
                </div>

                {/* Quantity Controls */}
                <div className="flex items-center gap-1 bg-stone-100 p-1 rounded-xl shrink-0">
                  <button
                    onClick={() => updateCartQty(item.product.id, -1)}
                    className="w-6 h-6 rounded-lg bg-white text-stone-700 flex items-center justify-center hover:bg-stone-200 active:scale-90 transition text-xs font-bold shadow-2xs"
                  >
                    <Minus size={12} />
                  </button>
                  <span className="w-7 text-center font-black text-xs text-stone-900">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => updateCartQty(item.product.id, 1)}
                    className="w-6 h-6 rounded-lg bg-[#2D5A43] text-white flex items-center justify-center hover:bg-[#224433] active:scale-90 transition text-xs font-bold shadow-2xs"
                  >
                    <Plus size={12} />
                  </button>
                </div>

                {/* Subtotal & Delete */}
                <div className="text-right shrink-0">
                  <p className="text-xs font-black text-stone-900">
                    {formatCurrency(item.product.price * item.quantity)}
                  </p>
                  <button
                    onClick={() => removeFromCart(item.product.id)}
                    className="text-stone-300 hover:text-rose-600 p-0.5 transition"
                    title="Hapus Item"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Calculation & Payment Area (Sticky Bottom Panel) */}
        <div className="p-4 bg-white border-t border-stone-200 shrink-0 space-y-3">
          
          {/* Subtotal, Diskon & PPN */}
          <div className="space-y-1.5 text-xs text-stone-600">
            <div className="flex justify-between">
              <span>Subtotal Item ({cart.reduce((t, i) => t + i.quantity, 0)})</span>
              <span className="font-bold text-stone-900">{formatCurrency(subtotal)}</span>
            </div>

            {/* Manual Discount Row */}
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1 text-stone-500">
                <Percent size={12} /> Diskon Kasir (Rp):
              </span>
              <input
                type="number"
                min="0"
                step="1000"
                value={manualDiscount === 0 ? '' : manualDiscount}
                onChange={(e) => setManualDiscount(Math.max(0, parseInt(e.target.value, 10) || 0))}
                placeholder="0"
                className="w-24 text-right px-2 py-0.5 border border-stone-200 rounded-lg text-xs font-bold text-rose-600 outline-none focus:border-rose-400"
              />
            </div>

            {/* Tax Toggle Row */}
            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center gap-1.5 cursor-pointer text-stone-500 select-none">
                <input
                  type="checkbox"
                  checked={includeTax}
                  onChange={(e) => setIncludeTax(e.target.checked)}
                  className="rounded text-[#2D5A43] focus:ring-[#2D5A43]"
                />
                <span>PPN (11%)</span>
              </label>
              <span className="font-bold text-stone-900">{formatCurrency(taxAmount)}</span>
            </div>

            {/* Grand Total */}
            <div className="pt-2 border-t border-stone-200 flex justify-between items-baseline">
              <span className="font-black text-stone-900 text-sm">TOTAL TAGIHAN</span>
              <span className="text-xl font-black text-[#2D5A43] tracking-tight">
                {formatCurrency(grandTotal)}
              </span>
            </div>
          </div>

          {/* Payment Method Selector Tabs */}
          <div className="grid grid-cols-3 gap-1.5 bg-stone-100 p-1 rounded-xl">
            <button
              onClick={() => setPaymentMethod('CASH')}
              className={`py-2 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1 transition ${
                paymentMethod === 'CASH'
                  ? 'bg-white text-[#2D5A43] shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Banknote size={14} />
              <span>Tunai</span>
            </button>
            <button
              onClick={() => {
                setPaymentMethod('QRIS');
                setCashGiven(grandTotal.toString());
              }}
              className={`py-2 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1 transition ${
                paymentMethod === 'QRIS'
                  ? 'bg-white text-[#2D5A43] shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <QrCode size={14} />
              <span>QRIS</span>
            </button>
            <button
              onClick={() => {
                setPaymentMethod('DEBIT');
                setCashGiven(grandTotal.toString());
              }}
              className={`py-2 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1 transition ${
                paymentMethod === 'DEBIT'
                  ? 'bg-white text-[#2D5A43] shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <CreditCard size={14} />
              <span>Debit/EDC</span>
            </button>
          </div>

          {/* Conditional Cash Input Details */}
          {paymentMethod === 'CASH' ? (
            <div className="space-y-2 bg-stone-50 p-2.5 rounded-2xl border border-stone-200">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-stone-600">Uang Diterima:</span>
                <input
                  type="number"
                  min="0"
                  value={cashGiven}
                  onChange={(e) => setCashGiven(e.target.value)}
                  placeholder="Rp 0"
                  className="w-32 text-right px-2.5 py-1 bg-white border border-stone-300 rounded-lg text-xs font-black text-stone-900 outline-none focus:border-[#2D5A43]"
                />
              </div>

              {/* Quick Cash Buttons */}
              <div className="grid grid-cols-4 gap-1">
                <button
                  onClick={() => setQuickCash(grandTotal)}
                  className="py-1 px-1 bg-white hover:bg-stone-100 text-[10px] font-bold text-stone-700 rounded-lg border border-stone-200 transition"
                >
                  Uang Pas
                </button>
                <button
                  onClick={() => setQuickCash(100000)}
                  className="py-1 px-1 bg-white hover:bg-stone-100 text-[10px] font-bold text-stone-700 rounded-lg border border-stone-200 transition"
                >
                  100rb
                </button>
                <button
                  onClick={() => setQuickCash(200000)}
                  className="py-1 px-1 bg-white hover:bg-stone-100 text-[10px] font-bold text-stone-700 rounded-lg border border-stone-200 transition"
                >
                  200rb
                </button>
                <button
                  onClick={() => setQuickCash(500000)}
                  className="py-1 px-1 bg-white hover:bg-stone-100 text-[10px] font-bold text-stone-700 rounded-lg border border-stone-200 transition"
                >
                  500rb
                </button>
              </div>

              {/* Kembalian */}
              <div className="flex justify-between items-center pt-1 border-t border-stone-200 text-xs">
                <span className="text-stone-500 font-semibold">Kembalian:</span>
                <span className={`font-black ${changeAmount > 0 ? 'text-emerald-700 font-mono text-sm' : 'text-stone-400'}`}>
                  {formatCurrency(changeAmount)}
                </span>
              </div>
            </div>
          ) : paymentMethod === 'QRIS' ? (
            <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200 text-center space-y-1.5">
              <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-emerald-950">
                <QrCode size={16} />
                <span>QRIS Dinamis Siap Scan</span>
              </div>
              <p className="text-[11px] text-emerald-800">
                Arahkan layar monitor ke pelanggan untuk memindai QRIS senilai <strong className="font-bold">{formatCurrency(grandTotal)}</strong>
              </p>
            </div>
          ) : (
            <div className="p-3 bg-stone-50 rounded-2xl border border-stone-200 text-center text-xs text-stone-600">
              Silakan gesek / tap kartu debit pada mesin EDC kasir yang tersedia.
            </div>
          )}

          {/* Tombol Utama Bayar & Cetak Struk */}
          <button
            type="button"
            onClick={handleProcessTransaction}
            disabled={cart.length === 0 || !isCashSufficient}
            className="w-full py-3.5 bg-[#2D5A43] hover:bg-[#224433] disabled:bg-stone-300 disabled:cursor-not-allowed text-white font-extrabold text-sm rounded-2xl shadow-md transition flex items-center justify-center gap-2 active:scale-[0.98]"
          >
            <Printer size={18} />
            <span>BAYAR & CETAK STRUK ({formatCurrency(grandTotal)})</span>
          </button>
        </div>

      </div>

      {/* Modal Cetak Struk Thermal */}
      {showReceiptModal && (
        <ReceiptPrintModal
          isOpen={showReceiptModal}
          onClose={() => setShowReceiptModal(false)}
          receiptData={lastReceiptData || undefined}
        />
      )}

    </div>
  );
};
