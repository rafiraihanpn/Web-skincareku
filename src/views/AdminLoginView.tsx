import React, { useState } from 'react';
import { ActiveScreen } from '../types';
import bannerImg from '../assets/images/skincare_banner_1791785884072.jpg';

interface AdminLoginViewProps {
  onLoginSuccess: () => void;
  onNavigate: (screen: ActiveScreen) => void;
}

export const AdminLoginView: React.FC<AdminLoginViewProps> = ({
  onLoginSuccess,
  onNavigate,
}) => {
  const [authMode, setAuthMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [identifier, setIdentifier] = useState('admin@skincareku.id');
  const [password, setPassword] = useState('admin123');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [infoMessage, setInfoMessage] = useState('');

  const switchMode = (nextMode: 'login' | 'register' | 'forgot') => {
    setAuthMode(nextMode);
    setErrorMessage('');
    setInfoMessage('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setInfoMessage('');

    if (!identifier.trim()) {
      setErrorMessage('Mohon masukkan email atau username Anda.');
      return;
    }

    if (authMode === 'forgot') {
      setIsLoading(true);
      setTimeout(() => {
        setIsLoading(false);
        setInfoMessage(
          `Tautan pemulihan kata sandi telah dikirim ke ${identifier.trim()}.`
        );
      }, 450);
      return;
    }

    if (password.length < 4) {
      setErrorMessage('Kata sandi minimal terdiri dari 4 karakter.');
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      if (authMode === 'register') {
        setInfoMessage('Akun baru berhasil didaftarkan. Anda dapat masuk sekarang.');
        setAuthMode('login');
        return;
      }
      onLoginSuccess();
    }, 450);
  };

  const handleGoogleLogin = () => {
    setErrorMessage('');
    setInfoMessage('');
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      onLoginSuccess();
    }, 450);
  };

  return (
    <div className="min-h-screen bg-[#fdf9f3] text-[#1c1c18] font-body flex flex-col justify-center px-4 py-8 sm:px-6 lg:px-12">
      <div className="w-full max-w-5xl mx-auto">
        {/* Top Minimal Navigation */}
        <div className="mb-6 flex items-center justify-between">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-2 min-h-[40px] px-2 text-xs font-semibold text-[#544246] hover:text-[#9d3c5e] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9d3c5e] rounded-lg cursor-pointer whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-base" aria-hidden="true">
              arrow_back
            </span>
            <span>Kembali ke Beranda</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="md:hidden font-headline text-xl font-semibold text-[#9d3c5e] tracking-tight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9d3c5e] rounded-lg px-2 py-1"
          >
            Skincareku
          </button>
        </div>

        {/* Main Split-Screen Container (Desktop Landscape) / Centered Card (Mobile) */}
        <main className="bg-white rounded-3xl border border-[#dac0c5]/50 shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-12 items-stretch">
          {/* Left Panel: Brand Visual & Botanical Identity (Hidden on narrow mobile for clean centered card) */}
          <div className="hidden md:flex md:col-span-6 relative bg-[#f7f3ed] flex-col justify-between overflow-hidden min-h-[560px]">
            <img
              src={bannerImg}
              alt="Rangkaian perawatan kulit botani klinis Skincareku"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#1c1c18]/80 via-[#1c1c18]/25 to-[#1c1c18]/35"
              aria-hidden="true"
            />

            {/* Top Brand Wordmark */}
            <div className="relative z-10 p-10">
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="inline-flex items-center gap-3 text-left group focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white rounded-xl cursor-pointer"
              >
                <div className="w-10 h-10 rounded-full bg-[#ffd9e1] flex items-center justify-center text-[#9d3c5e] transition-transform duration-150 group-hover:scale-105">
                  <span className="material-symbols-outlined text-xl" aria-hidden="true">
                    spa
                  </span>
                </div>
                <span className="font-headline text-2xl font-semibold text-white tracking-tight whitespace-nowrap">
                  Skincareku
                </span>
              </button>
            </div>

            {/* Bottom Editorial Copy */}
            <div className="relative z-10 p-10 space-y-3">
              <p className="text-xs font-medium text-[#ffd9e1] tracking-wide">
                Botanical &amp; Clinical Skincare
              </p>
              <h1 className="font-headline text-3xl font-semibold text-white leading-snug text-balance">
                Perawatan kulit personal, terkelola dalam satu ruang.
              </h1>
              <p className="text-sm text-white/85 leading-relaxed max-w-sm">
                Masuk untuk mengakses katalog klinis, riwayat diagnosis Cek Kebutuhan Kulitmu, dan manajemen pesanan toko secara real-time.
              </p>
            </div>
          </div>

          {/* Right Panel: Minimalist Login Form */}
          <div className="md:col-span-6 p-7 sm:p-10 lg:p-14 flex flex-col justify-center bg-white">
            <div className="w-full max-w-sm mx-auto">
              {/* Mobile Brand Accent */}
              <div className="md:hidden flex items-center gap-2.5 mb-6">
                <div className="w-9 h-9 rounded-full bg-[#ffd9e1] flex items-center justify-center text-[#9d3c5e]">
                  <span className="material-symbols-outlined text-lg" aria-hidden="true">
                    spa
                  </span>
                </div>
                <span className="text-xs font-medium text-[#544246]">
                  Botanical &amp; Clinical Skincare
                </span>
              </div>

              {/* Heading */}
              <div className="mb-8">
                <h2 className="font-headline text-2xl sm:text-3xl font-semibold text-[#1c1c18] tracking-tight text-balance">
                  {authMode === 'login' && 'Selamat Datang Kembali'}
                  {authMode === 'register' && 'Daftar Akun Baru'}
                  {authMode === 'forgot' && 'Pulihkan Kata Sandi'}
                </h2>
                <p className="text-sm text-[#544246] mt-2 leading-relaxed">
                  {authMode === 'login' &&
                    'Masuk dengan email atau username untuk melanjutkan.'}
                  {authMode === 'register' &&
                    'Buat akun Skincareku untuk memulai pengalaman belanja personal.'}
                  {authMode === 'forgot' &&
                    'Masukkan email atau username Anda untuk menerima tautan pemulihan.'}
                </p>
              </div>

              {/* Status Alerts */}
              {errorMessage && (
                <div
                  role="alert"
                  className="mb-5 px-4 py-3 rounded-xl bg-[#ffdad6]/70 border border-[#ba1a1a]/30 text-[#93000a] text-xs font-medium flex items-center gap-2.5"
                >
                  <span className="material-symbols-outlined text-base shrink-0" aria-hidden="true">
                    error
                  </span>
                  <span>{errorMessage}</span>
                </div>
              )}

              {infoMessage && (
                <div
                  role="status"
                  className="mb-5 px-4 py-3 rounded-xl bg-[#c1ebdf]/50 border border-[#3f665c]/30 text-[#00201a] text-xs font-medium flex items-center gap-2.5"
                >
                  <span className="material-symbols-outlined text-base shrink-0 text-[#3f665c]" aria-hidden="true">
                    check_circle
                  </span>
                  <span>{infoMessage}</span>
                </div>
              )}

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <div>
                  <label
                    htmlFor="login-identifier"
                    className="block text-xs font-semibold text-[#1c1c18] mb-2"
                  >
                    Email atau Username
                  </label>
                  <input
                    id="login-identifier"
                    name="identifier"
                    type="text"
                    autoComplete="username"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="nama@skincareku.id"
                    aria-invalid={Boolean(errorMessage && !identifier.trim())}
                    className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#fdf9f3]/60 border border-[#dac0c5] text-sm text-[#1c1c18] placeholder:text-[#877276] transition-colors duration-150 focus:bg-white focus:outline-none focus:border-[#9d3c5e] focus:ring-2 focus:ring-[#9d3c5e]/20"
                  />
                </div>

                {authMode !== 'forgot' && (
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label
                        htmlFor="login-password"
                        className="block text-xs font-semibold text-[#1c1c18]"
                      >
                        Kata Sandi
                      </label>
                      {authMode === 'login' && (
                        <button
                          type="button"
                          onClick={() => switchMode('forgot')}
                          className="text-xs font-semibold text-[#3f665c] hover:text-[#9d3c5e] hover:underline transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9d3c5e] rounded cursor-pointer whitespace-nowrap"
                        >
                          Lupa Password?
                        </button>
                      )}
                    </div>

                    <div className="relative">
                      <input
                        id="login-password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete={
                          authMode === 'register' ? 'new-password' : 'current-password'
                        }
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Masukkan kata sandi"
                        aria-invalid={Boolean(errorMessage && password.length < 4)}
                        className="w-full min-h-[44px] pl-4 pr-12 py-2.5 rounded-xl bg-[#fdf9f3]/60 border border-[#dac0c5] text-sm text-[#1c1c18] placeholder:text-[#877276] transition-colors duration-150 focus:bg-white focus:outline-none focus:border-[#9d3c5e] focus:ring-2 focus:ring-[#9d3c5e]/20"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={
                          showPassword
                            ? 'Sembunyikan kata sandi'
                            : 'Tampilkan kata sandi'
                        }
                        aria-pressed={showPassword}
                        className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg flex items-center justify-center text-[#544246] hover:text-[#9d3c5e] hover:bg-[#f7f3ed] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#9d3c5e] cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-lg" aria-hidden="true">
                          {showPassword ? 'visibility_off' : 'visibility'}
                        </span>
                      </button>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full min-h-[44px] py-3 px-6 rounded-full bg-[#9d3c5e] hover:bg-[#85304e] active:scale-[0.99] text-white text-sm font-semibold shadow-sm transition-all duration-150 flex items-center justify-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9d3c5e] disabled:opacity-65 cursor-pointer"
                >
                  {isLoading ? (
                    <>
                      <span
                        className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"
                        aria-hidden="true"
                      />
                      <span>Memproses...</span>
                    </>
                  ) : (
                    <span>
                      {authMode === 'login' && 'Log In'}
                      {authMode === 'register' && 'Daftar Akun Baru'}
                      {authMode === 'forgot' && 'Kirim Tautan Pemulihan'}
                    </span>
                  )}
                </button>
              </form>

              {/* Optional Social Sign-In */}
              {authMode !== 'forgot' && (
                <>
                  <div className="my-6 flex items-center gap-3">
                    <div className="h-px flex-1 bg-[#dac0c5]/50" />
                    <span className="text-xs text-[#877276]">atau</span>
                    <div className="h-px flex-1 bg-[#dac0c5]/50" />
                  </div>

                  <button
                    type="button"
                    onClick={handleGoogleLogin}
                    disabled={isLoading}
                    className="w-full min-h-[44px] py-2.5 px-5 rounded-full bg-white border border-[#dac0c5] hover:border-[#9d3c5e] hover:bg-[#fdf9f3] text-sm font-semibold text-[#1c1c18] transition-colors duration-150 flex items-center justify-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9d3c5e] disabled:opacity-65 cursor-pointer"
                  >
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#4285F4"
                        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                      />
                    </svg>
                    <span>Masuk dengan Google</span>
                  </button>
                </>
              )}

              {/* Bottom Account Action Links */}
              <div className="mt-7 pt-6 border-t border-[#dac0c5]/40 text-center text-xs text-[#544246]">
                {authMode === 'login' ? (
                  <p>
                    Belum memiliki akun?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('register')}
                      className="font-semibold text-[#9d3c5e] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9d3c5e] rounded cursor-pointer"
                    >
                      Daftar Akun Baru
                    </button>
                  </p>
                ) : (
                  <p>
                    Sudah memiliki akun?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('login')}
                      className="font-semibold text-[#9d3c5e] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9d3c5e] rounded cursor-pointer"
                    >
                      Kembali ke Log In
                    </button>
                  </p>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};
