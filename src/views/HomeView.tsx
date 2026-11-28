import React, { useState } from 'react';
import { Product, BundleProduct, ActiveScreen } from '../types';
import { PRODUCTS, BUNDLE_PRODUCTS, formatRupiah } from '../data/mockData';
import bannerImg from '../assets/images/skincare_banner_1791785884072.jpg';

interface HomeViewProps {
  onNavigate: (screen: ActiveScreen) => void;
  onAddToCart: (product: Product) => void;
  onAddBundleToCart: (bundle: BundleProduct) => void;
  onQuickView: (product: Product) => void;
  onSelectProduct: (product: Product) => void;
}

const SKIN_CONCERN_LIST = [
  {
    code: '01',
    title: 'Jerawat & pori tersumbat',
    activeFocus: 'Salicylic Acid 2% + Tea Tree',
    categoryLabel: 'Serum',
  },
  {
    code: '02',
    title: 'Noda hitam & warna kulit kusam',
    activeFocus: '10% Niacinamide + Alpha Arbutin',
    categoryLabel: 'Serum',
  },
  {
    code: '03',
    title: 'Skin barrier lemah, kering, & kemerahan',
    activeFocus: '5X Ceramide + Centella Asiatica',
    categoryLabel: 'Pelembap',
  },
  {
    code: '04',
    title: 'Perlindungan sinar UV harian tanpa whitecast',
    activeFocus: 'Hybrid Filter SPF 50+ PA++++ / Zinc Oxide',
    categoryLabel: 'Sunscreen',
  },
  {
    code: '05',
    title: 'Garis halus & perawatan malam lembut',
    activeFocus: '1% Bakuchiol + Peptide',
    categoryLabel: 'Pelembap',
  },
];

