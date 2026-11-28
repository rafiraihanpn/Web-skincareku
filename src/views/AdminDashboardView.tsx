import React, { useState, useMemo, useRef } from 'react';
import {
  ChevronDown,
  LogOut,
  Bell,
  Search,
  TrendingUp,
  PieChart as PieChartIcon,
  BarChart3,
  Info,
  Download,
  Award,
  History,
  CheckSquare,
  SlidersHorizontal,
  AlertTriangle,
  Box,
  Pencil,
  Calendar,
  Edit3,
  Trash2,
  X,
  UploadCloud,
  FileText,
  Printer,
  Plus,
  Minus,
  ShoppingBag,
  Store,
  CheckCircle2,
} from 'lucide-react';
import { Order, ActiveScreen } from '../types';
import { formatRupiah } from '../data/mockData';
import {
  POS_CATEGORY_CONFIG,
  PosCategory,
  PosProduct,
  PosTransaction,
  AuditLogEntry,
  INITIAL_POS_PRODUCTS,
  INITIAL_POS_TRANSACTIONS,
  INITIAL_AUDIT_LOGS,
} from '../data/adminPosData';

interface AdminDashboardViewProps {
  orders: Order[];
  onUpdateOrderStatus: (orderId: string, newStatus: Order['orderStatus'], newTrackingNo?: string) => void;
  onUpdatePaymentStatus?: (orderId: string, newPaymentStatus: Order['paymentStatus']) => void;
  onNavigate: (screen: ActiveScreen) => void;
  onLogout: () => void;
}

