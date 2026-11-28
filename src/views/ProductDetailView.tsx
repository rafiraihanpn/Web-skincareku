import React, { useState, useEffect } from 'react';
import { Product, ActiveScreen } from '../types';
import { formatRupiah, PRODUCTS } from '../data/mockData';

interface ProductDetailViewProps {
  product: Product;
  onNavigate: (screen: ActiveScreen) => void;
  onAddToCart: (product: Product, quantity?: number) => void;
  onBuyNow: (product: Product, quantity?: number) => void;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onSelectProduct: (product: Product) => void;
}

export const ProductDetailView: React.FC<ProductDetailViewProps> = ({
  product,
  onNavigate,
  onAddToCart,
  onBuyNow,
  isWishlisted,
  onToggleWishlist,
  onSelectProduct,
}) => {
  const gallery =
    product.galleryImages && product.galleryImages.length > 0
      ? product.galleryImages
      : [product.image];
  const [selectedImage, setSelectedImage] = useState(gallery[0]);

  const sizeOptions = [
    { label: 'Travel Size', volume: '15ml', priceMultiplier: 0.65 },
  ];
  const [selectedSizeIndex] = useState(0);

  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'cara-pakai' | 'informasi' | 'ingredients' | 'klaim'>('cara-pakai');

  useEffect(() => {
    setSelectedImage(gallery[0]);
    setQuantity(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [product.id]);

  const currentPrice = Math.round(product.price * (sizeOptions[selectedSizeIndex]?.priceMultiplier || 0.65));
  const currentOriginalPrice = product.originalPrice
    ? Math.round(product.originalPrice * (sizeOptions[selectedSizeIndex]?.priceMultiplier || 0.65))
    : Math.round(currentPrice * 1.25);

  const usage = product.usageInstructions || {
    timing:
      product.amOrPm === 'both'
        ? 'Pagi dan malam hari'
        : product.amOrPm === 'pm'
        ? 'Malam hari'
        : 'Pagi hari',
    frequency: 'Digunakan setiap hari setelah mencuci wajah',
    steps: [
      'Bersihkan wajah terlebih dahulu dengan sabun pembersih yang lembut.',
      'Ambil 2 sampai 3 tetes atau secukupnya lalu ratakan pada wajah dan leher.',
      'Tepuk perlahan hingga produk menyerap sebelum memakai produk berikutnya.',
      'Lanjutkan dengan pelembap, lalu gunakan sunscreen pada pagi atau siang hari.',
    ],
    tips: 'Bagi pemilik kulit sensitif, coba oleskan sedikit di area rahang atau belakang telinga terlebih dahulu selama 24 jam sebelum pemakaian penuh.',
  };

  const productInfo = product.productInfo || {
    texture: 'Cair-gel ringan, mudah meresap tanpa rasa lengket',
    phLevel: 'pH 5.2 - 5.8 sesuai keseimbangan alami kulit',
    suitableFor: product.skinType || 'Sesuai kebutuhan tipe kulit di keterangan produk',
    activeIngredientsDetails: [
      {
        name: 'Kandungan Aktif Utama',
        percentage: '',
        role: product.concern,
        benefit: product.activeIngredients,
      },
      {
        name: 'Fokus Manfaat',
        percentage: '',
        role: 'Perawatan Harian',
        benefit: product.clinicalRationale || product.description,
      },
    ],
  };

  const ingredientsList =
    product.ingredientsList ||
    `Bahan aktif utama: ${product.activeIngredients}. Untuk daftar komposisi INCI lengkap, periksa label kemasan saat produk diterima.`;

  const claims = product.claims || [
    {
      icon: 'verified_user',
      title: 'Terdaftar BPOM RI',
      description: `Nomor registrasi tercantum untuk produk ini: ${product.bpomNo}.`,
    },
    {
      icon: 'science',
      title: 'Informasi Kandungan Terbuka',
      description: `Menggunakan kandungan aktif utama ${product.activeIngredients} dengan catatan pemakaian pagi atau malam yang jelas.`,
    },
    {
      icon: 'shield',
      title: 'Kemasan Tertutup Rapat',
      description: 'Dikemas tertutup untuk menjaga kualitas formula sampai ke tangan pembeli.',
    },
  ];

  const relatedProducts = PRODUCTS.filter((p) => p.id !== product.id).slice(0, 4);

  return (
    <div className="bg-[#fdf9f3] min-h-screen pb-20 text-[#1c1c18]">
      {/* 1. Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="bg-white border-b border-[#dac0c5]/50 py-3 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex items-center flex-wrap gap-2 text-xs font-medium text-[#6b585c]">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="hover:text-[#9d3c5e] transition-colors inline-flex items-center gap-1 min-h-[36px]"
          >
            <span>Beranda</span>
          </button>
          <span aria-hidden="true">/</span>
          <button
            type="button"
            onClick={() => onNavigate('catalog')}
            className="hover:text-[#9d3c5e] transition-colors min-h-[36px] inline-flex items-center"
          >
            Semua Produk
          </button>
          <span aria-hidden="true">/</span>
          <span className="capitalize text-[#544246]">
            {product.category === 'serum'
              ? 'Serum'
              : product.category === 'moisturizer'
              ? 'Pelembap'
              : product.category}
          </span>
          <span aria-hidden="true">/</span>
          <span className="text-[#9d3c5e] font-semibold truncate max-w-[220px] sm:max-w-xs">
            {product.name}
          </span>
        </div>
      </nav>

      {/* 2. Main Product Detail */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Column: Photo Gallery */}
          <div className="lg:col-span-5 space-y-4">
            <div className="relative aspect-square rounded-2xl overflow-hidden bg-white border border-[#dac0c5]/60">
              <img
                src={selectedImage}
                alt={product.name}
                width={520}
                height={520}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />

              {product.badge && (
                <span className="absolute top-3.5 left-3.5 px-2.5 py-1 rounded-md text-xs font-bold bg-[#1c1c18]/85 text-white">
                  {product.badge}
                </span>
              )}

              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                aria-label={isWishlisted ? 'Hapus dari daftar favorit' : 'Simpan ke daftar favorit'}
                aria-pressed={isWishlisted}
                title={isWishlisted ? 'Hapus dari favorit' : 'Simpan ke favorit'}
                className={`absolute top-3.5 right-3.5 min-w-[44px] min-h-[44px] rounded-lg border flex items-center justify-center transition-colors ${
                  isWishlisted
                    ? 'bg-[#ffd9e1] border-[#9d3c5e]/40 text-[#9d3c5e]'
                    : 'bg-white border-[#dac0c5] text-[#544246] hover:text-[#9d3c5e]'
                }`}
              >
                <span className={`material-symbols-outlined text-xl ${isWishlisted ? 'fill-icon' : ''}`} aria-hidden="true">
                  favorite
                </span>
              </button>
            </div>

            {gallery.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {gallery.map((imgUrl, index) => {
                  const isSelected = selectedImage === imgUrl;
                  return (
                    <button
                      key={index}
                      type="button"
                      onClick={() => setSelectedImage(imgUrl)}
                      aria-label={`Pilih gambar produk ${index + 1}`}
                      aria-pressed={isSelected}
                      className={`aspect-square rounded-xl overflow-hidden border-2 transition-colors p-0.5 bg-white ${
                        isSelected
                          ? 'border-[#9d3c5e]'
                          : 'border-[#dac0c5]/60 hover:border-[#9d3c5e]/60'
                      }`}
                    >
                      <img
                        src={imgUrl}
                        alt={`${product.name} tampilan ${index + 1}`}
                        width={120}
                        height={120}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover rounded-lg"
                      />
                    </button>
                  );
                })}
              </div>
            )}

            <div className="p-4 rounded-xl bg-[#f7f3ed] border border-[#dac0c5]/50 space-y-2 text-xs text-[#544246]">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#3f665c] text-base shrink-0" aria-hidden="true">
                  local_shipping
                </span>
                <span>
                  <strong className="text-[#1c1c18]">Gratis ongkir</strong> min. belanja Rp 150.000 dengan kode KULITSEHAT.
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#3f665c] text-base shrink-0" aria-hidden="true">
                  verified_user
                </span>
                <span>
                  <strong className="text-[#1c1c18]">Registrasi BPOM:</strong> {product.bpomNo}
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Product Info & Actions */}
          <div className="lg:col-span-7 bg-white rounded-2xl p-6 sm:p-8 border border-[#dac0c5]/60 space-y-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="text-xs font-semibold text-[#7f2446] bg-[#ffd9e1] px-2.5 py-0.5 rounded-md capitalize">
                  {product.category}
                </span>
                <span className="text-xs text-[#6b585c]">
                  Fokus: {product.concern}
                </span>
              </div>

              <h1 className="font-headline text-2xl sm:text-3xl lg:text-4xl font-bold text-[#1c1c18] leading-tight">
                {product.name}
              </h1>

              <div className="flex flex-wrap items-center gap-3 mt-3 pt-3 border-t border-[#dac0c5]/30 text-xs text-[#544246]">
                <span className="font-semibold text-[#3f665c]">{product.bpomNo}</span>
                <span aria-hidden="true">•</span>
                <span>Jenis kulit: {product.skinType}</span>
              </div>
            </div>

            {/* Price */}
            <div className="p-4 rounded-xl bg-[#f7f3ed] border border-[#dac0c5]/40 flex items-baseline gap-3 flex-wrap">
              <span className="font-headline text-3xl font-bold text-[#9d3c5e] tabular-nums">
                {formatRupiah(currentPrice)}
              </span>
              {currentOriginalPrice > currentPrice && (
                <>
                  <span className="line-through text-sm text-[#6b585c] tabular-nums">
                    {formatRupiah(currentOriginalPrice)}
                  </span>
                  <span className="text-xs font-bold text-[#7f2446] bg-[#ffd9e1] px-2 py-0.5 rounded">
                    Hemat {formatRupiah(currentOriginalPrice - currentPrice)}
                  </span>
                </>
              )}
            </div>

            <p className="text-sm text-[#544246] leading-relaxed">
              {product.description}
            </p>

            {/* Key benefits */}
            <div className="space-y-2">
              <h2 className="text-xs font-bold text-[#1c1c18]">Manfaat Utama</h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#544246]">
                {product.keyBenefits.map((benefit, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="material-symbols-outlined text-[#3f665c] text-base shrink-0" aria-hidden="true">
                      check_circle
                    </span>
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Size Variant */}
            <div className="space-y-2 pt-3 border-t border-[#dac0c5]/30">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-[#1c1c18]">Ukuran Kemasan</span>
                <span className="text-[#6b585c]">15ml (Travel Size)</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="p-3.5 rounded-xl border-2 border-[#9d3c5e] bg-[#ffd9e1]/20 flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-[#1c1c18]">15ml</span>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#9d3c5e] text-white">
                        Travel Size
                      </span>
                    </div>
                    <span className="text-[11px] text-[#544246] block mt-0.5">Ukuran tersedia saat ini</span>
                  </div>
                  <div className="font-bold text-sm text-[#9d3c5e] tabular-nums">
                    {formatRupiah(currentPrice)}
                  </div>
                </div>
              </div>
            </div>

            {/* Quantity & Stock */}
            <div className="space-y-2 pt-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-[#1c1c18]">Jumlah Pembelian</span>
                <span className="text-[#3f665c] font-semibold">
                  {product.stockLeft ? `Tersisa ${product.stockLeft} unit` : 'Stok tersedia'}
                </span>
              </div>
              <div className="flex items-center gap-4">
                <div className="inline-flex items-center rounded-xl border border-[#dac0c5] bg-[#f7f3ed] p-1">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                    aria-label="Kurangi jumlah produk"
                    className="w-10 h-10 rounded-lg bg-white text-[#1c1c18] hover:bg-[#f1ede7] flex items-center justify-center font-bold text-sm disabled:opacity-40 transition-colors"
                  >
                    -
                  </button>
                  <span className="w-12 text-center text-sm font-bold text-[#1c1c18] tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    aria-label="Tambah jumlah produk"
                    className="w-10 h-10 rounded-lg bg-white text-[#1c1c18] hover:bg-[#f1ede7] flex items-center justify-center font-bold text-sm transition-colors"
                  >
                    +
                  </button>
                </div>

                <div className="text-xs text-[#544246] tabular-nums">
                  Subtotal:{' '}
                  <strong className="text-[#1c1c18] font-bold">
                    {formatRupiah(currentPrice * quantity)}
                  </strong>
                </div>
              </div>
            </div>

            {/* CTAs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-[#dac0c5]/40">
              <button
                type="button"
                onClick={() =>
                  onAddToCart(
                    {
                      ...product,
                      size: '15ml',
                      price: currentPrice,
                      originalPrice: currentOriginalPrice,
                    },
                    quantity
                  )
                }
                className="w-full min-h-[48px] py-3 px-6 rounded-xl border-2 border-[#9d3c5e] text-[#9d3c5e] hover:bg-[#ffd9e1]/30 font-semibold text-sm transition-colors flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined text-lg" aria-hidden="true">
                  add_shopping_cart
                </span>
                <span>Tambah ke Keranjang</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onBuyNow(
                    {
                      ...product,
                      size: '15ml',
                      price: currentPrice,
                      originalPrice: currentOriginalPrice,
                    },
                    quantity
                  )
                }
                className="w-full min-h-[48px] py-3 px-6 rounded-xl bg-[#9d3c5e] hover:bg-[#85304e] text-white font-semibold text-sm transition-colors flex items-center justify-center"
              >
                Beli Sekarang
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Accessible Product Details Tabs */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2 pb-14">
        <div className="bg-white rounded-2xl border border-[#dac0c5]/60 overflow-hidden">
          <div className="border-b border-[#dac0c5]/40 bg-[#f7f3ed] px-4 sm:px-8">
            <div role="tablist" aria-label="Detail informasi produk" className="flex flex-wrap gap-2 sm:gap-6 -mb-px">
              {[
                { id: 'cara-pakai', label: 'Cara Pakai', icon: 'touch_app' },
                { id: 'informasi', label: 'Informasi Produk', icon: 'science' },
                { id: 'ingredients', label: 'Komposisi', icon: 'list_alt' },
                { id: 'klaim', label: 'Standar Produk', icon: 'verified' },
              ].map((tab) => {
                const isSelected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    id={`tab-${tab.id}`}
                    aria-selected={isSelected}
                    aria-controls={`panel-${tab.id}`}
                    onClick={() => setActiveTab(tab.id as typeof activeTab)}
                    className={`min-h-[48px] py-3 px-3 text-xs sm:text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 ${
                      isSelected
                        ? 'border-[#9d3c5e] text-[#9d3c5e]'
                        : 'border-transparent text-[#544246] hover:text-[#1c1c18]'
                    }`}
                  >
                    <span className="material-symbols-outlined text-lg" aria-hidden="true">
                      {tab.icon}
                    </span>
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-6 sm:p-8">
            {activeTab === 'cara-pakai' && (
              <div
                role="tabpanel"
                id="panel-cara-pakai"
                aria-labelledby="tab-cara-pakai"
                className="space-y-6"
              >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pb-6 border-b border-[#dac0c5]/30">
                  <div className="p-4 rounded-xl bg-[#f7f3ed] border border-[#dac0c5]/40">
                    <span className="text-[11px] font-semibold text-[#6b585c] block mb-1">
                      Waktu Pemakaian
                    </span>
                    <span className="text-sm font-bold text-[#1c1c18]">{usage.timing}</span>
                  </div>

                  <div className="p-4 rounded-xl bg-[#f7f3ed] border border-[#dac0c5]/40">
                    <span className="text-[11px] font-semibold text-[#6b585c] block mb-1">
                      Frekuensi
                    </span>
                    <span className="text-sm font-bold text-[#1c1c18]">
                      {usage.frequency || 'Gunakan setiap hari'}
                    </span>
                  </div>

                  <div className="p-4 rounded-xl bg-[#f7f3ed] border border-[#dac0c5]/40">
                    <span className="text-[11px] font-semibold text-[#6b585c] block mb-1">
                      Urutan Pemakaian
                    </span>
                    <span className="text-sm font-bold text-[#1c1c18]">
                      Setelah pembersih, sebelum tabir surya
                    </span>
                  </div>
                </div>

                <div>
                  <h2 className="font-headline text-lg font-bold text-[#1c1c18] mb-3">
                    Urutan Pemakaian
                  </h2>
                  <ol className="space-y-3">
                    {usage.steps.map((step, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-3.5 p-4 rounded-xl bg-white border border-[#dac0c5]/50"
                      >
                        <span className="w-7 h-7 rounded-full bg-[#ffd9e1] text-[#7f2446] font-bold text-xs flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <p className="text-sm text-[#544246] leading-relaxed pt-0.5">{step}</p>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="p-4 rounded-xl bg-[#f7f3ed] border border-[#3f665c]/30 flex items-start gap-3">
                  <span className="material-symbols-outlined text-[#3f665c] text-xl shrink-0 mt-0.5" aria-hidden="true">
                    info
                  </span>
                  <div>
                    <h3 className="text-xs font-bold text-[#3f665c] mb-1">Catatan Pemakaian</h3>
                    <p className="text-xs text-[#544246] leading-relaxed">{usage.tips}</p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'informasi' && (
              <div
                role="tabpanel"
                id="panel-informasi"
                aria-labelledby="tab-informasi"
                className="space-y-6"
              >
                <div>
                  <h2 className="font-headline text-lg font-bold text-[#1c1c18] mb-3">
                    Kandungan Utama &amp; Manfaat
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {productInfo.activeIngredientsDetails.map((ing, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-xl bg-[#f7f3ed] border border-[#dac0c5]/40 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-bold text-sm text-[#1c1c18]">{ing.name}</h3>
                          {ing.percentage && (
                            <span className="text-[11px] font-bold bg-[#c1ebdf] text-[#00201a] px-2 py-0.5 rounded">
                              {ing.percentage}
                            </span>
                          )}
                        </div>
                        <span className="text-xs font-semibold text-[#9d3c5e] block">
                          Fokus: {ing.role}
                        </span>
                        <p className="text-xs text-[#544246] leading-relaxed">{ing.benefit}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-[#dac0c5]/30">
                  <h3 className="font-headline text-base font-bold text-[#1c1c18] mb-3">
                    Karakteristik Produk
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <div className="p-3.5 rounded-xl border border-[#dac0c5]/50 bg-white">
                      <span className="text-[11px] font-semibold text-[#6b585c] block mb-1">
                        Tekstur
                      </span>
                      <p className="text-xs font-semibold text-[#1c1c18]">{productInfo.texture}</p>
                    </div>
                    <div className="p-3.5 rounded-xl border border-[#dac0c5]/50 bg-white">
                      <span className="text-[11px] font-semibold text-[#6b585c] block mb-1">
                        Tingkat pH
                      </span>
                      <p className="text-xs font-semibold text-[#1c1c18]">{productInfo.phLevel}</p>
                    </div>
                    <div className="p-3.5 rounded-xl border border-[#dac0c5]/50 bg-white">
                      <span className="text-[11px] font-semibold text-[#6b585c] block mb-1">
                        Cocok Untuk
                      </span>
                      <p className="text-xs font-semibold text-[#1c1c18]">{productInfo.suitableFor}</p>
                    </div>
                    <div className="p-3.5 rounded-xl border border-[#dac0c5]/50 bg-white">
                      <span className="text-[11px] font-semibold text-[#6b585c] block mb-1">
                        Registrasi BPOM
                      </span>
                      <p className="text-xs font-semibold text-[#3f665c]">{product.bpomNo}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'ingredients' && (
              <div
                role="tabpanel"
                id="panel-ingredients"
                aria-labelledby="tab-ingredients"
                className="space-y-4"
              >
                <h2 className="font-headline text-lg font-bold text-[#1c1c18]">
                  Informasi Komposisi
                </h2>
                <div className="p-5 rounded-xl bg-[#f7f3ed] border border-[#dac0c5]/50 text-xs text-[#544246] leading-relaxed">
                  {ingredientsList}
                </div>
              </div>
            )}

            {activeTab === 'klaim' && (
              <div
                role="tabpanel"
                id="panel-klaim"
                aria-labelledby="tab-klaim"
                className="space-y-4"
              >
                <h2 className="font-headline text-lg font-bold text-[#1c1c18]">
                  Standar &amp; Registrasi Produk
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {claims.map((claim, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl bg-[#f7f3ed] border border-[#dac0c5]/40 space-y-2"
                    >
                      <div className="w-9 h-9 rounded-lg bg-[#c1ebdf] text-[#00201a] flex items-center justify-center">
                        <span className="material-symbols-outlined text-lg" aria-hidden="true">
                          {claim.icon}
                        </span>
                      </div>
                      <h3 className="font-bold text-sm text-[#1c1c18]">{claim.title}</h3>
                      <p className="text-xs text-[#544246] leading-relaxed">{claim.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 4. Related Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="font-headline text-2xl font-bold text-[#1c1c18]">
              Produk Pelengkap Lainnya
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('catalog')}
            className="min-h-[44px] px-3 text-xs font-semibold text-[#9d3c5e] hover:underline"
          >
            Semua Produk
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {relatedProducts.map((relProd) => (
            <article
              key={relProd.id}
              className="bg-white rounded-xl p-4 border border-[#dac0c5]/50 hover:border-[#9d3c5e]/60 transition-colors flex flex-col justify-between"
            >
              <div>
                <button
                  type="button"
                  onClick={() => onSelectProduct(relProd)}
                  aria-label={`Lihat detail ${relProd.name}`}
                  className="aspect-square rounded-lg overflow-hidden bg-[#f7f3ed] mb-3 block w-full"
                >
                  <img
                    src={relProd.image}
                    alt={relProd.name}
                    width={260}
                    height={260}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </button>
                <span className="text-[11px] uppercase font-semibold text-[#6b585c] block">
                  {relProd.category}
                </span>
                <h3 className="text-sm font-bold text-[#1c1c18] line-clamp-1 mt-0.5">
                  <button
                    type="button"
                    onClick={() => onSelectProduct(relProd)}
                    className="text-left hover:text-[#9d3c5e] transition-colors"
                  >
                    {relProd.name}
                  </button>
                </h3>
                <p className="text-xs text-[#6b585c] line-clamp-1 mt-0.5">{relProd.concern}</p>
              </div>

              <div className="mt-3 pt-2.5 border-t border-[#dac0c5]/30 flex items-center justify-between gap-2">
                <span className="font-bold text-sm text-[#9d3c5e] tabular-nums">
                  {formatRupiah(relProd.price)}
                </span>
                <button
                  type="button"
                  onClick={() => onAddToCart(relProd, 1)}
                  aria-label={`Tambah ${relProd.name} ke keranjang`}
                  title="Tambah ke keranjang"
                  className="min-w-[40px] min-h-[40px] rounded-lg bg-[#f7f3ed] border border-[#dac0c5]/60 hover:bg-[#9d3c5e] text-[#9d3c5e] hover:text-white transition-colors flex items-center justify-center"
                >
                  <span className="material-symbols-outlined text-base" aria-hidden="true">
                    add_shopping_cart
                  </span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
