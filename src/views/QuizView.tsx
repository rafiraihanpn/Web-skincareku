import React, { useState } from 'react';
import { ActiveScreen, QuizState } from '../types';

interface QuizViewProps {
  quizState: QuizState;
  onUpdateQuizState: (updater: (prev: QuizState) => QuizState) => void;
  onCompleteQuiz: (state: QuizState) => void;
  onNavigate: (screen: ActiveScreen) => void;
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
  dehydrated: 'Kering & Dehidrasi',
  tropical_irritation: 'Iritasi Cuaca Tropis',
};

const TEXTURE_LABELS: Record<string, string> = {
  watery_gel: 'Watery Gel Ringan',
  rich_cream: 'Krim Kaya Nutrisi',
  mist_essence: 'Essence / Cair Ringan',
};

export const QuizView: React.FC<QuizViewProps> = ({
  quizState,
  onUpdateQuizState,
  onCompleteQuiz,
}) => {
  const [localState, setLocalState] = useState<QuizState>(quizState);

  const toggleConcern = (concernKey: string) => {
    setLocalState((prev) => {
      let updated: string[];
      if (prev.concerns.includes(concernKey)) {
        updated = prev.concerns.filter((c) => c !== concernKey);
      } else {
        if (prev.concerns.length >= 2) {
          updated = [prev.concerns[1], concernKey];
        } else {
          updated = [...prev.concerns, concernKey];
        }
      }
      return { ...prev, concerns: updated };
    });
  };

  const toggleLifestyle = (factor: string) => {
    setLocalState((prev) => {
      const exists = prev.lifestyleFactors.includes(factor);
      const updated = exists
        ? prev.lifestyleFactors.filter((f) => f !== factor)
        : [...prev.lifestyleFactors, factor];
      return { ...prev, lifestyleFactors: updated };
    });
  };

  const handleSubmit = () => {
    onUpdateQuizState(() => localState);
    onCompleteQuiz(localState);
  };

  const estimatedFocus =
    localState.concerns.includes('dark_spots') && localState.concerns.includes('skin_barrier')
      ? 'Mencerahkan Noda & Memperkuat Skin Barrier'
      : localState.concerns.includes('active_acne')
      ? 'Membersihkan Pori & Mengontrol Minyak'
      : localState.concerns.includes('anti_aging')
      ? 'Menjaga Elastisitas & Haluskan Tekstur'
      : 'Hidrasi Harian & Perlindungan UV';

  const selectedSkinLabel = SKIN_TYPE_LABELS[localState.baseSkinType] || localState.baseSkinType;
  const selectedTextureLabel = TEXTURE_LABELS[localState.texturePref] || 'Watery Gel Ringan';

  return (
    <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 md:px-12 py-8 md:py-12">
      {/* Header */}
      <div className="max-w-3xl mb-10">
        <h1 className="font-headline text-3xl sm:text-4xl text-[#1c1c18] tracking-tight mb-2">
          Cek Kebutuhan Kulitmu
        </h1>
        <p className="text-sm sm:text-base text-[#544246] leading-relaxed">
          Jawab lima bagian singkat di bawah untuk melihat pilihan produk yang paling sesuai dengan jenis kulit, keluhan, dan rutinitas harian Anda.
        </p>

        <nav aria-label="Navigasi langkah kuesioner" className="mt-5 flex flex-wrap items-center gap-2 text-xs">
          {[
            { href: '#langkah-1', num: 1, label: 'Jenis Kulit' },
            { href: '#langkah-2', num: 2, label: 'Keluhan Utama' },
            { href: '#langkah-3', num: 3, label: 'Aktivitas Harian' },
            { href: '#langkah-4', num: 4, label: 'Rutinitas & Tekstur' },
            { href: '#langkah-5', num: 5, label: 'Target & Nama' },
          ].map((step) => (
            <a
              key={step.num}
              href={step.href}
              className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#f7f3ed] border border-[#dac0c5]/50 hover:border-[#9d3c5e] text-[#544246] hover:text-[#9d3c5e] transition-colors inline-flex items-center gap-1.5 font-medium"
            >
              <span className="font-bold text-[#9d3c5e]">{step.num}.</span>
              <span>{step.label}</span>
            </a>
          ))}
        </nav>
      </div>

      {/* 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: 5 Steps */}
        <div className="lg:col-span-8 space-y-8">
          {/* LANGKAH 1 */}
          <section id="langkah-1" className="bg-white p-6 sm:p-7 rounded-2xl border border-[#dac0c5]/60 scroll-mt-24">
            <div className="pb-4 border-b border-[#dac0c5]/30 mb-5">
              <span className="text-xs font-semibold text-[#3f665c]">Bagian 1 dari 5</span>
              <h2 className="font-headline text-xl font-bold text-[#1c1c18] mt-0.5">
                Jenis Kulit dan Kondisi Setelah Cuci Muka
              </h2>
            </div>

            <fieldset className="mb-6">
              <legend className="font-headline text-base text-[#1c1c18] mb-1.5 font-bold">
                Apa tipe kulit Anda sehari-hari?
              </legend>
              <p className="text-xs text-[#544246] mb-3.5">
                Pilih kondisi yang paling sering Anda rasakan pada area pipi dan T-zone.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { id: 'normal', title: 'Normal', desc: 'Seimbang, jarang berminyak atau kering' },
                  { id: 'oily', title: 'Berminyak', desc: 'Cepat mengkilap di dahi dan hidung' },
                  { id: 'dry', title: 'Kering', desc: 'Terasa kaku atau mudah mengelupas' },
                  { id: 'combination', title: 'Kombinasi', desc: 'Berminyak di T-zone, pipi lebih kering' },
                  {
                    id: 'sensitive',
                    title: 'Sensitif & Mudah Merah',
                    desc: 'Cepat perih atau memerah saat cuaca panas atau berganti produk',
                    wide: true,
                  },
                ].map((item) => {
                  const isChecked = localState.baseSkinType === item.id;
                  return (
                    <label
                      key={item.id}
                      className={`relative flex items-center justify-between p-4 rounded-xl border transition-colors min-h-[56px] ${
                        item.wide ? 'sm:col-span-2' : ''
                      } ${
                        isChecked
                          ? 'border-2 border-[#9d3c5e] bg-[#ffd9e1]/20'
                          : 'border-[#dac0c5]/60 bg-white hover:border-[#9d3c5e]'
                      }`}
                    >
                      <input
                        type="radio"
                        name="baseSkinType"
                        value={item.id}
                        checked={isChecked}
                        onChange={() => setLocalState({ ...localState, baseSkinType: item.id })}
                        className="sr-only"
                      />
                      <div className="pr-3">
                        <span className={`block text-xs font-bold ${isChecked ? 'text-[#9d3c5e]' : 'text-[#1c1c18]'}`}>
                          {item.title}
                        </span>
                        <span className="text-[11px] text-[#544246]">{item.desc}</span>
                      </div>
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                          isChecked ? 'bg-[#9d3c5e] text-white' : 'border-2 border-[#dac0c5]'
                        }`}
                        aria-hidden="true"
                      >
                        {isChecked && <span className="material-symbols-outlined text-xs">check</span>}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <fieldset className="pt-5 border-t border-[#dac0c5]/30">
              <legend className="font-headline text-base text-[#1c1c18] mb-1.5 font-bold">
                Bagaimana rasa kulit 2-3 jam setelah mencuci wajah?
              </legend>
              <p className="text-xs text-[#544246] mb-3">
                Sebelum memakai pelembap atau riasan apa pun.
              </p>
              <div className="flex flex-wrap gap-2">
                {[
                  'Berminyak di zona T (dahi & hidung)',
                  'Terasa kencang & tertarik',
                  'Lembap pas & nyaman',
                  'Mengkilap merata di seluruh wajah',
                ].map((cond) => {
                  const isSelected = localState.postWashCondition === cond;
                  return (
                    <button
                      key={cond}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setLocalState({ ...localState, postWashCondition: cond })}
                      className={`min-h-[40px] px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
                        isSelected
                          ? 'bg-[#3f665c] text-white border border-[#3f665c]'
                          : 'bg-[#f7f3ed] text-[#544246] border border-[#dac0c5]/60 hover:border-[#9d3c5e]'
                      }`}
                    >
                      {cond}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          </section>

          {/* LANGKAH 2 */}
          <section id="langkah-2" className="bg-white p-6 sm:p-7 rounded-2xl border border-[#dac0c5]/60 scroll-mt-24">
            <div className="pb-4 border-b border-[#dac0c5]/30 mb-5">
              <span className="text-xs font-semibold text-[#9d3c5e]">Bagian 2 dari 5</span>
              <h2 className="font-headline text-xl font-bold text-[#1c1c18] mt-0.5">
                Keluhan Kulit yang Ingin Diprioritaskan
              </h2>
              <p className="text-xs text-[#544246] mt-1">
                Pilih maksimal 2 fokus keluhan agar saran produk tetap ringkas dan tidak tumpang tindih.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {[
                {
                  id: 'dark_spots',
                  title: 'Flek Hitam & Bekas Jerawat',
                  desc: 'Noda bekas jerawat kecokelatan atau kemerahan dan warna kulit kurang merata.',
                  formula: 'Niacinamide + Alpha Arbutin',
                },
                {
                  id: 'skin_barrier',
                  title: 'Skin Barrier Melemah & Kemerahan',
                  desc: 'Kulit terasa perih, mudah memerah, atau mengelupas setelah memakai produk tertentu.',
                  formula: '5X Ceramide + Centella',
                },
                {
                  id: 'active_acne',
                  title: 'Jerawat Aktif & Pori Tersumbat',
                  desc: 'Komedo, bruntusan, atau minyak berlebih di area dahi, hidung, dan dagu.',
                  formula: 'Salicylic Acid 2% + Zinc PCA',
                },
                {
                  id: 'anti_aging',
                  title: 'Garis Halus & Elastisitas',
                  desc: 'Garis halus di sekitar mata dan senyum yang mulai terlihat.',
                  formula: '1% Bakuchiol + Peptide',
                },
                {
                  id: 'dehydrated',
                  title: 'Kulit Kering & Kurang Lembap',
                  desc: 'Terasa kesat, kusam, dan butuh tambahan hidrasi ringan.',
                  formula: 'Hyaluronic Acid + Ceramide',
                },
                {
                  id: 'tropical_irritation',
                  title: 'Iritasi Panas & Matahari',
                  desc: 'Kemerahan setelah terpapar terik atau perubahan suhu ruangan ber-AC.',
                  formula: 'Zinc Oxide SPF 50+ + Cica',
                },
              ].map((c) => {
                const isSelected = localState.concerns.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => toggleConcern(c.id)}
                    className={`p-4 rounded-xl text-left transition-colors flex flex-col justify-between ${
                      isSelected
                        ? 'border-2 border-[#9d3c5e] bg-[#ffd9e1]/20'
                        : 'border border-[#dac0c5]/60 bg-white hover:border-[#9d3c5e]'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h3 className="font-headline text-base font-bold text-[#1c1c18] leading-snug">
                          {c.title}
                        </h3>
                        <span
                          className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                            isSelected ? 'bg-[#9d3c5e] text-white' : 'border border-[#dac0c5]'
                          }`}
                          aria-hidden="true"
                        >
                          {isSelected && <span className="material-symbols-outlined text-xs">check</span>}
                        </span>
                      </div>
                      <p className="text-xs text-[#544246] leading-relaxed mb-3">{c.desc}</p>
                    </div>

                    <div className="pt-2.5 border-t border-[#dac0c5]/30 flex items-center justify-between text-[11px]">
                      <span className="text-[#6b585c]">Kandungan terkait:</span>
                      <span className="font-semibold text-[#3f665c]">{c.formula}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* LANGKAH 3 */}
          <section id="langkah-3" className="bg-white p-6 sm:p-7 rounded-2xl border border-[#dac0c5]/60 scroll-mt-24">
            <div className="pb-4 border-b border-[#dac0c5]/30 mb-5">
              <span className="text-xs font-semibold text-[#3f665c]">Bagian 3 dari 5</span>
              <h2 className="font-headline text-xl font-bold text-[#1c1c18] mt-0.5">
                Kebiasaan &amp; Lingkungan Sehari-hari
              </h2>
            </div>

            <fieldset className="mb-6">
              <legend className="font-headline text-base text-[#1c1c18] mb-1.5 font-bold">
                Kondisi aktivitas harian Anda:
              </legend>
              <p className="text-xs text-[#544246] mb-3.5">
                Boleh memilih lebih dari satu kondisi yang paling sering dialami.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { title: 'Terpapar AC ruangan > 6 jam/hari', desc: 'Kulit lebih cepat kehilangan kadar air' },
                  { title: 'Sering terpapar matahari & debu jalan', desc: 'Aktivitas luar ruang atau berkendara rutin' },
                  { title: 'Waktu tidur kurang dari 6 jam', desc: 'Kulit tampak lebih mudah lelah atau kusam' },
                  { title: 'Sering beraktivitas di lingkungan lembap', desc: 'Mudah berkeringat sehingga butuh tekstur ringan' },
                ].map((item) => {
                  const isChecked = localState.lifestyleFactors.includes(item.title);
                  return (
                    <label
                      key={item.title}
                      className={`flex items-start gap-3 p-4 rounded-xl border transition-colors ${
                        isChecked
                          ? 'border-2 border-[#9d3c5e] bg-[#ffd9e1]/15'
                          : 'border-[#dac0c5]/60 bg-white hover:border-[#9d3c5e]/60'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleLifestyle(item.title)}
                        className="rounded text-[#9d3c5e] focus:ring-[#9d3c5e] h-4 w-4 mt-0.5 shrink-0"
                      />
                      <div>
                        <span className="block text-xs font-bold text-[#1c1c18]">{item.title}</span>
                        <span className="text-[11px] text-[#544246]">{item.desc}</span>
                      </div>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <fieldset className="pt-5 border-t border-[#dac0c5]/30">
              <legend className="font-headline text-base text-[#1c1c18] mb-2.5 font-bold">
                Seberapa rutin Anda memakai sunscreen saat ini?
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { id: 'daily', label: 'Setiap hari di pagi hari' },
                  { id: 'occasional', label: 'Kadang-kadang saat keluar rumah' },
                  { id: 'rare', label: 'Jarang atau belum rutin' },
                ].map((s) => {
                  const isSelected = localState.sunscreenUsage === s.id;
                  return (
                    <label
                      key={s.id}
                      className={`p-3.5 rounded-xl border flex items-center justify-between text-xs font-semibold transition-colors min-h-[48px] ${
                        isSelected
                          ? 'border-2 border-[#9d3c5e] bg-[#ffd9e1]/20 text-[#9d3c5e]'
                          : 'border-[#dac0c5]/60 bg-white text-[#1c1c18] hover:border-[#9d3c5e]'
                      }`}
                    >
                      <input
                        type="radio"
                        name="sunscreenUsage"
                        value={s.id}
                        checked={isSelected}
                        onChange={() => setLocalState({ ...localState, sunscreenUsage: s.id })}
                        className="sr-only"
                      />
                      <span>{s.label}</span>
                      <span
                        className={`w-4 h-4 rounded-full shrink-0 ${
                          isSelected ? 'bg-[#9d3c5e]' : 'border border-[#dac0c5]'
                        }`}
                        aria-hidden="true"
                      />
                    </label>
                  );
                })}
              </div>
            </fieldset>
          </section>

          {/* LANGKAH 4 */}
          <section id="langkah-4" className="bg-white p-6 sm:p-7 rounded-2xl border border-[#dac0c5]/60 scroll-mt-24">
            <div className="pb-4 border-b border-[#dac0c5]/30 mb-5">
              <span className="text-xs font-semibold text-[#3f665c]">Bagian 4 dari 5</span>
              <h2 className="font-headline text-xl font-bold text-[#1c1c18] mt-0.5">
                Pilihan Rutinitas, Tekstur, dan Kehamilan
              </h2>
            </div>

            <fieldset className="mb-6">
              <legend className="font-headline text-base text-[#1c1c18] mb-2.5 font-bold">
                Jumlah tahapan perawatan yang paling nyaman dijalani:
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {[
                  {
                    id: 'minimalist',
                    title: 'Ringkas (3 Tahap)',
                    desc: 'Pembersih, serum atau pelembap inti, dan sunscreen pagi hari.',
                  },
                  {
                    id: 'comprehensive',
                    title: 'Lengkap (4-5 Tahap)',
                    desc: 'Rutinitas menyeluruh termasuk produk target malam hari.',
                  },
                ].map((opt) => {
                  const isChecked = localState.routineComplexity === opt.id;
                  return (
                    <label
                      key={opt.id}
                      className={`p-4 rounded-xl border transition-colors ${
                        isChecked
                          ? 'border-2 border-[#9d3c5e] bg-[#ffd9e1]/20'
                          : 'border-[#dac0c5]/60 bg-white hover:border-[#9d3c5e]'
                      }`}
                    >
                      <input
                        type="radio"
                        name="routineComplexity"
                        value={opt.id}
                        checked={isChecked}
                        onChange={() => setLocalState({ ...localState, routineComplexity: opt.id })}
                        className="sr-only"
                      />
                      <div className="flex items-start justify-between mb-1.5">
                        <span className={`font-headline text-base font-bold ${isChecked ? 'text-[#9d3c5e]' : 'text-[#1c1c18]'}`}>
                          {opt.title}
                        </span>
                        <span
                          className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                            isChecked ? 'bg-[#9d3c5e] text-white' : 'border-2 border-[#dac0c5]'
                          }`}
                          aria-hidden="true"
                        >
                          {isChecked && <span className="material-symbols-outlined text-xs">check</span>}
                        </span>
                      </div>
                      <p className="text-xs text-[#544246] leading-relaxed">{opt.desc}</p>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <fieldset className="mb-6 pt-5 border-t border-[#dac0c5]/30">
              <legend className="font-headline text-base text-[#1c1c18] mb-2.5 font-bold">
                Tekstur produk yang lebih disukai:
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { id: 'watery_gel', title: 'Watery Gel Ringan', desc: 'Cepat menyerap, nyaman di cuaca panas' },
                  { id: 'rich_cream', title: 'Krim Lembap', desc: 'Memberi lapisan lembap ekstra saat malam' },
                  { id: 'mist_essence', title: 'Essence Cair', desc: 'Ringan di kulit dan mudah diratakan' },
                ].map((t) => {
                  const isChecked = localState.texturePref === t.id;
                  return (
                    <label
                      key={t.id}
                      className={`p-4 rounded-xl border transition-colors ${
                        isChecked
                          ? 'border-2 border-[#9d3c5e] bg-[#ffd9e1]/20'
                          : 'border-[#dac0c5]/60 bg-white hover:border-[#9d3c5e]'
                      }`}
                    >
                      <input
                        type="radio"
                        name="texturePref"
                        value={t.id}
                        checked={isChecked}
                        onChange={() => setLocalState({ ...localState, texturePref: t.id })}
                        className="sr-only"
                      />
                      <span className={`block text-xs font-bold ${isChecked ? 'text-[#9d3c5e]' : 'text-[#1c1c18]'}`}>
                        {t.title}
                      </span>
                      <span className="text-[11px] text-[#544246] block mt-1">{t.desc}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <div className="pt-5 border-t border-[#dac0c5]/30">
              <label
                htmlFor="pregnant-nursing-toggle"
                className="flex items-center justify-between p-4 rounded-xl bg-[#f7f3ed] border border-[#3f665c]/30 cursor-pointer gap-4"
              >
                <div>
                  <span className="text-xs font-bold text-[#1c1c18] block">
                    Sedang hamil atau menyusui?
                  </span>
                  <span className="text-xs text-[#544246] mt-0.5 block leading-relaxed">
                    Jika aktif, halaman hasil akan menandai produk dengan eksfoliasi asam dosis tinggi seperti BHA agar Anda bisa memilih alternatif yang lebih lembut seperti Bakuchiol atau Ceramide.
                  </span>
                </div>

                <input
                  id="pregnant-nursing-toggle"
                  type="checkbox"
                  checked={localState.isPregnantOrNursing}
                  onChange={(e) =>
                    setLocalState({ ...localState, isPregnantOrNursing: e.target.checked })
                  }
                  className="w-5 h-5 rounded text-[#3f665c] focus:ring-[#3f665c] shrink-0"
                />
              </label>
            </div>
          </section>

          {/* LANGKAH 5 */}
          <section id="langkah-5" className="bg-white p-6 sm:p-7 rounded-2xl border border-[#dac0c5]/60 scroll-mt-24">
            <div className="pb-4 border-b border-[#dac0c5]/30 mb-5">
              <span className="text-xs font-semibold text-[#9d3c5e]">Bagian 5 dari 5</span>
              <h2 className="font-headline text-xl font-bold text-[#1c1c18] mt-0.5">
                Target Perawatan &amp; Identitas Ringkasan
              </h2>
            </div>

            <fieldset className="mb-6">
              <legend className="font-headline text-base text-[#1c1c18] mb-2.5 font-bold">
                Hasil utama yang ingin Anda fokuskan lebih dulu:
              </legend>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { id: 'brightening', title: 'Wajah lebih cerah & noda memudar', desc: 'Fokus meratakan warna kulit kusam' },
                  { id: 'barrier_calm', title: 'Kulit lebih tenang & barrier terjaga', desc: 'Mengurangi rasa perih dan kemerahan' },
                  { id: 'clear_pores', title: 'Pori bersih & jerawat mereda', desc: 'Mengurangi komedo dan minyak berlebih' },
                  { id: 'dewy_glow', title: 'Kulit terasa kenyal & lembap', desc: 'Menjaga hidrasi kulit sepanjang hari' },
                ].map((g) => {
                  const isSelected = localState.targetGoal === g.id;
                  return (
                    <label
                      key={g.id}
                      className={`flex items-start gap-3 p-4 rounded-xl border transition-colors ${
                        isSelected
                          ? 'border-2 border-[#9d3c5e] bg-[#ffd9e1]/20'
                          : 'border-[#dac0c5]/60 bg-white hover:border-[#9d3c5e]'
                      }`}
                    >
                      <input
                        type="radio"
                        name="targetGoal"
                        value={g.id}
                        checked={isSelected}
                        onChange={() => setLocalState({ ...localState, targetGoal: g.id })}
                        className="sr-only"
                      />
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                          isSelected ? 'bg-[#9d3c5e] text-white' : 'border-2 border-[#dac0c5]'
                        }`}
                        aria-hidden="true"
                      >
                        {isSelected && <span className="material-symbols-outlined text-xs">check</span>}
                      </span>
                      <div>
                        <span className={`block text-xs font-bold ${isSelected ? 'text-[#9d3c5e]' : 'text-[#1c1c18]'}`}>
                          {g.title}
                        </span>
                        <span className="text-[11px] text-[#544246]">{g.desc}</span>
                      </div>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <div className="pt-5 border-t border-[#dac0c5]/30 space-y-4">
              <h3 className="font-headline text-base text-[#1c1c18] font-bold">
                Nama pada ringkasan hasil (opsional)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[#544246] font-semibold mb-1.5" htmlFor="client_name">
                    Nama Panggilan
                  </label>
                  <input
                    id="client_name"
                    type="text"
                    value={localState.clientName === 'Clara' ? '' : localState.clientName}
                    onChange={(e) => setLocalState({ ...localState, clientName: e.target.value })}
                    placeholder="Contoh: Rina"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#dac0c5] focus:border-[#9d3c5e] text-xs bg-[#fdf9f3]/60 focus:bg-white placeholder:text-[#6b585c]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#544246] font-semibold mb-1.5" htmlFor="client_contact">
                    No. WhatsApp atau Email (Opsional)
                  </label>
                  <input
                    id="client_contact"
                    type="text"
                    value={localState.clientContact === 'clara.pratiwi@gmail.com' ? '' : localState.clientContact}
                    onChange={(e) => setLocalState({ ...localState, clientContact: e.target.value })}
                    placeholder="08xx-xxxx-xxxx atau nama@email.com"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#dac0c5] focus:border-[#9d3c5e] text-xs bg-[#fdf9f3]/60 focus:bg-white placeholder:text-[#6b585c]"
                  />
                </div>
              </div>
              <p className="text-[11px] text-[#6b585c]">
                Data ini hanya dipakai untuk menampilkan nama Anda pada halaman rekomendasi dan mengisi awal formulir checkout jika diinginkan.
              </p>
            </div>
          </section>

          <div className="p-5 bg-white rounded-2xl border border-[#dac0c5]/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold text-[#1c1c18]">Semua bagian sudah siap</p>
              <p className="text-xs text-[#544246]">
                Lihat rekomendasi produk dan urutan pemakaian sesuai pilihan Anda.
              </p>
            </div>
            <button
              type="button"
              onClick={handleSubmit}
              className="w-full sm:w-auto min-h-[44px] px-7 py-3 rounded-full bg-[#9d3c5e] hover:bg-[#85304e] text-white text-xs font-semibold transition-colors shrink-0"
            >
              Lihat Rekomendasi Produk
            </button>
          </div>
        </div>

        {/* Right: Sticky Live Summary Sidebar */}
        <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
          <div className="bg-white p-6 rounded-2xl border border-[#dac0c5]/60 space-y-5">
            <div className="pb-3 border-b border-[#dac0c5]/30">
              <h2 className="font-headline text-lg font-bold text-[#1c1c18]">
                Ringkasan Pilihan Anda
              </h2>
              <p className="text-xs text-[#6b585c] mt-0.5">
                Berubah otomatis mengikuti isian formulir.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <span className="text-[11px] text-[#6b585c] font-semibold block mb-1.5">
                  Tipe &amp; Keluhan Dipilih
                </span>
                <div className="flex flex-wrap gap-1.5">
                  <span className="px-2.5 py-1 rounded-md bg-[#f7f3ed] text-[#1c1c18] text-[11px] border border-[#dac0c5]/50 font-semibold">
                    Kulit {selectedSkinLabel}
                  </span>
                  {localState.concerns.length > 0 ? (
                    localState.concerns.map((c) => (
                      <span
                        key={c}
                        className="px-2.5 py-1 rounded-md bg-[#ffd9e1] text-[#7f2446] text-[11px] font-semibold"
                      >
                        {CONCERN_LABELS[c] || c}
                      </span>
                    ))
                  ) : (
                    <span className="text-[11px] text-[#6b585c]">Belum memilih keluhan</span>
                  )}
                </div>
              </div>

              <div>
                <span className="text-[11px] text-[#6b585c] font-semibold block">
                  Arah Perawatan
                </span>
                <p className="font-headline text-base text-[#9d3c5e] font-bold mt-1">
                  {estimatedFocus}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-[#f7f3ed] border border-[#dac0c5]/40 text-xs text-[#544246] space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#6b585c]">Filter Bumil/Busui:</span>
                  <span className="text-[#3f665c] font-semibold">
                    {localState.isPregnantOrNursing ? 'Aktif' : 'Standar'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#6b585c]">Tekstur:</span>
                  <span className="text-[#1c1c18] font-medium">{selectedTextureLabel}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#6b585c]">Pola Rutinitas:</span>
                  <span className="text-[#1c1c18] font-medium">
                    {localState.routineComplexity === 'comprehensive' ? 'Lengkap (4-5 tahap)' : 'Ringkas (3 tahap)'}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSubmit}
              className="w-full min-h-[44px] py-3 px-4 rounded-full bg-[#9d3c5e] hover:bg-[#85304e] text-white text-xs font-semibold transition-colors"
            >
              Tampilkan Rekomendasi Produk
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};
