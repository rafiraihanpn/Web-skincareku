/**
 * Skincareku - Admin & POS Data Store (Konversi adminPosData.ts)
 * Terisolasi khusus untuk modul Internal Klinik & Backoffice
 * Memisahkan data sensitif: HPP (Cost Price), Margin Laba, Klasifikasi ABC, & Audit Trail
 */

const ADMIN_STORAGE_KEYS = {
  PRODUCTS: 'skincareku_pos_products_v2',
  TRANSACTIONS: 'skincareku_pos_transactions_v2',
  AUDIT_LOGS: 'skincareku_audit_logs_v2',
  SESSION_STATS: 'skincareku_session_stats_v2',
};

const POS_CATEGORY_CONFIG = [
  { name: 'Serum & Essence', color: '#9D3C5E' },
  { name: 'Moisturizer & Krim', color: '#3F665C' },
  { name: 'Sunscreen & Proteksi', color: '#E27396' },
];

const INITIAL_POS_PRODUCTS = [
  {
    id: 'prod-1',
    sku: 'SKC-SRM-01',
    name: 'Radiance Revival Niacinamide 10% Serum',
    size: '30ml',
    bpomNo: 'BPOM NA18211902231',
    category: 'Serum & Essence',
    price: 129000,
    costPrice: 78000,
    stock: 95,
    maxCapacity: 120,
    soldCount: 142,
    avgDailySales: 6,
    abcClass: 'A',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCGyIX_OzxEFV4Rx67Nh5rrNpVZ5pePdXVl3EfVzsv9IaCdE_ReThaL8o_Y4BGQTFxI-CtP-_tquigOdBpLZgG36QmlZ6qLV6SYkncH3zYK1qykfI07Ci99X7BNQlQIvYfVVioLSSD1EKIszkns8GUD7-oAQdMfVY66Jq4USsg78wqstxuLFaNiJ3Lrsz70twNHcSXghs62rMOI2H0VyEcy9eXmd5AfnF_Ne5hybDfe3v-AcZj4O0Oa'
  },
  {
    id: 'prod-7',
    sku: 'SKC-MST-02',
    name: 'Bakuchiol & Peptide Firming Night Cream',
    size: '50ml',
    bpomNo: 'BPOM NA18222000301',
    category: 'Moisturizer & Krim',
    price: 135000,
    costPrice: 82000,
    stock: 72,
    maxCapacity: 100,
    soldCount: 88,
    avgDailySales: 4,
    abcClass: 'A',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBlunNNOp_pgt9JmOA6ZlzrZDWfLN5sipOeUGZABIrgD1XoFjCJn3dN7LkmO72CBvh_FwicdB2GCvQaLe0b4OPZ13iOyTllwpSJWAr9z99n0Oua0LOQ51uBB-ukERzfL3lkJbuSibNjoEB7wZFvEc1bqDo7Ru9qCiUQJEF-JEOz7BCT9hGjIsn2CZZyej_lk3jKGEQpPA4xLu5pVENWl2nxIX2aUfGNV7pYnSRjSYqmKmpur23CwOo4'
  },
  {
    id: 'prod-10',
    sku: 'SKC-SUN-02',
    name: 'Cica Calming Mineral Sunscreen SPF 50+ PA++++',
    size: '40ml',
    bpomNo: 'BPOM NA18221700582',
    category: 'Sunscreen & Proteksi',
    price: 98000,
    costPrice: 59000,
    stock: 68,
    maxCapacity: 100,
    soldCount: 110,
    avgDailySales: 5,
    abcClass: 'B',
    image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'prod-3',
    sku: 'SKC-SUN-01',
    name: 'Watery UV Hybrid Sunscreen SPF 50+ PA++++',
    size: '40ml',
    bpomNo: 'BPOM NA18221700419',
    category: 'Sunscreen & Proteksi',
    price: 92000,
    costPrice: 55000,
    stock: 19,
    maxCapacity: 80,
    soldCount: 196,
    avgDailySales: 7,
    abcClass: 'B',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD3xsYDHKjHHjPwqPPneZYfO794wrpytPh5Q_29mCk9sXT3fVnMtDtlOtk9lAv-w5iLSrvJPX4dpX882WHGTcxK4RhjmJJUhpnrW7eVsgMvYsJHo3GRmyKj421iYcYpZvAfd-4TQ3xmqbjH3r0FNEwKBgJkhdQ7Q53JMsfdDAJ8mFVRWlHoMNOaKeil9M0zlh6I57_0SpXfwsoC4pD5iFH8MJZgcb-0o18gpXvGcZQxsRpNJOOxV-ep'
  },
  {
    id: 'prod-2',
    sku: 'SKC-MST-01',
    name: 'Ceramide Barrier Recovery Gel 50g',
    size: '50g',
    bpomNo: 'BPOM NA18220108342',
    category: 'Moisturizer & Krim',
    price: 118000,
    costPrice: 71000,
    stock: 8,
    maxCapacity: 80,
    soldCount: 165,
    avgDailySales: 5,
    abcClass: 'C',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBuC7nz6lI3qRn5HpuVvTCQaT3uL5ut6A1ltKjF8sepK1QNtxiJZzVDL6IDLr3JGA8gM3wzywzgI5gVTjBAjyYAuKYK3ZzQ-5z83tyVeI79ZkvCt6YGcEwIhFPeHwxt8o67hYHBrj20hca-TqLKHrIJi4-UqKM14ub3ZadnS6FtXTqxcmJg2xB6kB4BjSiGu_objjrGHCr1DwXkIZt2BqqeYnCYhKxqSTSdFVad1sTWr7C585aBo3cW'
  },
  {
    id: 'prod-4',
    sku: 'SKC-SRM-02',
    name: 'Salicylic Acid 2% BHA Clarifying Serum',
    size: '30ml',
    bpomNo: 'BPOM NA18210103491',
    category: 'Serum & Essence',
    price: 104000,
    costPrice: 63000,
    stock: 5,
    maxCapacity: 80,
    soldCount: 134,
    avgDailySales: 4,
    abcClass: 'C',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAc9d9ZfgwPDgGapfRb6z8Nm5FoWDk_0zj7s3Cd6Lb2eJUzAYdaeziT2TCaWWjT9kk2dfzljg1soBLV3qB8mK5i9krf_Y-VUJnLSQoubildDZ7dmVPbGrG4VFGIjCoNoS2GcxPrHhLeKeyHyD-nLvl65gi0F4v9xsfeSh9hjIjaZyV6pU0uRxqJ-oFEfg541JE9imZvu4GCv1loy-COYHhg1_UuFIzD7MV-IRWl3amu39jds3FVGhd1'
  }
];

