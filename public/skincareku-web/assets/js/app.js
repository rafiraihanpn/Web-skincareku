/**
 * Skincareku - Vanilla JS (ES6) State Management & DOM Controller
 * Mengelola Katalog Produk, Keranjang POS, Riwayat Transaksi, Klasifikasi ABC,
 * Modal Edit Produk, Bottom Navigation, dan Fitur "Kenali Jenis Kulitmu".
 */

const STORAGE_KEYS = {
  PRODUCTS: 'skincareku_products_v1',
  TRANSACTIONS: 'skincareku_transactions_v1',
  SESSION_STATS: 'skincareku_session_stats_v1',
  SETTINGS: 'skincareku_settings_v1',
  POS_CART: 'skincareku_pos_cart_v1',
};

const INITIAL_PRODUCTS = [
  {
    id: 'prod-1',
    sku: 'SKC-SRM-01',
    name: 'Radiance Revival Niacinamide 10% Serum',
    size: '30ml',
    bpomNo: 'BPOM NA18211902231',
    category: 'Serum & Essence',
    skinTypes: ['oily', 'combination', 'normal'],
    concerns: ['dark_spots', 'dullness'],
    pregnancySafe: true,
    price: 129000,
    costPrice: 78000,
    stock: 95,
    maxCapacity: 120,
    soldCount: 142,
    avgDailySales: 6,
    abcClass: 'A',
    description: 'Mencerahkan noda hitam membandel dan meratakan warna kulit dalam 14 hari.',
    image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 'prod-2',
    sku: 'SKC-MST-01',
    name: 'Ceramide Barrier Recovery Gel 50g',
    size: '50g',
    bpomNo: 'BPOM NA18220108342',
    category: 'Moisturizer & Krim',
    skinTypes: ['sensitive', 'dry', 'combination', 'normal'],
    concerns: ['skin_barrier', 'dehydrated'],
    pregnancySafe: true,
    price: 118000,
    costPrice: 71000,
    stock: 8,
    maxCapacity: 80,
    soldCount: 165,
    avgDailySales: 5,
    abcClass: 'C',
    description: 'Mengunci kelembapan 48 jam dengan 5X Ceramide dan ekstrak Centella murni.',
    image: 'https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 'prod-3',
    sku: 'SKC-SUN-01',
    name: 'Watery UV Hybrid Sunscreen SPF 50+ PA++++',
    size: '40ml',
    bpomNo: 'BPOM NA18221700419',
    category: 'Sunscreen & Proteksi',
    skinTypes: ['oily', 'combination', 'normal', 'sensitive'],
    concerns: ['dark_spots', 'dullness', 'skin_barrier'],
    pregnancySafe: true,
    price: 92000,
    costPrice: 55000,
    stock: 19,
    maxCapacity: 80,
    soldCount: 196,
    avgDailySales: 7,
    abcClass: 'B',
    description: 'Tabir surya berbasis air, ringan tanpa whitecast, dan mudah dibilas.',
    image: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 'prod-4',
    sku: 'SKC-SRM-02',
    name: 'Salicylic Acid 2% BHA Clarifying Serum',
    size: '30ml',
    bpomNo: 'BPOM NA18210103491',
    category: 'Serum & Essence',
    skinTypes: ['oily', 'combination'],
    concerns: ['active_acne'],
    pregnancySafe: false,
    price: 104000,
    costPrice: 63000,
    stock: 5,
    maxCapacity: 80,
    soldCount: 134,
    avgDailySales: 4,
    abcClass: 'C',
    description: 'Eksfoliasi pori lembut dengan teknologi enkapsulasi untuk meredakan jerawat.',
    image: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 'prod-7',
    sku: 'SKC-MST-02',
    name: 'Bakuchiol & Peptide Firming Night Cream',
    size: '50ml',
    bpomNo: 'BPOM NA18222000301',
    category: 'Moisturizer & Krim',
    skinTypes: ['dry', 'normal', 'sensitive'],
    concerns: ['anti_aging', 'dehydrated'],
    pregnancySafe: true,
    price: 135000,
    costPrice: 82000,
    stock: 72,
    maxCapacity: 100,
    soldCount: 88,
    avgDailySales: 4,
    abcClass: 'A',
    description: 'Alternatif retinol alami aman bumil & busui untuk elastisitas dan garis halus.',
    image: 'https://images.unsplash.com/photo-1570194065650-d99fb4b38b15?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 'prod-10',
    sku: 'SKC-SUN-02',
    name: 'Cica Calming Mineral Sunscreen SPF 50+ PA++++',
    size: '40ml',
    bpomNo: 'BPOM NA18221700582',
    category: 'Sunscreen & Proteksi',
    skinTypes: ['sensitive', 'oily', 'dry'],
    concerns: ['active_acne', 'skin_barrier'],
    pregnancySafe: true,
    price: 98000,
    costPrice: 59000,
    stock: 68,
    maxCapacity: 100,
    soldCount: 110,
    avgDailySales: 5,
    abcClass: 'B',
    description: '100% physical mineral sunscreen dengan Cica murni untuk kulit sensitif.',
    image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=500&q=80',
  },
];

