import React, { useState } from 'react';
import { Product, ActiveScreen, QuizState } from '../types';
import { PRODUCTS, formatRupiah } from '../data/mockData';

interface QuizResultViewProps {
  quizState: QuizState;
  onNavigate: (screen: ActiveScreen) => void;
  onAddToCart: (product: Product) => void;
  onAddStarterKit: () => void;
  onQuickView: (product: Product) => void;
}

const SKIN_TYPE_LABELS: Record<string, string> = {
  normal: 'Normal',
  oily: 'Berminyak',
  dry: 'Kering',
  combination: 'Kombinasi',
  sensitive: 'Sensitif',
};

const CONCERN_LABELS: Record<string, string> = {
  dark_spots: 'Flek & Noda Hitam',
  skin_barrier: 'Skin Barrier & Kemerahan',
  active_acne: 'Jerawat & Pori Tersumbat',
  anti_aging: 'Garis Halus',
  dehydrated: 'Kulit Kering & Dehidrasi',
  tropical_irritation: 'Iritasi Cuaca Tropis',
};

const GOAL_LABELS: Record<string, string> = {
  brightening: 'Mencerahkan wajah dan memudarkan noda kusam',
  barrier_calm: 'Menenangkan kulit dan menjaga skin barrier',
  clear_pores: 'Membersihkan pori dan meredakan jerawat',
  dewy_glow: 'Menjaga kulit tetap kenyal dan terhidrasi',
};