type StockFilterChip = 'all' | 'fast-empty' | 'low-stock' | 'class-a' | 'class-b' | 'class-c';

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  onNavigate,
  onLogout,
}) => {
  // Core POS & Inventory State
  const [products, setProducts] = useState<PosProduct[]>(INITIAL_POS_PRODUCTS);
  const [transactions, setTransactions] = useState<PosTransaction[]>(INITIAL_POS_TRANSACTIONS);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);

  // Hero Today Session Totals (starts at Rp 0 / 0, updates live from Kasir)
  const [todayRevenue, setTodayRevenue] = useState(0);
  const [todayProfit, setTodayProfit] = useState(0);
  const [todayTxCount, setTodayTxCount] = useState(0);

  // Header & Chart Controls
  const [selectedDateLabel, setSelectedDateLabel] = useState('Rabu, 18 November 2026');
  const [showDateMenu, setShowDateMenu] = useState(false);
  const [showNotificationMenu, setShowNotificationMenu] = useState(false);
  const [chartMode, setChartMode] = useState<'donut' | 'bar'>('donut');
  const [hoveredCategory, setHoveredCategory] = useState<PosCategory | null>(null);
  const [abcMode, setAbcMode] = useState<'stock' | 'sales'>('stock');
  const [showAbcInfo, setShowAbcInfo] = useState(false);

  // Catalog Controls
  const [catalogSearch, setCatalogSearch] = useState('');
  const [catalogCategory, setCatalogCategory] = useState<'Semua' | PosCategory>('Semua');
  const [stockFilterChip, setStockFilterChip] = useState<StockFilterChip>('all');
  const [bulkMode, setBulkMode] = useState(false);
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [showAuditModal, setShowAuditModal] = useState(false);
  const [auditFilterSku, setAuditFilterSku] = useState<string | null>(null);

  // Edit Product Modal State
  const [editingProduct, setEditingProduct] = useState<PosProduct | null>(null);
  const [editForm, setEditForm] = useState({
    name: '',
    sku: '',
    price: '',
    category: 'Sunscreen & Proteksi' as PosCategory,
    stock: '',
    maxCapacity: '',
    image: '',
  });
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const catalogSectionRef = useRef<HTMLElement | null>(null);

  // Quick Stock Modal State
  const [stockEditProduct, setStockEditProduct] = useState<PosProduct | null>(null);
  const [stockDeltaInput, setStockDeltaInput] = useState<number>(0);

  // Kasir POS State
  const [posSearch, setPosSearch] = useState('');
  const [posCart, setPosCart] = useState<{ product: PosProduct; qty: number }[]>([]);
  const [posCustomerName, setPosCustomerName] = useState('Pelanggan Umum');
  const [posPaymentMethod, setPosPaymentMethod] = useState('QRIS');
  const [posPaymentStatus, setPosPaymentStatus] = useState<PosTransaction['status']>('LUNAS');

  // Transactions Section State
  const [txSearch, setTxSearch] = useState('');
  const [txStatusFilter, setTxStatusFilter] = useState<PosTransaction['status']>('LUNAS');
  const [txPeriodFilter, setTxPeriodFilter] = useState<'HARIAN' | 'MINGGUAN' | 'BULANAN'>('HARIAN');
  const [receiptPreviewTx, setReceiptPreviewTx] = useState<PosTransaction | null>(null);

  // Toast State
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const lowStockThreshold = 7;

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Derived Inventory Metrics
  const totalStock = useMemo(
    () => products.reduce((sum, p) => sum + p.stock, 0),
    [products]
  );

  const expiringCount = 0;

  const fastEmptyCount = useMemo(
    () =>
      products.filter((p) => {
        const days = p.avgDailySales > 0 ? Math.floor(p.stock / p.avgDailySales) : 99;
        return days <= lowStockThreshold;
      }).length,
    [products]
  );

  // Stock distribution across 10 categories
  const categoryDistribution = useMemo(() => {
    const totals = new Map<PosCategory, number>();
    POS_CATEGORY_CONFIG.forEach((c) => totals.set(c.name, 0));
    products.forEach((p) => {
      totals.set(p.category, (totals.get(p.category) || 0) + p.stock);
    });
    return POS_CATEGORY_CONFIG.map((cfg) => {
      const pcs = totals.get(cfg.name) || 0;
      const pct = totalStock > 0 ? (pcs / totalStock) * 100 : 0;
      return { ...cfg, pcs, pct };
    });
  }, [products, totalStock]);

  // ABC Analysis Data (Nilai Stok vs Penjualan)
  const abcStats = useMemo(() => {
    const getMetricValue = (p: PosProduct) =>
      abcMode === 'stock' ? p.price * p.stock : p.price * p.soldCount;

    const classAItems = products.filter((p) => p.abcClass === 'A');
    const classBItems = products.filter((p) => p.abcClass === 'B');
    const classCItems = products.filter((p) => p.abcClass === 'C');

    const valA = classAItems.reduce((s, p) => s + getMetricValue(p), 0);
    const valB = classBItems.reduce((s, p) => s + getMetricValue(p), 0);
    const valC = classCItems.reduce((s, p) => s + getMetricValue(p), 0);
    const total = valA + valB + valC;

    const pctA = total > 0 ? Math.round((valA / total) * 100) : 0;
    const pctB = total > 0 ? Math.round((valB / total) * 100) : 0;
    const pctC = Math.max(0, 100 - pctA - pctB);

    const topProduct = [...products].sort((a, b) => getMetricValue(b) - getMetricValue(a))[0];
    const topValue = topProduct ? getMetricValue(topProduct) : 0;
    const topPct = total > 0 ? ((topValue / total) * 100).toFixed(1) : '0.0';

    return {
      total,
      classA: { count: classAItems.length, value: valA, pct: pctA },
      classB: { count: classBItems.length, value: valB, pct: pctB },
      classC: { count: classCItems.length, value: valC, pct: pctC },
      topProduct,
      topValue,
      topPct,
    };
  }, [products, abcMode]);

  // Filtered Catalog Products
  const filteredCatalogProducts = useMemo(() => {
    return products.filter((p) => {
      if (catalogCategory !== 'Semua' && p.category !== catalogCategory) return false;

      if (stockFilterChip === 'fast-empty') {
        const days = p.avgDailySales > 0 ? Math.floor(p.stock / p.avgDailySales) : 99;
        if (days > lowStockThreshold) return false;
      } else if (stockFilterChip === 'low-stock') {
        const capRatio = p.maxCapacity > 0 ? p.stock / p.maxCapacity : 1;
        if (capRatio > 0.65 && p.stock > 75) return false;
      } else if (stockFilterChip === 'class-a' && p.abcClass !== 'A') {
        return false;
      } else if (stockFilterChip === 'class-b' && p.abcClass !== 'B') {
        return false;
      } else if (stockFilterChip === 'class-c' && p.abcClass !== 'C') {
        return false;
      }

      if (catalogSearch.trim()) {
        const q = catalogSearch.toLowerCase().trim();
        if (
          !p.name.toLowerCase().includes(q) &&
          !p.sku.toLowerCase().includes(q) &&
          !p.category.toLowerCase().includes(q)
        ) {
          return false;
        }
      }

      return true;
    });
  }, [products, catalogCategory, stockFilterChip, catalogSearch]);

  // Filtered Kasir Products
  const filteredPosProducts = useMemo(() => {
    return products.filter((p) => {
      if (!posSearch.trim()) return true;
      const q = posSearch.toLowerCase().trim();
      return p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
    });
  }, [products, posSearch]);

  // Filtered Transactions
  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      if (tx.status !== txStatusFilter) return false;
      if (txPeriodFilter !== 'HARIAN' && tx.period !== txPeriodFilter) return false;
      if (txSearch.trim()) {
        const q = txSearch.toLowerCase().trim();
        if (
          !tx.id.toLowerCase().includes(q) &&
          !tx.customerName.toLowerCase().includes(q) &&
          !tx.receiptNo.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [transactions, txStatusFilter, txPeriodFilter, txSearch]);

  const scrollToCatalogWith = (opts?: { chip?: StockFilterChip; category?: 'Semua' | PosCategory }) => {
    if (opts?.chip) setStockFilterChip(opts.chip);
    if (opts?.category) setCatalogCategory(opts.category);
    catalogSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Edit Modal Handlers
  const openEditModal = (product: PosProduct) => {
    setEditingProduct(product);
    setEditForm({
      name: product.name,
      sku: product.sku,
      price: String(product.price),
      category: product.category,
      stock: String(product.stock),
      maxCapacity: String(product.maxCapacity),
      image: product.image || '',
    });
  };

  const handlePhotoUpload = (file: File) => {
    if (!file.type.startsWith('image/')) {
      showToast('Mohon unggah file gambar (JPG, PNG, WebP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setEditForm((prev) => ({ ...prev, image: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveEditProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    const parsedPrice = Math.max(0, Number(editForm.price) || 0);
    const parsedStock = Math.max(0, Number(editForm.stock) || 0);
    const parsedCap = Math.max(1, Number(editForm.maxCapacity) || 100);

    setProducts((prev) =>
      prev.map((p) =>
        p.id === editingProduct.id
          ? {
              ...p,
              name: editForm.name.trim() || p.name,
              sku: editForm.sku.trim() || p.sku,
              price: parsedPrice,
              category: editForm.category,
              stock: parsedStock,
              maxCapacity: parsedCap,
              image: editForm.image || p.image,
            }
          : p
      )
    );

    setAuditLogs((prev) => [
      {
        id: `aud-${Date.now()}`,
        sku: editForm.sku.trim() || editingProduct.sku,
        productName: editForm.name.trim() || editingProduct.name,
        action: 'Edit Informasi Produk',
        detail: `Harga ${formatRupiah(parsedPrice)} · Stok ${parsedStock} Pcs`,
        actor: 'Dr. Audrey Claire',
        timestamp: 'Baru saja',
      },
      ...prev,
    ]);

    showToast(`Perubahan pada ${editForm.name.trim() || editingProduct.name} berhasil disimpan.`);
    setEditingProduct(null);
  };

  const handleSaveQuickStock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stockEditProduct) return;
    const nextStock = Math.max(0, stockEditProduct.stock + stockDeltaInput);
    setProducts((prev) =>
      prev.map((p) => (p.id === stockEditProduct.id ? { ...p, stock: nextStock } : p))
    );
    setAuditLogs((prev) => [
      {
        id: `aud-${Date.now()}`,
        sku: stockEditProduct.sku,
        productName: stockEditProduct.name,
        action: 'Ubah Stok Cepat',
        detail: `Stok diperbarui dari ${stockEditProduct.stock} Pcs menjadi ${nextStock} Pcs`,
        actor: 'Dr. Audrey Claire',
        timestamp: 'Baru saja',
      },
      ...prev,
    ]);
    showToast(`Stok ${stockEditProduct.name} diperbarui menjadi ${nextStock} Pcs.`);
    setStockEditProduct(null);
    setStockDeltaInput(0);
  };

  const handleDeleteProduct = (product: PosProduct) => {
    setProducts((prev) => prev.filter((p) => p.id !== product.id));
    setAuditLogs((prev) => [
      {
        id: `aud-${Date.now()}`,
        sku: product.sku,
        productName: product.name,
        action: 'Hapus SKU',
        detail: `Produk ${product.sku} dihapus dari daftar aktif`,
        actor: 'Dr. Audrey Claire',
        timestamp: 'Baru saja',
      },
      ...prev,
    ]);
    showToast(`${product.name} (${product.sku}) berhasil dihapus.`);
  };

  const handleBulkRestock = () => {
    if (selectedProductIds.length === 0) return;
    setProducts((prev) =>
      prev.map((p) =>
        selectedProductIds.includes(p.id)
          ? { ...p, stock: Math.min(p.maxCapacity, p.stock + 20) }
          : p
      )
    );
    showToast(`${selectedProductIds.length} produk terpilih berhasil direstok (+20 Pcs).`);
    setSelectedProductIds([]);
    setBulkMode(false);
  };

  // CSV Exports
  const exportCsvFile = (filename: string, rows: string[][]) => {
    const content = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportInventory = () => {
    const header = ['SKU', 'Nama Produk', 'Kategori', 'Kelas ABC', 'Harga', 'Stok', 'Terjual'];
    const rows = products.map((p) => [
      p.sku,
      `"${p.name}"`,
      p.category,
      p.abcClass,
      String(p.price),
      String(p.stock),
      String(p.soldCount),
    ]);
    exportCsvFile('skincareku-inventaris.csv', [header, ...rows]);
    showToast('Data katalog & inventaris berhasil diekspor ke CSV.');
  };

  const handleExportTransactions = () => {
    const header = ['ID Transaksi', 'No Struk', 'Pelanggan', 'Waktu', 'Total', 'Status', 'Metode'];
    const rows = filteredTransactions.map((t) => [
      t.id,
      t.receiptNo,
      `"${t.customerName}"`,
      t.time,
      String(t.total),
      t.status,
      t.paymentMethod,
    ]);
    exportCsvFile('skincareku-transaksi.csv', [header, ...rows]);
    showToast(`${filteredTransactions.length} riwayat transaksi berhasil diekspor ke CSV.`);
  };

  // Kasir POS Handlers
  const addToPosCart = (product: PosProduct) => {
    if (product.stock <= 0) {
      showToast(`Stok ${product.name} sedang habis.`);
      return;
    }
    setPosCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        if (existing.qty >= product.stock) {
          showToast(`Maksimal stok ${product.name} tercapai (${product.stock} Pcs).`);
          return prev;
        }
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { product, qty: 1 }];
    });
  };

  const updatePosCartQty = (productId: string, delta: number) => {
    setPosCart((prev) =>
      prev
        .map((item) => {
          if (item.product.id !== productId) return item;
          const nextQty = item.qty + delta;
          if (nextQty > item.product.stock) return item;
          return { ...item, qty: nextQty };
        })
        .filter((item) => item.qty > 0)
    );
  };

  const posTotal = useMemo(
    () => posCart.reduce((sum, item) => sum + item.product.price * item.qty, 0),
    [posCart]
  );
  const posEstimatedProfit = useMemo(
    () =>
      posCart.reduce(
        (sum, item) => sum + (item.product.price - item.product.costPrice) * item.qty,
        0
      ),
    [posCart]
  );

  const handleCompletePosSale = () => {
    if (posCart.length === 0) return;

    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const nextNum = transactions.length + 1;
    const newTx: PosTransaction = {
      id: `${Date.now()}`,
      receiptNo: `#${nextNum}`,
      customerName: posCustomerName.trim() || 'Pelanggan Umum',
      time: `${hh}:${mm}`,
      period: 'HARIAN',
      total: posTotal,
      profit: posEstimatedProfit,
      status: posPaymentStatus,
      paymentMethod: posPaymentMethod,
      items: posCart.map((c) => ({
        name: c.product.name,
        sku: c.product.sku,
        qty: c.qty,
        price: c.product.price,
      })),
    };

    setProducts((prev) =>
      prev.map((p) => {
        const bought = posCart.find((c) => c.product.id === p.id);
        if (!bought) return p;
        return {
          ...p,
          stock: Math.max(0, p.stock - bought.qty),
          soldCount: p.soldCount + bought.qty,
        };
      })
    );

    setTransactions((prev) => [newTx, ...prev]);
    setTxStatusFilter(posPaymentStatus);

    if (posPaymentStatus === 'LUNAS') {
      setTodayRevenue((r) => r + posTotal);
      setTodayProfit((pr) => pr + posEstimatedProfit);
    }
    setTodayTxCount((c) => c + 1);

    setPosCart([]);
    setPosCustomerName('Pelanggan Umum');
    showToast(`Transaksi ${newTx.receiptNo} (${formatRupiah(newTx.total)}) berhasil dicatat.`);
  };

  // SVG Donut Geometry
  const donutSegments = useMemo(() => {
    const radius = 58;
    const circumference = 2 * Math.PI * radius;
    let cumulativePct = 0;

    return categoryDistribution.map((cat) => {
      const segmentLength = (cat.pct / 100) * circumference;
      const offset = -((cumulativePct / 100) * circumference);
      cumulativePct += cat.pct;
      return {
        ...cat,
        radius,
        circumference,
        segmentLength,
        offset,
      };
    });
  }, [categoryDistribution]);

  const activeDonutInfo = useMemo(() => {
    if (!hoveredCategory) return null;
    return categoryDistribution.find((c) => c.name === hoveredCategory) || null;
  }, [hoveredCategory, categoryDistribution]);

  return (
    <div className="min-h-screen bg-[#fdf9f3] text-[#1c1c18] font-body pb-16">
      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-[60] bg-[#1c1c18] text-white px-5 py-3.5 rounded-2xl shadow-xl flex items-center gap-3 text-xs font-medium border border-[#dac0c5]/30"
        >
          <CheckCircle2 className="w-4 h-4 text-[#c1ebdf] shrink-0" />
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Tutup notifikasi"
            className="text-white/70 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ================================================================= */}
      {/* TOP WEBSITE HEADER BAR                                            */}
      {/* ================================================================= */}
      <header className="bg-[#fdf9f3]/95 backdrop-blur-md border-b border-[#dac0c5]/40 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Left: Brand & Date */}
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="flex items-center gap-3 group text-left cursor-pointer"
            >
              <div className="w-11 h-11 rounded-full bg-[#f9e4ea] border border-[#6B1D2F]/15 flex items-center justify-center p-1.5 overflow-hidden shrink-0 group-hover:scale-105 transition-transform">
                <img
                  src="/assets/aistudio/image_4114dcd9.png"
                  alt="Logo Skincareku"
                  className="w-full h-full object-contain mix-blend-multiply"
                />
              </div>
              <div>
                <h1 className="font-headline text-2xl font-bold text-[#6B1D2F] leading-none">
                  Skincareku
                </h1>
                <span className="text-[11px] font-medium text-[#544246] block mt-1">
                  Dashboard Admin &amp; Inventaris Klinik
                </span>
              </div>
            </button>

            <div className="hidden sm:block h-7 w-px bg-[#dac0c5]/50" />

            {/* Date Selector */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowDateMenu((s) => !s)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-[#dac0c5]/50 text-xs font-medium text-[#544246] hover:border-[#9d3c5e] hover:text-[#9d3c5e] transition-colors cursor-pointer"
              >
                <Calendar className="w-3.5 h-3.5 text-[#9d3c5e]" />
                <span>{selectedDateLabel}</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              {showDateMenu && (
                <div className="absolute left-0 top-full mt-1.5 w-56 bg-white rounded-2xl border border-[#dac0c5]/60 shadow-lg py-1.5 z-40 text-xs">
                  {[
                    'Rabu, 18 November 2026',
                    'Selasa, 17 November 2026',
                    '7 Hari Terakhir',
                  ].map((dt) => (
                    <button
                      key={dt}
                      type="button"
                      onClick={() => {
                        setSelectedDateLabel(dt);
                        setShowDateMenu(false);
                      }}
                      className={`w-full text-left px-4 py-2 hover:bg-[#f7f3ed] cursor-pointer ${
                        selectedDateLabel === dt
                          ? 'font-semibold text-[#9d3c5e]'
                          : 'text-[#544246]'
                      }`}
                    >
                      {dt}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right: Doctor Pill, Notification, Storefront Links & Logout */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white border border-[#dac0c5]/50 shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-[#3f665c]" aria-hidden="true" />
              <span className="text-xs font-semibold text-[#1c1c18] whitespace-nowrap">
                Dr. Audrey Claire
              </span>
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setShowNotificationMenu((s) => !s)}
                aria-label="Notifikasi peringatan stok"
                className="relative w-9 h-9 rounded-full bg-white border border-[#dac0c5]/50 flex items-center justify-center text-[#544246] hover:border-[#9d3c5e] hover:text-[#9d3c5e] transition-colors cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#ba1a1a] text-white text-[10px] font-bold flex items-center justify-center border-2 border-[#fdf9f3] tabular-nums">
                  1
                </span>
              </button>

              {showNotificationMenu && (
                <div className="absolute right-0 top-full mt-2 w-72 bg-white rounded-2xl border border-[#dac0c5]/60 shadow-xl p-4 z-40 text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#1c1c18]">Notifikasi Klinik</span>
                    <button
                      type="button"
                      onClick={() => setShowNotificationMenu(false)}
                      className="text-[#877276] hover:text-[#1c1c18] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setShowNotificationMenu(false);
                      scrollToCatalogWith({ chip: 'fast-empty' });
                    }}
                    className="w-full text-left p-3 rounded-xl bg-[#ffdad6]/40 border border-[#ba1a1a]/20 hover:bg-[#ffdad6]/60 transition-colors cursor-pointer"
                  >
                    <p className="font-semibold text-[#93000a]">
                      {fastEmptyCount} SKU Cepat Habis (≤ {lowStockThreshold} Hari)
                    </p>
                    <p className="text-[11px] text-[#544246] mt-0.5">
                      Klik untuk langsung memfilter katalog produk di bawah.
                    </p>
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => onNavigate('catalog')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-[#dac0c5]/60 hover:border-[#9d3c5e] text-xs font-semibold text-[#544246] hover:text-[#9d3c5e] transition-colors cursor-pointer"
            >
              <Store className="w-3.5 h-3.5" />
              <span>Halaman Produk</span>
            </button>

            <button
              type="button"
              onClick={handleExportInventory}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#9d3c5e] hover:bg-[#85304e] text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Ekspor CSV</span>
            </button>

            <button
              type="button"
              onClick={onLogout}
              title="Keluar dari Dashboard"
              aria-label="Keluar dari Dashboard"
              className="w-9 h-9 rounded-full bg-white border border-[#dac0c5]/50 flex items-center justify-center text-[#544246] hover:text-[#ba1a1a] hover:border-[#ba1a1a]/40 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* ================================================================= */}
      {/* SINGLE-PAGE WEBSITE DASHBOARD CONTENT                             */}
      {/* ================================================================= */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pt-6 space-y-6">
        {/* SECTION 1: RINGKASAN HARI INI (HERO + 3 METRIC CARDS) */}
        <section aria-label="Ringkasan Hari Ini" className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Primary Hero Card (5 cols) */}
          <div className="lg:col-span-5 bg-gradient-to-br from-[#9d3c5e] to-[#7f2446] text-white rounded-2xl p-6 shadow-md flex flex-col justify-between">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold tracking-wider text-white/75 uppercase">
                  OMSET HARI INI
                </p>
                <p className="font-headline text-3xl sm:text-4xl font-bold tracking-tight mt-2 tabular-nums">
                  {formatRupiah(todayRevenue)}
                </p>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-white/15 border border-white/15 flex items-center justify-center text-white shrink-0">
                <TrendingUp className="w-5 h-5" />
              </div>
            </div>
            <p className="text-xs text-white/80 mt-4 pt-3 border-t border-white/15">
              Terhubung langsung dengan Kasir Klinik dan pembaruan stok real-time.
            </p>
          </div>

          {/* 3 Metric Cards (7 cols) */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-2xl p-5 border border-[#dac0c5]/40 shadow-xs flex flex-col justify-between">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-[#544246] uppercase tracking-wider">
                  LABA
                </span>
                <span className="w-8 h-8 rounded-full bg-[#ffd9e1]/60 text-[#9d3c5e] flex items-center justify-center">
                  <TrendingUp className="w-4 h-4" />
                </span>
              </div>
              <div>
                <p className="font-headline text-2xl font-bold text-[#9d3c5e] tabular-nums">
                  {formatRupiah(todayProfit)}
                </p>
                <p className="text-[11px] text-[#877276] mt-1">Margin bersih hari ini</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-[#dac0c5]/40 shadow-xs flex flex-col justify-between">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-[#544246] uppercase tracking-wider">
                  TRANSAKSI
                </span>
                <span className="w-8 h-8 rounded-full bg-[#c1ebdf]/60 text-[#3f665c] flex items-center justify-center">
                  <FileText className="w-4 h-4" />
                </span>
              </div>
              <div>
                <p className="font-headline text-2xl font-bold text-[#1c1c18] tabular-nums">
                  {todayTxCount}
                </p>
                <p className="text-[11px] text-[#877276] mt-1">Struk kasir hari ini</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => scrollToCatalogWith({ chip: 'all' })}
              className="bg-white rounded-2xl p-5 border border-[#dac0c5]/40 hover:border-[#9d3c5e] shadow-xs flex flex-col justify-between text-left transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between w-full mb-3">
                <span className="text-xs font-semibold text-[#544246] uppercase tracking-wider">
                  STOK &amp; EXP
                </span>
                <span className="w-8 h-8 rounded-full bg-[#c5eccc]/60 text-[#43664d] flex items-center justify-center">
                  <Box className="w-4 h-4" />
                </span>
              </div>
              <div>
                <p className="font-headline text-2xl font-bold text-[#1c1c18] tabular-nums">
                  {totalStock} / {expiringCount}
                </p>
                <p className="text-[11px] text-[#3f665c] font-medium mt-1">
                  {products.length} SKU aktif · Lihat katalog
                </p>
              </div>
            </button>
          </div>
        </section>

        {/* SECTION 2: ANALYTICS ROW (DISTRIBUSI STOK + KLASIFIKASI ABC) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Kartu Distribusi Stok (5 cols) */}
          <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-[#dac0c5]/40 shadow-xs flex flex-col justify-between space-y-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-headline text-xl font-bold text-[#1c1c18]">
                  Distribusi Stok
                </h2>
                <p className="text-xs text-[#544246] mt-0.5">
                  Sebaran kategori produk Semua Produk
                </p>
              </div>

              <div className="inline-flex items-center bg-[#f7f3ed] border border-[#dac0c5]/40 rounded-full p-1">
                <button
                  type="button"
                  onClick={() => setChartMode('donut')}
                  aria-label="Tampilan Donut Chart"
                  className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                    chartMode === 'donut'
                      ? 'bg-[#9d3c5e] text-white shadow-2xs'
                      : 'text-[#544246] hover:text-[#9d3c5e]'
                  }`}
                >
                  <PieChartIcon className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setChartMode('bar')}
                  aria-label="Tampilan Bar Chart"
                  className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                    chartMode === 'bar'
                      ? 'bg-[#9d3c5e] text-white shadow-2xs'
                      : 'text-[#544246] hover:text-[#9d3c5e]'
                  }`}
                >
                  <BarChart3 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {chartMode === 'donut' ? (
              <div className="flex flex-col items-center py-2">
                <div className="relative w-48 h-48 flex items-center justify-center">
                  <svg viewBox="0 0 150 150" className="w-full h-full -rotate-90">
                    <circle
                      cx="75"
                      cy="75"
                      r="58"
                      fill="transparent"
                      stroke="#f7f3ed"
                      strokeWidth="17"
                    />
                    {donutSegments.map((seg) => (
                      <circle
                        key={seg.name}
                        cx="75"
                        cy="75"
                        r={seg.radius}
                        fill="transparent"
                        stroke={seg.color}
                        strokeWidth={hoveredCategory === seg.name ? 20 : 17}
                        strokeDasharray={`${Math.max(0, seg.segmentLength - 1.2)} ${seg.circumference}`}
                        strokeDashoffset={seg.offset}
                        className="transition-all duration-200 cursor-pointer"
                        onMouseEnter={() => setHoveredCategory(seg.name)}
                        onMouseLeave={() => setHoveredCategory(null)}
                        onClick={() => scrollToCatalogWith({ category: seg.name, chip: 'all' })}
                      />
                    ))}
                  </svg>

                  <button
                    type="button"
                    onClick={() => scrollToCatalogWith({ category: 'Semua', chip: 'all' })}
                    className="absolute inset-0 flex flex-col items-center justify-center text-center cursor-pointer"
                  >
                    <span className="font-headline text-3xl font-bold text-[#1c1c18] tabular-nums leading-none">
                      {activeDonutInfo ? activeDonutInfo.pcs : totalStock}
                    </span>
                    <span className="text-[10px] font-bold tracking-wider text-[#877276] uppercase mt-1 max-w-[90px] truncate">
                      {activeDonutInfo ? activeDonutInfo.name : 'TOTAL STOK'}
                    </span>
                    <span className="text-xs font-semibold text-[#544246] leading-tight">
                      {activeDonutInfo ? `${activeDonutInfo.pct.toFixed(1)}%` : 'Pcs'}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-[#9d3c5e] mt-0.5" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-2.5 py-1">
                {categoryDistribution.map((cat) => (
                  <button
                    key={cat.name}
                    type="button"
                    onClick={() => scrollToCatalogWith({ category: cat.name, chip: 'all' })}
                    className="w-full text-left group cursor-pointer"
                  >
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="font-medium text-[#544246] group-hover:text-[#9d3c5e]">
                        {cat.name}
                      </span>
                      <span className="font-semibold text-[#1c1c18] tabular-nums">
                        {cat.pcs} Pcs ({cat.pct.toFixed(1)}%)
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-[#f7f3ed] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${Math.max(4, cat.pct)}%`,
                          backgroundColor: cat.color,
                        }}
                      />
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* 3-Column Legend */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-3 gap-y-2 pt-3 border-t border-[#dac0c5]/30">
              {categoryDistribution.map((cat) => (
                <button
                  key={cat.name}
                  type="button"
                  onMouseEnter={() => setHoveredCategory(cat.name)}
                  onMouseLeave={() => setHoveredCategory(null)}
                  onClick={() => scrollToCatalogWith({ category: cat.name, chip: 'all' })}
                  className="flex items-center gap-1.5 text-left text-[11px] text-[#544246] hover:text-[#9d3c5e] transition-colors cursor-pointer min-w-0"
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: cat.color }}
                    aria-hidden="true"
                  />
                  <span className="truncate">{cat.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Kartu Analisis Klasifikasi ABC (7 cols) */}
          <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-[#dac0c5]/40 shadow-xs flex flex-col justify-between space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-headline text-xl font-bold text-[#1c1c18]">
                    Analisis Klasifikasi ABC
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowAbcInfo((s) => !s)}
                    aria-label="Informasi klasifikasi ABC"
                    className="text-[#877276] hover:text-[#9d3c5e] cursor-pointer"
                  >
                    <Info className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleExportInventory}
                    aria-label="Unduh laporan ABC"
                    className="text-[#877276] hover:text-[#9d3c5e] cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs text-[#544246] mt-0.5">
                  Pengelompokan prioritas inventaris berdasarkan nilai kontribusi
                </p>
              </div>

              <div className="inline-flex items-center bg-[#f7f3ed] border border-[#dac0c5]/40 rounded-full p-1 text-xs">
                <button
                  type="button"
                  onClick={() => setAbcMode('stock')}
                  className={`px-3.5 py-1.5 rounded-full font-semibold transition-colors cursor-pointer ${
                    abcMode === 'stock'
                      ? 'bg-[#9d3c5e] text-white shadow-2xs'
                      : 'text-[#544246] hover:text-[#9d3c5e]'
                  }`}
                >
                  Nilai Stok
                </button>
                <button
                  type="button"
                  onClick={() => setAbcMode('sales')}
                  className={`px-3.5 py-1.5 rounded-full font-semibold transition-colors cursor-pointer ${
                    abcMode === 'sales'
                      ? 'bg-[#9d3c5e] text-white shadow-2xs'
                      : 'text-[#544246] hover:text-[#9d3c5e]'
                  }`}
                >
                  Penjualan
                </button>
              </div>
            </div>

            {showAbcInfo && (
              <div className="p-3 rounded-xl bg-[#fdf9f3] border border-[#dac0c5]/40 text-xs text-[#544246] leading-relaxed">
                <strong>Kelas A</strong> menyumbang ~80% nilai inventaris utama,{' '}
                <strong>Kelas B</strong> menyumbang ~15% nilai menengah, dan{' '}
                <strong>Kelas C</strong> menyumbang ~5% nilai pelengkap.
              </div>
            )}

            {/* Combined Horizontal Progress Bar */}
            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-medium text-[#544246]">Persentase Kontribusi</span>
                <span className="font-semibold text-[#1c1c18] tabular-nums">
                  Total: {formatRupiah(abcStats.total)}
                </span>
              </div>
              <div className="w-full h-7 rounded-full bg-[#f7f3ed] overflow-hidden flex text-[11px] font-bold text-white">
                <div
                  className="bg-[#ba1a1a] flex items-center justify-center transition-all duration-300 tabular-nums"
                  style={{ width: `${abcStats.classA.pct}%` }}
                >
                  A ({abcStats.classA.pct}%)
                </div>
                <div
                  className="bg-[#d97706] flex items-center justify-center transition-all duration-300 tabular-nums"
                  style={{ width: `${abcStats.classB.pct}%` }}
                >
                  B ({abcStats.classB.pct}%)
                </div>
                <div
                  className="bg-[#3f665c] flex items-center justify-center transition-all duration-300 tabular-nums"
                  style={{ width: `${abcStats.classC.pct}%` }}
                />
              </div>
            </div>

            {/* 3 Class Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => scrollToCatalogWith({ chip: 'class-a' })}
                className="text-left p-3.5 rounded-2xl border border-[#ba1a1a]/30 bg-[#ffdad6]/20 hover:bg-[#ffdad6]/35 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-6 h-6 rounded-lg bg-[#ba1a1a] text-white text-xs font-bold flex items-center justify-center shrink-0">
                    A
                  </span>
                  <span className="text-xs font-bold text-[#1c1c18]">KELAS A</span>
                </div>
                <p className="text-xs text-[#544246] tabular-nums">{abcStats.classA.count} Prod</p>
                <p className="font-headline text-base font-bold text-[#ba1a1a] tabular-nums mt-0.5">
                  {formatRupiah(abcStats.classA.value)}
                </p>
              </button>

              <button
                type="button"
                onClick={() => scrollToCatalogWith({ chip: 'class-b' })}
                className="text-left p-3.5 rounded-2xl border border-[#d97706]/35 bg-amber-50/70 hover:bg-amber-50 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-6 h-6 rounded-lg bg-[#d97706] text-white text-xs font-bold flex items-center justify-center shrink-0">
                    B
                  </span>
                  <span className="text-xs font-bold text-[#1c1c18]">KELAS B</span>
                </div>
                <p className="text-xs text-[#544246] tabular-nums">{abcStats.classB.count} Prod</p>
                <p className="font-headline text-base font-bold text-[#b45309] tabular-nums mt-0.5">
                  {formatRupiah(abcStats.classB.value)}
                </p>
              </button>

              <button
                type="button"
                onClick={() => scrollToCatalogWith({ chip: 'class-c' })}
                className="text-left p-3.5 rounded-2xl border border-[#3f665c]/30 bg-[#c1ebdf]/25 hover:bg-[#c1ebdf]/45 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-6 h-6 rounded-lg bg-[#3f665c] text-white text-xs font-bold flex items-center justify-center shrink-0">
                    C
                  </span>
                  <span className="text-xs font-bold text-[#1c1c18]">KELAS C</span>
                </div>
                <p className="text-xs text-[#544246] tabular-nums">{abcStats.classC.count} Prod</p>
                <p className="font-headline text-base font-bold text-[#3f665c] tabular-nums mt-0.5">
                  {formatRupiah(abcStats.classC.value)}
                </p>
              </button>
            </div>

            {/* Highlight Card Bottom */}
            {abcStats.topProduct && (
              <div className="bg-[#c1ebdf]/25 border border-[#3f665c]/25 rounded-2xl p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                    <Award className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold tracking-wider text-[#3f665c] uppercase">
                      PRODUK KONTRIBUSI TERBESAR
                    </p>
                    <p className="font-headline text-base font-bold text-[#1c1c18] truncate">
                      {abcStats.topProduct.name}
                    </p>
                    <p className="text-xs text-[#544246] tabular-nums">
                      {abcMode === 'stock'
                        ? `Stok: ${abcStats.topProduct.stock} Pcs`
                        : `Terjual: ${abcStats.topProduct.soldCount} Pcs`}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <p className="font-headline text-lg font-bold text-[#1c1c18] tabular-nums">
                    {formatRupiah(abcStats.topValue)}
                  </p>
                  <p className="text-xs font-semibold text-[#3f665c] tabular-nums">
                    Kontribusi: {abcStats.topPct}%
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* SECTION 3: KATALOG PRODUK & KONTROL INVENTARIS (WEBSITE MULTI-COLUMN GRID) */}
        <section
          ref={catalogSectionRef}
          aria-label="Katalog Produk"
          className="bg-white rounded-2xl border border-[#dac0c5]/40 shadow-xs p-5 sm:p-6 space-y-5"
        >
          {/* Catalog Section Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#dac0c5]/30">
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h2 className="font-headline text-2xl font-bold text-[#9d3c5e]">
                  Katalog Produk
                </h2>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#3f665c]">
                  <span className="w-2 h-2 rounded-full bg-[#3f665c]" />
                  Penyimpanan Persisten Siap
                </span>
              </div>
              <p className="text-xs text-[#544246] mt-0.5">
                Pantau estimasi hari habis, kapasitas rak, audit trail, dan ubah informasi SKU secara langsung.
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setAuditFilterSku(null);
                  setShowAuditModal(true);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#3f665c]/40 bg-white text-[#3f665c] hover:bg-[#c1ebdf]/30 text-xs font-semibold transition-colors cursor-pointer"
              >
                <History className="w-4 h-4" />
                <span>Audit Trail</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setBulkMode((b) => !b);
                  setSelectedProductIds([]);
                }}
                title="Mode pilih massal"
                aria-label="Mode pilih massal"
                className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                  bulkMode
                    ? 'bg-[#9d3c5e] border-[#9d3c5e] text-white'
                    : 'bg-white border-[#dac0c5]/60 text-[#544246] hover:border-[#9d3c5e]'
                }`}
              >
                <CheckSquare className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleExportInventory}
                title="Unduh CSV Inventaris"
                aria-label="Unduh CSV Inventaris"
                className="w-9 h-9 rounded-full bg-white border border-[#dac0c5]/60 flex items-center justify-center text-[#544246] hover:border-[#9d3c5e] hover:text-[#9d3c5e] transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Bulk Action Bar */}
          {bulkMode && (
            <div className="bg-[#ffd9e1]/45 border border-[#9d3c5e]/30 rounded-2xl p-3.5 flex items-center justify-between gap-3 text-xs">
              <span className="font-semibold text-[#5f082f] tabular-nums">
                {selectedProductIds.length} produk dipilih untuk restok cepat
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleBulkRestock}
                  disabled={selectedProductIds.length === 0}
                  className="px-4 py-1.5 rounded-full bg-[#9d3c5e] text-white font-semibold disabled:opacity-45 cursor-pointer"
                >
                  +20 Stok
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setBulkMode(false);
                    setSelectedProductIds([]);
                  }}
                  className="px-3 py-1.5 rounded-full bg-white text-[#544246] font-semibold cursor-pointer"
                >
                  Batal
                </button>
              </div>
            </div>
          )}

          {/* Filter Toolbar: Search + Category Dropdown + Chips */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setStockFilterChip('all')}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                  stockFilterChip === 'all'
                    ? 'bg-[#9d3c5e] text-white shadow-xs'
                    : 'bg-[#f7f3ed] text-[#544246] border border-[#dac0c5]/40 hover:border-[#9d3c5e]'
                }`}
              >
                Semua ({products.length})
              </button>

              <button
                type="button"
                onClick={() => setStockFilterChip('fast-empty')}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap tabular-nums ${
                  stockFilterChip === 'fast-empty'
                    ? 'bg-[#ba1a1a] text-white shadow-xs'
                    : 'bg-white text-[#93000a] border border-[#ba1a1a]/30 hover:bg-[#ffdad6]/30'
                }`}
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Cepat Habis (≤ {lowStockThreshold} Hari) ({fastEmptyCount})</span>
              </button>

              <button
                type="button"
                onClick={() => setStockFilterChip('low-stock')}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  stockFilterChip === 'low-stock'
                    ? 'bg-[#d97706] text-white shadow-xs'
                    : 'bg-white text-[#b45309] border border-[#d97706]/40 hover:bg-amber-50'
                }`}
              >
                Stok Rendah
              </button>

              {(['class-a', 'class-b', 'class-c'] as const).map((cls) => (
                <button
                  key={cls}
                  type="button"
                  onClick={() => setStockFilterChip(cls)}
                  className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    stockFilterChip === cls
                      ? 'bg-[#3f665c] text-white'
                      : 'bg-white text-[#544246] border border-[#dac0c5]/50 hover:border-[#3f665c]'
                  }`}
                >
                  {cls === 'class-a' ? 'Kelas A' : cls === 'class-b' ? 'Kelas B' : 'Kelas C'}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2.5 w-full lg:w-auto">
              <div className="flex-1 lg:w-64 relative">
                <Search className="w-4 h-4 text-[#877276] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={catalogSearch}
                  onChange={(e) => setCatalogSearch(e.target.value)}
                  placeholder="Cari kode SKU atau nama..."
                  className="w-full min-h-[40px] pl-10 pr-8 py-2 rounded-full bg-[#fdf9f3] border border-[#dac0c5]/60 text-xs text-[#1c1c18] placeholder:text-[#877276] focus:bg-white focus:outline-none focus:border-[#9d3c5e]"
                />
                {catalogSearch && (
                  <button
                    type="button"
                    onClick={() => setCatalogSearch('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#877276] hover:text-[#9d3c5e] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="relative shrink-0">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#544246] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  aria-label="Filter kategori produk"
                  value={catalogCategory}
                  onChange={(e) => setCatalogCategory(e.target.value as 'Semua' | PosCategory)}
                  className="min-h-[40px] pl-9 pr-8 py-2 rounded-full bg-[#fdf9f3] border border-[#dac0c5]/60 text-xs font-semibold text-[#1c1c18] appearance-none focus:bg-white focus:outline-none focus:border-[#9d3c5e] cursor-pointer"
                >
                  <option value="Semua">Semua</option>
                  {POS_CATEGORY_CONFIG.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-[#544246] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Multi-Column Desktop Grid for Product Cards */}
          {filteredCatalogProducts.length === 0 ? (
            <div className="bg-[#fdf9f3] rounded-2xl p-10 text-center border border-[#dac0c5]/40">
              <Box className="w-10 h-10 text-[#877276] mx-auto mb-2" />
              <p className="font-headline text-base font-semibold text-[#1c1c18]">
                Produk Tidak Ditemukan
              </p>
              <p className="text-xs text-[#544246] mt-1">
                Coba ubah filter kategori atau kata kunci pencarian SKU.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredCatalogProducts.map((product) => {
                const daysLeft =
                  product.avgDailySales > 0
                    ? Math.floor(product.stock / product.avgDailySales)
                    : 99;
                const isCritical = daysLeft <= lowStockThreshold;
                const capPercent = Math.min(
                  100,
                  Math.round((product.stock / Math.max(1, product.maxCapacity)) * 100)
                );
                const isSelected = selectedProductIds.includes(product.id);

                const classBadgeColor =
                  product.abcClass === 'A'
                    ? 'bg-[#ba1a1a] text-white'
                    : product.abcClass === 'B'
                    ? 'bg-[#d97706] text-white'
                    : 'bg-[#3f665c] text-white';

                return (
                  <article
                    key={product.id}
                    className={`bg-[#fdf9f3]/60 rounded-2xl border transition-all duration-150 overflow-hidden flex flex-col justify-between ${
                      isSelected
                        ? 'border-[#9d3c5e] ring-2 ring-[#9d3c5e]/20'
                        : 'border-[#dac0c5]/45 hover:border-[#e27396]/70 hover:bg-white'
                    }`}
                  >
                    <div className="p-4 space-y-3.5">
                      <div className="flex items-start gap-3.5">
                        {bulkMode && (
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedProductIds((prev) => [...prev, product.id]);
                              } else {
                                setSelectedProductIds((prev) =>
                                  prev.filter((id) => id !== product.id)
                                );
                              }
                            }}
                            aria-label={`Pilih ${product.name}`}
                            className="mt-2 rounded text-[#9d3c5e] focus:ring-[#9d3c5e]"
                          />
                        )}

                        <div className="relative w-14 h-14 rounded-2xl bg-white border border-[#dac0c5]/40 flex items-center justify-center shrink-0 overflow-hidden">
                          {product.image ? (
                            <img
                              src={product.image}
                              alt={product.name}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <Box className="w-6 h-6 text-[#877276]" />
                          )}
                          <span
                            className={`absolute top-1 right-1 w-5 h-5 rounded-md text-[10px] font-bold flex items-center justify-center ${classBadgeColor}`}
                          >
                            {product.abcClass}
                          </span>
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-headline text-base font-bold text-[#1c1c18] leading-snug truncate">
                              {product.name}
                            </h3>
                            <span className="font-headline text-sm font-bold text-[#9d3c5e] tabular-nums shrink-0">
                              {formatRupiah(product.price)}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#544246] mt-0.5 truncate">
                            {product.category} ({product.size}) • <span className="font-medium tabular-nums">{product.sku}</span>
                          </p>
                          <p className="text-[10px] font-semibold text-[#3f665c] mt-0.5 truncate">
                            {product.bpomNo}
                          </p>

                          <div className="flex flex-wrap items-center gap-2 mt-2">
                            <button
                              type="button"
                              onClick={() => {
                                setStockEditProduct(product);
                                setStockDeltaInput(0);
                              }}
                              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#c1ebdf]/60 text-[#00201a] text-[11px] font-semibold hover:bg-[#c1ebdf] transition-colors cursor-pointer tabular-nums"
                            >
                              <span>Stok: {product.stock} Pcs</span>
                              <Pencil className="w-3 h-3 text-[#3f665c]" />
                            </button>
                            <span className="text-[11px] text-[#544246] tabular-nums">
                              Terjual {product.soldCount}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Detail Estimasi */}
                      <div className="bg-white border border-[#dac0c5]/30 rounded-xl p-3 space-y-2">
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="inline-flex items-center gap-1 text-[#544246] font-medium">
                            <Calendar className="w-3.5 h-3.5 text-[#877276]" />
                            <span>Estimasi Hari Habis:</span>
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full font-semibold tabular-nums ${
                              isCritical
                                ? 'bg-[#ffdad6]/80 text-[#93000a]'
                                : 'bg-[#c5eccc]/70 text-[#133520]'
                            }`}
                          >
                            ± {daysLeft} Hari Lagi • {isCritical ? 'Segera Restok' : 'Aman'}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[#dac0c5]/25 text-[11px] text-[#544246]">
                          <span className="tabular-nums">
                            Rata-rata: <strong className="text-[#1c1c18]">~{product.avgDailySales} pcs/hari</strong>
                          </span>
                          <span className="font-medium text-[#3f665c]">
                            {isCritical ? 'Perlu pengadaan' : 'Stok aman'}
                          </span>
                        </div>
                      </div>

                      {/* Kapasitas Rak */}
                      <div>
                        <div className="flex items-center justify-between text-[11px] mb-1">
                          <span className="font-medium text-[#544246]">Kapasitas Rak</span>
                          <span className="font-semibold text-[#1c1c18] tabular-nums">
                            {capPercent}%
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-[#ebe8e2] overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              capPercent < 50
                                ? 'bg-[#ba1a1a]'
                                : capPercent < 75
                                ? 'bg-[#d97706]'
                                : 'bg-[#3f665c]'
                            }`}
                            style={{ width: `${capPercent}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* 4 Footer Actions */}
                    <div className="grid grid-cols-4 border-t border-[#dac0c5]/30 divide-x divide-[#dac0c5]/30 bg-white text-[11px] font-semibold">
                      <button
                        type="button"
                        onClick={() => {
                          setStockEditProduct(product);
                          setStockDeltaInput(0);
                        }}
                        className="py-2.5 px-1 flex items-center justify-center gap-1 text-[#3f665c] hover:bg-[#c1ebdf]/30 transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3 h-3" />
                        <span>Stok</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAuditFilterSku(product.sku);
                          setShowAuditModal(true);
                        }}
                        className="py-2.5 px-1 flex items-center justify-center gap-1 text-[#544246] hover:bg-[#f7f3ed] transition-colors cursor-pointer"
                      >
                        <History className="w-3 h-3" />
                        <span>Audit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditModal(product)}
                        className="py-2.5 px-1 flex items-center justify-center gap-1 text-[#9d3c5e] hover:bg-[#ffd9e1]/35 transition-colors cursor-pointer"
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(product)}
                        className="py-2.5 px-1 flex items-center justify-center gap-1 text-[#ba1a1a] hover:bg-[#ffdad6]/40 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Hapus</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* SECTION 4: KASIR CEPAT POS + RIWAYAT TRANSAKSI (SIDE-BY-SIDE WEBSITE GRID) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Kasir Cepat POS (5 cols) */}
          <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-[#dac0c5]/40 shadow-xs space-y-4">
            <div>
              <h2 className="font-headline text-xl font-bold text-[#1c1c18] flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-[#9d3c5e]" />
                <span>Kasir Cepat Klinik</span>
              </h2>
              <p className="text-xs text-[#544246] mt-0.5">
                Catat transaksi langsung dan perbarui omset serta stok secara otomatis.
              </p>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-[#877276] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={posSearch}
                onChange={(e) => setPosSearch(e.target.value)}
                placeholder="Pilih cepat produk atau SKU..."
                className="w-full min-h-[40px] pl-10 pr-4 py-2 rounded-full bg-[#fdf9f3] border border-[#dac0c5]/60 text-xs text-[#1c1c18] placeholder:text-[#877276] focus:bg-white focus:outline-none focus:border-[#9d3c5e]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5 max-h-64 overflow-y-auto custom-scrollbar pr-1">
              {filteredPosProducts.map((product) => {
                const inCart = posCart.find((c) => c.product.id === product.id);
                return (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => addToPosCart(product)}
                    className="p-3 rounded-2xl bg-[#fdf9f3] hover:bg-white border border-[#dac0c5]/40 hover:border-[#9d3c5e] text-left transition-colors cursor-pointer flex flex-col justify-between gap-1.5"
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <div className="flex items-center gap-1.5 min-w-0">
                        {product.image && (
                          <img
                            src={product.image}
                            alt={product.name}
                            referrerPolicy="no-referrer"
                            className="w-6 h-6 rounded-lg object-cover border border-[#dac0c5]/40 shrink-0"
                          />
                        )}
                        <span className="text-[10px] font-semibold text-[#877276] tabular-nums truncate">
                          {product.sku}
                        </span>
                      </div>
                      {inCart && (
                        <span className="px-1.5 py-0.5 rounded-full bg-[#9d3c5e] text-white text-[10px] font-bold tabular-nums shrink-0">
                          {inCart.qty}x
                        </span>
                      )}
                    </div>
                    <p className="font-semibold text-xs text-[#1c1c18] line-clamp-1">
                      {product.name}
                    </p>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-headline font-bold text-[#9d3c5e] tabular-nums">
                        {formatRupiah(product.price)}
                      </span>
                      <span className="text-[#3f665c] font-semibold tabular-nums">
                        {product.stock} pcs
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* POS Cart Items */}
            <div className="pt-3 border-t border-[#dac0c5]/30 space-y-3">
              {posCart.length === 0 ? (
                <p className="text-xs text-[#877276] text-center py-2">
                  Klik produk di atas untuk menambahkan ke keranjang kasir.
                </p>
              ) : (
                <div className="divide-y divide-[#dac0c5]/30 max-h-40 overflow-y-auto custom-scrollbar">
                  {posCart.map(({ product, qty }) => (
                    <div
                      key={product.id}
                      className="py-2 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-[#1c1c18] truncate">{product.name}</p>
                        <p className="text-[11px] text-[#544246] tabular-nums">
                          {formatRupiah(product.price)} × {qty}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => updatePosCartQty(product.id, -1)}
                          className="w-7 h-7 rounded-full bg-[#f7f3ed] text-[#544246] flex items-center justify-center cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-5 text-center font-semibold tabular-nums">{qty}</span>
                        <button
                          type="button"
                          onClick={() => updatePosCartQty(product.id, 1)}
                          className="w-7 h-7 rounded-full bg-[#ffd9e1] text-[#9d3c5e] flex items-center justify-center cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  value={posCustomerName}
                  onChange={(e) => setPosCustomerName(e.target.value)}
                  aria-label="Nama pelanggan"
                  placeholder="Pelanggan"
                  className="px-3 py-2 rounded-xl bg-[#fdf9f3] border border-[#dac0c5]/60 text-xs focus:outline-none focus:border-[#9d3c5e]"
                />
                <select
                  aria-label="Metode pembayaran"
                  value={posPaymentMethod}
                  onChange={(e) => setPosPaymentMethod(e.target.value)}
                  className="px-2.5 py-2 rounded-xl bg-[#fdf9f3] border border-[#dac0c5]/60 text-xs focus:outline-none focus:border-[#9d3c5e]"
                >
                  <option value="QRIS">QRIS</option>
                  <option value="Tunai">Tunai</option>
                  <option value="Transfer BCA">Transfer</option>
                </select>
                <select
                  aria-label="Status pembayaran"
                  value={posPaymentStatus}
                  onChange={(e) =>
                    setPosPaymentStatus(e.target.value as PosTransaction['status'])
                  }
                  className="px-2.5 py-2 rounded-xl bg-[#c1ebdf]/45 border border-[#3f665c]/30 text-[#00201a] text-xs font-semibold focus:outline-none"
                >
                  <option value="LUNAS">LUNAS</option>
                  <option value="BELUM BAYAR">BELUM BAYAR</option>
                  <option value="BELUM LUNAS">BELUM LUNAS</option>
                </select>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[#dac0c5]/30">
                <div>
                  <span className="text-[11px] text-[#544246] block">Total Tagihan</span>
                  <span className="font-headline text-xl font-bold text-[#9d3c5e] tabular-nums">
                    {formatRupiah(posTotal)}
                  </span>
                </div>
                <button
                  type="button"
                  disabled={posCart.length === 0}
                  onClick={handleCompletePosSale}
                  className="px-5 py-2.5 rounded-full bg-[#9d3c5e] hover:bg-[#85304e] text-white text-xs font-semibold shadow-xs disabled:opacity-45 cursor-pointer transition-colors"
                >
                  Proses Pembayaran
                </button>
              </div>
            </div>
          </div>

          {/* Right: Riwayat Transaksi (7 cols) */}
          <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-[#dac0c5]/40 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-headline text-xl font-bold text-[#1c1c18]">
                  Riwayat Transaksi
                </h2>
                <p className="text-xs text-[#544246] mt-0.5">
                  Pantau status pembayaran dan cetak struk transaksi klinik.
                </p>
              </div>
              <button
                type="button"
                onClick={handleExportTransactions}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#9d3c5e] hover:bg-[#85304e] text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export</span>
              </button>
            </div>

            {/* Search + Period Dropdown */}
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="flex-1 relative">
                <Search className="w-4 h-4 text-[#877276] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={txSearch}
                  onChange={(e) => setTxSearch(e.target.value)}
                  placeholder="Cari ID atau nama pelanggan..."
                  className="w-full min-h-[40px] pl-11 pr-4 py-2 rounded-full bg-[#fdf9f3] border border-[#dac0c5]/60 text-xs text-[#1c1c18] placeholder:text-[#877276] focus:bg-white focus:outline-none focus:border-[#9d3c5e]"
                />
              </div>

              <div className="relative sm:w-44 shrink-0">
                <select
                  aria-label="Pilih periode transaksi"
                  value={txPeriodFilter}
                  onChange={(e) =>
                    setTxPeriodFilter(e.target.value as 'HARIAN' | 'MINGGUAN' | 'BULANAN')
                  }
                  className="w-full min-h-[40px] px-4 py-2 rounded-full border-2 border-dashed border-[#3f665c]/45 bg-[#c1ebdf]/15 text-xs font-bold text-[#3f665c] appearance-none focus:outline-none focus:border-[#3f665c] cursor-pointer"
                >
                  <option value="HARIAN">HARIAN</option>
                  <option value="MINGGUAN">MINGGUAN</option>
                  <option value="BULANAN">BULANAN</option>
                </select>
                <ChevronDown className="w-4 h-4 text-[#3f665c] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {/* Status Filter Pills */}
            <div className="flex flex-wrap items-center gap-2">
              {(['LUNAS', 'BELUM BAYAR', 'BELUM LUNAS', 'BATAL'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setTxStatusFilter(status)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    txStatusFilter === status
                      ? 'bg-[#9d3c5e] text-white shadow-xs'
                      : 'bg-[#f7f3ed] text-[#1c1c18] border border-[#dac0c5]/50 hover:border-[#9d3c5e]'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>

            {/* Transaction List */}
            <div className="space-y-3">
              {filteredTransactions.length === 0 ? (
                <div className="bg-[#fdf9f3] rounded-2xl p-8 text-center border border-[#dac0c5]/40">
                  <FileText className="w-8 h-8 text-[#877276] mx-auto mb-2" />
                  <p className="text-xs font-semibold text-[#1c1c18]">
                    Tidak ada transaksi pada filter {txStatusFilter}
                  </p>
                </div>
              ) : (
                filteredTransactions.map((tx) => {
                  const statusPillClass =
                    tx.status === 'LUNAS'
                      ? 'bg-[#c1ebdf]/65 text-[#00201a]'
                      : tx.status === 'BELUM BAYAR'
                      ? 'bg-amber-100 text-amber-800'
                      : tx.status === 'BELUM LUNAS'
                      ? 'bg-[#ffd9e1]/70 text-[#5f082f]'
                      : 'bg-[#ffdad6] text-[#93000a]';

                  return (
                    <article
                      key={tx.id}
                      className="bg-[#fdf9f3]/70 hover:bg-white rounded-2xl p-4 border border-[#dac0c5]/40 transition-colors flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="relative w-11 h-11 rounded-full bg-[#c1ebdf]/60 text-[#3f665c] flex items-center justify-center shrink-0">
                          <FileText className="w-5 h-5" />
                          <span
                            className="absolute top-0.5 right-0.5 w-2.5 h-2.5 rounded-full bg-[#3f665c] border-2 border-white"
                            aria-hidden="true"
                          />
                        </div>

                        <div className="min-w-0">
                          <h3 className="text-sm font-bold text-[#1c1c18] truncate">
                            {tx.customerName}
                          </h3>
                          <p className="text-[11px] text-[#544246] tabular-nums truncate mt-0.5">
                            {tx.id.slice(0, 9)}... •{' '}
                            <span className="font-bold text-[#3f665c]">{tx.receiptNo}</span> •{' '}
                            {tx.time} · {tx.paymentMethod}
                          </p>
                        </div>
                      </div>

                      <div className="text-right shrink-0 flex items-center gap-3">
                        <div>
                          <p className="font-headline text-sm font-bold text-[#1c1c18] tabular-nums">
                            {formatRupiah(tx.total)}
                          </p>
                          <span
                            className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${statusPillClass}`}
                          >
                            • {tx.status}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setReceiptPreviewTx(tx)}
                          aria-label={`Cetak struk ${tx.receiptNo}`}
                          className="w-8 h-8 rounded-full bg-white border border-[#dac0c5]/50 hover:border-[#9d3c5e] text-[#544246] hover:text-[#9d3c5e] flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <Printer className="w-4 h-4" />
                        </button>
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </div>
        </section>
      </main>

      {/* ================================================================= */}
      {/* MODAL: UBAH INFORMASI PRODUK                                      */}
      {/* ================================================================= */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c1c18]/55 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full border border-[#dac0c5]/50 shadow-2xl overflow-hidden my-6">
            <div className="px-6 py-4 bg-[#f7f3ed] border-b border-[#dac0c5]/40 flex items-center justify-between">
              <h2 className="font-headline text-lg font-bold text-[#1c1c18]">
                Ubah Informasi Produk
              </h2>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                aria-label="Tutup modal edit produk"
                className="w-8 h-8 rounded-full bg-white border border-[#dac0c5]/50 flex items-center justify-center text-[#544246] hover:text-[#9d3c5e] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEditProduct} className="p-6 space-y-4 text-xs">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-semibold text-[#1c1c18]">Foto Produk</span>
                  <span className="text-[11px] text-[#877276]">
                    Opsional • JPG, PNG, WebP (maks 5MB)
                  </span>
                </div>
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const file = e.dataTransfer.files?.[0];
                    if (file) handlePhotoUpload(file);
                  }}
                  className="border-2 border-dashed border-[#3f665c]/45 bg-[#fdf9f3] rounded-2xl p-4 text-center space-y-2"
                >
                  {editForm.image ? (
                    <img
                      src={editForm.image}
                      alt="Pratinjau foto produk"
                      className="w-16 h-16 rounded-xl object-cover mx-auto border border-[#dac0c5]"
                    />
                  ) : (
                    <UploadCloud className="w-8 h-8 text-[#3f665c] mx-auto" />
                  )}
                  <p className="font-semibold text-[#1c1c18]">
                    Pilih atau Seret Foto Produk ke Sini
                  </p>
                  <p className="text-[11px] text-[#877276]">
                    Format yang didukung: JPG, PNG, WebP (maks. 5MB)
                  </p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handlePhotoUpload(file);
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-4 py-1.5 rounded-full border border-[#3f665c] text-[#3f665c] hover:bg-[#c1ebdf]/30 font-semibold transition-colors cursor-pointer"
                  >
                    Pilih Foto
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#1c1c18] mb-1">
                  Nama Produk <span className="text-[#ba1a1a]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={editForm.name}
                  onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#fdf9f3] border border-[#dac0c5] text-[#1c1c18] focus:bg-white focus:outline-none focus:border-[#9d3c5e]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#1c1c18] mb-1">
                  SKU (Kode Produk / Barcode) <span className="text-[#ba1a1a]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={editForm.sku}
                  onChange={(e) => setEditForm((f) => ({ ...f, sku: e.target.value }))}
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#fdf9f3] border border-[#dac0c5] text-[#1c1c18] tabular-nums focus:bg-white focus:outline-none focus:border-[#9d3c5e]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#1c1c18] mb-1">
                    Harga Jual (Rp) <span className="text-[#ba1a1a]">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={editForm.price}
                    onChange={(e) => setEditForm((f) => ({ ...f, price: e.target.value }))}
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#fdf9f3] border border-[#dac0c5] text-[#1c1c18] tabular-nums focus:bg-white focus:outline-none focus:border-[#9d3c5e]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#1c1c18] mb-1">
                    Kategori
                  </label>
                  <select
                    value={editForm.category}
                    onChange={(e) =>
                      setEditForm((f) => ({ ...f, category: e.target.value as PosCategory }))
                    }
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#fdf9f3] border border-[#dac0c5] text-[#1c1c18] focus:bg-white focus:outline-none focus:border-[#9d3c5e]"
                  >
                    {POS_CATEGORY_CONFIG.map((c) => (
                      <option key={c.name} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#1c1c18] mb-1">
                    Stok Produk <span className="text-[#ba1a1a]">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={editForm.stock}
                    onChange={(e) => setEditForm((f) => ({ ...f, stock: e.target.value }))}
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#fdf9f3] border border-[#dac0c5] text-[#1c1c18] tabular-nums focus:bg-white focus:outline-none focus:border-[#9d3c5e]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#1c1c18] mb-1">
                    Kapasitas Maksimal
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={editForm.maxCapacity}
                    onChange={(e) => setEditForm((f) => ({ ...f, maxCapacity: e.target.value }))}
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#fdf9f3] border border-[#dac0c5] text-[#1c1c18] tabular-nums focus:bg-white focus:outline-none focus:border-[#9d3c5e]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full min-h-[44px] py-3 rounded-full bg-[#9d3c5e] hover:bg-[#85304e] text-white font-semibold shadow-sm transition-colors cursor-pointer mt-2"
              >
                Simpan Perubahan
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* MODAL: UBAH STOK CEPAT                                            */}
      {/* ================================================================= */}
      {stockEditProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c1c18]/55 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full border border-[#dac0c5]/50 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 bg-[#f7f3ed] border-b border-[#dac0c5]/40 flex items-center justify-between">
              <h2 className="font-headline text-base font-bold text-[#1c1c18]">
                Ubah Stok Cepat
              </h2>
              <button
                type="button"
                onClick={() => setStockEditProduct(null)}
                className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-[#544246] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveQuickStock} className="p-5 space-y-4 text-xs">
              <div>
                <p className="font-bold text-[#1c1c18] text-sm">{stockEditProduct.name}</p>
                <p className="text-[#544246] tabular-nums">
                  Stok saat ini: <strong>{stockEditProduct.stock} Pcs</strong>
                </p>
              </div>
              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setStockDeltaInput((d) => d - 5)}
                  className="px-3 py-2 rounded-full bg-[#f7f3ed] font-bold text-[#544246] cursor-pointer"
                >
                  -5
                </button>
                <input
                  type="number"
                  value={stockDeltaInput}
                  onChange={(e) => setStockDeltaInput(Number(e.target.value) || 0)}
                  className="w-24 text-center py-2 rounded-xl border border-[#dac0c5] font-bold text-sm tabular-nums"
                />
                <button
                  type="button"
                  onClick={() => setStockDeltaInput((d) => d + 10)}
                  className="px-3 py-2 rounded-full bg-[#c1ebdf]/70 font-bold text-[#3f665c] cursor-pointer"
                >
                  +10
                </button>
              </div>
              <p className="text-center text-[#544246] tabular-nums">
                Stok akhir:{' '}
                <strong className="text-[#9d3c5e]">
                  {Math.max(0, stockEditProduct.stock + stockDeltaInput)} Pcs
                </strong>
              </p>
              <button
                type="submit"
                className="w-full py-2.5 rounded-full bg-[#9d3c5e] text-white font-semibold cursor-pointer"
              >
                Perbarui Stok
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* MODAL: AUDIT TRAIL                                                */}
      {/* ================================================================= */}
      {showAuditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c1c18]/55 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl max-w-md w-full border border-[#dac0c5]/50 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 bg-[#f7f3ed] border-b border-[#dac0c5]/40 flex items-center justify-between">
              <div>
                <h2 className="font-headline text-base font-bold text-[#1c1c18]">
                  Audit Trail Inventaris
                </h2>
                {auditFilterSku && (
                  <p className="text-[11px] text-[#9d3c5e] font-semibold">
                    Filter SKU: {auditFilterSku}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setShowAuditModal(false)}
                className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-[#544246] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 max-h-[65vh] overflow-y-auto space-y-3 text-xs">
              {auditLogs
                .filter((log) => !auditFilterSku || log.sku === auditFilterSku)
                .map((log) => (
                  <div
                    key={log.id}
                    className="p-3 rounded-2xl bg-[#fdf9f3] border border-[#dac0c5]/40 space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#9d3c5e]">{log.action}</span>
                      <span className="text-[10px] text-[#877276] tabular-nums">
                        {log.timestamp}
                      </span>
                    </div>
                    <p className="font-semibold text-[#1c1c18]">
                      {log.productName} ({log.sku})
                    </p>
                    <p className="text-[#544246]">{log.detail}</p>
                    <p className="text-[10px] text-[#3f665c] font-medium">Oleh: {log.actor}</p>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* MODAL: STRUK THERMAL TRANSAKSI                                    */}
      {/* ================================================================= */}
      {receiptPreviewTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c1c18]/55 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full border border-[#dac0c5]/50 shadow-2xl p-5 space-y-4">
            <div className="border-2 border-dashed border-[#dac0c5] rounded-2xl p-4 bg-[#fdf9f3] font-mono text-xs space-y-2.5">
              <div className="text-center border-b border-[#dac0c5] pb-2">
                <p className="font-bold text-sm text-[#9d3c5e]">SKINCAREKU CLINIC POS</p>
                <p className="text-[10px] text-[#544246]">
                  Struk {receiptPreviewTx.receiptNo} · {receiptPreviewTx.time}
                </p>
              </div>
              <div className="space-y-1 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-[#544246]">Pelanggan:</span>
                  <span className="font-bold">{receiptPreviewTx.customerName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#544246]">Metode:</span>
                  <span className="font-bold">{receiptPreviewTx.paymentMethod}</span>
                </div>
              </div>
              <div className="border-t border-b border-[#dac0c5] py-2 space-y-1">
                {receiptPreviewTx.items.map((it, idx) => (
                  <div key={idx} className="flex justify-between text-[11px]">
                    <span>
                      {it.name} ({it.qty}x)
                    </span>
                    <span className="font-bold tabular-nums">
                      {formatRupiah(it.price * it.qty)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between font-bold text-sm text-[#9d3c5e]">
                <span>TOTAL</span>
                <span className="tabular-nums">{formatRupiah(receiptPreviewTx.total)}</span>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  showToast(`Struk ${receiptPreviewTx.receiptNo} dikirim ke printer thermal.`);
                  setReceiptPreviewTx(null);
                }}
                className="flex-1 py-2.5 rounded-full bg-[#9d3c5e] text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Cetak Struk</span>
              </button>
              <button
                type="button"
                onClick={() => setReceiptPreviewTx(null)}
                className="px-4 py-2.5 rounded-full border border-[#dac0c5] text-[#544246] text-xs font-semibold cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