const INITIAL_TRANSACTIONS = [
  {
    id: '178303467821',
    receiptNo: '#1',
    customerName: 'Pelanggan Umum',
    time: '06:20',
    period: 'HARIAN',
    total: 221000,
    profit: 88000,
    status: 'LUNAS',
    paymentMethod: 'QRIS',
    items: [
      { name: 'Radiance Revival Niacinamide 10% Serum', sku: 'SKC-SRM-01', qty: 1, price: 129000 },
      { name: 'Watery UV Hybrid Sunscreen SPF 50+ PA++++', sku: 'SKC-SUN-01', qty: 1, price: 92000 },
    ],
  },
  {
    id: '178303467822',
    receiptNo: '#2',
    customerName: 'Nadia Kusuma',
    time: '09:15',
    period: 'MINGGUAN',
    total: 253000,
    profit: 100000,
    status: 'LUNAS',
    paymentMethod: 'Tunai',
    items: [
      { name: 'Bakuchiol & Peptide Firming Night Cream', sku: 'SKC-MST-02', qty: 1, price: 135000 },
      { name: 'Ceramide Barrier Recovery Gel 50g', sku: 'SKC-MST-01', qty: 1, price: 118000 },
    ],
  },
  {
    id: '178303467823',
    receiptNo: '#3',
    customerName: 'Rina Wijaya',
    time: '10:40',
    period: 'HARIAN',
    total: 202000,
    profit: 80000,
    status: 'BELUM BAYAR',
    paymentMethod: 'Transfer BCA',
    items: [
      { name: 'Salicylic Acid 2% BHA Clarifying Serum', sku: 'SKC-SRM-02', qty: 1, price: 104000 },
      { name: 'Cica Calming Mineral Sunscreen SPF 50+ PA++++', sku: 'SKC-SUN-02', qty: 1, price: 98000 },
    ],
  },
  {
    id: '178303467824',
    receiptNo: '#4',
    customerName: 'Siti Rahma',
    time: '11:05',
    period: 'HARIAN',
    total: 258000,
    profit: 102000,
    status: 'BELUM LUNAS',
    paymentMethod: 'Cicilan Klinik',
    items: [
      { name: 'Radiance Revival Niacinamide 10% Serum', sku: 'SKC-SRM-01', qty: 2, price: 129000 },
    ],
  },
  {
    id: '178303467825',
    receiptNo: '#5',
    customerName: 'Dewi Lestari',
    time: '13:30',
    period: 'BULANAN',
    total: 92000,
    profit: 37000,
    status: 'BATAL',
    paymentMethod: 'QRIS',
    items: [
      { name: 'Watery UV Hybrid Sunscreen SPF 50+ PA++++', sku: 'SKC-SUN-01', qty: 1, price: 92000 },
    ],
  },
];

const CATEGORY_COLORS = {
  'Serum & Essence': '#9D3C5E',
  'Moisturizer & Krim': '#3F665C',
  'Sunscreen & Proteksi': '#E27396',
};

// =========================================================================
// STATE MANAGEMENT & HELPERS
// =========================================================================
const loadStorage = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : structuredClone(fallback);
  } catch {
    return structuredClone(fallback);
  }
};

const saveStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn('Gagal menyimpan ke localStorage:', err);
  }
};

const AppState = {
  products: loadStorage(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS),
  transactions: loadStorage(STORAGE_KEYS.TRANSACTIONS, INITIAL_TRANSACTIONS),
  sessionStats: loadStorage(STORAGE_KEYS.SESSION_STATS, { revenue: 0, profit: 0, txCount: 0 }),
  settings: loadStorage(STORAGE_KEYS.SETTINGS, {
    clinicName: 'Skincareku Klinik Jakarta Selatan',
    doctorName: 'Dr. Audrey Claire',
    lowStockThreshold: 7,
  }),
  posCart: loadStorage(STORAGE_KEYS.POS_CART, []),
  catalogFilter: { search: '', category: 'Semua', chip: 'all' },
  txFilter: { search: '', status: 'LUNAS', period: 'HARIAN' },
  abcMode: 'stock',
  chartMode: 'donut',
  skinProfile: {
    skinType: 'combination',
    concerns: ['dark_spots', 'skin_barrier'],
    pregnancySafeOnly: false,
    clientName: 'Clara',
  },
};

const formatRupiah = (amount) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })
    .format(Number(amount) || 0)
    .replace('Rp', 'Rp ');

const getDaysLeft = (product) =>
  product.avgDailySales > 0 ? Math.floor(product.stock / product.avgDailySales) : 99;

function showToast(message) {
  let toast = document.getElementById('global-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'global-toast';
    toast.className =
      'fixed bottom-24 right-4 sm:right-6 z-50 bg-[#1c1c18] text-white px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs font-medium border border-[#dac0c5]/30 transition-all duration-200 opacity-0 translate-y-2';
    document.body.appendChild(toast);
  }
  toast.innerHTML = `
    <span class="w-2 h-2 rounded-full bg-[#c1ebdf] shrink-0"></span>
    <span>${message}</span>
  `;
  requestAnimationFrame(() => {
    toast.classList.remove('opacity-0', 'translate-y-2');
    toast.classList.add('opacity-100', 'translate-y-0');
  });

  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => {
    toast.classList.add('opacity-0', 'translate-y-2');
    toast.classList.remove('opacity-100', 'translate-y-0');
  }, 2800);
}

// =========================================================================
// 1. BOTTOM NAVIGATION & VIEW SWITCHING (index.html)
// =========================================================================
function initViewSwitching() {
  const viewSections = document.querySelectorAll('[data-view-section]');
  const navButtons = document.querySelectorAll('[data-switch-view]');
  if (!viewSections.length) return;

  const activateView = (viewName) => {
    viewSections.forEach((sec) => {
      const isMatch = sec.getAttribute('data-view-section') === viewName;
      sec.classList.toggle('hidden', !isMatch);
      if (isMatch) sec.classList.add('animate-fade-up');
    });

    navButtons.forEach((btn) => {
      const isActive = btn.getAttribute('data-switch-view') === viewName;
      btn.classList.toggle('text-[#9d3c5e]', isActive);
      btn.classList.toggle('font-bold', isActive);
      btn.classList.toggle('text-[#544246]', !isActive);
      const pill = btn.querySelector('[data-nav-pill]');
      if (pill) {
        pill.classList.toggle('bg-[#ffd9e1]', isActive);
      }
    });

    if (viewName === 'kasir') {
      renderPosProducts();
      renderPosCart();
    } else if (viewName === 'beranda') {
      renderHomeMetrics();
    }
  };

  navButtons.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const target = btn.getAttribute('data-switch-view');
      if (target) {
        e.preventDefault();
        window.location.hash = target;
        activateView(target);
      }
    });
  });

  window.addEventListener('hashchange', () => {
    const hash = window.location.hash.replace('#', '');
    if (['beranda', 'kasir', 'pengaturan'].includes(hash)) {
      activateView(hash);
    }
  });

  const initialHash = window.location.hash.replace('#', '');
  const validViews = ['beranda', 'kasir', 'pengaturan'];
  activateView(validViews.includes(initialHash) ? initialHash : 'beranda');
}

