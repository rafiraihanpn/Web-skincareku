import { PRODUCTS } from './mockData';

export type PosCategory =
  | 'Serum & Essence'
  | 'Moisturizer & Krim'
  | 'Sunscreen & Proteksi';

export interface PosProduct {
  id: string;
  sku: string;
  name: string;
  size: string;
  bpomNo: string;
  category: PosCategory;
  price: number;
  costPrice: number;
  stock: number;
  maxCapacity: number;
  soldCount: number;
  avgDailySales: number;
  abcClass: 'A' | 'B' | 'C';
  image?: string;
}

export interface AuditLogEntry {
  id: string;
  sku: string;
  productName: string;
  action: string;
  detail: string;
  actor: string;
  timestamp: string;
}

export interface PosTransaction {
  id: string;
  receiptNo: string;
  customerName: string;
  time: string;
  period: 'HARIAN' | 'MINGGUAN' | 'BULANAN';
  total: number;
  profit: number;
  status: 'LUNAS' | 'BELUM BAYAR' | 'BELUM LUNAS' | 'BATAL';
  paymentMethod: string;
  items: { name: string; sku: string; qty: number; price: number }[];
}

export const POS_CATEGORY_CONFIG: {
  name: PosCategory;
  color: string;
}[] = [
  { name: 'Serum & Essence', color: '#9D3C5E' },
  { name: 'Moisturizer & Krim', color: '#3F665C' },
  { name: 'Sunscreen & Proteksi', color: '#E27396' },
];

const mapCatalogCategory = (cat: string): PosCategory => {
  if (cat === 'serum') return 'Serum & Essence';
  if (cat === 'moisturizer') return 'Moisturizer & Krim';
  return 'Sunscreen & Proteksi';
};

const INVENTORY_META_BY_ID: Record<
  string,
  {
    sku: string;
    costPrice: number;
    stock: number;
    maxCapacity: number;
    soldCount: number;
    avgDailySales: number;
    abcClass: 'A' | 'B' | 'C';
  }
> = {
  'prod-1': {
    sku: 'SKC-SRM-01',
    costPrice: 78000,
    stock: 95,
    maxCapacity: 120,
    soldCount: 142,
    avgDailySales: 6,
    abcClass: 'A',
  },
  'prod-7': {
    sku: 'SKC-MST-02',
    costPrice: 82000,
    stock: 72,
    maxCapacity: 100,
    soldCount: 88,
    avgDailySales: 4,
    abcClass: 'A',
  },
  'prod-10': {
    sku: 'SKC-SUN-02',
    costPrice: 59000,
    stock: 68,
    maxCapacity: 100,
    soldCount: 110,
    avgDailySales: 5,
    abcClass: 'B',
  },
  'prod-3': {
    sku: 'SKC-SUN-01',
    costPrice: 55000,
    stock: 19,
    maxCapacity: 80,
    soldCount: 196,
    avgDailySales: 7,
    abcClass: 'B',
  },
  'prod-2': {
    sku: 'SKC-MST-01',
    costPrice: 71000,
    stock: 8,
    maxCapacity: 80,
    soldCount: 165,
    avgDailySales: 5,
    abcClass: 'C',
  },
  'prod-4': {
    sku: 'SKC-SRM-02',
    costPrice: 63000,
    stock: 5,
    maxCapacity: 80,
    soldCount: 134,
    avgDailySales: 4,
    abcClass: 'C',
  },
};

// Sinkronisasi langsung dengan daftar produk di "Semua Produk" (CatalogView / mockData.ts)
export const INITIAL_POS_PRODUCTS: PosProduct[] = PRODUCTS.map((product, index) => {
  const meta = INVENTORY_META_BY_ID[product.id] ?? {
    sku: `SKC-00${index + 1}`,
    costPrice: Math.round(product.price * 0.6),
    stock: product.stockLeft ?? 40,
    maxCapacity: 100,
    soldCount: 30,
    avgDailySales: 3,
    abcClass: 'B' as const,
  };

  return {
    id: product.id,
    sku: meta.sku,
    name: product.name,
    size: product.size,
    bpomNo: product.bpomNo,
    category: mapCatalogCategory(product.category),
    price: product.price,
    costPrice: meta.costPrice,
    stock: meta.stock,
    maxCapacity: meta.maxCapacity,
    soldCount: meta.soldCount,
    avgDailySales: meta.avgDailySales,
    abcClass: meta.abcClass,
    image: product.image,
  };
});

export const INITIAL_POS_TRANSACTIONS: PosTransaction[] = [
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

export const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'aud-1',
    sku: 'SKC-SRM-01',
    productName: 'Radiance Revival Niacinamide 10% Serum',
    action: 'Restok Gudang',
    detail: 'Stok ditambah +30 Pcs (65 -> 95 Pcs)',
    actor: 'Dr. Audrey Claire',
    timestamp: '18 Nov 2026 · 08:15',
  },
  {
    id: 'aud-2',
    sku: 'SKC-MST-01',
    productName: 'Ceramide Barrier Recovery Gel 50g',
    action: 'Peringatan Stok Menipis',
    detail: 'Sisa stok 8 Pcs (± 1 hari lagi berdasarkan penjualan harian)',
    actor: 'Sistem Inventaris',
    timestamp: '18 Nov 2026 · 07:45',
  },
  {
    id: 'aud-3',
    sku: 'SKC-SRM-02',
    productName: 'Salicylic Acid 2% BHA Clarifying Serum',
    action: 'Peringatan Cepat Habis',
    detail: 'Sisa stok 5 Pcs (± 1 hari lagi berdasarkan penjualan harian)',
    actor: 'Sistem Inventaris',
    timestamp: '18 Nov 2026 · 06:00',
  },
];