export const HomeView: React.FC<HomeViewProps> = ({
  onNavigate,
  onAddToCart,
  onAddBundleToCart,
  onQuickView,
  onSelectProduct,
}) => {
  const [bestsellerCategory, setBestsellerCategory] = useState<string>('all');

  const featuredProduct = PRODUCTS[0];

  const filteredProducts = PRODUCTS.filter((p) => {
    if (bestsellerCategory === 'all') return true;
    return p.category === bestsellerCategory;
  });

  const discountedProducts = PRODUCTS.filter(
    (p) => p.originalPrice && p.originalPrice > p.price
  ).slice(0, 3);

  return (
    <div className="space-y-0">
      {/* 1. Asymmetric Editorial Hero (with real HTML <img>, fetchpriority="high") */}
      <section className="bg-[#fdf9f3] border-b border-[#dac0c5]/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 py-10 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <h1 className="font-headline text-3xl sm:text-4xl lg:text-5xl leading-[1.15] text-[#1c1c18] tracking-tight text-balance">
              Perawatan kulit harian yang cocok untuk{' '}
              <span className="italic font-normal text-[#9d3c5e]">iklim tropis Indonesia</span>
            </h1>

            <p className="text-sm sm:text-base text-[#544246] max-w-xl leading-relaxed">
              Pilih serum, pelembap, dan tabir surya terdaftar BPOM sesuai kondisi kulit Anda. Jika masih ragu menentukan urutan produk, mulai panduan singkat 5 langkah untuk menyusun rutinitas pagi dan malam.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('quiz')}
                className="min-h-[44px] inline-flex items-center justify-center px-7 py-3 rounded-full bg-[#9d3c5e] hover:bg-[#85304e] text-white text-xs sm:text-sm font-semibold transition-colors"
              >
                Cek Kebutuhan Kulitmu
              </button>

              <button
                type="button"
                onClick={() => onNavigate('catalog')}
                className="min-h-[44px] inline-flex items-center justify-center px-6 py-3 rounded-full bg-white border border-[#dac0c5] hover:border-[#9d3c5e] text-[#1c1c18] hover:text-[#9d3c5e] text-xs sm:text-sm font-semibold transition-colors"
              >
                Lihat Katalog ({PRODUCTS.length} Produk)
              </button>
            </div>

            {featuredProduct && (
              <div className="pt-5 border-t border-[#dac0c5]/40 flex flex-wrap items-center justify-between gap-4 max-w-xl">
                <div>
                  <p className="text-[11px] font-semibold text-[#6b585c]">Produk Pilihan Mingguan</p>
                  <p className="font-headline text-base font-bold text-[#1c1c18]">
                    {featuredProduct.name}
                  </p>
                  <p className="text-xs text-[#544246] tabular-nums">
                    {featuredProduct.bpomNo} • {formatRupiah(featuredProduct.price)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectProduct(featuredProduct)}
                  className="min-h-[40px] px-4 py-2 rounded-lg bg-[#f7f3ed] border border-[#dac0c5] hover:border-[#9d3c5e] text-xs font-semibold text-[#9d3c5e] transition-colors"
                >
                  Lihat Produk
                </button>
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <div className="aspect-[4/5] rounded-2xl overflow-hidden border border-[#dac0c5]/60 bg-[#f7f3ed]">
              <img
                src={bannerImg}
                alt="Rangkaian produk perawatan kulit Skincareku"
                width={640}
                height={800}
                fetchPriority="high"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Skin Concerns Index List (Editorial 2-column composition, RHYTHM 3) */}
      <section className="py-12 md:py-20 max-w-7xl mx-auto px-4 sm:px-6 md:px-12" id="skin-concerns">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-4 space-y-3">
            <h2 className="font-headline text-2xl sm:text-3xl text-[#1c1c18] leading-snug">
              Cari produk berdasarkan kondisi kulit
            </h2>
            <p className="text-sm text-[#544246] leading-relaxed">
              Setiap keluhan memerlukan kandungan aktif yang berbeda. Pilih topik di samping untuk menelusuri katalog atau jalankan panduan kulit 5 langkah.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('quiz')}
              className="min-h-[44px] inline-flex items-center text-xs font-semibold text-[#9d3c5e] hover:underline pt-1"
            >
              Isi panduan kebutuhan kulit
            </button>
          </div>

          <div className="lg:col-span-8 divide-y divide-[#dac0c5]/50 border-y border-[#dac0c5]/50 bg-white rounded-xl px-4 sm:px-6">
            {SKIN_CONCERN_LIST.map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => onNavigate('catalog')}
                className="w-full py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-left group min-h-[56px]"
              >
                <div className="flex items-baseline gap-4 min-w-0">
                  <span className="text-xs font-bold text-[#6b585c] tabular-nums shrink-0">
                    {item.code}
                  </span>
                  <span className="font-headline text-base sm:text-lg font-semibold text-[#1c1c18] group-hover:text-[#9d3c5e] transition-colors">
                    {item.title}
                  </span>
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-3 pl-7 sm:pl-0 shrink-0">
                  <span className="text-xs text-[#544246]">{item.activeFocus}</span>
                  <span className="text-[11px] font-semibold px-2.5 py-1 rounded-md bg-[#f7f3ed] text-[#3f665c] border border-[#dac0c5]/40">
                    {item.categoryLabel}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Produk Diskon / Penawaran Katalog (Real discounts from mockData, no fake countdown timer) */}
      {discountedProducts.length > 0 && (
        <section className="py-12 md:py-16 bg-[#f7f3ed] border-y border-[#dac0c5]/40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <h2 className="font-headline text-2xl sm:text-3xl text-[#1c1c18]">
                  Potongan harga katalog aktif
                </h2>
                <p className="text-xs sm:text-sm text-[#544246] mt-1">
                  Harga promo langsung berdasarkan potongan resmi pada daftar produk.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('catalog')}
                className="min-h-[44px] self-start sm:self-auto px-5 py-2.5 rounded-lg bg-white border border-[#dac0c5] hover:border-[#9d3c5e] text-xs font-semibold text-[#1c1c18] hover:text-[#9d3c5e] transition-colors"
              >
                Buka Semua Produk
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {discountedProducts.map((prod) => (
                <article
                  key={prod.id}
                  className="bg-white rounded-xl p-4 border border-[#dac0c5]/50 dewy-card-hover flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex gap-4 items-start">
                      <button
                        type="button"
                        onClick={() => onSelectProduct(prod)}
                        aria-label={`Buka detail ${prod.name}`}
                        className="w-24 h-24 rounded-lg overflow-hidden bg-[#f1ede7] shrink-0 border border-[#dac0c5]/40"
                      >
                        <img
                          src={prod.image}
                          alt={prod.altText}
                          width={96}
                          height={96}
                          className="w-full h-full object-cover"
                        />
                      </button>

                      <div className="min-w-0 flex-1">
                        {prod.discountPercent && (
                          <span className="inline-block text-[11px] font-bold text-[#7f2446] bg-[#ffd9e1] px-2 py-0.5 rounded mb-1.5">
                            Hemat {prod.discountPercent}%
                          </span>
                        )}
                        <h3 className="font-headline text-base font-bold text-[#1c1c18] leading-snug">
                          <button
                            type="button"
                            onClick={() => onSelectProduct(prod)}
                            className="text-left hover:text-[#9d3c5e] transition-colors"
                          >
                            {prod.name}
                          </button>
                        </h3>
                        <p className="text-xs text-[#6b585c] mt-1 line-clamp-1">
                          {prod.size} • {prod.concern}
                        </p>
                      </div>
                    </div>

                    <p className="text-xs text-[#544246] mt-3 leading-relaxed line-clamp-2">
                      {prod.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#dac0c5]/30 flex items-center justify-between gap-3">
                    <div>
                      <span className="block text-base font-bold text-[#9d3c5e] tabular-nums">
                        {formatRupiah(prod.price)}
                      </span>
                      {prod.originalPrice && (
                        <span className="text-xs text-[#6b585c] line-through tabular-nums">
                          {formatRupiah(prod.originalPrice)}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onAddToCart(prod)}
                      className="min-h-[44px] px-4 py-2 rounded-lg bg-[#9d3c5e] hover:bg-[#85304e] text-white text-xs font-semibold transition-colors"
                    >
                      Tambah ke Keranjang
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. Katalog Produk Pilihan dengan Filter Kategori */}
      <section className="py-12 md:py-20 max-w-7xl mx-auto px-4 sm:px-6 md:px-12" id="katalog">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8">
          <div>
            <h2 className="font-headline text-2xl sm:text-3xl text-[#1c1c18]">
              Produk Skincareku
            </h2>
            <p className="text-sm text-[#544246] mt-1">
              Saring berdasarkan jenis produk untuk melihat detail kandungan dan nomor registrasi BPOM.
            </p>
          </div>

          <div
            role="group"
            aria-label="Filter kategori produk"
            className="flex flex-wrap items-center gap-1.5 bg-[#f7f3ed] p-1.5 rounded-xl border border-[#dac0c5]/50 text-xs"
          >
            {[
              { id: 'all', label: 'Semua' },
              { id: 'serum', label: 'Serum' },
              { id: 'moisturizer', label: 'Pelembap' },
              { id: 'sunscreen', label: 'Sunscreen' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                aria-pressed={bestsellerCategory === tab.id}
                onClick={() => setBestsellerCategory(tab.id)}
                className={`min-h-[38px] px-4 py-1.5 rounded-lg font-semibold transition-colors ${
                  bestsellerCategory === tab.id
                    ? 'bg-[#9d3c5e] text-white'
                    : 'text-[#544246] hover:text-[#9d3c5e]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredProducts.slice(0, 4).map((product) => (
            <article
              key={product.id}
              className="bg-white rounded-xl p-4 border border-[#dac0c5]/50 dewy-card-hover flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-[4/5] rounded-lg overflow-hidden bg-[#f1ede7] mb-4">
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    aria-label={`Lihat halaman detail ${product.name}`}
                    className="w-full h-full block"
                  >
                    <img
                      src={product.image}
                      alt={product.altText}
                      width={400}
                      height={500}
                      className="w-full h-full object-cover"
                    />
                  </button>
                  {product.badge && (
                    <span className="absolute top-2.5 left-2.5 bg-[#1c1c18]/85 text-white text-[11px] px-2.5 py-0.5 rounded font-semibold">
                      {product.badge}
                    </span>
                  )}
                </div>

                <p className="text-[11px] font-medium text-[#3f665c]">
                  {product.bpomNo}
                </p>
                <h3 className="font-headline text-base font-bold text-[#1c1c18] mt-1 leading-snug">
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    className="text-left hover:text-[#9d3c5e] transition-colors"
                  >
                    {product.name}
                  </button>
                </h3>
                <p className="text-xs text-[#544246] mt-1.5 line-clamp-2 leading-relaxed">
                  {product.description}
                </p>
              </div>

              <div className="mt-5 pt-3 border-t border-[#dac0c5]/30 space-y-3">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-base font-bold text-[#9d3c5e] font-headline tabular-nums">
                    {formatRupiah(product.price)}
                  </span>
                  <span className="text-[11px] text-[#6b585c]">{product.size}</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onAddToCart(product)}
                    className="flex-1 min-h-[44px] px-3 rounded-lg bg-[#9d3c5e] hover:bg-[#85304e] text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-base" aria-hidden="true">
                      add_shopping_cart
                    </span>
                    <span>Tambah</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onQuickView(product)}
                    aria-label={`Pratinjau cepat ${product.name}`}
                    className="min-w-[44px] min-h-[44px] rounded-lg border border-[#dac0c5] hover:border-[#9d3c5e] text-[#544246] hover:text-[#9d3c5e] flex items-center justify-center transition-colors"
                    title="Pratinjau cepat"
                  >
                    <span className="material-symbols-outlined text-lg" aria-hidden="true">
                      visibility
                    </span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-8">
          <button
            type="button"
            onClick={() => onNavigate('catalog')}
            className="min-h-[44px] px-6 py-3 rounded-full border border-[#dac0c5] hover:border-[#9d3c5e] text-[#1c1c18] hover:text-[#9d3c5e] text-xs font-semibold transition-colors"
          >
            Lihat Seluruh Katalog ({PRODUCTS.length} Produk)
          </button>
        </div>
      </section>

      {/* 5. Paket Perawatan Harian */}
      <section className="py-12 md:py-20 bg-[#f7f3ed] border-t border-[#dac0c5]/40" id="promo-bundle">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12">
          <div className="max-w-xl mb-10">
            <h2 className="font-headline text-2xl sm:text-3xl text-[#1c1c18]">
              Paket rutinitas pagi dan malam
            </h2>
            <p className="text-sm text-[#544246] mt-1.5 leading-relaxed">
              Gabungan produk pelengkap untuk mempermudah urutan pemakaian tanpa harus memilih satuan.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {BUNDLE_PRODUCTS.map((bundle) => (
              <article
                key={bundle.id}
                className="bg-white rounded-2xl p-6 border border-[#dac0c5]/50 flex flex-col sm:flex-row gap-6 items-start sm:items-center"
              >
                <div className="w-full sm:w-48 aspect-square rounded-xl overflow-hidden bg-[#f1ede7] shrink-0 border border-[#dac0c5]/30">
                  <img
                    src={bundle.image}
                    alt={bundle.name}
                    width={240}
                    height={240}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <span className="text-xs text-[#3f665c] font-semibold">
                      {bundle.subtitle}
                    </span>
                    <h3 className="font-headline text-xl font-bold text-[#1c1c18] mt-0.5">
                      {bundle.name}
                    </h3>
                    <p className="text-xs text-[#544246] mt-2 leading-relaxed">
                      {bundle.description}
                    </p>

                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {bundle.steps.map((step, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-1 rounded-md bg-[#f7f3ed] border border-[#dac0c5]/40 text-[#544246] text-[11px] font-medium"
                        >
                          {step}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#dac0c5]/40 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="text-xs text-[#6b585c] line-through tabular-nums block">
                        {formatRupiah(bundle.originalPrice)}
                      </span>
                      <span className="font-headline text-xl font-bold text-[#9d3c5e] tabular-nums">
                        {formatRupiah(bundle.price)}
                      </span>
                      <span className="ml-2 text-[11px] font-semibold text-[#3f665c]">
                        Hemat {formatRupiah(bundle.saveAmount)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onAddBundleToCart(bundle)}
                      className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#9d3c5e] hover:bg-[#85304e] text-white text-xs font-semibold transition-colors"
                    >
                      Tambah Paket ke Keranjang
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Quiz & Contact Callout */}
      <section className="pt-12 pb-4 max-w-7xl mx-auto px-4 sm:px-6 md:px-12" id="konsultasi">
        <div className="rounded-2xl bg-white p-6 sm:p-10 border border-[#dac0c5]/60 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-xl space-y-2">
            <h2 className="font-headline text-2xl sm:text-3xl text-[#1c1c18]">
              Belum yakin produk mana yang paling sesuai?
            </h2>
            <p className="text-sm text-[#544246] leading-relaxed">
              Isi kuesioner 5 bagian pada fitur Cek Kebutuhan Kulitmu untuk melihat saran rutinitas pagi dan malam berdasarkan tipe serta keluhan kulit Anda.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('quiz')}
              className="min-h-[44px] px-6 py-3 rounded-full bg-[#9d3c5e] hover:bg-[#85304e] text-white text-xs font-semibold transition-colors"
            >
              Mulai Cek Kebutuhan Kulitmu
            </button>
            <a
              href="mailto:halo@skincareku.co.id"
              className="min-h-[44px] px-5 py-3 rounded-full bg-[#f7f3ed] border border-[#dac0c5] hover:border-[#3f665c] text-[#1c1c18] text-xs font-semibold transition-colors inline-flex items-center"
            >
              Tanya via Email
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