function renderHomeMetrics() {
  const revEl = document.getElementById('stat-revenue');
  const profitEl = document.getElementById('stat-profit');
  const txEl = document.getElementById('stat-tx-count');
  const stockEl = document.getElementById('stat-total-stock');
  const fastEmptyEl = document.getElementById('stat-fast-empty');
  const clinicTitleEl = document.getElementById('clinic-name-display');
  const doctorBadgeEl = document.getElementById('doctor-name-display');

  const totalStock = AppState.products.reduce((s, p) => s + p.stock, 0);
  const fastEmpty = AppState.products.filter(
    (p) => getDaysLeft(p) <= AppState.settings.lowStockThreshold
  ).length;

  if (revEl) revEl.textContent = formatRupiah(AppState.sessionStats.revenue);
  if (profitEl) profitEl.textContent = formatRupiah(AppState.sessionStats.profit);
  if (txEl) txEl.textContent = String(AppState.sessionStats.txCount);
  if (stockEl) stockEl.textContent = `${totalStock} Pcs`;
  if (fastEmptyEl) fastEmptyEl.textContent = `${fastEmpty} SKU`;
  if (clinicTitleEl) clinicTitleEl.textContent = AppState.settings.clinicName;
  if (doctorBadgeEl) doctorBadgeEl.textContent = AppState.settings.doctorName;
}

// =========================================================================
// 2. KASIR POS (Landscape Grid Produk + Panel Keranjang Kanan)
// =========================================================================
function renderPosProducts() {
  const grid = document.getElementById('pos-product-grid');
  if (!grid) return;

  const searchInput = document.getElementById('pos-search-input');
  const q = (searchInput?.value || '').toLowerCase().trim();

  const filtered = AppState.products.filter(
    (p) => !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)
  );

  if (!filtered.length) {
    grid.innerHTML = `<div class="col-span-full py-10 text-center text-xs text-[#877276]">Produk tidak ditemukan.</div>`;
    return;
  }

  grid.innerHTML = filtered
    .map((p) => {
      const inCart = AppState.posCart.find((item) => item.productId === p.id);
      const isOut = p.stock <= 0;
      return `
        <button
          type="button"
          data-add-pos="${p.id}"
          ${isOut ? 'disabled' : ''}
          class="dewy-card text-left bg-white rounded-2xl p-3.5 border border-[#dac0c5]/45 hover:border-[#9d3c5e] flex flex-col justify-between gap-2.5 disabled:opacity-50 cursor-pointer"
        >
          <div class="flex items-start gap-3">
            <img src="${p.image}" alt="${p.name}" class="w-14 h-14 rounded-xl object-cover border border-[#dac0c5]/40 shrink-0" />
            <div class="min-w-0 flex-1">
              <div class="flex items-center justify-between gap-1">
                <span class="text-[10px] font-bold text-[#877276] tabular-nums">${p.sku}</span>
                ${
                  inCart
                    ? `<span class="px-2 py-0.5 rounded-full bg-[#9d3c5e] text-white text-[10px] font-bold">${inCart.qty}x</span>`
                    : ''
                }
              </div>
              <h4 class="font-headline text-sm font-bold text-[#1c1c18] line-clamp-2 mt-0.5">${p.name}</h4>
            </div>
          </div>
          <div class="flex items-center justify-between pt-2 border-t border-[#dac0c5]/25 text-xs">
            <span class="font-headline font-bold text-[#9d3c5e] tabular-nums">${formatRupiah(p.price)}</span>
            <span class="px-2 py-0.5 rounded-full ${
              p.stock <= 10 ? 'bg-[#ffdad6] text-[#93000a]' : 'bg-[#c1ebdf]/60 text-[#00201a]'
            } text-[10px] font-semibold tabular-nums">Stok: ${p.stock}</span>
          </div>
        </button>
      `;
    })
    .join('');

  grid.querySelectorAll('[data-add-pos]').forEach((btn) => {
    btn.addEventListener('click', () => addToPosCart(btn.getAttribute('data-add-pos')));
  });
}

function addToPosCart(productId, silent = false) {
  const product = AppState.products.find((p) => p.id === productId);
  if (!product || product.stock <= 0) {
    if (!silent) showToast('Stok produk sedang habis.');
    return;
  }
  const existing = AppState.posCart.find((item) => item.productId === productId);
  if (existing) {
    if (existing.qty >= product.stock) {
      if (!silent) showToast(`Maksimal stok ${product.name} tercapai (${product.stock} pcs).`);
      return;
    }
    existing.qty += 1;
  } else {
    AppState.posCart.push({ productId, qty: 1 });
  }
  saveStorage(STORAGE_KEYS.POS_CART, AppState.posCart);
  renderPosProducts();
  renderPosCart();
}

function updatePosCartQty(productId, delta) {
  const item = AppState.posCart.find((c) => c.productId === productId);
  const product = AppState.products.find((p) => p.id === productId);
  if (!item || !product) return;

  const nextQty = item.qty + delta;
  if (nextQty > product.stock) {
    showToast(`Stok tersedia hanya ${product.stock} pcs.`);
    return;
  }
  if (nextQty <= 0) {
    AppState.posCart = AppState.posCart.filter((c) => c.productId !== productId);
  } else {
    item.qty = nextQty;
  }
  saveStorage(STORAGE_KEYS.POS_CART, AppState.posCart);
  renderPosProducts();
  renderPosCart();
}

