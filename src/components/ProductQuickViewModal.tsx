import React, { useEffect } from 'react';
import { Product } from '../types';
import { formatRupiah } from '../data/mockData';

interface ProductQuickViewModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product) => void;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onViewProductDetail?: (product: Product) => void;
}

export const ProductQuickViewModal: React.FC<ProductQuickViewModalProps> = ({
  product,
  onClose,
  onAddToCart,
  isWishlisted,
  onToggleWishlist,
  onViewProductDetail,
}) => {
  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto p-4 sm:p-6 md:p-10 flex items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quickview-modal-title"
    >
      <div
        className="fixed inset-0 bg-[#1c1c18]/50 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative bg-[#fdf9f3] rounded-2xl max-w-2xl w-full border border-[#dac0c5] shadow-xl overflow-hidden z-10">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup pratinjau produk"
          className="absolute top-3 right-3 z-20 min-w-[44px] min-h-[44px] rounded-lg bg-white hover:bg-[#f7f3ed] text-[#544246] hover:text-[#1c1c18] flex items-center justify-center border border-[#dac0c5]/60 transition-colors"
        >
          <span className="material-symbols-outlined text-xl" aria-hidden="true">
            close
          </span>
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Product Image */}
          <div className="relative aspect-square bg-[#f7f3ed] p-5 flex items-center justify-center">
            <img
              src={product.image}
              alt={product.altText}
              width={400}
              height={400}
              className="w-full h-full object-cover rounded-xl border border-[#dac0c5]/30 max-h-80"
            />
            {product.badge && (
              <span className="absolute top-7 left-7 px-2.5 py-1 rounded-md text-xs font-bold bg-[#9d3c5e] text-white">
                {product.badge}
              </span>
            )}
          </div>

          {/* Details */}
          <div className="p-6 md:p-7 flex flex-col justify-between space-y-4">
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2 pr-8">
                <span className="text-[11px] font-semibold text-[#00201a] bg-[#c1ebdf] px-2.5 py-0.5 rounded-md">
                  {product.bpomNo}
                </span>
                <span className="text-[11px] font-medium text-[#544246] bg-[#ebe8e2] px-2.5 py-0.5 rounded-md">
                  {product.size}
                </span>
              </div>

              <h2 id="quickview-modal-title" className="font-headline text-2xl font-bold text-[#1c1c18] leading-tight">
                {product.name}
              </h2>

              <div className="flex items-baseline gap-2.5 pt-1">
                <span className="font-headline text-2xl font-bold text-[#9d3c5e] tabular-nums">
                  {formatRupiah(product.price)}
                </span>
                {product.originalPrice && (
                  <span className="text-sm text-[#6b585c] line-through tabular-nums">
                    {formatRupiah(product.originalPrice)}
                  </span>
                )}
              </div>

              <p className="text-xs text-[#544246] leading-relaxed">
                {product.description}
              </p>

              <div className="p-3 bg-white rounded-xl border border-[#dac0c5]/50 space-y-1 text-xs">
                <div className="text-[11px] font-bold text-[#3f665c]">
                  Bahan Aktif Utama
                </div>
                <div className="text-[#1c1c18]">{product.activeIngredients}</div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#dac0c5]/40 space-y-2.5">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onAddToCart(product);
                    onClose();
                  }}
                  className="flex-1 min-h-[44px] py-2.5 px-5 rounded-full bg-[#9d3c5e] hover:bg-[#85304e] text-white text-xs font-semibold transition-colors flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined text-base" aria-hidden="true">
                    shopping_bag
                  </span>
                  <span>Tambah ke Keranjang</span>
                </button>
                <button
                  type="button"
                  onClick={() => onToggleWishlist(product.id)}
                  aria-label={isWishlisted ? `Hapus ${product.name} dari favorit` : `Simpan ${product.name} ke favorit`}
                  aria-pressed={isWishlisted}
                  className={`min-w-[44px] min-h-[44px] rounded-xl border transition-colors flex items-center justify-center ${
                    isWishlisted
                      ? 'border-[#9d3c5e] bg-[#ffd9e1]/45 text-[#9d3c5e]'
                      : 'border-[#dac0c5] hover:border-[#9d3c5e] text-[#544246] hover:text-[#9d3c5e]'
                  }`}
                  title={isWishlisted ? 'Hapus dari favorit' : 'Simpan ke favorit'}
                >
                  <span className={`material-symbols-outlined text-xl ${isWishlisted ? 'fill-icon' : ''}`} aria-hidden="true">
                    favorite
                  </span>
                </button>
              </div>

              {onViewProductDetail && (
                <button
                  type="button"
                  onClick={() => {
                    onViewProductDetail(product);
                    onClose();
                  }}
                  className="w-full min-h-[44px] py-2.5 rounded-xl border border-[#3f665c] text-[#3f665c] hover:bg-[#c1ebdf]/30 text-xs font-semibold transition-colors flex items-center justify-center"
                >
                  Lihat Halaman Detail Produk
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
