import React, { createContext, useState, useContext, ReactNode, useEffect, useCallback } from 'react';
import { 
  POSProduct, 
  POSTransaction, 
  ABCClass, 
  POSTransactionItem, 
  InventoryAuditLog, 
  PrinterConfig,
  StoreProfile 
} from '../types';
import { getLocalDateString } from '../utils/formatters';

export interface StockAuditPayload {
  userId?: string;
  userEmail?: string;
  notes?: string;
  actionType?: 'MANUAL_EDIT' | 'STOCK_ADJUSTMENT' | 'SALE_DEDUCTION' | 'RESTOCK';
}

interface POSContextType {
  products: POSProduct[];
  categories: string[];
  transactions: POSTransaction[];
  auditLogs: InventoryAuditLog[];
  storeProfile: StoreProfile;
  isPrinterConnected: boolean;
  connectedPrinterName: string;
  printerConfig: PrinterConfig;
  addProduct: (product: POSProduct) => void;
  updateProduct: (product: POSProduct) => void;
  updateProductStock: (
    productId: string, 
    newStock: number, 
    auditPayload?: StockAuditPayload
  ) => Promise<{ success: boolean; error?: string; data?: any; auditLog?: InventoryAuditLog }>;
  deleteProduct: (id: string) => void;
  addTransaction: (transaction: Omit<POSTransaction, 'id' | 'timestamp' | 'orderNumber'>) => POSTransaction;
  recalculateABC: (txList?: POSTransaction[]) => void;
  addCategory: (categoryName: string) => { success: boolean; error?: string };
  deleteCategory: (categoryName: string) => { success: boolean; error?: string };
  setPrinterConnected: (connected: boolean, printerName?: string) => void;
  updatePrinterConfig: (config: Partial<PrinterConfig>) => void;
  updateStoreProfile: (profile: Partial<StoreProfile>) => void;
}

const initialCategories = [
  'Semua',
  'Sun Protection',
  'Serum',
  'Moisturizer',
  'Cleanser',
  'Toner',
  'Mask',
  'Eye Care',
  'Lip Care',
  'Treatment',
  'Face Mist'
];