export const QuizResultView: React.FC<QuizResultViewProps> = ({
  quizState,
  onNavigate,
  onAddToCart,
  onAddStarterKit,
  onQuickView,
}) => {
  const [activeRoutineFilter, setActiveRoutineFilter] = useState<'all' | 'am' | 'pm'>('all');
  const [copiedSummary, setCopiedSummary] = useState(false);

  const rawName = quizState.clientName.trim();
  const displayName = rawName && rawName !== 'Clara' ? rawName : 'Anda';
  const skinLabel = SKIN_TYPE_LABELS[quizState.baseSkinType] || quizState.baseSkinType;
  const concernText =
    quizState.concerns.length > 0
      ? quizState.concerns.map((c) => CONCERN_LABELS[c] || c).join(' & ')
      : 'Perawatan harian seimbang';

  // Core 3 products match handleAddStarterKit in App.tsx (Serum, Barrier Gel, Sunscreen)
  const coreKitIds = ['prod-1', 'prod-2', 'prod-3'];
  const coreProducts = coreKitIds
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));

  const starterOriginalSum = coreProducts.reduce(
    (sum, p) => sum + (p.originalPrice || p.price),
    0
  );
  const starterCurrentSum = coreProducts.reduce((sum, p) => sum + p.price, 0);
  const starterSavings = Math.max(0, starterOriginalSum - starterCurrentSum);

  // Recommended list from real catalog products
  const recommendedProducts = PRODUCTS.filter((p) => {
    if (activeRoutineFilter === 'all') return true;
    if (activeRoutineFilter === 'am') return p.amOrPm === 'am' || p.amOrPm === 'both';
    if (activeRoutineFilter === 'pm') return p.amOrPm === 'pm' || p.amOrPm === 'both';
    return true;
  });

  const handleCopySummary = () => {
    const lines = [
      `Ringkasan Kebutuhan Kulit (${displayName})`,
      `- Tipe kulit: ${skinLabel}`,
      `- Keluhan prioritas: ${concernText}`,
      `- Target: ${GOAL_LABELS[quizState.targetGoal] || 'Perawatan harian'}`,
      `- Filter ibu hamil/menyusui: ${quizState.isPregnantOrNursing ? 'Aktif' : 'Standar'}`,
      `- Produk inti: ${coreProducts.map((p) => p.name).join(', ')}`,
    ].join('\n');
    navigator.clipboard?.writeText(lines);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 3000);
  };

  return (
    <div className="space-y-0 pb-20">
      {/* Breadcrumb */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 pt-6">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#6b585c]">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="hover:text-[#9d3c5e] min-h-[36px] inline-flex items-center"
          >
            Beranda
          </button>
          <span aria-hidden="true">/</span>
          <button
            type="button"
            onClick={() => onNavigate('quiz')}
            className="hover:text-[#9d3c5e] min-h-[36px] inline-flex items-center"
          >
            Cek Kebutuhan Kulitmu
          </button>
          <span aria-hidden="true">/</span>
          <span className="text-[#9d3c5e] font-semibold">Rekomendasi Produk</span>
        </nav>
      </section>

      {/* Summary Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 pt-5 pb-10">
        <div className="bg-[#f7f3ed] rounded-2xl p-6 sm:p-10 border border-[#dac0c5]/60 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-4">
            <h1 className="font-headline text-3xl sm:text-4xl text-[#1c1c18] leading-tight">
              Saran Rutinitas Perawatan untuk {displayName}
            </h1>
            <p className="text-sm sm:text-base text-[#544246] leading-relaxed">
              Disusun berdasarkan pilihan tipe kulit, keluhan utama, dan pola aktivitas yang Anda isi. Gunakan urutan sederhana di bawah sebagai panduan awal pemakaian.
            </p>

            <div className="flex flex-wrap gap-2.5 pt-1">
              <div className="px-3.5 py-2 rounded-lg bg-white border border-[#dac0c5]/60 text-xs">
                <span className="text-[#6b585c] block text-[11px]">Tipe Kulit</span>
                <span className="font-bold text-[#1c1c18]">{skinLabel}</span>
              </div>
              <div className="px-3.5 py-2 rounded-lg bg-white border border-[#dac0c5]/60 text-xs">
                <span className="text-[#6b585c] block text-[11px]">Keluhan Prioritas</span>
                <span className="font-bold text-[#9d3c5e]">{concernText}</span>
              </div>
              <div className="px-3.5 py-2 rounded-lg bg-white border border-[#dac0c5]/60 text-xs">
                <span className="text-[#6b585c] block text-[11px]">Target Utama</span>
                <span className="font-bold text-[#3f665c]">
                  {GOAL_LABELS[quizState.targetGoal] || 'Hidrasi & kulit sehat'}
                </span>
              </div>
            </div>

            {quizState.isPregnantOrNursing && (
              <div className="p-3.5 rounded-xl bg-white border border-[#3f665c]/40 text-xs text-[#3f665c] flex items-start gap-2.5">
                <span className="material-symbols-outlined text-lg shrink-0" aria-hidden="true">
                  info
                </span>
                <span>
                  Mode aman ibu hamil dan menyusui aktif. Produk dengan Salicylic Acid (BHA) ditandai di daftar bawah agar dapat dilewati, dan pilihan utama berfokus pada Niacinamide, Ceramide, dan Tabir Surya.
                </span>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 bg-white rounded-xl p-6 border border-[#dac0c5]/60 space-y-4">
            <h2 className="font-headline text-lg font-bold text-[#1c1c18]">
              Ringkasan Profil Jawaban
            </h2>
            <dl className="space-y-2.5 text-xs border-y border-[#dac0c5]/30 py-3">
              <div className="flex justify-between gap-2">
                <dt className="text-[#6b585c]">Setelah cuci muka</dt>
                <dd className="font-semibold text-[#1c1c18] text-right">{quizState.postWashCondition}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#6b585c]">Pola rutinitas</dt>
                <dd className="font-semibold text-[#1c1c18] text-right">
                  {quizState.routineComplexity === 'comprehensive' ? 'Lengkap (4-5 tahap)' : 'Ringkas (3 tahap)'}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#6b585c]">Paparan harian</dt>
                <dd className="font-semibold text-[#1c1c18] text-right">
                  {quizState.lifestyleFactors.length > 0
                    ? `${quizState.lifestyleFactors.length} faktor dicatat`
                    : 'Tidak ada catatan khusus'}
                </dd>
              </div>
            </dl>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  document.getElementById('starter-kit')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="flex-1 min-h-[44px] px-4 py-2.5 rounded-full bg-[#9d3c5e] hover:bg-[#85304e] text-white text-xs font-semibold transition-colors"
              >
                Lihat Paket 3 Produk Inti
              </button>
              <button
                type="button"
                onClick={() => onNavigate('quiz')}
                className="min-h-[44px] px-4 py-2.5 rounded-full border border-[#dac0c5] hover:border-[#9d3c5e] text-[#544246] hover:text-[#9d3c5e] text-xs font-semibold transition-colors"
              >
                Ubah Jawaban
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Starter Kit 3 Core Products (Exact math from mockData.ts) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 py-10" id="starter-kit">
        <div className="bg-white rounded-2xl p-6 sm:p-10 border border-[#dac0c5]/60">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[#dac0c5]/40">
            <div>
              <h2 className="font-headline text-2xl sm:text-3xl text-[#1c1c18]">
                Rangkaian 3 Produk Inti
              </h2>
              <p className="text-xs sm:text-sm text-[#544246] mt-1">
                Kombinasi dasar untuk mencerahkan noda kusam, menjaga kelembapan barrier, dan melindungi kulit di siang hari.
              </p>
            </div>

            {starterSavings > 0 && (
              <div className="px-4 py-2.5 rounded-xl bg-[#f7f3ed] border border-[#dac0c5]/50 text-xs">
                <span className="text-[#6b585c] block">Total potongan harga katalog</span>
                <span className="font-headline text-base font-bold text-[#9d3c5e] tabular-nums">
                  Hemat {formatRupiah(starterSavings)}
                </span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-7">
            {coreProducts.map((prod, idx) => (
              <article
                key={prod.id}
                className="bg-[#f7f3ed]/60 rounded-xl p-4 border border-[#dac0c5]/50 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="relative aspect-[4/3] rounded-lg overflow-hidden bg-white mb-3.5 border border-[#dac0c5]/30">
                    <img
                      src={prod.image}
                      alt={prod.altText}
                      width={360}
                      height={270}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded bg-[#1c1c18]/85 text-white text-[11px] font-semibold">
                      Tahap {idx + 1}
                    </span>
                  </div>
                  <h3 className="font-headline text-base font-bold text-[#1c1c18]">{prod.name}</h3>
                  <p className="text-[11px] text-[#6b585c] mt-0.5">
                    {prod.size} • {prod.bpomNo}
                  </p>
                  <p className="text-xs text-[#544246] mt-2 leading-relaxed">{prod.description}</p>
                </div>

                <div className="pt-3 border-t border-[#dac0c5]/30 flex items-center justify-between text-xs">
                  <span className="text-[#6b585c]">Kandungan utama</span>
                  <span className="font-semibold text-[#3f665c] text-right">{prod.concern}</span>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-7 pt-6 border-t border-[#dac0c5]/40 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
            <div className="flex items-baseline gap-3">
              {starterOriginalSum > starterCurrentSum && (
                <span className="text-[#6b585c] line-through text-xs font-semibold tabular-nums">
                  {formatRupiah(starterOriginalSum)}
                </span>
              )}
              <span className="font-headline text-2xl sm:text-3xl font-bold text-[#9d3c5e] tabular-nums">
                {formatRupiah(starterCurrentSum)}
              </span>
              <span className="text-xs text-[#6b585c]">(Total 3 produk)</span>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
              <button
                type="button"
                onClick={() => {
                  onAddStarterKit();
                  onNavigate('checkout');
                }}
                className="min-h-[44px] px-7 py-3 rounded-full bg-[#9d3c5e] hover:bg-[#85304e] text-white text-xs font-semibold transition-colors"
              >
                Beli Ketiga Produk Sekarang
              </button>

              <button
                type="button"
                onClick={handleCopySummary}
                className="min-h-[44px] px-5 py-3 rounded-full border border-[#3f665c] text-[#3f665c] hover:bg-[#c1ebdf]/30 text-xs font-semibold transition-colors"
              >
                {copiedSummary ? 'Ringkasan Disalin' : 'Salin Ringkasan Rutinitas'}
              </button>
              <span className="sr-only" aria-live="polite">
                {copiedSummary ? 'Ringkasan rutinitas disalin ke clipboard' : ''}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Catalog Items Filtered by AM/PM */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 py-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-headline text-2xl sm:text-3xl text-[#1c1c18]">
              Pilihan Produk Satuan dari Katalog
            </h2>
            <p className="text-xs sm:text-sm text-[#544246] mt-1">
              Saring waktu pemakaian untuk memilih produk satuan yang ingin ditambahkan.
            </p>
          </div>

          <div
            role="group"
            aria-label="Filter waktu pemakaian"
            className="inline-flex p-1.5 rounded-xl bg-[#f1ede7] border border-[#dac0c5]/50 gap-1 text-xs"
          >
            {[
              { id: 'all', label: 'Semua Waktu' },
              { id: 'am', label: 'Pagi (AM)' },
              { id: 'pm', label: 'Malam (PM)' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                aria-pressed={activeRoutineFilter === tab.id}
                onClick={() => setActiveRoutineFilter(tab.id as typeof activeRoutineFilter)}
                className={`min-h-[38px] px-4 py-1.5 rounded-lg font-semibold transition-colors ${
                  activeRoutineFilter === tab.id
                    ? 'bg-white text-[#9d3c5e]'
                    : 'text-[#544246] hover:text-[#1c1c18]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {recommendedProducts.map((item) => {
            const isBhaCaution =
              quizState.isPregnantOrNursing && item.activeIngredients.toLowerCase().includes('salicylic');

            return (
              <article
                key={item.id}
                className="bg-white rounded-xl p-4 border border-[#dac0c5]/50 dewy-card-hover flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="relative aspect-[4/3] rounded-lg overflow-hidden bg-[#f7f3ed] mb-3.5">
                    <img
                      src={item.image}
                      alt={item.altText}
                      width={380}
                      height={285}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-2.5 left-2.5 px-2.5 py-0.5 rounded bg-white text-[#1c1c18] text-[11px] font-semibold border border-[#dac0c5]/50">
                      {item.amOrPm === 'both' ? 'Pagi & Malam' : item.amOrPm === 'am' ? 'Pagi' : 'Malam'}
                    </span>
                  </div>

                  <h3 className="font-headline text-base font-bold text-[#1c1c18]">{item.name}</h3>
                  <p className="text-sm font-bold text-[#9d3c5e] mt-1 tabular-nums">
                    {formatRupiah(item.price)}
                  </p>

                  {item.clinicalRationale && (
                    <p className="mt-2.5 p-3 rounded-lg bg-[#f7f3ed] text-xs text-[#544246] leading-relaxed">
                      <strong className="text-[#3f665c] block mb-0.5">Kegunaan:</strong>
                      {item.clinicalRationale}
                    </p>
                  )}

                  {isBhaCaution && (
                    <p className="mt-2 p-2.5 rounded-lg bg-[#ffdad6]/50 text-[#93000a] text-[11px] font-medium">
                      Mengandung Salicylic Acid 2%. Konsultasikan dengan tenaga medis terlebih dahulu bila sedang hamil atau menyusui.
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-[#dac0c5]/30">
                  <button
                    type="button"
                    onClick={() => onAddToCart(item)}
                    className="flex-1 min-h-[44px] px-3 rounded-lg bg-[#9d3c5e] hover:bg-[#85304e] text-white text-xs font-semibold transition-colors"
                  >
                    Tambah ke Keranjang
                  </button>
                  <button
                    type="button"
                    onClick={() => onQuickView(item)}
                    aria-label={`Pratinjau cepat ${item.name}`}
                    className="min-w-[44px] min-h-[44px] rounded-lg border border-[#dac0c5] hover:border-[#9d3c5e] text-[#544246] hover:text-[#9d3c5e] flex items-center justify-center transition-colors"
                  >
                    <span className="material-symbols-outlined text-lg" aria-hidden="true">
                      visibility
                    </span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Usage Schedule AM vs PM */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 py-10">
        <div className="bg-white rounded-2xl p-6 sm:p-10 border border-[#dac0c5]/60">
          <div className="max-w-2xl mb-8">
            <h2 className="font-headline text-2xl sm:text-3xl text-[#1c1c18]">
              Urutan Pemakaian Harian (Pagi &amp; Malam)
            </h2>
            <p className="text-xs sm:text-sm text-[#544246] mt-1">
              Ikuti urutan sederhana ini agar lapisan produk menyerap nyaman dan tidak menumpuk.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-[#f7f3ed] rounded-xl p-5 sm:p-6 border border-[#dac0c5]/40 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#dac0c5]/40">
                <div>
                  <h3 className="font-headline text-lg font-bold text-[#1c1c18]">Rutinitas Pagi (AM)</h3>
                  <p className="text-xs text-[#6b585c]">Fokus hidrasi ringan dan perlindungan UV</p>
                </div>
                <span className="material-symbols-outlined text-[#3f665c]" aria-hidden="true">
                  light_mode
                </span>
              </div>

              <ol className="space-y-3.5 text-xs">
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#ffd9e1] text-[#7f2446] font-bold flex items-center justify-center shrink-0">
                    1
                  </span>
                  <div>
                    <h4 className="font-bold text-[#1c1c18]">Cuci wajah dengan pembersih lembut</h4>
                    <p className="text-[#544246] mt-0.5 leading-relaxed">
                      Bilas wajah dengan air bersih lalu keringkan perlahan dengan handuk bersih.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#ffd9e1] text-[#7f2446] font-bold flex items-center justify-center shrink-0">
                    2
                  </span>
                  <div>
                    <h4 className="font-bold text-[#1c1c18]">Serum Niacinamide 10% (2-3 tetes)</h4>
                    <p className="text-[#544246] mt-0.5 leading-relaxed">
                      Ratakan tipis saat kulit masih agak lembap, terutama di area noda bekas jerawat.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#ffd9e1] text-[#7f2446] font-bold flex items-center justify-center shrink-0">
                    3
                  </span>
                  <div>
                    <h4 className="font-bold text-[#1c1c18]">Pelembap Ceramide Barrier Gel</h4>
                    <p className="text-[#544246] mt-0.5 leading-relaxed">
                      Gunakan secukupnya untuk menjaga kelembapan kulit selama beraktivitas di dalam ruangan maupun luar ruang.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#ffd9e1] text-[#7f2446] font-bold flex items-center justify-center shrink-0">
                    4
                  </span>
                  <div>
                    <h4 className="font-bold text-[#1c1c18]">Tabir Surya SPF 50+ PA++++</h4>
                    <p className="text-[#544246] mt-0.5 leading-relaxed">
                      Oleskan merata dua jari sebelum keluar rumah dan ulangi setiap beberapa jam bila terkena matahari langsung.
                    </p>
                  </div>
                </li>
              </ol>
            </div>

            <div className="bg-[#f7f3ed] rounded-xl p-5 sm:p-6 border border-[#dac0c5]/40 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#dac0c5]/40">
                <div>
                  <h3 className="font-headline text-lg font-bold text-[#1c1c18]">Rutinitas Malam (PM)</h3>
                  <p className="text-xs text-[#6b585c]">Fokus membersihkan sisa sunscreen dan menjaga kelembapan</p>
                </div>
                <span className="material-symbols-outlined text-[#9d3c5e]" aria-hidden="true">
                  bedtime
                </span>
              </div>

              <ol className="space-y-3.5 text-xs">
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#ffd9e1] text-[#7f2446] font-bold flex items-center justify-center shrink-0">
                    1
                  </span>
                  <div>
                    <h4 className="font-bold text-[#1c1c18]">Bersihkan wajah menyeluruh</h4>
                    <p className="text-[#544246] mt-0.5 leading-relaxed">
                      Pastikan sisa tabir surya, debu, dan minyak seharian terangkat sebelum memakai serum.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#ffd9e1] text-[#7f2446] font-bold flex items-center justify-center shrink-0">
                    2
                  </span>
                  <div>
                    <h4 className="font-bold text-[#1c1c18]">Serum sesuai kebutuhan kulit</h4>
                    <p className="text-[#544246] mt-0.5 leading-relaxed">
                      Pakai Radiance Revival Serum secara rutin. Jika memakai produk eksfoliasi BHA, gunakan bergantian di malam berbeda agar kulit tidak perih.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#ffd9e1] text-[#7f2446] font-bold flex items-center justify-center shrink-0">
                    3
                  </span>
                  <div>
                    <h4 className="font-bold text-[#1c1c18]">Kunci kelembapan dengan pelembap</h4>
                    <p className="text-[#544246] mt-0.5 leading-relaxed">
                      Pakai Ceramide Gel atau Bakuchiol Night Cream sesuai kondisi kekeringan kulit sebelum tidur.
                    </p>
                  </div>
                </li>
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Action Bar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 pt-4">
        <div className="bg-[#f7f3ed] rounded-2xl p-6 sm:p-8 border border-[#dac0c5]/60 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div className="space-y-1 max-w-xl">
            <h2 className="font-headline text-xl sm:text-2xl text-[#1c1c18]">
              Simpan atau cetak panduan rutinitas ini
            </h2>
            <p className="text-xs sm:text-sm text-[#544246]">
              Anda dapat mencetak ringkasan halaman ini atau menelusuri katalog lengkap sebelum memutuskan produk yang ingin dibeli.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[44px] px-5 py-2.5 rounded-full bg-white border border-[#dac0c5] hover:border-[#9d3c5e] text-[#1c1c18] text-xs font-semibold transition-colors inline-flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-base" aria-hidden="true">
                print
              </span>
              <span>Cetak Panduan</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('catalog')}
              className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#3f665c] hover:bg-[#274e45] text-white text-xs font-semibold transition-colors"
            >
              Buka Katalog Lengkap
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
