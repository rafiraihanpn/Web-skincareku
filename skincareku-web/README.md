# Skincareku Web — Arsitektur Standar (HTML5, Tailwind CSS & Vanilla JS ES6)

Proyek ini merupakan hasil konversi lengkap dari prototipe React/TypeScript ke dalam arsitektur web standar berbasis **HTML5**, **Tailwind CSS & CSS3**, dan **Vanilla JavaScript (ES6)** yang siap dijalankan langsung di **Visual Studio Code** (menggunakan ekstensi *Live Server*, *Five Server*, atau *Python HTTP server*).

---

## 1. Struktur Folder Proyek

```text
skincareku-web/
├── index.html                        # Beranda User (Root URL)
├── katalog.html                      # Katalog produk user & filter
├── produk.html                       # Detail produk user
├── checkout.html                     # Alur checkout user
├── kenali-kulit.html                 # Fitur interaktif pengenalan kulit (pengganti kuis)
├── hasil-rekomendasi.html            # Hasil saran produk berdasarkan profil kulit
├── admin-portal/
│   ├── login.html                    # Halaman login admin terpisah
│   └── dashboard.html                # Dashboard admin, POS/transaksi, katalog stok & analisis ABC
└── assets/
    ├── css/
    │   ├── base.css                  # Variabel warna, tipografi, reset & utilitas dasar
    │   ├── user.css                  # Styling khusus halaman & drawer/modal user
    │   └── admin.css                 # Styling khusus portal admin & komponen analitik
    ├── js/
    │   ├── user-data.js              # Data produk & pertanyaan profil kulit (konversi mockData.ts)
    │   ├── user-app.js               # Logika katalog, keranjang, wishlist, detail produk, checkout & saran kulit
    │   ├── admin-data.js             # Data POS, transaksi, stok & klasifikasi ABC (konversi adminPosData.ts)
    │   ├── admin-auth.js             # Guard akses & status sesi admin
    │   └── admin-app.js              # Logika login admin, dashboard, grafik/distribusi stok, ABC, katalog stok, modal edit & transaksi
    └── images/
        ├── logo-skincareku.png       # Aset logo utama
        └── banner.jpg                # Aset banner hero flat-lay
```

---

## 2. Prinsip Arsitektur & Pemisahan URL

### A. Area Pengguna Publik (`/`)
- Halaman berada di root direktori (`index.html`, `katalog.html`, `produk.html`, `checkout.html`, `kenali-kulit.html`, `hasil-rekomendasi.html`).
- **Isolasi Penuh:** Seluruh menu navigasi, navbar, drawer, footer, dan tombol CTA publik **TIDAK** memiliki tautan/link yang mengarah langsung ke URL admin.
- Istilah interaktif telah disesuaikan: seluruh istilah "Quiz/Kuis" digantikan menjadi **"Kenali Jenis Kulitmu"** dan **"Temukan Skincare Idealmu"** dengan alur 2 menit yang ramah dan langsung merekomendasikan produk.

### B. Area Admin & Backoffice (`/admin-portal/`)
- Ditempatkan di sub-direktori mandiri:
  - `/admin-portal/login.html` : Halaman login terpisah dengan split-screen layout.
  - `/admin-portal/dashboard.html` : Dasbor analitik, mesin kasir POS, katalog inventaris, dan cetak struk termal.
- **Client-side Auth Guard:** Menggunakan `sessionStorage` / `localStorage`. Akses langsung ke `dashboard.html` tanpa sesi aktif akan otomatis dialihkan ke `login.html`.
- **Kredensial Demo Evaluasi:**
  - **Email:** `admin@skincareku.id`
  - **Password:** `admin123`

> **Catatan Keamanan Produksi:** Pengecekan sesi sisi klien di prototipe ini berfungsi untuk isolasi alur navigasi. Pada deployment produksi, proteksi autentikasi sungguhan (HTTP-Only Secure Cookie / JWT) dan pembatasan rute server (misalnya konfigurasi Nginx / reverse proxy untuk memblokir `/admin-portal/`) wajib diterapkan.

---

## 3. Cara Menjalankan di Visual Studio Code

1. Buka folder `skincareku-web/` di Visual Studio Code:
   ```bash
   code skincareku-web
   ```
2. Klik kanan pada file `index.html` lalu pilih **"Open with Live Server"** (atau tekan `Alt + L, Alt + O`).
3. Browser akan membuka alamat lokal (misalnya `http://127.0.0.1:5500/index.html`).
4. Untuk menguji portal admin, buka URL langsung di browser: `http://127.0.0.1:5500/admin-portal/login.html`.
