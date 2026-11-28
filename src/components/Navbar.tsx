import React, { useState, useEffect } from 'react';
import { ActiveScreen } from '../types';

interface NavbarProps {
  activeScreen: ActiveScreen;
  onNavigate: (screen: ActiveScreen) => void;
  cartCount: number;
  wishlistCount?: number;
  onOpenCart: () => void;
  onOpenWishlist?: () => void;
  onSearch?: (query: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeScreen,
  onNavigate,
  cartCount,
  wishlistCount = 0,
  onOpenCart,
  onOpenWishlist,
}) => {
  const [copiedCode, setCopiedCode] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const handleCopyCoupon = () => {
    navigator.clipboard?.writeText('KULITSEHAT');
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2500);
  };

  return (
    <>
      <aside
        aria-label="Informasi ongkos kirim"
        className="bg-[#9d3c5e] text-white text-center py-2 px-4 text-xs font-medium"
      >
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
          <span>Gratis ongkir minimal belanja Rp 150.000 dengan kode</span>
          <button
            type="button"
            onClick={handleCopyCoupon}
            className="underline font-bold tracking-wide hover:text-[#ffd9e1] transition-colors inline-flex items-center gap-1.5 px-1.5 py-0.5 rounded"
            aria-label="Salin kode voucher KULITSEHAT"
          >
            <span>KULITSEHAT</span>
            <span aria-live="polite" className="text-[11px] font-semibold">
              {copiedCode ? '(Tersalin)' : ''}
            </span>
          </button>
        </div>
      </aside>

      {/* Single surface with subtle backdrop blur for scrolling legibility (R-10 dose cap: 1 element) */}
      <header className="bg-[#fdf9f3]/95 backdrop-blur-sm sticky top-0 z-40 border-b border-[#dac0c5]/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 flex items-center justify-between h-[72px] gap-4">
          <button
            type="button"
            onClick={() => {
              onNavigate('home');
              setMobileMenuOpen(false);
            }}
            className="flex items-center gap-2.5 text-left min-h-[44px] pr-2 rounded-lg"
          >
            <span className="font-headline text-2xl font-semibold text-[#9d3c5e] tracking-tight leading-none">
              Skincareku
            </span>
            <span className="hidden sm:inline-block text-xs text-[#6b585c] border-l border-[#dac0c5] pl-2.5 font-medium">
              Perawatan Kulit Harian
            </span>
          </button>

          <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-7 text-xs font-semibold">
            <button
              type="button"
              onClick={() => onNavigate('catalog')}
              className={`min-h-[44px] px-1 inline-flex items-center transition-colors ${
                activeScreen === 'catalog' || activeScreen === 'product-detail'
                  ? 'border-b-2 border-[#9d3c5e] text-[#9d3c5e]'
                  : 'text-[#544246] hover:text-[#9d3c5e]'
              }`}
            >
              Semua Produk
            </button>
            <button
              type="button"
              onClick={() => onNavigate('quiz')}
              className={`min-h-[44px] px-1 inline-flex items-center transition-colors ${
                activeScreen === 'quiz' || activeScreen === 'quiz-result'
                  ? 'border-b-2 border-[#9d3c5e] text-[#9d3c5e]'
                  : 'text-[#544246] hover:text-[#9d3c5e]'
              }`}
            >
              Cek Kebutuhan Kulitmu
            </button>
            <button
              type="button"
              onClick={() => onNavigate('checkout')}
              className={`min-h-[44px] px-1 inline-flex items-center transition-colors ${
                activeScreen === 'checkout'
                  ? 'border-b-2 border-[#9d3c5e] text-[#9d3c5e]'
                  : 'text-[#544246] hover:text-[#9d3c5e]'
              }`}
            >
              Checkout
            </button>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {onOpenWishlist && (
              <button
                type="button"
                onClick={onOpenWishlist}
                aria-label={`Produk favorit (${wishlistCount} tersimpan)`}
                className="min-w-[44px] min-h-[44px] rounded-lg hover:bg-[#f1ede7] text-[#544246] hover:text-[#9d3c5e] transition-colors relative flex items-center justify-center"
                title="Produk Favorit"
              >
                <span className="material-symbols-outlined text-xl" aria-hidden="true">
                  favorite_border
                </span>
                {wishlistCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 min-w-[16px] h-[16px] bg-[#3f665c] text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1 tabular-nums">
                    {wishlistCount}
                  </span>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Keranjang belanja (${cartCount} produk)`}
              className="min-w-[44px] min-h-[44px] px-2.5 rounded-lg hover:bg-[#f1ede7] text-[#544246] hover:text-[#9d3c5e] transition-colors relative flex items-center justify-center gap-1.5"
              title="Keranjang Belanja"
            >
              <span className="material-symbols-outlined text-xl" aria-hidden="true">
                shopping_bag
              </span>
              {cartCount > 0 && (
                <span className="min-w-[18px] h-[18px] bg-[#9d3c5e] text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1 tabular-nums">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => onNavigate('admin-login')}
              aria-label="Masuk ke Portal Admin"
              className="hidden sm:inline-flex min-h-[44px] px-3 rounded-lg border border-[#dac0c5] hover:border-[#9d3c5e] text-xs font-semibold text-[#544246] hover:text-[#9d3c5e] bg-white transition-colors items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-base" aria-hidden="true">
                storefront
              </span>
              <span>Portal Staf</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden min-w-[44px] min-h-[44px] px-2.5 rounded-lg border border-[#dac0c5] bg-white text-[#1c1c18] flex items-center justify-center gap-1 text-xs font-semibold"
            >
              <span className="material-symbols-outlined text-xl" aria-hidden="true">
                {mobileMenuOpen ? 'close' : 'menu'}
              </span>
              <span>Menu</span>
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            aria-label="Menu seluler"
            className="md:hidden px-4 py-4 bg-[#fdf9f3] border-t border-[#dac0c5]/60 space-y-2"
          >
            <div className="grid grid-cols-1 gap-2 text-xs font-semibold">
              <button
                type="button"
                onClick={() => {
                  onNavigate('catalog');
                  setMobileMenuOpen(false);
                }}
                className="min-h-[44px] px-3.5 rounded-lg bg-[#f7f3ed] border border-[#dac0c5]/40 text-left text-[#1c1c18] hover:border-[#9d3c5e]"
              >
                Semua Produk
              </button>
              <button
                type="button"
                onClick={() => {
                  onNavigate('quiz');
                  setMobileMenuOpen(false);
                }}
                className="min-h-[44px] px-3.5 rounded-lg bg-[#ffd9e1]/45 border border-[#9d3c5e]/25 text-left text-[#7f2446]"
              >
                Cek Kebutuhan Kulitmu
              </button>
              <button
                type="button"
                onClick={() => {
                  onNavigate('checkout');
                  setMobileMenuOpen(false);
                }}
                className="min-h-[44px] px-3.5 rounded-lg bg-[#f7f3ed] border border-[#dac0c5]/40 text-left text-[#1c1c18]"
              >
                Checkout Pesanan
              </button>
              <button
                type="button"
                onClick={() => {
                  onNavigate('admin-login');
                  setMobileMenuOpen(false);
                }}
                className="min-h-[44px] px-3.5 rounded-lg bg-white border border-[#dac0c5]/60 text-left text-[#544246] flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-base" aria-hidden="true">
                  storefront
                </span>
                <span>Portal Staf &amp; Kasir</span>
              </button>
            </div>
          </nav>
        )}
      </header>
    </>
  );
};
