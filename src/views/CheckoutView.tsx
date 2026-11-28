import React, { useState, useRef } from 'react';
import { ActiveScreen, CartItem, Order } from '../types';
import { formatRupiah } from '../data/mockData';

interface CheckoutViewProps {
  cart: CartItem[];
  onNavigate: (screen: ActiveScreen) => void;
  onClearCart: () => void;
  onOrderPlaced: (order: Order) => void;
  userName?: string;
  userPhone?: string;
}

export const CheckoutView: React.FC<CheckoutViewProps> = ({
  cart,
  onNavigate,
  onClearCart,
  onOrderPlaced,
  userName = '',
  userPhone = '',
}) => {
  const [shippingAddress, setShippingAddress] = useState({
    name: userName,
    phone: userPhone,
    street: '',
    city: '',
    province: '',
    postalCode: '',
    notes: '',
  });

  const [selectedCourier, setSelectedCourier] = useState<'jne' | 'jnt' | 'sicepat' | 'gosend'>('jnt');
  const [selectedPayment, setSelectedPayment] = useState<'qris' | 'bca' | 'mandiri' | 'cc' | 'cod'>('qris');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>({
    code: 'KULITSEHAT',
    discount: 20000,
  });
  const [couponError, setCouponError] = useState('');
  const [formErrors, setFormErrors] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const phoneInputRef = useRef<HTMLInputElement | null>(null);
  const streetInputRef = useRef<HTMLInputElement | null>(null);
  const cityInputRef = useRef<HTMLInputElement | null>(null);

  const couriers = [
    {
      id: 'jnt',
      name: 'J&T Express EZ',
      estimate: '1 - 2 hari kerja',
      price: 12000,
      badge: 'Reguler',
    },
    {
      id: 'jne',
      name: 'JNE Reguler',
      estimate: '2 - 3 hari kerja',
      price: 14000,
      badge: 'Reguler',
    },
    {
      id: 'sicepat',
      name: 'SiCepat BEST',
      estimate: '1 hari kerja',
      price: 18000,
      badge: 'Cepat',
    },
    {
      id: 'gosend',
      name: 'GoSend Instant',
      estimate: '2 - 4 jam (Jabodetabek)',
      price: 32000,
      badge: 'Instan',
    },
  ];

  const currentCourier = couriers.find((c) => c.id === selectedCourier) || couriers[0];

  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const shippingFee = subtotal > 200000 ? 0 : currentCourier.price;
  const discountAmount = appliedCoupon ? appliedCoupon.discount : 0;
  const insuranceFee = 1000;
  const totalPayment = Math.max(0, subtotal + shippingFee + insuranceFee - discountAmount);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError('');
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    if (code === 'KULITSEHAT') {
      setAppliedCoupon({ code: 'KULITSEHAT', discount: 20000 });
      setCouponInput('');
    } else if (code === 'GLOW50') {
      setAppliedCoupon({ code: 'GLOW50', discount: 50000 });
      setCouponInput('');
    } else if (code === 'BEBASONGKIR') {
      setAppliedCoupon({ code: 'BEBASONGKIR', discount: 15000 });
      setCouponInput('');
    } else {
      setCouponError('Kode voucher tidak ditemukan atau sudah tidak berlaku.');
    }
  };

  const handlePlaceOrder = () => {
    const missing: string[] = [];
    if (!shippingAddress.name.trim()) missing.push('Nama penerima wajib diisi.');
    if (!shippingAddress.phone.trim()) missing.push('Nomor handphone atau WhatsApp wajib diisi.');
    if (!shippingAddress.street.trim()) missing.push('Alamat lengkap wajib diisi.');
    if (!shippingAddress.city.trim()) missing.push('Kota atau kabupaten wajib diisi.');

    if (missing.length > 0) {
      setFormErrors(missing);
      if (!shippingAddress.name.trim()) nameInputRef.current?.focus();
      else if (!shippingAddress.phone.trim()) phoneInputRef.current?.focus();
      else if (!shippingAddress.street.trim()) streetInputRef.current?.focus();
      else if (!shippingAddress.city.trim()) cityInputRef.current?.focus();
      return;
    }

    setFormErrors([]);
    setIsProcessing(true);

    setTimeout(() => {
      const orderId = `SKN-${new Date().getFullYear()}${(new Date().getMonth() + 1)
        .toString()
        .padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`;
      const now = new Date();
      const dateStr = now.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
      const timeStr =
        now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB';

      const paymentMethodLabels: Record<string, string> = {
        qris: 'QRIS',
        bca: 'BCA Virtual Account',
        mandiri: 'Mandiri / BRI / BNI VA',
        cc: 'Kartu Kredit / Debit',
        cod: 'Bayar di Tempat (COD)',
      };

      const cityProvince = [shippingAddress.city.trim(), shippingAddress.province.trim()]
        .filter(Boolean)
        .join(', ');

      const newOrder: Order = {
        id: orderId,
        date: dateStr,
        time: timeStr,
        customerName: shippingAddress.name.trim(),
        location: cityProvince || '-',
        phone: shippingAddress.phone.trim(),
        itemsSummary: cart.map((i) => `${i.product.name} (x${i.quantity})`).join(', '),
        itemCount: cart.reduce((acc, i) => acc + i.quantity, 0),
        items: cart.map((item) => ({
          productId: item.product.id,
          name: item.product.name,
          size: item.product.size,
          price: item.product.price,
          quantity: item.quantity,
          image: item.product.image,
        })),
        total: totalPayment,
        paymentMethod: paymentMethodLabels[selectedPayment] || 'QRIS',
        paymentStatus: selectedPayment === 'cod' ? 'Menunggu' : 'Lunas',
        orderStatus: 'Perlu Dikirim',
        courier: currentCourier.name,
        serviceType: currentCourier.badge,
        trackingNo: `EXP-${Math.floor(1000000000 + Math.random() * 9000000000)}`,
        shippingAddress: [
          shippingAddress.street.trim(),
          shippingAddress.city.trim(),
          shippingAddress.province.trim(),
          shippingAddress.postalCode.trim(),
        ]
          .filter(Boolean)
          .join(', '),
        courierNotes: shippingAddress.notes.trim() || undefined,
        thumbnail:
          cart[0]?.product.image ||
          'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=600&q=80',
      };

      onOrderPlaced(newOrder);
      setConfirmedOrder(newOrder);
      setIsProcessing(false);
      onClearCart();
    }, 800);
  };

  if (confirmedOrder) {
    return (
      <div className="bg-[#fdf9f3] min-h-screen py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto bg-white rounded-2xl p-6 sm:p-10 border border-[#dac0c5]/60 text-center">
          <div className="w-16 h-16 rounded-xl bg-[#c1ebdf] text-[#00201a] flex items-center justify-center mx-auto mb-5">
            <span className="material-symbols-outlined text-3xl" aria-hidden="true">
              check_circle
            </span>
          </div>

          <h1 className="font-headline text-2xl sm:text-3xl font-bold text-[#1c1c18] mb-2">
            Pesanan dicatat, {confirmedOrder.customerName}
          </h1>
          <p className="text-sm text-[#544246] mb-6 max-w-md mx-auto leading-relaxed">
            Simulasi checkout selesai dan rincian pesanan sudah tersimpan di daftar pesanan aplikasi.
          </p>

          <div className="bg-[#f7f3ed] rounded-xl p-5 mb-6 border border-[#dac0c5]/40 text-left space-y-3 text-sm">
            <div className="flex justify-between items-center border-b border-[#dac0c5]/30 pb-2.5">
              <span className="text-[#6b585c]">Nomor Pesanan</span>
              <span className="font-bold text-[#9d3c5e] tabular-nums">{confirmedOrder.id}</span>
            </div>
            <div className="flex justify-between items-center border-b border-[#dac0c5]/30 pb-2.5">
              <span className="text-[#6b585c]">Nomor Resi Simulasi</span>
              <span className="font-semibold text-[#1c1c18] tabular-nums">
                {confirmedOrder.trackingNo}
              </span>
            </div>
            <div className="flex justify-between items-center border-b border-[#dac0c5]/30 pb-2.5">
              <span className="text-[#6b585c]">Kurir</span>
              <span className="font-semibold text-[#1c1c18]">
                {confirmedOrder.courier} ({currentCourier.estimate})
              </span>
            </div>
            <div className="flex justify-between items-center border-b border-[#dac0c5]/30 pb-2.5">
              <span className="text-[#6b585c]">Metode Pembayaran</span>
              <span className="font-semibold text-[#1c1c18]">{confirmedOrder.paymentMethod}</span>
            </div>
            <div className="flex justify-between items-center pt-1">
              <span className="font-bold text-[#1c1c18]">Total Pembayaran</span>
              <span className="font-headline font-bold text-lg text-[#9d3c5e] tabular-nums">
                {formatRupiah(confirmedOrder.total)}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="min-h-[44px] px-6 py-3 rounded-full border border-[#dac0c5] text-[#544246] text-xs font-semibold hover:bg-[#f7f3ed] transition-colors"
            >
              Kembali ke Beranda
            </button>
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="min-h-[44px] px-6 py-3 rounded-full bg-[#9d3c5e] text-white text-xs font-semibold hover:bg-[#85304e] transition-colors inline-flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-base" aria-hidden="true">
                dashboard
              </span>
              <span>Buka Portal Staf</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="bg-[#fdf9f3] min-h-screen py-16 px-4">
        <div className="max-w-md mx-auto bg-white rounded-2xl p-8 border border-[#dac0c5]/60 text-center space-y-4">
          <div className="w-14 h-14 rounded-xl bg-[#f7f3ed] text-[#6b585c] flex items-center justify-center mx-auto border border-[#dac0c5]/40">
            <span className="material-symbols-outlined text-3xl" aria-hidden="true">
              shopping_cart
            </span>
          </div>
          <h1 className="font-headline text-2xl font-bold text-[#1c1c18]">
            Keranjang Anda masih kosong
          </h1>
          <p className="text-sm text-[#544246] leading-relaxed">
            Tambahkan produk dari katalog terlebih dahulu atau ikuti Cek Kebutuhan Kulitmu untuk melihat rekomendasi yang sesuai.
          </p>
          <div className="flex flex-col gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('catalog')}
              className="w-full min-h-[44px] py-3 rounded-full bg-[#9d3c5e] hover:bg-[#85304e] text-white font-semibold text-xs transition-colors"
            >
              Buka Katalog Produk
            </button>
            <button
              type="button"
              onClick={() => onNavigate('quiz')}
              className="w-full min-h-[44px] py-3 rounded-full border border-[#3f665c] text-[#3f665c] font-semibold text-xs hover:bg-[#c1ebdf]/30 transition-colors"
            >
              Cek Kebutuhan Kulitmu
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#fdf9f3] min-h-screen pb-20">
      {/* Top Step Bar */}
      <div className="bg-white border-b border-[#dac0c5]/50 py-3.5 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('catalog')}
              className="min-h-[40px] flex items-center gap-1.5 text-xs font-semibold text-[#544246] hover:text-[#9d3c5e] transition-colors"
            >
              <span className="material-symbols-outlined text-base" aria-hidden="true">
                arrow_back
              </span>
              <span>Kembali ke Katalog</span>
            </button>
            <span className="text-[#dac0c5]" aria-hidden="true">|</span>
            <span className="text-xs font-medium text-[#3f665c]">Simulasi Checkout Pesanan</span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 text-xs">
            <span className="text-[#6b585c]">1. Keranjang</span>
            <span className="text-[#dac0c5]" aria-hidden="true">/</span>
            <span className="text-[#9d3c5e] font-bold">2. Pengiriman &amp; Pembayaran</span>
            <span className="text-[#dac0c5]" aria-hidden="true">/</span>
            <span className="text-[#6b585c]">3. Konfirmasi</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <h1 className="font-headline text-2xl sm:text-3xl font-bold text-[#1c1c18] mb-6">
          Pengiriman dan Pembayaran
        </h1>

        {formErrors.length > 0 && (
          <div
            role="alert"
            className="mb-6 p-4 rounded-xl bg-[#ffdad6]/70 border border-[#ba1a1a]/30 text-[#93000a] text-xs space-y-1"
          >
            <p className="font-bold">Lengkapi data pengiriman berikut sebelum melanjutkan:</p>
            <ul className="list-disc pl-5 space-y-0.5">
              {formErrors.map((err) => (
                <li key={err}>{err}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Address, Courier, Payment, Items */}
          <div className="lg:col-span-7 space-y-6">
            {/* Section 1: Shipping Address */}
            <section className="bg-white rounded-2xl p-6 border border-[#dac0c5]/60">
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#dac0c5]/30">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#9d3c5e]" aria-hidden="true">
                    location_on
                  </span>
                  <h2 className="font-headline font-bold text-[#1c1c18] text-base">
                    Alamat Pengiriman
                  </h2>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label htmlFor="ship-name" className="block text-[#544246] font-semibold mb-1.5">
                    Nama Penerima <span className="text-[#ba1a1a]">*</span>
                  </label>
                  <input
                    ref={nameInputRef}
                    id="ship-name"
                    type="text"
                    required
                    value={shippingAddress.name}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, name: e.target.value })}
                    placeholder="Nama lengkap penerima"
                    aria-invalid={formErrors.some((e) => e.includes('Nama'))}
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#fdf9f3]/60 border border-[#dac0c5] text-[#1c1c18] placeholder:text-[#6b585c] focus:bg-white focus:border-[#9d3c5e]"
                  />
                </div>
                <div>
                  <label htmlFor="ship-phone" className="block text-[#544246] font-semibold mb-1.5">
                    Nomor HP / WhatsApp <span className="text-[#ba1a1a]">*</span>
                  </label>
                  <input
                    ref={phoneInputRef}
                    id="ship-phone"
                    type="tel"
                    required
                    value={shippingAddress.phone}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, phone: e.target.value })}
                    placeholder="08xx-xxxx-xxxx"
                    aria-invalid={formErrors.some((e) => e.includes('handphone'))}
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#fdf9f3]/60 border border-[#dac0c5] text-[#1c1c18] placeholder:text-[#6b585c] focus:bg-white focus:border-[#9d3c5e]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="ship-street" className="block text-[#544246] font-semibold mb-1.5">
                    Alamat Lengkap <span className="text-[#ba1a1a]">*</span>
                  </label>
                  <input
                    ref={streetInputRef}
                    id="ship-street"
                    type="text"
                    required
                    value={shippingAddress.street}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, street: e.target.value })}
                    placeholder="Nama jalan, nomor rumah, RT/RW, kelurahan"
                    aria-invalid={formErrors.some((e) => e.includes('Alamat'))}
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#fdf9f3]/60 border border-[#dac0c5] text-[#1c1c18] placeholder:text-[#6b585c] focus:bg-white focus:border-[#9d3c5e]"
                  />
                </div>
                <div>
                  <label htmlFor="ship-city" className="block text-[#544246] font-semibold mb-1.5">
                    Kota / Kabupaten <span className="text-[#ba1a1a]">*</span>
                  </label>
                  <input
                    ref={cityInputRef}
                    id="ship-city"
                    type="text"
                    required
                    value={shippingAddress.city}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                    placeholder="Contoh: Bandung"
                    aria-invalid={formErrors.some((e) => e.includes('Kota'))}
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#fdf9f3]/60 border border-[#dac0c5] text-[#1c1c18] placeholder:text-[#6b585c] focus:bg-white focus:border-[#9d3c5e]"
                  />
                </div>
                <div>
                  <label htmlFor="ship-postal" className="block text-[#544246] font-semibold mb-1.5">
                    Kode Pos
                  </label>
                  <input
                    id="ship-postal"
                    type="text"
                    value={shippingAddress.postalCode}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, postalCode: e.target.value })}
                    placeholder="Contoh: 40135"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#fdf9f3]/60 border border-[#dac0c5] text-[#1c1c18] placeholder:text-[#6b585c] focus:bg-white focus:border-[#9d3c5e]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="ship-notes" className="block text-[#544246] font-semibold mb-1.5">
                    Catatan untuk Kurir (Opsional)
                  </label>
                  <input
                    id="ship-notes"
                    type="text"
                    value={shippingAddress.notes}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, notes: e.target.value })}
                    placeholder="Contoh: Titipkan di resepsionis jika tidak ada di rumah"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#fdf9f3]/60 border border-[#dac0c5] text-[#1c1c18] placeholder:text-[#6b585c] focus:bg-white focus:border-[#9d3c5e]"
                  />
                </div>
              </div>
            </section>

            {/* Section 2: Courier */}
            <section className="bg-white rounded-2xl p-6 border border-[#dac0c5]/60">
              <div className="flex items-center gap-2 mb-4 pb-3 border-b border-[#dac0c5]/30">
                <span className="material-symbols-outlined text-[#9d3c5e]" aria-hidden="true">
                  local_shipping
                </span>
                <h2 className="font-headline font-bold text-[#1c1c18] text-base">Pilihan Kurir</h2>
              </div>

              <div className="space-y-2.5">
                {couriers.map((courier) => {
                  const isSelected = selectedCourier === courier.id;
                  const isFree = subtotal > 200000;
                  return (
                    <label
                      key={courier.id}
                      className={`flex items-center justify-between p-3.5 rounded-xl border transition-colors min-h-[56px] ${
                        isSelected
                          ? 'border-[#9d3c5e] bg-[#ffd9e1]/20'
                          : 'border-[#dac0c5]/60 hover:border-[#9d3c5e]/60'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="courier"
                          checked={isSelected}
                          onChange={() => setSelectedCourier(courier.id as typeof selectedCourier)}
                          className="w-4 h-4 text-[#9d3c5e] focus:ring-[#9d3c5e]"
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-xs text-[#1c1c18]">{courier.name}</span>
                            <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#f7f3ed] text-[#544246]">
                              {courier.badge}
                            </span>
                          </div>
                          <span className="text-[11px] text-[#6b585c]">Estimasi tiba: {courier.estimate}</span>
                        </div>
                      </div>

                      <div className="text-right tabular-nums">
                        {isFree ? (
                          <div className="flex items-center gap-1.5">
                            <span className="line-through text-[11px] text-[#6b585c]">
                              {formatRupiah(courier.price)}
                            </span>
                            <span className="font-bold text-xs text-[#3f665c]">Gratis</span>
                          </div>
                        ) : (
                          <span className="font-bold text-xs text-[#1c1c18]">
                            {formatRupiah(courier.price)}
                          </span>
                        )}
                      </div>
                    </label>
                  );
                })}
              </div>
            </section>

            {/* Section 3: Payment */}
            <section className="bg-white rounded-2xl p-6 border border-[#dac0c5]/60">
              <div className="flex items-center gap-2 mb-4 pb-3 border-b border-[#dac0c5]/30">
                <span className="material-symbols-outlined text-[#9d3c5e]" aria-hidden="true">
                  account_balance_wallet
                </span>
                <h2 className="font-headline font-bold text-[#1c1c18] text-base">Metode Pembayaran</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    id: 'qris',
                    title: 'QRIS',
                    subtitle: 'GoPay, OVO, ShopeePay, BCA, Livin',
                  },
                  {
                    id: 'bca',
                    title: 'BCA Virtual Account',
                    subtitle: 'Verifikasi otomatis virtual account',
                  },
                  {
                    id: 'mandiri',
                    title: 'Mandiri / BRI / BNI VA',
                    subtitle: 'Transfer antar bank dan ATM',
                  },
                  {
                    id: 'cc',
                    title: 'Kartu Kredit / Debit',
                    subtitle: 'Visa, Mastercard, JCB',
                  },
                  {
                    id: 'cod',
                    title: 'Bayar di Tempat (COD)',
                    subtitle: 'Bayar tunai ke kurir saat paket diterima (maks. Rp 1.000.000)',
                    fullWidth: true,
                  },
                ].map((method) => {
                  const isSelected = selectedPayment === method.id;
                  return (
                    <label
                      key={method.id}
                      className={`p-3.5 rounded-xl border transition-colors flex items-start gap-3 ${
                        method.fullWidth ? 'sm:col-span-2' : ''
                      } ${
                        isSelected
                          ? 'border-[#9d3c5e] bg-[#ffd9e1]/20'
                          : 'border-[#dac0c5]/60 hover:border-[#9d3c5e]/60'
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment"
                        checked={isSelected}
                        onChange={() => setSelectedPayment(method.id as typeof selectedPayment)}
                        className="w-4 h-4 text-[#9d3c5e] focus:ring-[#9d3c5e] mt-0.5"
                      />
                      <div>
                        <span className="font-bold text-xs text-[#1c1c18] block">{method.title}</span>
                        <span className="text-[11px] text-[#6b585c] block mt-0.5">{method.subtitle}</span>
                      </div>
                    </label>
                  );
                })}
              </div>
            </section>

            {/* Section 4: Order Items */}
            <section className="bg-white rounded-2xl p-6 border border-[#dac0c5]/60">
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#dac0c5]/30">
                <h2 className="font-headline font-bold text-[#1c1c18] text-base">
                  Rincian Produk ({cart.length})
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigate('catalog')}
                  className="min-h-[36px] text-xs font-semibold text-[#9d3c5e] hover:underline"
                >
                  Tambah Produk Lain
                </button>
              </div>

              <div className="divide-y divide-[#dac0c5]/30">
                {cart.map((item) => (
                  <div key={item.product.id} className="py-3 flex items-center gap-3.5">
                    <img
                      src={item.product.image}
                      alt={item.product.name}
                      width={56}
                      height={56}
                      className="w-14 h-14 object-cover rounded-lg border border-[#dac0c5]/40 bg-[#f7f3ed] shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="text-xs font-bold text-[#1c1c18] line-clamp-1">{item.product.name}</h3>
                      <div className="flex items-center gap-2 mt-0.5 text-[11px] text-[#544246]">
                        <span>Ukuran: {item.product.size}</span>
                        <span aria-hidden="true">•</span>
                        <span className="font-semibold">Jumlah: {item.quantity}</span>
                      </div>
                      <span className="text-[11px] text-[#6b585c]">{item.product.bpomNo}</span>
                    </div>
                    <div className="text-right tabular-nums">
                      <span className="font-bold text-xs text-[#1c1c18] block">
                        {formatRupiah(item.product.price * item.quantity)}
                      </span>
                      {item.quantity > 1 && (
                        <span className="text-[11px] text-[#6b585c]">
                          @{formatRupiah(item.product.price)}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Right Column: Payment Summary */}
          <aside className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="bg-white rounded-2xl p-6 border border-[#dac0c5]/60">
              <h2 className="font-headline text-lg font-bold text-[#1c1c18] mb-5 pb-3 border-b border-[#dac0c5]/30">
                Ringkasan Pembayaran
              </h2>

              <div className="mb-5 pb-5 border-b border-[#dac0c5]/30">
                <form onSubmit={handleApplyCoupon} className="flex gap-2 mb-2">
                  <div className="relative flex-1">
                    <label htmlFor="checkout-coupon-input" className="sr-only">
                      Kode voucher promo
                    </label>
                    <input
                      id="checkout-coupon-input"
                      type="text"
                      placeholder="Kode voucher (misal: KULITSEHAT)"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-[#dac0c5] text-xs font-semibold uppercase placeholder:normal-case placeholder:font-normal focus:border-[#9d3c5e]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="min-h-[44px] px-4 py-2 rounded-lg bg-[#1c1c18] hover:bg-[#31302d] text-white text-xs font-semibold transition-colors"
                  >
                    Pakai
                  </button>
                </form>

                {appliedCoupon && (
                  <div className="flex items-center justify-between bg-[#f7f3ed] p-2.5 rounded-lg border border-[#3f665c]/30 text-xs text-[#3f665c]">
                    <div className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-sm" aria-hidden="true">
                        check_circle
                      </span>
                      <span className="font-bold">Voucher: {appliedCoupon.code}</span>
                      <span className="tabular-nums">(-{formatRupiah(appliedCoupon.discount)})</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setAppliedCoupon(null)}
                      aria-label="Hapus voucher"
                      className="min-w-[32px] min-h-[32px] flex items-center justify-center rounded text-[#6b585c] hover:text-[#ba1a1a]"
                    >
                      <span className="material-symbols-outlined text-base" aria-hidden="true">
                        close
                      </span>
                    </button>
                  </div>
                )}

                {couponError && (
                  <p role="alert" className="text-xs text-[#ba1a1a] mt-1.5">
                    {couponError}
                  </p>
                )}
              </div>

              <div className="space-y-2.5 text-xs mb-6">
                <div className="flex justify-between text-[#544246]">
                  <span>Subtotal ({cart.reduce((a, b) => a + b.quantity, 0)} produk)</span>
                  <span className="font-semibold text-[#1c1c18] tabular-nums">{formatRupiah(subtotal)}</span>
                </div>
                <div className="flex justify-between text-[#544246]">
                  <span>Pengiriman ({currentCourier.name})</span>
                  <span className="font-semibold text-[#1c1c18] tabular-nums">
                    {subtotal > 200000 ? (
                      <span className="text-[#3f665c] font-bold">Gratis (&gt; Rp 200.000)</span>
                    ) : (
                      formatRupiah(shippingFee)
                    )}
                  </span>
                </div>
                {appliedCoupon && (
                  <div className="flex justify-between text-[#9d3c5e] font-semibold">
                    <span>Potongan Voucher ({appliedCoupon.code})</span>
                    <span className="tabular-nums">-{formatRupiah(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#544246]">
                  <span>Biaya Perlindungan Paket</span>
                  <span className="font-semibold text-[#1c1c18] tabular-nums">{formatRupiah(insuranceFee)}</span>
                </div>

                <div className="pt-4 border-t border-[#dac0c5]/40 flex justify-between items-baseline">
                  <span className="text-sm font-bold text-[#1c1c18]">Total Pembayaran</span>
                  <span className="font-headline text-2xl font-bold text-[#9d3c5e] tabular-nums">
                    {formatRupiah(totalPayment)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handlePlaceOrder}
                disabled={isProcessing}
                className="w-full min-h-[48px] py-3.5 rounded-full bg-[#9d3c5e] hover:bg-[#85304e] text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-65"
              >
                {isProcessing ? (
                  <>
                    <span
                      className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"
                      aria-hidden="true"
                    />
                    <span>Mencatat pesanan...</span>
                  </>
                ) : (
                  <span>Buat Pesanan ({formatRupiah(totalPayment)})</span>
                )}
              </button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};
