import React, { useState, useEffect } from 'react';
import { CartItem } from '../types';
import { formatRupiah } from '../data/mockData';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQty: (productId: string, qty: number) => void;
  onRemoveItem: (productId: string) => void;
  onProceedToCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onUpdateQty,
  onRemoveItem,
  onProceedToCheckout,
}) => {
  const [promoCode, setPromoCode] = useState('KULITSEHAT');
  const [promoApplied, setPromoApplied] = useState(true);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const discount = promoApplied && subtotal > 150000 ? 25000 : 0;
  const shippingFee = subtotal >= 150000 ? 0 : 15000;
  const total = subtotal - discount + shippingFee;
  const totalQty = items.reduce((acc, i) => acc + i.quantity, 0);

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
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
              <span className="material-symbols-outlined text-xl text-[#9d3c5e]" aria-hidden="true">
                shopping_bag
              </span>
              <h2 id="cart-drawer-title" className="font-headline text-xl font-bold text-[#1c1c18]">
                Keranjang Belanja
              </h2>
              <span className="text-xs bg-[#ffd9e1] text-[#7f2446] px-2 py-0.5 rounded-md font-bold tabular-nums">
                {totalQty}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup keranjang belanja"
              className="min-w-[44px] min-h-[44px] rounded-lg hover:bg-[#f7f3ed] text-[#6b585c] hover:text-[#1c1c18] flex items-center justify-center"
            >
              <span className="material-symbols-outlined text-xl" aria-hidden="true">
                close
              </span>
            </button>
          </div>

          {/* Free Shipping Tracker */}
          <div className="px-5 py-3 bg-[#f7f3ed] border-b border-[#dac0c5]/40 text-xs text-[#3f665c] font-medium flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-base shrink-0" aria-hidden="true">
                local_shipping
              </span>
              {subtotal >= 150000 ? (
                <span className="font-semibold">Gratis ongkir sudah aktif untuk pesanan ini.</span>
              ) : (
                <span>
                  Tambah <strong className="font-bold">{formatRupiah(150000 - subtotal)}</strong> lagi untuk gratis ongkir.
                </span>
              )}
            </div>
            <span className="text-[11px] bg-white text-[#3f665c] px-2 py-0.5 rounded border border-[#3f665c]/30 font-bold shrink-0">
              KULITSEHAT
            </span>
          </div>

          {/* Item List */}
          <div className="flex-1 overflow-y-auto p-5 space-y-3 custom-scrollbar">
            {items.length === 0 ? (
              <div className="text-center py-14 space-y-3">
                <div className="w-14 h-14 rounded-xl bg-[#f7f3ed] text-[#6b585c] flex items-center justify-center mx-auto border border-[#dac0c5]/40">
                  <span className="material-symbols-outlined text-3xl" aria-hidden="true">
                    shopping_bag
                  </span>
                </div>
                <h3 className="font-headline text-lg font-semibold text-[#1c1c18]">
                  Keranjang Anda masih kosong
                </h3>
                <p className="text-xs text-[#6b585c] max-w-xs mx-auto leading-relaxed">
                  Pilih produk dari katalog atau gunakan fitur Cek Kebutuhan Kulitmu untuk menyusun rutinitas harian.
                </p>
              </div>
            ) : (
              items.map((item) => (
                <div
                  key={item.product.id}
                  className="p-3.5 bg-white rounded-xl border border-[#dac0c5]/50 flex gap-3 items-center"
                >
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    width={64}
                    height={64}
                    className="w-16 h-16 rounded-lg object-cover bg-[#f7f3ed] shrink-0 border border-[#dac0c5]/30"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-headline text-sm font-semibold text-[#1c1c18] truncate">
                      {item.product.name}
                    </h3>
                    <p className="text-[11px] text-[#6b585c] truncate">
                      {item.product.size} • {item.product.bpomNo}
                    </p>
                    <div className="flex items-baseline gap-2 mt-1">
                      <span className="text-xs font-bold text-[#9d3c5e] tabular-nums">
                        {formatRupiah(item.product.price)}
                      </span>
                      {item.product.originalPrice && (
                        <span className="text-[11px] text-[#6b585c] line-through tabular-nums">
                          {formatRupiah(item.product.originalPrice)}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Quantity Stepper */}
                  <div className="flex items-center gap-1 bg-[#f7f3ed] p-1 rounded-lg border border-[#dac0c5]/50">
                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.product.id, item.quantity - 1)}
                      aria-label={`Kurangi jumlah ${item.product.name}`}
                      className="w-8 h-8 rounded flex items-center justify-center hover:bg-white text-[#1c1c18] text-sm font-bold transition-colors"
                    >
                      -
                    </button>
                    <span className="w-6 text-center text-xs font-bold text-[#1c1c18] tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.product.id, item.quantity + 1)}
                      aria-label={`Tambah jumlah ${item.product.name}`}
                      className="w-8 h-8 rounded flex items-center justify-center hover:bg-white text-[#1c1c18] text-sm font-bold transition-colors"
                    >
                      +
                    </button>
                  </div>

                  {/* Remove Button */}
                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.product.id)}
                    aria-label={`Hapus ${item.product.name} dari keranjang`}
                    className="min-w-[36px] min-h-[36px] rounded-lg text-[#6b585c] hover:text-[#ba1a1a] hover:bg-[#ffdad6]/40 flex items-center justify-center transition-colors"
                    title="Hapus dari keranjang"
                  >
                    <span className="material-symbols-outlined text-base" aria-hidden="true">
                      delete
                    </span>
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Footer & Checkout Panel */}
          {items.length > 0 && (
            <div className="p-5 bg-white border-t border-[#dac0c5]/50 space-y-4">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <label htmlFor="cart-promo-code" className="sr-only">
                    Kode voucher belanja
                  </label>
                  <span
                    className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#9d3c5e] text-base"
                    aria-hidden="true"
                  >
                    loyalty
                  </span>
                  <input
                    id="cart-promo-code"
                    type="text"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                    placeholder="Masukkan kode voucher"
                    className="w-full min-h-[44px] pl-9 pr-3 py-2 bg-[#f7f3ed] border border-[#dac0c5] rounded-lg text-xs font-bold text-[#1c1c18] uppercase focus:bg-white focus:border-[#9d3c5e]"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setPromoApplied(promoCode.trim() === 'KULITSEHAT')}
                  className="min-h-[44px] px-4 py-2 bg-[#f1ede7] hover:bg-[#ebe8e2] text-xs font-bold text-[#1c1c18] rounded-lg border border-[#dac0c5]/60 transition-colors"
                >
                  {promoApplied ? 'Dipakai' : 'Gunakan'}
                </button>
              </div>

              <div className="space-y-1.5 text-xs text-[#544246] pt-1">
                <div className="flex justify-between">
                  <span>Subtotal produk</span>
                  <span className="font-semibold text-[#1c1c18] tabular-nums">{formatRupiah(subtotal)}</span>
                </div>
                {promoApplied && discount > 0 && (
                  <div className="flex justify-between text-[#9d3c5e]">
                    <span>Potongan voucher ({promoCode})</span>
                    <span className="font-bold tabular-nums">-{formatRupiah(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#3f665c]">
                  <span>Biaya pengiriman</span>
                  <span className="font-bold tabular-nums">
                    {shippingFee === 0 ? 'Gratis' : formatRupiah(shippingFee)}
                  </span>
                </div>
                <div className="pt-2 border-t border-[#dac0c5]/40 flex justify-between items-baseline text-sm">
                  <span className="font-bold text-[#1c1c18]">Total pembayaran</span>
                  <span className="font-headline text-lg font-bold text-[#9d3c5e] tabular-nums">
                    {formatRupiah(total)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onProceedToCheckout();
                }}
                className="w-full min-h-[44px] py-3 px-5 rounded-full bg-[#9d3c5e] hover:bg-[#85304e] active:scale-[0.99] text-white font-semibold text-xs tracking-wide transition-colors flex items-center justify-center"
              >
                Lanjut ke Pembayaran ({formatRupiah(total)})
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