const INITIAL_POS_TRANSACTIONS = [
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
      { name: 'Watery UV Hybrid Sunscreen SPF 50+ PA++++', sku: 'SKC-SUN-01', qty: 1, price: 92000 }
    ]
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
      { name: 'Ceramide Barrier Recovery Gel 50g', sku: 'SKC-MST-01', qty: 1, price: 118000 }
    ]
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
      { name: 'Cica Calming Mineral Sunscreen SPF 50+ PA++++', sku: 'SKC-SUN-02', qty: 1, price: 98000 }
    ]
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
      { name: 'Radiance Revival Niacinamide 10% Serum', sku: 'SKC-SRM-01', qty: 2, price: 129000 }
    ]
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
      { name: 'Watery UV Hybrid Sunscreen SPF 50+ PA++++', sku: 'SKC-SUN-01', qty: 1, price: 92000 }
    ]
  }
];

const INITIAL_AUDIT_LOGS = [
  {
    id: 'aud-1',
    sku: 'SKC-SRM-01',
    productName: 'Radiance Revival Niacinamide 10% Serum',
    action: 'Restok Gudang',
    detail: 'Stok ditambah +30 Pcs (65 -> 95 Pcs)',
    actor: 'Dr. Audrey Claire',
    timestamp: '18 Nov 2026 · 08:15'
  },
  {
    id: 'aud-2',
    sku: 'SKC-MST-01',
    productName: 'Ceramide Barrier Recovery Gel 50g',
    action: 'Peringatan Stok Menipis',
    detail: 'Sisa stok 8 Pcs (± 1 hari lagi berdasarkan penjualan harian)',
    actor: 'Sistem Inventaris',
    timestamp: '18 Nov 2026 · 07:45'
  },
  {
    id: 'aud-3',
    sku: 'SKC-SRM-02',
    productName: 'Salicylic Acid 2% BHA Clarifying Serum',
    action: 'Peringatan Cepat Habis',
    detail: 'Sisa stok 5 Pcs (± 1 hari lagi berdasarkan penjualan harian)',
    actor: 'Sistem Inventaris',
    timestamp: '18 Nov 2026 · 06:00'
  }
];

// Helper Storage
function getStoredPosProducts() {
  try {
    const raw = localStorage.getItem(ADMIN_STORAGE_KEYS.PRODUCTS);
    if (!raw) {
      localStorage.setItem(ADMIN_STORAGE_KEYS.PRODUCTS, JSON.stringify(INITIAL_POS_PRODUCTS));
      return [...INITIAL_POS_PRODUCTS];
    }
    return JSON.parse(raw);
  } catch (e) {
    console.error('Error reading POS products from localStorage', e);
    return [...INITIAL_POS_PRODUCTS];
  }
}

function saveStoredPosProducts(products) {
  try {
    localStorage.setItem(ADMIN_STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
  } catch (e) {
    console.error('Error saving POS products', e);
  }
}

function getStoredPosTransactions() {
  try {
    const raw = localStorage.getItem(ADMIN_STORAGE_KEYS.TRANSACTIONS);
    if (!raw) {
      localStorage.setItem(ADMIN_STORAGE_KEYS.TRANSACTIONS, JSON.stringify(INITIAL_POS_TRANSACTIONS));
      return [...INITIAL_POS_TRANSACTIONS];
    }
    return JSON.parse(raw);
  } catch (e) {
    console.error('Error reading transactions', e);
    return [...INITIAL_POS_TRANSACTIONS];
  }
}

function saveStoredPosTransactions(txs) {
  try {
    localStorage.setItem(ADMIN_STORAGE_KEYS.TRANSACTIONS, JSON.stringify(txs));
  } catch (e) {
    console.error('Error saving transactions', e);
  }
}

function getStoredAuditLogs() {
  try {
    const raw = localStorage.getItem(ADMIN_STORAGE_KEYS.AUDIT_LOGS);
    if (!raw) {
      localStorage.setItem(ADMIN_STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(INITIAL_AUDIT_LOGS));
      return [...INITIAL_AUDIT_LOGS];
    }
    return JSON.parse(raw);
  } catch (e) {
    console.error('Error reading audit logs', e);
    return [...INITIAL_AUDIT_LOGS];
  }
}

function saveStoredAuditLogs(logs) {
  try {
    localStorage.setItem(ADMIN_STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(logs));
  } catch (e) {
    console.error('Error saving audit logs', e);
  }
}
