import React, { useEffect } from 'react';
import { Product } from '../types';
import { formatRupiah } from '../data/mockData';

interface WishlistDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  wishlistIds: string[];
  products: Product[];
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: Product) => void;
}

export const WishlistDrawer: React.FC<WishlistDrawerProps> = ({
  isOpen,
  onClose,
  wishlistIds,
  products,
  onToggleWishlist,
  onAddToCart,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const wishlistProducts = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wishlist-drawer-title"
    >
      <div
        className="absolute inset-0 bg-[#1c1c18]/45 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-8 sm:pl-10">
        <div className="w-screen max-w-md bg-[#fdf9f3] shadow-xl flex flex-col justify-between border-l border-[#dac0c5]/60">
          {/* Header */}
          <div className="px-5 py-4 border-b border-[#dac0c5]/40 flex items-center justify-between bg-white">
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-xl text-[#9d3c5e] fill-icon" aria-hidden="true">
                favorite
              </span>
              <h2 id="wishlist-drawer-title" className="font-headline text-xl font-bold text-[#1c1c18]">
                Produk Favorit
              </h2>
              <span className="text-xs bg-[#ffd9e1] text-[#7f2446] px-2 py-0.5 rounded-md font-bold tabular-nums">
                {wishlistProducts.length}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup daftar favorit"
              className="min-w-[44px] min-h-[44px] rounded-lg hover:bg-[#f7f3ed] text-[#6b585c] hover:text-[#1c1c18] flex items-center justify-center"
            >
              <span className="material-symbols-outlined text-xl" aria-hidden="true">
                close
              </span>
            </button>
          </div>

          {/* List */}
          <div className="flex-1 overflow-y-auto p-5 space-y-3 custom-scrollbar">
            {wishlistProducts.length === 0 ? (
              <div className="text-center py-14 space-y-3">
                <div className="w-14 h-14 rounded-xl bg-[#f7f3ed] text-[#6b585c] flex items-center justify-center mx-auto border border-[#dac0c5]/40">
                  <span className="material-symbols-outlined text-3xl" aria-hidden="true">
                    favorite_border
                  </span>
                </div>
                <h3 className="font-headline text-lg font-semibold text-[#1c1c18]">
                  Belum ada produk tersimpan
                </h3>
                <p className="text-xs text-[#6b585c] max-w-xs mx-auto leading-relaxed">
                  Ketuk ikon hati pada produk di katalog untuk menyimpannya di daftar ini.
                </p>
              </div>
            ) : (
              wishlistProducts.map((product) => (
                <div
                  key={product.id}
                  className="p-3.5 bg-white rounded-xl border border-[#dac0c5]/50 flex gap-3 items-center"
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    width={64}
                    height={64}
                    className="w-16 h-16 rounded-lg object-cover bg-[#f7f3ed] shrink-0 border border-[#dac0c5]/30"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-headline text-sm font-semibold text-[#1c1c18] truncate">
                      {product.name}
                    </h3>
                    <p className="text-[11px] text-[#6b585c] truncate">
                      {product.size} • {product.bpomNo}
                    </p>
                    <div className="text-xs font-bold text-[#9d3c5e] mt-1 tabular-nums">
                      {formatRupiah(product.price)}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onAddToCart(product)}
                      aria-label={`Tambah ${product.name} ke keranjang`}
                      className="min-w-[44px] min-h-[44px] rounded-lg bg-[#9d3c5e] text-white hover:bg-[#85304e] transition-colors flex items-center justify-center"
                      title="Tambah ke keranjang"
                    >
                      <span className="material-symbols-outlined text-base" aria-hidden="true">
                        add_shopping_cart
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleWishlist(product.id)}
                      aria-label={`Hapus ${product.name} dari favorit`}
                      className="min-w-[44px] min-h-[44px] rounded-lg hover:bg-[#ffdad6]/40 text-[#ba1a1a] transition-colors flex items-center justify-center"
                      title="Hapus dari favorit"
                    >
                      <span className="material-symbols-outlined text-base" aria-hidden="true">
                        delete
                      </span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
