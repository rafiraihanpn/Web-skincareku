import React, { useState, useMemo } from 'react';
import { Product, ActiveScreen } from '../types';
import { PRODUCTS, formatRupiah } from '../data/mockData';

interface CatalogViewProps {
  onNavigate: (screen: ActiveScreen) => void;
  onAddToCart: (product: Product) => void;
  onQuickView: (product: Product) => void;
  onSelectProduct: (product: Product) => void;
  wishlistIds: string[];
  onToggleWishlist: (productId: string) => void;
  searchQuery?: string;
}

export const CatalogView: React.FC<CatalogViewProps> = ({
  onNavigate,
  onAddToCart,
  onQuickView,
  onSelectProduct,
  wishlistIds,
  onToggleWishlist,
  searchQuery = '',
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter((item) => {
      if (selectedCategory !== 'all') {
        if (selectedCategory === 'serum' && item.category !== 'serum') return false;
        if (selectedCategory === 'moisturizer' && item.category !== 'moisturizer') return false;
        if (selectedCategory === 'sunscreen' && item.category !== 'sunscreen') return false;
      }

      if (searchQuery.trim()) {
        const search = searchQuery.toLowerCase().trim();
        const matchesName = item.name.toLowerCase().includes(search);
        const matchesIngredients = item.activeIngredients.toLowerCase().includes(search);
        const matchesConcern = item.concern.toLowerCase().includes(search);
        if (!matchesName && !matchesIngredients && !matchesConcern) return false;
      }

      return true;
    });
  }, [selectedCategory, searchQuery]);

  const handleResetFilter = () => {
    setSelectedCategory('all');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 pt-6 pb-20">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="flex items-center space-x-2 text-xs text-[#6b585c] mb-4">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="hover:text-[#9d3c5e] transition-colors min-h-[36px] inline-flex items-center"
        >
          Beranda
        </button>
        <span aria-hidden="true">/</span>
        <span className="text-[#9d3c5e] font-semibold">Semua Produk</span>
      </nav>

      {/* Clean Catalog Header */}
      <div className="bg-[#f7f3ed] rounded-2xl p-6 sm:p-8 mb-8 border border-[#dac0c5]/50">
        <div className="max-w-3xl">
          <h1 className="font-headline text-3xl md:text-4xl text-[#1c1c18] tracking-tight mb-2">
            Katalog Produk Skincareku
          </h1>
          <p className="text-sm sm:text-base text-[#544246] max-w-2xl leading-relaxed">
            Telusuri rangkaian serum, pelembap, dan tabir surya terdaftar BPOM sesuai jenis dan kondisi kulit Anda.
          </p>
        </div>

        <div className="mt-6 pt-5 border-t border-[#dac0c5]/40 flex items-center gap-2 overflow-x-auto custom-scrollbar pb-1">
          {[
            { id: 'all', label: `Semua (${PRODUCTS.length})` },
            { id: 'serum', label: 'Serum & Essence' },
            { id: 'moisturizer', label: 'Pelembap & Gel' },
            { id: 'sunscreen', label: 'Sunscreen' },
          ].map((cat) => (
            <button
              key={cat.id}
              type="button"
              aria-pressed={selectedCategory === cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`shrink-0 min-h-[40px] px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
                selectedCategory === cat.id
                  ? 'bg-[#9d3c5e] text-white'
                  : 'bg-white text-[#544246] border border-[#dac0c5] hover:border-[#9d3c5e] hover:text-[#9d3c5e]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* 2-Column Shopping Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside className="lg:col-span-3">
          <div className="bg-white rounded-xl p-5 border border-[#dac0c5]/50 lg:sticky lg:top-24">
            <h2 className="font-headline font-bold text-[#1c1c18] text-sm pb-3 mb-3 border-b border-[#dac0c5]/30">
              Filter Kategori
            </h2>

            <div className="space-y-2 text-xs">
              <label className="flex items-center justify-between min-h-[38px] cursor-pointer group">
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="category"
                    value="all"
                    checked={selectedCategory === 'all'}
                    onChange={() => setSelectedCategory('all')}
                    className="text-[#9d3c5e] focus:ring-[#9d3c5e]"
                  />
                  <span className="text-[#544246] group-hover:text-[#9d3c5e] transition-colors font-medium">
                    Semua Produk
                  </span>
                </div>
                <span className="text-[#6b585c] text-xs font-semibold tabular-nums">{PRODUCTS.length}</span>
              </label>

              {[
                { id: 'serum', label: 'Serum Wajah', count: PRODUCTS.filter((p) => p.category === 'serum').length },
                { id: 'moisturizer', label: 'Pelembap & Gel', count: PRODUCTS.filter((p) => p.category === 'moisturizer').length },
                { id: 'sunscreen', label: 'Sunscreen', count: PRODUCTS.filter((p) => p.category === 'sunscreen').length },
              ].map((item) => (
                <label key={item.id} className="flex items-center justify-between min-h-[38px] cursor-pointer group">
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="category"
                      value={item.id}
                      checked={selectedCategory === item.id}
                      onChange={() => setSelectedCategory(item.id)}
                      className="text-[#9d3c5e] focus:ring-[#9d3c5e]"
                    />
                    <span className="text-[#544246] group-hover:text-[#9d3c5e] transition-colors">
                      {item.label}
                    </span>
                  </div>
                  <span className="text-[#6b585c] text-xs font-semibold tabular-nums">{item.count}</span>
                </label>
              ))}
            </div>
          </div>
        </aside>

        {/* Right Product Grid */}
        <section aria-label="Daftar produk" className="lg:col-span-9 space-y-6">
          {filteredProducts.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-[#dac0c5]/50 space-y-3">
              <span className="material-symbols-outlined text-4xl text-[#6b585c]" aria-hidden="true">
                search_off
              </span>
              <h2 className="font-headline text-xl text-[#1c1c18]">
                Tidak ada produk yang cocok
              </h2>
              <p className="text-xs text-[#6b585c] max-w-sm mx-auto">
                Tidak ditemukan produk pada kategori atau kata kunci yang dipilih. Atur ulang filter untuk menampilkan seluruh katalog.
              </p>
              <button
                type="button"
                onClick={handleResetFilter}
                className="min-h-[44px] mt-2 px-5 py-2.5 rounded-full bg-[#9d3c5e] hover:bg-[#85304e] text-white text-xs font-semibold transition-colors"
              >
                Tampilkan Semua Produk
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredProducts.map((product) => {
                const isWishlisted = wishlistIds.includes(product.id);

                return (
                  <article
                    key={product.id}
                    className="bg-white rounded-xl border border-[#dac0c5]/50 dewy-card-hover flex flex-col overflow-hidden"
                  >
                    <div className="relative aspect-[4/5] bg-[#f7f3ed] overflow-hidden">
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
                        <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-[#1c1c18]/85 text-white">
                          {product.badge}
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => onToggleWishlist(product.id)}
                        aria-label={
                          isWishlisted
                            ? `Hapus ${product.name} dari favorit`
                            : `Simpan ${product.name} ke favorit`
                        }
                        aria-pressed={isWishlisted}
                        className={`absolute top-2.5 right-2.5 min-w-[44px] min-h-[44px] rounded-lg bg-white border border-[#dac0c5]/60 flex items-center justify-center transition-colors ${
                          isWishlisted ? 'text-[#9d3c5e]' : 'text-[#544246] hover:text-[#9d3c5e]'
                        }`}
                        title={isWishlisted ? 'Hapus dari favorit' : 'Simpan ke favorit'}
                      >
                        <span
                          className={`material-symbols-outlined text-lg ${isWishlisted ? 'fill-icon' : ''}`}
                          aria-hidden="true"
                        >
                          favorite
                        </span>
                      </button>
                    </div>

                    <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div>
                        <p className="text-[11px] font-medium text-[#3f665c]">
                          {product.bpomNo} • {product.size}
                        </p>
                        <h2 className="font-headline text-lg font-bold text-[#1c1c18] mt-1 leading-snug">
                          <button
                            type="button"
                            onClick={() => onSelectProduct(product)}
                            className="text-left hover:text-[#9d3c5e] transition-colors"
                          >
                            {product.name}
                          </button>
                        </h2>
                        <p className="text-xs text-[#544246] mt-1.5 line-clamp-2 leading-relaxed">
                          {product.description}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-[#dac0c5]/30 space-y-3">
                        <div className="flex items-baseline justify-between gap-2">
                          <div className="flex items-baseline gap-2">
                            <span className="font-headline text-xl font-bold text-[#9d3c5e] tabular-nums">
                              {formatRupiah(product.price)}
                            </span>
                            {product.originalPrice && (
                              <span className="text-xs text-[#6b585c] line-through tabular-nums">
                                {formatRupiah(product.originalPrice)}
                              </span>
                            )}
                          </div>
                          {product.discountPercent && (
                            <span className="text-[11px] font-bold text-[#7f2446] bg-[#ffd9e1] px-2 py-0.5 rounded">
                              -{product.discountPercent}%
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onAddToCart(product)}
                            className="flex-1 min-h-[44px] px-3 rounded-lg bg-[#9d3c5e] hover:bg-[#85304e] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                          >
                            <span className="material-symbols-outlined text-base" aria-hidden="true">
                              add_shopping_cart
                            </span>
                            <span>Tambah ke Keranjang</span>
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
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Bottom Quiz Callout */}
      <section className="mt-14 bg-[#f7f3ed] rounded-2xl p-6 sm:p-10 border border-[#dac0c5]/50">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h2 className="font-headline text-2xl sm:text-3xl text-[#1c1c18]">
              Butuh bantuan menyusun rutinitas yang cocok?
            </h2>
            <p className="text-xs sm:text-sm text-[#544246] leading-relaxed">
              Isi Cek Kebutuhan Kulitmu untuk menyaring pilihan produk berdasarkan jenis kulit, keluhan utama, tekstur favorit, dan keamanan ibu hamil atau menyusui.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('quiz')}
              className="min-h-[44px] px-6 py-3 rounded-full bg-[#9d3c5e] text-white text-xs font-semibold hover:bg-[#85304e] transition-colors"
            >
              Mulai Cek Kebutuhan Kulitmu
            </button>
            <a
              href="mailto:halo@skincareku.co.id"
              className="min-h-[44px] px-5 py-3 rounded-full bg-white border border-[#dac0c5] hover:border-[#3f665c] text-[#3f665c] text-xs font-semibold transition-colors inline-flex items-center"
            >
              Kirim Email
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