function renderPosCart() {
  const listEl = document.getElementById('pos-cart-list');
  const totalEl = document.getElementById('pos-cart-total');
  const countEl = document.getElementById('pos-cart-count');
  const submitBtn = document.getElementById('pos-checkout-btn');
  if (!listEl) return;

  let total = 0;
  let totalItems = 0;

  if (!AppState.posCart.length) {
    listEl.innerHTML = `<p class="text-xs text-[#877276] text-center py-6">Belum ada produk dipilih. Klik produk di sebelah kiri.</p>`;
  } else {
    listEl.innerHTML = AppState.posCart
      .map((item) => {
        const p = AppState.products.find((prod) => prod.id === item.productId);
        if (!p) return '';
        total += p.price * item.qty;
        totalItems += item.qty;
        return `
          <div class="py-2.5 flex items-center justify-between gap-2 text-xs">
            <div class="min-w-0 flex-1">
              <p class="font-semibold text-[#1c1c18] truncate">${p.name}</p>
              <p class="text-[11px] text-[#544246] tabular-nums">${formatRupiah(p.price)} × ${item.qty}</p>
            </div>
            <div class="flex items-center gap-1.5">
              <button type="button" data-qty-minus="${p.id}" class="w-7 h-7 rounded-full bg-[#f7f3ed] text-[#544246] font-bold hover:bg-[#ebe8e2] cursor-pointer">-</button>
              <span class="w-5 text-center font-bold tabular-nums">${item.qty}</span>
              <button type="button" data-qty-plus="${p.id}" class="w-7 h-7 rounded-full bg-[#ffd9e1] text-[#9d3c5e] font-bold hover:bg-[#ffb1c6] cursor-pointer">+</button>
            </div>
          </div>
        `;
      })
      .join('');

    listEl.querySelectorAll('[data-qty-minus]').forEach((b) =>
      b.addEventListener('click', () => updatePosCartQty(b.getAttribute('data-qty-minus'), -1))
    );
    listEl.querySelectorAll('[data-qty-plus]').forEach((b) =>
      b.addEventListener('click', () => updatePosCartQty(b.getAttribute('data-qty-plus'), 1))
    );
  }

  if (totalEl) totalEl.textContent = formatRupiah(total);
  if (countEl) countEl.textContent = `${totalItems} item`;
  if (submitBtn) submitBtn.disabled = AppState.posCart.length === 0;
}

function initPosEvents() {
  const searchEl = document.getElementById('pos-search-input');
  const checkoutBtn = document.getElementById('pos-checkout-btn');
  if (searchEl) searchEl.addEventListener('input', renderPosProducts);

  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
      if (!AppState.posCart.length) return;
      const customerInput = document.getElementById('pos-customer-name');
      const methodInput = document.getElementById('pos-payment-method');
      const statusInput = document.getElementById('pos-payment-status');

      let total = 0;
      let profit = 0;
      const items = [];

      AppState.posCart.forEach((c) => {
        const p = AppState.products.find((prod) => prod.id === c.productId);
        if (!p) return;
        total += p.price * c.qty;
        profit += (p.price - p.costPrice) * c.qty;
        p.stock = Math.max(0, p.stock - c.qty);
        p.soldCount += c.qty;
        items.push({ name: p.name, sku: p.sku, qty: c.qty, price: p.price });
      });

      const now = new Date();
      const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const status = statusInput?.value || 'LUNAS';

      const newTx = {
        id: String(Date.now()),
        receiptNo: `#${AppState.transactions.length + 1}`,
        customerName: customerInput?.value.trim() || 'Pelanggan Umum',
        time: timeStr,
        period: 'HARIAN',
        total,
        profit,
        status,
        paymentMethod: methodInput?.value || 'QRIS',
        items,
      };

      AppState.transactions.unshift(newTx);
      if (status === 'LUNAS') {
        AppState.sessionStats.revenue += total;
        AppState.sessionStats.profit += profit;
      }
      AppState.sessionStats.txCount += 1;
      AppState.posCart = [];
      if (customerInput) customerInput.value = 'Pelanggan Umum';

      saveStorage(STORAGE_KEYS.PRODUCTS, AppState.products);
      saveStorage(STORAGE_KEYS.TRANSACTIONS, AppState.transactions);
      saveStorage(STORAGE_KEYS.SESSION_STATS, AppState.sessionStats);
      saveStorage(STORAGE_KEYS.POS_CART, AppState.posCart);

      renderPosProducts();
      renderPosCart();
      renderHomeMetrics();
      showToast(`Transaksi ${newTx.receiptNo} (${formatRupiah(newTx.total)}) berhasil disimpan!`);
    });
  }
}

// =========================================================================
// 3. KATALOG PRODUK, FILTER STATUS STOK & MODAL EDIT PRODUK
// =========================================================================
function getFilteredCatalogProducts() {
  const { search, category, chip } = AppState.catalogFilter;
  const threshold = AppState.settings.lowStockThreshold;

  return AppState.products.filter((p) => {
    if (category !== 'Semua' && p.category !== category) return false;
    const days = getDaysLeft(p);
    if (chip === 'fast-empty' && days > threshold) return false;
    if (chip === 'low-stock' && (p.stock / Math.max(1, p.maxCapacity)) > 0.65 && p.stock > 75) return false;
    if (chip === 'class-a' && p.abcClass !== 'A') return false;
    if (chip === 'class-b' && p.abcClass !== 'B') return false;
    if (chip === 'class-c' && p.abcClass !== 'C') return false;

    if (search.trim()) {
      const q = search.toLowerCase().trim();
      if (!p.name.toLowerCase().includes(q) && !p.sku.toLowerCase().includes(q)) return false;
    }
    return true;
  });
}

