import React from 'react';
import { ActiveScreen } from '../types';

interface FooterProps {
  onNavigate: (screen: ActiveScreen) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="bg-[#f7f3ed] border-t border-[#dac0c5]/50 w-full mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-[#dac0c5]/40">
          {/* Brand Summary */}
          <div className="md:col-span-5 space-y-3">
            <span className="font-headline text-2xl font-semibold text-[#9d3c5e] block">
              Skincareku
            </span>
            <p className="text-xs text-[#544246] max-w-sm leading-relaxed">
              Rangkaian perawatan wajah terdaftar BPOM untuk iklim tropis Indonesia, dilengkapi panduan singkat pemilihan produk harian.
            </p>
            <p className="text-xs text-[#6b585c]">
              Nomor registrasi BPOM tercantum pada setiap halaman produk.
            </p>
          </div>

          {/* Direct App Routes Only (no ghost anchors per R-24) */}
          <div className="md:col-span-3">
            <h2 className="font-headline text-sm font-bold text-[#1c1c18] mb-3">
              Menu Utama
            </h2>
            <ul className="space-y-1.5 text-xs text-[#544246]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="min-h-[36px] inline-flex items-center hover:text-[#9d3c5e] hover:underline text-left"
                >
                  Beranda
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('catalog')}
                  className="min-h-[36px] inline-flex items-center hover:text-[#9d3c5e] hover:underline text-left"
                >
                  Semua Produk
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('quiz')}
                  className="min-h-[36px] inline-flex items-center hover:text-[#9d3c5e] hover:underline text-left"
                >
                  Cek Kebutuhan Kulitmu
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('checkout')}
                  className="min-h-[36px] inline-flex items-center hover:text-[#9d3c5e] hover:underline text-left"
                >
                  Halaman Checkout
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('admin-login')}
                  className="min-h-[36px] inline-flex items-center hover:text-[#9d3c5e] hover:underline text-left"
                >
                  Portal Staf &amp; Kasir
                </button>
              </li>
            </ul>
          </div>

          {/* Customer Contact & Payment/Shipping Support */}
          <div className="md:col-span-4 space-y-4">
            <div>
              <h2 className="font-headline text-sm font-bold text-[#1c1c18] mb-2">
                Layanan Pelanggan
              </h2>
              <p className="text-xs text-[#544246]">
                Jam operasional: Senin - Minggu, 08.00 - 21.00 WIB
              </p>
              <a
                href="mailto:halo@skincareku.co.id"
                className="min-h-[36px] inline-flex items-center gap-1.5 text-xs font-semibold text-[#3f665c] hover:underline mt-1"
              >
                <span className="material-symbols-outlined text-base" aria-hidden="true">
                  mail
                </span>
                <span>halo@skincareku.co.id</span>
              </a>
            </div>

            <div className="pt-3 border-t border-[#dac0c5]/40 space-y-1.5 text-xs text-[#544246]">
              <p className="font-semibold text-[#1c1c18]">Metode Pembayaran &amp; Kurir</p>
              <p>Pembayaran: QRIS, VA (BCA, Mandiri, BRI, BNI), Kartu, COD</p>
              <p>Ekspedisi: J&amp;T Express, JNE Reguler, SiCepat BEST, GoSend</p>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[#6b585c]">
          <p>© 2026 Skincareku. Simulasi etalase perawatan kulit &amp; sistem POS.</p>
          <p>Kode promo gratis ongkir: KULITSEHAT (min. Rp 150.000)</p>
        </div>
      </div>
    </footer>
  );
};