const initialProducts: POSProduct[] = [
  { id: 'SKIN-001', name: 'Radiance Revival Vitamin C Serum', category: 'Serum', price: 189000, stock: 45, soldCount: 42, abcClass: 'A', unit: 'botol', isActive: true, image_url: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=500&auto=format&fit=crop&q=60' },
  { id: 'SKIN-002', name: 'Ceramide Barrier Recovery Gel Cream', category: 'Moisturizer', price: 165000, stock: 38, soldCount: 35, abcClass: 'A', unit: 'pot', isActive: true, image_url: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=500&auto=format&fit=crop&q=60' },
  { id: 'SKIN-003', name: 'Invisible Shield Hybrid Sunscreen SPF 50+', category: 'Sun Protection', price: 145000, stock: 60, soldCount: 56, abcClass: 'A', unit: 'tube', isActive: true, image_url: 'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=500&auto=format&fit=crop&q=60' },
  { id: 'SKIN-004', name: 'Gentle Hydrating Amino Cleanser', category: 'Cleanser', price: 115000, stock: 52, soldCount: 38, abcClass: 'B', unit: 'tube', isActive: true, image_url: 'https://images.unsplash.com/photo-1556228722-d0b7194f478c?w=500&auto=format&fit=crop&q=60' },
  { id: 'SKIN-005', name: 'Niacinamide 10% + Zinc Pore Refiner', category: 'Serum', price: 175000, stock: 30, soldCount: 28, abcClass: 'B', unit: 'botol', isActive: true, image_url: 'https://images.unsplash.com/photo-1608248597359-5f2122606822?w=500&auto=format&fit=crop&q=60' },
  { id: 'SKIN-006', name: 'Centella Asiatica Calming Essence Toner', category: 'Toner', price: 139000, stock: 40, soldCount: 25, abcClass: 'B', unit: 'botol', isActive: true, image_url: 'https://images.unsplash.com/photo-1616683693504-3ea7e9ad6fec?w=500&auto=format&fit=crop&q=60' },
  { id: 'SKIN-007', name: 'BHA 2% Salicylic Acid Acne Clearing', category: 'Treatment', price: 155000, stock: 24, soldCount: 20, abcClass: 'B', unit: 'botol', isActive: true, image_url: 'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=500&auto=format&fit=crop&q=60' },
  { id: 'SKIN-008', name: 'Encapsulated Retinol 0.5% Youth Elixir', category: 'Serum', price: 215000, stock: 18, soldCount: 16, abcClass: 'B', unit: 'botol', isActive: true, image_url: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=500&auto=format&fit=crop&q=60' },
  { id: 'SKIN-009', name: 'Hyaluronic Deep Moisture Sheet Mask', category: 'Mask', price: 29000, stock: 120, soldCount: 88, abcClass: 'C', unit: 'sachet', isActive: true, image_url: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=500&auto=format&fit=crop&q=60' },
  { id: 'SKIN-010', name: 'Peptide Eye Firming Matrix Cream', category: 'Eye Care', price: 168000, stock: 22, soldCount: 14, abcClass: 'C', unit: 'tube', isActive: true, image_url: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=500&auto=format&fit=crop&q=60' },
  { id: 'SKIN-011', name: 'Overnight Lip Treatment Glaze', category: 'Lip Care', price: 85000, stock: 35, soldCount: 21, abcClass: 'C', unit: 'pot', isActive: true, image_url: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=500&auto=format&fit=crop&q=60' },
  { id: 'SKIN-012', name: 'Thermal Spring Hydrating Face Mist', category: 'Face Mist', price: 95000, stock: 8, soldCount: 19, abcClass: 'C', unit: 'spray', isActive: true, image_url: 'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=500&auto=format&fit=crop&q=60' },
];

const initialTransactions: POSTransaction[] = [
  {
    id: 'TRX-POS-1001',
    orderNumber: 1,
    customerName: 'Clara Anindita (Member)',
    totalAmount: 354000,
    status: 'LUNAS',
    timestamp: '09:15',
    date: getLocalDateString(),
    paymentMethod: 'QRIS',
    paymentStatus: 'LUNAS',
    items: [
      { productId: 'SKIN-001', productName: 'Radiance Revival Vitamin C Serum', quantity: 1, price: 189000, subtotal: 189000 },
      { productId: 'SKIN-002', productName: 'Ceramide Barrier Recovery Gel Cream', quantity: 1, price: 165000, subtotal: 165000 }
    ],
    subtotal: 354000,
    finalTotal: 354000
  },
  {
    id: 'TRX-POS-1002',
    orderNumber: 2,
    customerName: 'Nadia Safitri (Walk-in)',
    totalAmount: 145000,
    status: 'LUNAS',
    timestamp: '10:30',
    date: getLocalDateString(),
    paymentMethod: 'CASH',
    paymentStatus: 'LUNAS',
    items: [
      { productId: 'SKIN-003', productName: 'Invisible Shield Hybrid Sunscreen SPF 50+', quantity: 1, price: 145000, subtotal: 145000 }
    ],
    subtotal: 145000,
    finalTotal: 145000
  },
  {
    id: 'TRX-POS-1003',
    orderNumber: 3,
    customerName: 'Dian Permata',
    totalAmount: 203000,
    status: 'LUNAS',
    timestamp: '11:45',
    date: getLocalDateString(),
    paymentMethod: 'QRIS',
    paymentStatus: 'LUNAS',
    items: [
      { productId: 'SKIN-004', productName: 'Gentle Hydrating Amino Cleanser', quantity: 1, price: 115000, subtotal: 115000 },
      { productId: 'SKIN-009', productName: 'Hyaluronic Deep Moisture Sheet Mask', quantity: 3, price: 29000, subtotal: 87000 }
    ],
    discountAmount: 10000,
    discountReason: 'Promo Member Baru',
    subtotal: 202000,
    finalTotal: 192000
  }
];

const initialAuditLogs: InventoryAuditLog[] = [
  {
    id: 'LOG-001',
    productId: 'SKIN-001',
    productName: 'Radiance Revival Vitamin C Serum',
    oldStock: 50,
    newStock: 45,
    changeAmount: -5,
    userId: 'ADM-KASIR-1',
    userEmail: 'admin@skincareku.com',
    actionType: 'SALE_DEDUCTION',
    notes: 'Penjualan Kasir POS Shift Pagi',
    timestamp: new Date().toISOString()
  },
  {
    id: 'LOG-002',
    productId: 'SKIN-003',
    productName: 'Invisible Shield Hybrid Sunscreen SPF 50+',
    oldStock: 40,
    newStock: 60,
    changeAmount: 20,
    userId: 'ADM-GUDANG',
    userEmail: 'warehouse@skincareku.com',
    actionType: 'RESTOCK',
    notes: 'Penerimaan batch restok baru dari pabrik kosmetik',
    timestamp: new Date(Date.now() - 3600000 * 24).toISOString()
  }
];

const initialStoreProfile: StoreProfile = {
  id: 1,
  storeName: 'Skincareku Flagship Store & Clinic',
  address: 'Gedung Botani Medika Lt. 4, Jakarta Pusat 10110',
  phone: '0811-9876-5432',
  footer: 'Terima kasih telah mempercayakan perawatan kulit Anda bersama Skincareku! ✨',
  logo: null
};

const defaultPrinterConfig: PrinterConfig = {
  autoPrint: false,
  selectedPrinter: 'POS-5802DD (Thermal 58mm)',
  paperSize: '58mm',
  receiptFooter: 'Barang yang sudah dibeli tidak dapat ditukar. Simpan struk ini untuk klaim garansi produk. Stay Glowing! ✨',
  storeName: 'SKINCAREKU CLINIC & POS',
  storeAddress: 'Gedung Botani Medika Lt. 4, Jakarta Pusat',
  storePhone: '0811-9876-5432',
  showQueueNumber: true,
  showAddress: true,
  showPhone: true,
  showFooter: true
};

const POSContext = createContext<POSContextType | undefined>(undefined);

export const POSProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // State Initialization from LocalStorage or Default
  const [products, setProducts] = useState<POSProduct[]>(() => {
    try {
      const saved = localStorage.getItem('skincareku_pos_products');
      return saved ? JSON.parse(saved) : initialProducts;
    } catch {
      return initialProducts;
    }
  });

  const [categories, setCategories] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('skincareku_pos_categories');
      return saved ? JSON.parse(saved) : initialCategories;
    } catch {
      return initialCategories;
    }
  });

  const [transactions, setTransactions] = useState<POSTransaction[]>(() => {
    try {
      const saved = localStorage.getItem('skincareku_pos_transactions');
      return saved ? JSON.parse(saved) : initialTransactions;
    } catch {
      return initialTransactions;
    }
  });

  const [auditLogs, setAuditLogs] = useState<InventoryAuditLog[]>(() => {
    try {
      const saved = localStorage.getItem('skincareku_pos_audit_logs');
      return saved ? JSON.parse(saved) : initialAuditLogs;
    } catch {
      return initialAuditLogs;
    }
  });

  const [storeProfile, setStoreProfile] = useState<StoreProfile>(() => {
    try {
      const saved = localStorage.getItem('skincareku_pos_store_profile');
      return saved ? JSON.parse(saved) : initialStoreProfile;
    } catch {
      return initialStoreProfile;
    }
  });

  const [printerConfig, setPrinterConfig] = useState<PrinterConfig>(() => {
    try {
      const saved = localStorage.getItem('skincareku_pos_printer_config');
      return saved ? JSON.parse(saved) : defaultPrinterConfig;
    } catch {
      return defaultPrinterConfig;
    }
  });

  const [isPrinterConnected, setIsPrinterConnected] = useState(false);
  const [connectedPrinterName, setConnectedPrinterName] = useState('POS-5802DD (Thermal)');

  // Sync to LocalStorage on updates
  useEffect(() => {
    try {
      localStorage.setItem('skincareku_pos_products', JSON.stringify(products));
    } catch (e) {
      console.warn('Failed to save pos products to localstorage', e);
    }
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem('skincareku_pos_categories', JSON.stringify(categories));
    } catch (e) {
      console.warn('Failed to save pos categories to localstorage', e);
    }
  }, [categories]);

  useEffect(() => {
    try {
      localStorage.setItem('skincareku_pos_transactions', JSON.stringify(transactions));
    } catch (e) {
      console.warn('Failed to save pos transactions to localstorage', e);
    }
  }, [transactions]);

  useEffect(() => {
    try {
      localStorage.setItem('skincareku_pos_audit_logs', JSON.stringify(auditLogs));
    } catch (e) {
      console.warn('Failed to save pos audit logs to localstorage', e);
    }
  }, [auditLogs]);

  useEffect(() => {
    try {
      localStorage.setItem('skincareku_pos_printer_config', JSON.stringify(printerConfig));
    } catch (e) {
      console.warn('Failed to save pos printer config to localstorage', e);
    }
  }, [printerConfig]);

  useEffect(() => {
    try {
      localStorage.setItem('skincareku_pos_store_profile', JSON.stringify(storeProfile));
    } catch (e) {
      console.warn('Failed to save pos store profile to localstorage', e);
    }
  }, [storeProfile]);

  // Recalculate ABC Classification
  const recalculateABC = useCallback((txList?: POSTransaction[]) => {
    const activeTxs = txList || transactions;
    const salesMap = new Map<string, number>();
    activeTxs.forEach(tx => {
      if (tx.status === 'LUNAS' || tx.status === 'PAID') {
        tx.items.forEach(it => {
          const prev = salesMap.get(it.productId) || 0;
          salesMap.set(it.productId, prev + it.quantity);
        });
      }
    });

    setProducts(prevProducts => {
      const sorted = [...prevProducts].sort((a, b) => {
        const valA = a.stock * a.price;
        const valB = b.stock * b.price;
        return valB - valA;
      });

      const totalVal = sorted.reduce((sum, p) => sum + (p.stock * p.price), 0);
      let cumulative = 0;

      const updated = sorted.map(p => {
        const val = p.stock * p.price;
        const pct = totalVal > 0 ? (val / totalVal) * 100 : 0;
        cumulative += pct;

        let abcClass: ABCClass = 'C';
        if (cumulative <= 80) abcClass = 'A';
        else if (cumulative <= 95) abcClass = 'B';
        else abcClass = 'C';

        const sold = salesMap.get(p.id) || p.soldCount || 0;
        return {
          ...p,
          soldCount: sold,
          abcClass
        };
      });

      return updated;
    });
  }, [transactions]);

  const addProduct = (prod: POSProduct) => {
    setProducts(prev => [prod, ...prev]);
    setTimeout(() => recalculateABC(), 0);
  };

  const updateProduct = (prod: POSProduct) => {
    setProducts(prev => prev.map(p => p.id === prod.id ? prod : p));
    setTimeout(() => recalculateABC(), 0);
  };

  const deleteProduct = (id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
    setTimeout(() => recalculateABC(), 0);
  };

  const updateProductStock = async (
    productId: string, 
    newStock: number, 
    auditPayload?: StockAuditPayload
  ) => {
    const targetProd = products.find(p => p.id === productId);
    if (!targetProd) {
      return { success: false, error: 'Produk tidak ditemukan.' };
    }

    const oldStock = targetProd.stock;
    const diff = newStock - oldStock;

    const newAuditLog: InventoryAuditLog = {
      id: `LOG-${Date.now()}`,
      productId,
      productName: targetProd.name,
      oldStock,
      newStock,
      changeAmount: diff,
      userId: auditPayload?.userId || 'ADMIN-KASIR',
      userEmail: auditPayload?.userEmail || 'admin@skincareku.com',
      actionType: auditPayload?.actionType || 'STOCK_ADJUSTMENT',
      notes: auditPayload?.notes || 'Penyesuaian stok manual di Backoffice Kasir',
      timestamp: new Date().toISOString()
    };

    setProducts(prev => prev.map(p => p.id === productId ? { ...p, stock: newStock } : p));
    setAuditLogs(prev => [newAuditLog, ...prev]);

    setTimeout(() => recalculateABC(), 0);

    return {
      success: true,
      data: { id: productId, stock: newStock },
      auditLog: newAuditLog
    };
  };

  const addTransaction = (txData: Omit<POSTransaction, 'id' | 'timestamp' | 'orderNumber'>): POSTransaction => {
    const nextOrderNumber = transactions.length + 1;
    const txId = `TRX-${Date.now()}`;
    const now = new Date();
    const timeStr = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    const todayStr = getLocalDateString(now);

    const completeTx: POSTransaction = {
      ...txData,
      id: txId,
      transactionId: txId,
      orderNumber: nextOrderNumber,
      timestamp: timeStr,
      date: todayStr,
      status: txData.status || 'LUNAS',
      paymentStatus: txData.paymentStatus || 'LUNAS'
    };

    const nextTxs = [completeTx, ...transactions];
    setTransactions(nextTxs);

    // Reduce stock and update sold count
    setProducts(prev => {
      const updated = [...prev];
      txData.items.forEach(it => {
        const idx = updated.findIndex(p => p.id === it.productId);
        if (idx !== -1) {
          const currentStock = updated[idx].stock;
          const currentSold = updated[idx].soldCount || 0;
          updated[idx] = {
            ...updated[idx],
            stock: Math.max(0, currentStock - it.quantity),
            soldCount: currentSold + it.quantity
          };
        }
      });
      return updated;
    });

    // Record audit log for sales deduction
    const saleLogs: InventoryAuditLog[] = txData.items.map(it => ({
      id: `LOG-SALE-${Date.now()}-${it.productId}`,
      productId: it.productId,
      productName: it.productName || `Produk ${it.productId}`,
      oldStock: products.find(p => p.id === it.productId)?.stock || 0,
      newStock: Math.max(0, (products.find(p => p.id === it.productId)?.stock || 0) - it.quantity),
      changeAmount: -it.quantity,
      userId: 'KASIR-POS',
      userEmail: 'kasir@skincareku.com',
      actionType: 'SALE_DEDUCTION',
      notes: `Penjualan Kasir POS #${nextOrderNumber} (${txData.customerName})`,
      timestamp: new Date().toISOString()
    }));

    setAuditLogs(prev => [...saleLogs, ...prev]);
    setTimeout(() => recalculateABC(nextTxs), 0);

    return completeTx;
  };

  const addCategory = (categoryName: string) => {
    const trimmed = categoryName.trim();
    if (!trimmed) return { success: false, error: 'Nama kategori tidak boleh kosong.' };
    if (trimmed.toLowerCase() === 'semua') return { success: false, error: 'Kategori "Semua" adalah sistem.' };
    if (categories.some(c => c.toLowerCase() === trimmed.toLowerCase())) {
      return { success: false, error: 'Kategori sudah ada.' };
    }
    setCategories(prev => [...prev, trimmed]);
    return { success: true };
  };

  const deleteCategory = (categoryName: string) => {
    const trimmed = categoryName.trim();
    if (trimmed.toLowerCase() === 'semua') return { success: false, error: 'Kategori "Semua" tidak dapat dihapus.' };
    setCategories(prev => prev.filter(c => c.toLowerCase() !== trimmed.toLowerCase()));
    return { success: true };
  };

  const setPrinterConnected = (connected: boolean, printerName?: string) => {
    setIsPrinterConnected(connected);
    if (printerName) setConnectedPrinterName(printerName);
  };

  const updatePrinterConfig = (config: Partial<PrinterConfig>) => {
    setPrinterConfig(prev => ({ ...prev, ...config }));
  };

  const updateStoreProfile = (profile: Partial<StoreProfile>) => {
    setStoreProfile(prev => ({ ...prev, ...profile }));
  };

  return (
    <POSContext.Provider value={{
      products,
      categories,
      transactions,
      auditLogs,
      storeProfile,
      isPrinterConnected,
      connectedPrinterName,
      printerConfig,
      addProduct,
      updateProduct,
      updateProductStock,
      deleteProduct,
      addTransaction,
      recalculateABC,
      addCategory,
      deleteCategory,
      setPrinterConnected,
      updatePrinterConfig,
      updateStoreProfile
    }}>
      {children}
    </POSContext.Provider>
  );
};

export const usePOSContext = () => {
  const context = useContext(POSContext);
  if (!context) {
    throw new Error('usePOSContext must be used within a POSProvider');
  }
  return context;
};