function renderCatalogGrid() {
  const container = document.getElementById('catalog-product-grid');
  if (!container) return;

  const list = getFilteredCatalogProducts();
  const fastCountEl = document.getElementById('chip-fast-count');
  const allCountEl = document.getElementById('chip-all-count');

  if (allCountEl) allCountEl.textContent = String(AppState.products.length);
  if (fastCountEl) {
    fastCountEl.textContent = String(
      AppState.products.filter((p) => getDaysLeft(p) <= AppState.settings.lowStockThreshold).length
    );
  }

  if (!list.length) {
    container.innerHTML = `
      <div class="col-span-full bg-white rounded-2xl p-10 text-center border border-[#dac0c5]/40">
        <p class="font-headline text-lg font-bold text-[#1c1c18]">Produk Tidak Ditemukan</p>
        <p class="text-xs text-[#544246] mt-1">Coba pilih filter kategori atau kata kunci pencarian SKU lainnya.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = list
    .map((p) => {
      const days = getDaysLeft(p);
      const isCritical = days <= AppState.settings.lowStockThreshold;
      const capPct = Math.min(100, Math.round((p.stock / Math.max(1, p.maxCapacity)) * 100));
      const abcColor =
        p.abcClass === 'A'
          ? 'bg-[#ba1a1a] text-white'
          : p.abcClass === 'B'
          ? 'bg-[#d97706] text-white'
          : 'bg-[#3f665c] text-white';

      return `
        <article class="bg-white rounded-2xl border border-[#dac0c5]/45 hover:border-[#9d3c5e]/60 overflow-hidden flex flex-col justify-between dewy-card">
          <div class="p-4 space-y-3">
            <div class="flex items-start gap-3">
              <div class="relative w-16 h-16 rounded-2xl bg-[#f7f3ed] border border-[#dac0c5]/40 overflow-hidden shrink-0">
                <img src="${p.image}" alt="${p.name}" class="w-full h-full object-cover" />
                <span class="absolute top-1 right-1 w-5 h-5 rounded-md text-[10px] font-bold flex items-center justify-center ${abcColor}">
                  ${p.abcClass}
                </span>
              </div>
              <div class="min-w-0 flex-1">
                <div class="flex items-start justify-between gap-2">
                  <h3 class="font-headline text-base font-bold text-[#1c1c18] leading-snug line-clamp-2">${p.name}</h3>
                  <span class="font-headline text-sm font-bold text-[#9d3c5e] tabular-nums shrink-0">${formatRupiah(p.price)}</span>
                </div>
                <p class="text-[11px] text-[#544246] mt-0.5">${p.category} (${p.size}) · <span class="font-semibold">${p.sku}</span></p>
                <p class="text-[10px] font-semibold text-[#3f665c] mt-0.5">${p.bpomNo}</p>
              </div>
            </div>

            <div class="bg-[#fdf9f3] border border-[#dac0c5]/30 rounded-xl p-3 space-y-1.5 text-[11px]">
              <div class="flex items-center justify-between">
                <span class="text-[#544246]">Stok Saat Ini:</span>
                <span class="font-bold text-[#1c1c18] tabular-nums">${p.stock} / ${p.maxCapacity} Pcs</span>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-[#544246]">Estimasi Habis:</span>
                <span class="px-2 py-0.5 rounded-full font-semibold ${
                  isCritical ? 'bg-[#ffdad6] text-[#93000a]' : 'bg-[#c5eccc] text-[#133520]'
                }">± ${days} Hari · ${isCritical ? 'Segera Restok' : 'Aman'}</span>
              </div>
              <div class="w-full h-1.5 rounded-full bg-[#ebe8e2] overflow-hidden mt-1">
                <div class="h-full rounded-full ${
                  capPct < 40 ? 'bg-[#ba1a1a]' : capPct < 70 ? 'bg-[#d97706]' : 'bg-[#3f665c]'
                }" style="width:${capPct}%"></div>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-3 border-t border-[#dac0c5]/30 divide-x divide-[#dac0c5]/30 bg-[#f7f3ed]/50 text-[11px] font-semibold">
            <button type="button" data-quick-restock="${p.id}" class="py-2.5 text-[#3f665c] hover:bg-[#c1ebdf]/40 transition-colors cursor-pointer">+10 Stok</button>
            <button type="button" data-edit-product="${p.id}" class="py-2.5 text-[#9d3c5e] hover:bg-[#ffd9e1]/45 transition-colors cursor-pointer">Edit</button>
            <button type="button" data-delete-product="${p.id}" class="py-2.5 text-[#ba1a1a] hover:bg-[#ffdad6]/40 transition-colors cursor-pointer">Hapus</button>
          </div>
        </article>
      `;
    })
    .join('');

  container.querySelectorAll('[data-edit-product]').forEach((btn) =>
    btn.addEventListener('click', () => openEditProductModal(btn.getAttribute('data-edit-product')))
  );
  container.querySelectorAll('[data-quick-restock]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-quick-restock');
      const prod = AppState.products.find((p) => p.id === id);
      if (prod) {
        prod.stock += 10;
        saveStorage(STORAGE_KEYS.PRODUCTS, AppState.products);
        renderCatalogGrid();
        renderAdminAnalytics();
        showToast(`Stok ${prod.name} ditambah +10 pcs (Total: ${prod.stock}).`);
      }
    })
  );
  container.querySelectorAll('[data-delete-product]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-delete-product');
      const target = AppState.products.find((p) => p.id === id);
      AppState.products = AppState.products.filter((p) => p.id !== id);
      saveStorage(STORAGE_KEYS.PRODUCTS, AppState.products);
      renderCatalogGrid();
      renderAdminAnalytics();
      if (target) showToast(`${target.name} dihapus dari katalog.`);
    })
  );
}

function initCatalogFilters() {
  const searchInput = document.getElementById('catalog-search-input');
  const categorySelect = document.getElementById('catalog-category-select');
  const chipButtons = document.querySelectorAll('[data-stock-chip]');

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      AppState.catalogFilter.search = e.target.value;
      renderCatalogGrid();
    });
  }

  if (categorySelect) {
    categorySelect.addEventListener('change', (e) => {
      AppState.catalogFilter.category = e.target.value;
      renderCatalogGrid();
    });
  }

  chipButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const chip = btn.getAttribute('data-stock-chip');
      AppState.catalogFilter.chip = chip;

      chipButtons.forEach((b) => {
        const active = b.getAttribute('data-stock-chip') === chip;
        b.classList.toggle('bg-[#9d3c5e]', active);
        b.classList.toggle('text-white', active);
        b.classList.toggle('bg-white', !active);
        b.classList.toggle('text-[#544246]', !active);
      });

      renderCatalogGrid();
    });
  });
}

// =========================================================================
// 4. MODAL EDIT PRODUK ("Ubah Informasi Produk")
// =========================================================================
function openEditProductModal(productId) {
  const modal = document.getElementById('edit-product-modal');
  const product = AppState.products.find((p) => p.id === productId);
  if (!modal || !product) return;

  document.getElementById('edit-product-id').value = product.id;
  document.getElementById('edit-product-name').value = product.name;
  document.getElementById('edit-product-sku').value = product.sku;
  document.getElementById('edit-product-price').value = product.price;
  document.getElementById('edit-product-category').value = product.category;
  document.getElementById('edit-product-stock').value = product.stock;
  document.getElementById('edit-product-capacity').value = product.maxCapacity;

  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeEditProductModal() {
  const modal = document.getElementById('edit-product-modal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

function initEditProductModal() {
  const modal = document.getElementById('edit-product-modal');
  const form = document.getElementById('edit-product-form');
  const closeBtns = document.querySelectorAll('[data-close-edit-modal]');
  if (!modal || !form) return;

  closeBtns.forEach((btn) => btn.addEventListener('click', closeEditProductModal));

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeEditProductModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
      closeEditProductModal();
    }
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('edit-product-id').value;
    const product = AppState.products.find((p) => p.id === id);
    if (!product) return;

    product.name = document.getElementById('edit-product-name').value.trim() || product.name;
    product.sku = document.getElementById('edit-product-sku').value.trim() || product.sku;
    product.price = Math.max(0, Number(document.getElementById('edit-product-price').value) || 0);
    product.category = document.getElementById('edit-product-category').value;
    product.stock = Math.max(0, Number(document.getElementById('edit-product-stock').value) || 0);
    product.maxCapacity = Math.max(1, Number(document.getElementById('edit-product-capacity').value) || 100);

    saveStorage(STORAGE_KEYS.PRODUCTS, AppState.products);
    closeEditProductModal();
    renderCatalogGrid();
    renderAdminAnalytics();
    showToast(`Perubahan pada ${product.name} berhasil disimpan.`);
  });
}

// =========================================================================
// 5. RIWAYAT TRANSAKSI & FILTER STATUS (transaksi.html)
// =========================================================================
function renderTransactions() {
  const listEl = document.getElementById('transaction-list');
  if (!listEl) return;

  const { search, status, period } = AppState.txFilter;
  const filtered = AppState.transactions.filter((tx) => {
    if (status !== 'SEMUA' && tx.status !== status) return false;
    if (period !== 'HARIAN' && tx.period !== period) return false;
    if (search.trim()) {
      const q = search.toLowerCase().trim();
      if (
        !tx.id.toLowerCase().includes(q) &&
        !tx.customerName.toLowerCase().includes(q) &&
        !tx.receiptNo.toLowerCase().includes(q)
      ) {
        return false;
      }
    }
    return true;
  });

  if (!filtered.length) {
    listEl.innerHTML = `
      <div class="bg-white rounded-2xl p-10 text-center border border-[#dac0c5]/40">
        <p class="font-headline text-base font-bold text-[#1c1c18]">Tidak Ada Transaksi</p>
        <p class="text-xs text-[#544246] mt-1">Tidak ditemukan transaksi untuk filter status "${status}".</p>
      </div>
    `;
    return;
  }

  listEl.innerHTML = filtered
    .map((tx) => {
      const badgeClass =
        tx.status === 'LUNAS'
          ? 'bg-[#c1ebdf]/70 text-[#00201a]'
          : tx.status === 'BELUM BAYAR'
          ? 'bg-amber-100 text-amber-800'
          : tx.status === 'BELUM LUNAS'
          ? 'bg-[#ffd9e1] text-[#5f082f]'
          : 'bg-[#ffdad6] text-[#93000a]';

      const itemsSummary = tx.items.map((i) => `${i.name} (${i.qty}x)`).join(', ');

      return `
        <article class="bg-white rounded-2xl p-4 sm:p-5 border border-[#dac0c5]/45 flex flex-col sm:flex-row sm:items-center justify-between gap-4 dewy-card">
          <div class="space-y-1 min-w-0">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="font-bold text-sm text-[#1c1c18]">${tx.customerName}</span>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#f7f3ed] text-[#3f665c]">${tx.receiptNo}</span>
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold ${badgeClass}">• ${tx.status}</span>
            </div>
            <p class="text-xs text-[#544246] line-clamp-1">${itemsSummary}</p>
            <p class="text-[11px] text-[#877276] tabular-nums">ID: ${tx.id} · ${tx.time} WIB · ${tx.paymentMethod}</p>
          </div>
          <div class="flex items-center justify-between sm:justify-end gap-3 shrink-0">
            <div class="text-left sm:text-right">
              <span class="text-[10px] text-[#877276] block">Total Tagihan</span>
              <span class="font-headline text-lg font-bold text-[#9d3c5e] tabular-nums">${formatRupiah(tx.total)}</span>
            </div>
            ${
              tx.status !== 'LUNAS' && tx.status !== 'BATAL'
                ? `<button type="button" data-mark-paid="${tx.id}" class="px-3.5 py-2 rounded-full bg-[#3f665c] text-white text-xs font-semibold hover:bg-[#274e45] cursor-pointer">Tandai Lunas</button>`
                : ''
            }
          </div>
        </article>
      `;
    })
    .join('');

  listEl.querySelectorAll('[data-mark-paid]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-mark-paid');
      const tx = AppState.transactions.find((t) => t.id === id);
      if (tx) {
        tx.status = 'LUNAS';
        AppState.sessionStats.revenue += tx.total;
        AppState.sessionStats.profit += tx.profit;
        saveStorage(STORAGE_KEYS.TRANSACTIONS, AppState.transactions);
        saveStorage(STORAGE_KEYS.SESSION_STATS, AppState.sessionStats);
        renderTransactions();
        showToast(`Transaksi ${tx.receiptNo} ditandai LUNAS.`);
      }
    });
  });
}

function initTransactionFilters() {
  const searchEl = document.getElementById('tx-search-input');
  const periodEl = document.getElementById('tx-period-select');
  const statusBtns = document.querySelectorAll('[data-tx-status]');

  if (searchEl) {
    searchEl.addEventListener('input', (e) => {
      AppState.txFilter.search = e.target.value;
      renderTransactions();
    });
  }

  if (periodEl) {
    periodEl.addEventListener('change', (e) => {
      AppState.txFilter.period = e.target.value;
      renderTransactions();
    });
  }

  statusBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextStatus = btn.getAttribute('data-tx-status');
      AppState.txFilter.status = nextStatus;

      statusBtns.forEach((b) => {
        const active = b.getAttribute('data-tx-status') === nextStatus;
        b.classList.toggle('bg-[#9d3c5e]', active);
        b.classList.toggle('text-white', active);
        b.classList.toggle('bg-white', !active);
        b.classList.toggle('text-[#1c1c18]', !active);
      });

      renderTransactions();
    });
  });
}

// =========================================================================
// 6. DASHBOARD ADMIN & KLASIFIKASI ABC (admin.html)
// =========================================================================
function renderAdminAnalytics() {
  const abcBarEl = document.getElementById('abc-progress-bar');
  const distChartEl = document.getElementById('stock-distribution-chart');
  if (!abcBarEl && !distChartEl) return;

  const getMetric = (p) => (AppState.abcMode === 'stock' ? p.price * p.stock : p.price * p.soldCount);
  const classA = AppState.products.filter((p) => p.abcClass === 'A');
  const classB = AppState.products.filter((p) => p.abcClass === 'B');
  const classC = AppState.products.filter((p) => p.abcClass === 'C');

  const valA = classA.reduce((s, p) => s + getMetric(p), 0);
  const valB = classB.reduce((s, p) => s + getMetric(p), 0);
  const valC = classC.reduce((s, p) => s + getMetric(p), 0);
  const total = valA + valB + valC;

  const pctA = total > 0 ? Math.round((valA / total) * 100) : 0;
  const pctB = total > 0 ? Math.round((valB / total) * 100) : 0;
  const pctC = Math.max(0, 100 - pctA - pctB);

  if (abcBarEl) {
    document.getElementById('abc-total-value').textContent = `Total: ${formatRupiah(total)}`;
    abcBarEl.innerHTML = `
      <div class="bg-[#ba1a1a] flex items-center justify-center transition-all" style="width:${pctA}%">A (${pctA}%)</div>
      <div class="bg-[#d97706] flex items-center justify-center transition-all" style="width:${pctB}%">B (${pctB}%)</div>
      <div class="bg-[#3f665c] flex items-center justify-center transition-all" style="width:${pctC}%">C (${pctC}%)</div>
    `;
    document.getElementById('abc-a-count').textContent = `${classA.length} Produk`;
    document.getElementById('abc-a-value').textContent = formatRupiah(valA);
    document.getElementById('abc-b-count').textContent = `${classB.length} Produk`;
    document.getElementById('abc-b-value').textContent = formatRupiah(valB);
    document.getElementById('abc-c-count').textContent = `${classC.length} Produk`;
    document.getElementById('abc-c-value').textContent = formatRupiah(valC);
  }

  if (distChartEl) {
    const totalStock = AppState.products.reduce((s, p) => s + p.stock, 0);
    const categories = Object.keys(CATEGORY_COLORS).map((cat) => {
      const pcs = AppState.products.filter((p) => p.category === cat).reduce((s, p) => s + p.stock, 0);
      const pct = totalStock > 0 ? (pcs / totalStock) * 100 : 0;
      return { name: cat, color: CATEGORY_COLORS[cat], pcs, pct };
    });

    if (AppState.chartMode === 'bar') {
      distChartEl.innerHTML = `
        <div class="space-y-3 w-full">
          ${categories
            .map(
              (c) => `
            <div>
              <div class="flex justify-between text-xs mb-1">
                <span class="font-medium text-[#544246]">${c.name}</span>
                <span class="font-bold text-[#1c1c18] tabular-nums">${c.pcs} Pcs (${c.pct.toFixed(1)}%)</span>
              </div>
              <div class="w-full h-2.5 rounded-full bg-[#f7f3ed] overflow-hidden">
                <div class="h-full rounded-full" style="width:${Math.max(4, c.pct)}%; background:${c.color}"></div>
              </div>
            </div>`
            )
            .join('')}
        </div>
      `;
    } else {
      const radius = 58;
      const circumference = 2 * Math.PI * radius;
      let cumulative = 0;
      const circles = categories
        .map((c) => {
          const segLen = (c.pct / 100) * circumference;
          const offset = -((cumulative / 100) * circumference);
          cumulative += c.pct;
          return `<circle cx="75" cy="75" r="${radius}" fill="transparent" stroke="${c.color}" stroke-width="17" stroke-dasharray="${Math.max(0, segLen - 1.5)} ${circumference}" stroke-dashoffset="${offset}" />`;
        })
        .join('');

      distChartEl.innerHTML = `
        <div class="relative w-44 h-44 mx-auto flex items-center justify-center">
          <svg viewBox="0 0 150 150" class="w-full h-full -rotate-90">${circles}</svg>
          <div class="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span class="font-headline text-2xl font-bold text-[#1c1c18] tabular-nums">${totalStock}</span>
            <span class="text-[10px] font-bold text-[#877276] uppercase">TOTAL PCS</span>
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-3 border-t border-[#dac0c5]/30 mt-3">
          ${categories
            .map(
              (c) => `
            <div class="flex items-center gap-1.5 text-[11px] text-[#544246]">
              <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${c.color}"></span>
              <span class="truncate">${c.name}</span>
            </div>`
            )
            .join('')}
        </div>
      `;
    }
  }
}

function initAdminControls() {
  document.querySelectorAll('[data-abc-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      AppState.abcMode = btn.getAttribute('data-abc-mode');
      document.querySelectorAll('[data-abc-mode]').forEach((b) => {
        const active = b.getAttribute('data-abc-mode') === AppState.abcMode;
        b.classList.toggle('bg-[#9d3c5e]', active);
        b.classList.toggle('text-white', active);
        b.classList.toggle('text-[#544246]', !active);
      });
      renderAdminAnalytics();
    });
  });

  document.querySelectorAll('[data-chart-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      AppState.chartMode = btn.getAttribute('data-chart-mode');
      document.querySelectorAll('[data-chart-mode]').forEach((b) => {
        const active = b.getAttribute('data-chart-mode') === AppState.chartMode;
        b.classList.toggle('bg-[#9d3c5e]', active);
        b.classList.toggle('text-white', active);
        b.classList.toggle('text-[#544246]', !active);
      });
      renderAdminAnalytics();
    });
  });
}

// =========================================================================
// 7. FITUR "KENALI JENIS KULITMU" (analisis-kulit.html)
// =========================================================================
function initSkinAnalysisPage() {
  const form = document.getElementById('skin-analysis-form');
  const resultSection = document.getElementById('skin-analysis-result');
  if (!form || !resultSection) return;

  const skinTypeBtns = document.querySelectorAll('[data-skin-type]');
  const concernBtns = document.querySelectorAll('[data-skin-concern]');

  const syncSelectionStyles = () => {
    skinTypeBtns.forEach((btn) => {
      const active = btn.getAttribute('data-skin-type') === AppState.skinProfile.skinType;
      btn.classList.toggle('border-[#9d3c5e]', active);
      btn.classList.toggle('bg-[#ffd9e1]/20', active);
      btn.classList.toggle('border-[#dac0c5]/50', !active);
    });

    concernBtns.forEach((btn) => {
      const active = AppState.skinProfile.concerns.includes(btn.getAttribute('data-skin-concern'));
      btn.classList.toggle('border-[#9d3c5e]', active);
      btn.classList.toggle('bg-[#ffd9e1]/20', active);
      btn.classList.toggle('border-[#dac0c5]/50', !active);
    });
  };

  skinTypeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      AppState.skinProfile.skinType = btn.getAttribute('data-skin-type');
      syncSelectionStyles();
    });
  });

  concernBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-skin-concern');
      const list = AppState.skinProfile.concerns;
      if (list.includes(key)) {
        AppState.skinProfile.concerns = list.filter((c) => c !== key);
      } else if (list.length >= 2) {
        AppState.skinProfile.concerns = [list[1], key];
      } else {
        AppState.skinProfile.concerns = [...list, key];
      }
      syncSelectionStyles();
    });
  });

  syncSelectionStyles();

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    AppState.skinProfile.clientName =
      document.getElementById('analysis-client-name')?.value.trim() || 'Sahabat Skincareku';
    AppState.skinProfile.pregnancySafeOnly =
      document.getElementById('analysis-pregnancy-safe')?.checked || false;

    const { skinType, concerns, pregnancySafeOnly, clientName } = AppState.skinProfile;

    const scoredProducts = AppState.products
      .filter((p) => (!pregnancySafeOnly ? true : p.pregnancySafe))
      .map((p) => {
        let score = 70;
        if (p.skinTypes.includes(skinType)) score += 15;
        const concernMatchCount = concerns.filter((c) => p.concerns.includes(c)).length;
        score += concernMatchCount * 10;
        return { product: p, matchScore: Math.min(99, score) };
      })
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, 3);

    const typeLabels = {
      oily: 'Berminyak',
      dry: 'Kering & Dehidrasi',
      combination: 'Kombinasi (T-Zone)',
      sensitive: 'Sensitif & Reaktif',
      normal: 'Normal Seimbang',
    };

    document.getElementById('result-client-heading').textContent =
      `Rekomendasi Skincare Ideal untuk ${clientName}`;
    document.getElementById('result-skin-summary').textContent =
      `Profil Kulit: ${typeLabels[skinType] || 'Kombinasi'}${pregnancySafeOnly ? ' • Terfilter Aman Bumil & Busui' : ''}`;

    const recGrid = document.getElementById('recommended-products-grid');
    recGrid.innerHTML = scoredProducts
      .map(
        ({ product, matchScore }) => `
        <div class="bg-white rounded-2xl p-4 border border-[#dac0c5]/45 flex flex-col justify-between space-y-3 dewy-card">
          <div>
            <div class="relative aspect-[4/3] rounded-xl overflow-hidden bg-[#f7f3ed] mb-3">
              <img src="${product.image}" alt="${product.name}" class="w-full h-full object-cover" />
              <span class="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-full bg-[#3f665c] text-white text-[10px] font-bold">
                ${matchScore}% Cocok
              </span>
            </div>
            <span class="text-[10px] font-bold uppercase tracking-wider text-[#9d3c5e]">${product.category}</span>
            <h4 class="font-headline text-base font-bold text-[#1c1c18] mt-0.5">${product.name}</h4>
            <p class="text-xs text-[#544246] mt-1 leading-relaxed">${product.description}</p>
          </div>
          <div class="pt-3 border-t border-[#dac0c5]/25 flex items-center justify-between">
            <span class="font-headline text-base font-bold text-[#9d3c5e] tabular-nums">${formatRupiah(product.price)}</span>
            <button type="button" data-quick-add-analysis="${product.id}" class="px-4 py-2 rounded-full bg-[#9d3c5e] hover:bg-[#85304e] text-white text-xs font-semibold transition-colors cursor-pointer">
              Beli di Kasir
            </button>
          </div>
        </div>
      `
      )
      .join('');

    recGrid.querySelectorAll('[data-quick-add-analysis]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pid = btn.getAttribute('data-quick-add-analysis');
        addToPosCart(pid, true);
        window.location.href = 'index.html#kasir';
      });
    });

    resultSection.classList.remove('hidden');
    resultSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}

// =========================================================================
// 8. PENGATURAN KLINIK (index.html#pengaturan)
// =========================================================================
function initSettingsForm() {
  const form = document.getElementById('settings-form');
  if (!form) return;

  const clinicInput = document.getElementById('setting-clinic-name');
  const doctorInput = document.getElementById('setting-doctor-name');
  const thresholdInput = document.getElementById('setting-low-threshold');
  const resetBtn = document.getElementById('reset-demo-data-btn');

  if (clinicInput) clinicInput.value = AppState.settings.clinicName;
  if (doctorInput) doctorInput.value = AppState.settings.doctorName;
  if (thresholdInput) thresholdInput.value = AppState.settings.lowStockThreshold;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    AppState.settings.clinicName = clinicInput.value.trim() || AppState.settings.clinicName;
    AppState.settings.doctorName = doctorInput.value.trim() || AppState.settings.doctorName;
    AppState.settings.lowStockThreshold = Math.max(1, Number(thresholdInput.value) || 7);
    saveStorage(STORAGE_KEYS.SETTINGS, AppState.settings);
    renderHomeMetrics();
    showToast('Pengaturan klinik berhasil diperbarui.');
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      localStorage.removeItem(STORAGE_KEYS.PRODUCTS);
      localStorage.removeItem(STORAGE_KEYS.TRANSACTIONS);
      localStorage.removeItem(STORAGE_KEYS.SESSION_STATS);
      localStorage.removeItem(STORAGE_KEYS.SETTINGS);
      localStorage.removeItem(STORAGE_KEYS.POS_CART);
      showToast('Data demo berhasil direset. Memuat ulang...');
      setTimeout(() => window.location.reload(), 700);
    });
  }
}

// =========================================================================
// BOOTSTRAP SAAT DOM SIAP
// =========================================================================
document.addEventListener('DOMContentLoaded', () => {
  initViewSwitching();
  renderHomeMetrics();
  initPosEvents();
  renderPosProducts();
  renderPosCart();
  initCatalogFilters();
  renderCatalogGrid();
  initEditProductModal();
  initTransactionFilters();
  renderTransactions();
  initAdminControls();
  renderAdminAnalytics();
  initSkinAnalysisPage();
  initSettingsForm();
});
