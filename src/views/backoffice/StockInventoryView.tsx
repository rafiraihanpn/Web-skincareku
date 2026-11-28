import React, { useState, useMemo } from 'react';
import { 
  Package, 
  Search, 
  AlertTriangle, 
  CheckCircle, 
  AlertCircle, 
  History, 
  Edit3, 
  Plus, 
  Trash2,
  TrendingUp,
  Download,
  Filter
} from 'lucide-react';
import { POSProduct } from '../../types';
import { formatCurrency } from '../../utils/formatters';
import { usePOSContext } from '../../context/POSContext';
import { EditStockModal } from './EditStockModal';
import { AuditTrailModal } from './AuditTrailModal';

export const StockInventoryView: React.FC = () => {
  const { products, updateProductStock, deleteProduct, addProduct, categories } = usePOSContext();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [stockStatusFilter, setStockStatusFilter] = useState<'ALL' | 'CRITICAL' | 'WATCHLIST' | 'SECURE'>('ALL');
  
  // Modals
  const [selectedProductForEdit, setSelectedProductForEdit] = useState<POSProduct | null>(null);
  const [isAuditTrailOpen, setIsAuditTrailOpen] = useState(false);
  const [auditFilterProductId, setAuditFilterProductId] = useState<string | null>(null);
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);

  // New Product Form state
  const [newId, setNewId] = useState('');
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState(categories[1] || 'Serum');
  const [newPrice, setNewPrice] = useState(100000);
  const [newStock, setNewStock] = useState(50);

  // DSS SAW Ranking
  const rankedProducts = useMemo(() => {
    const WEIGHTS = { C1: 0.40, C2: 0.35, C3: 0.25 };
    const dataWithMargin = products.map(p => ({
      ...p,
      margin: p.price * 0.35
    }));

    const maxC1 = Math.max(...dataWithMargin.map(p => p.soldCount), 1);
    const minC2 = Math.min(...dataWithMargin.map(p => p.stock));
    const safeMinC2 = Math.max(minC2, 0.1);
    const maxC3 = Math.max(...dataWithMargin.map(p => p.margin), 1);

    return dataWithMargin.map(item => {
      const normC1 = item.soldCount / maxC1;
      const safeStock = Math.max(item.stock, 0.1);
      const normC2 = item.stock === 0 ? 1 : (safeMinC2 / safeStock);
      const normC3 = item.margin / maxC3;
      const score = (normC1 * WEIGHTS.C1) + (normC2 * WEIGHTS.C2) + (normC3 * WEIGHTS.C3);
      return {
        ...item,
        score: Number(score.toFixed(4))
      };
    }).sort((a, b) => b.score - a.score);
  }, [products]);

  const getStatusConfig = (score: number) => {
    if (score >= 0.70) {
      return { 
        status: 'CRITICAL',
        label: 'KRITIS / RESTOK', 
        color: 'text-rose-700 bg-rose-100 border-rose-200',
        icon: <AlertTriangle size={13} className="mr-1" />
      };
    } else if (score >= 0.45) {
      return { 
        status: 'WATCHLIST',
        label: 'PERINGATAN', 
        color: 'text-amber-800 bg-amber-100 border-amber-200',
        icon: <AlertCircle size={13} className="mr-1" />
      };
    } else {
      return { 
        status: 'SECURE',
        label: 'AMAN', 
        color: 'text-emerald-800 bg-emerald-100 border-emerald-200',
        icon: <CheckCircle size={13} className="mr-1" />
      };
    }
  };

  const filteredItems = useMemo(() => {
    return rankedProducts.filter(item => {
      const matchSearch = item.name.toLowerCase().includes(search.toLowerCase()) || 
                          item.id.toLowerCase().includes(search.toLowerCase());
      const matchCategory = categoryFilter === 'ALL' || item.category.toLowerCase() === categoryFilter.toLowerCase();
      const statusCfg = getStatusConfig(item.score);
      const matchStatus = stockStatusFilter === 'ALL' || statusCfg.status === stockStatusFilter;
      return matchSearch && matchCategory && matchStatus;
    });
  }, [rankedProducts, search, categoryFilter, stockStatusFilter]);

  const handleSaveStock = async (productId: string, newQty: number, notes?: string): Promise<boolean> => {
    const res = await updateProductStock(productId, newQty, {
      userId: 'ADMIN-LOGISTIK',
      userEmail: 'admin@skincareku.com',
      notes: notes || 'Pembaruan stok opname manual',
      actionType: 'STOCK_ADJUSTMENT'
    });
    return res.success;
  };

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newId.trim() || !newName.trim()) return;
    addProduct({
      id: newId.trim().toUpperCase(),
      name: newName.trim(),
      category: newCategory,
      price: newPrice,
      stock: newStock,
      soldCount: 0,
      abcClass: 'C',
      unit: 'pcs',
      isActive: true
    });
    setIsAddProductOpen(false);
    setNewId('');
    setNewName('');
    setNewPrice(100000);
    setNewStock(50);
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-stone-900 tracking-tight flex items-center gap-2">
            <span className="material-symbols-outlined text-[#2D5A43]">inventory_2</span>
            <span>Stok Opname & Manajemen Inventori POS</span>
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Sistem rekomendasi restok berbasis algoritma SAW (Simple Additive Weighting) & Audit Trail
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={() => {
              setAuditFilterProductId(null);
              setIsAuditTrailOpen(true);
            }}
            className="px-4 py-2 bg-white hover:bg-stone-50 text-stone-700 border border-stone-200 rounded-xl text-xs font-bold flex items-center gap-2 shadow-2xs transition"
          >
            <History size={15} className="text-[#2D5A43]" />
            <span>Lihat Audit Trail Log</span>
          </button>

          <button
            onClick={() => setIsAddProductOpen(true)}
            className="px-4 py-2 bg-[#2D5A43] hover:bg-[#224433] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition active:scale-95"
          >
            <Plus size={16} />
            <span>Tambah Produk Baru</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-2xs flex flex-col md:flex-row items-center gap-3 justify-between">
        <div className="relative w-full md:w-80">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            placeholder="Cari SKU atau nama skincare..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium outline-none focus:border-[#2D5A43]"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="text-xs border border-stone-200 rounded-xl px-3 py-2 bg-stone-50 font-bold text-stone-700 outline-none"
          >
            <option value="ALL">Semua Kategori</option>
            {categories.filter(c => c !== 'Semua').map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          <select
            value={stockStatusFilter}
            onChange={(e) => setStockStatusFilter(e.target.value as any)}
            className="text-xs border border-stone-200 rounded-xl px-3 py-2 bg-stone-50 font-bold text-stone-700 outline-none"
          >
            <option value="ALL">Semua Status Stok</option>
            <option value="CRITICAL">⚠️ Kritis / Wajib Restok</option>
            <option value="WATCHLIST">👀 Peringatan Stok</option>
            <option value="SECURE">✅ Stok Aman</option>
          </select>
        </div>
      </div>

      {/* Table Data */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-stone-50 border-b border-stone-200 text-stone-500 font-bold uppercase text-[10px] tracking-wider">
                <th className="p-3.5 pl-5">SKU & Produk</th>
                <th className="p-3.5">Kategori</th>
                <th className="p-3.5">Harga Satuan</th>
                <th className="p-3.5">Stok Fisik</th>
                <th className="p-3.5">Terjual</th>
                <th className="p-3.5">Skor DSS Restok</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 pr-5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 font-medium text-stone-800">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-stone-400">
                    Tidak ada produk yang memenuhi kriteria pencarian.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => {
                  const cfg = getStatusConfig(item.score);
                  return (
                    <tr key={item.id} className="hover:bg-stone-50/70 transition">
                      <td className="p-3.5 pl-5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-9 h-9 rounded-xl bg-stone-100 overflow-hidden shrink-0 flex items-center justify-center border border-stone-200">
                            {item.image_url || item.imageUrl ? (
                              <img src={item.image_url || item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                            ) : (
                              <Package size={16} className="text-[#2D5A43]" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-stone-900 truncate max-w-[220px]">{item.name}</p>
                            <span className="font-mono text-[10px] text-stone-400">{item.id}</span>
                          </div>
                        </div>
                      </td>

                      <td className="p-3.5">
                        <span className="px-2 py-0.5 rounded-md bg-stone-100 text-stone-600 font-bold text-[10px]">
                          {item.category}
                        </span>
                      </td>

                      <td className="p-3.5 font-bold text-stone-900">
                        {formatCurrency(item.price)}
                      </td>

                      <td className="p-3.5">
                        <span className={`font-black ${item.stock <= 10 ? 'text-rose-600' : 'text-stone-900'}`}>
                          {item.stock} {item.unit || 'pcs'}
                        </span>
                      </td>

                      <td className="p-3.5 text-stone-600">
                        {item.soldCount} pcs
                      </td>

                      <td className="p-3.5">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-[#2D5A43] text-xs">
                            {item.score.toFixed(3)}
                          </span>
                          <div className="w-16 h-1.5 bg-stone-200 rounded-full overflow-hidden">
                            <div 
                              className={`h-full rounded-full ${item.score >= 0.7 ? 'bg-rose-500' : item.score >= 0.45 ? 'bg-amber-400' : 'bg-emerald-500'}`}
                              style={{ width: `${Math.min(100, item.score * 100)}%` }}
                            />
                          </div>
                        </div>
                      </td>

                      <td className="p-3.5">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[10px] font-bold ${cfg.color}`}>
                          {cfg.icon}
                          {cfg.label}
                        </span>
                      </td>

                      <td className="p-3.5 pr-5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setSelectedProductForEdit(item)}
                            className="p-1.5 rounded-lg text-[#2D5A43] hover:bg-emerald-50 transition"
                            title="Sesuaikan Stok & Catat Audit"
                          >
                            <Edit3 size={15} />
                          </button>
                          <button
                            onClick={() => {
                              setAuditFilterProductId(item.id);
                              setIsAuditTrailOpen(true);
                            }}
                            className="p-1.5 rounded-lg text-stone-500 hover:bg-stone-100 transition"
                            title="Riwayat Audit Produk Ini"
                          >
                            <History size={15} />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`Apakah Anda yakin ingin menghapus "${item.name}" dari inventori kasir?`)) {
                                deleteProduct(item.id);
                              }
                            }}
                            className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition"
                            title="Hapus Produk"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Stock Modal */}
      {selectedProductForEdit && (
        <EditStockModal
          product={selectedProductForEdit}
          isOpen={!!selectedProductForEdit}
          onClose={() => setSelectedProductForEdit(null)}
          onSaveStock={handleSaveStock}
        />
      )}

      {/* Audit Trail Modal */}
      {isAuditTrailOpen && (
        <AuditTrailModal
          isOpen={isAuditTrailOpen}
          onClose={() => setIsAuditTrailOpen(false)}
          filterProductId={auditFilterProductId}
        />
      )}

      {/* Add New Product Modal */}
      {isAddProductOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-stone-200 animate-in zoom-in-95">
            <h3 className="text-base font-extrabold text-stone-900 mb-1">Tambah Produk Skincare Baru</h3>
            <p className="text-xs text-stone-500 mb-4">Tambahkan item ke katalog mesin kasir POS</p>
            <form onSubmit={handleCreateProduct} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-stone-700 block mb-1">SKU / Kode Produk</label>
                <input
                  type="text"
                  required
                  placeholder="SKIN-015"
                  value={newId}
                  onChange={(e) => setNewId(e.target.value)}
                  className="w-full text-xs p-2.5 bg-stone-50 border border-stone-200 rounded-xl outline-none focus:border-[#2D5A43]"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-stone-700 block mb-1">Nama Produk Skincare</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Barrier Calm Soothing Serum"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full text-xs p-2.5 bg-stone-50 border border-stone-200 rounded-xl outline-none focus:border-[#2D5A43]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-stone-700 block mb-1">Kategori</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full text-xs p-2.5 bg-stone-50 border border-stone-200 rounded-xl outline-none font-medium"
                  >
                    {categories.filter(c => c !== 'Semua').map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-stone-700 block mb-1">Harga (Rp)</label>
                  <input
                    type="number"
                    min="0"
                    step="1000"
                    value={newPrice}
                    onChange={(e) => setNewPrice(parseInt(e.target.value, 10) || 0)}
                    className="w-full text-xs p-2.5 bg-stone-50 border border-stone-200 rounded-xl outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-stone-700 block mb-1">Stok Awal Fisik</label>
                <input
                  type="number"
                  min="0"
                  value={newStock}
                  onChange={(e) => setNewStock(parseInt(e.target.value, 10) || 0)}
                  className="w-full text-xs p-2.5 bg-stone-50 border border-stone-200 rounded-xl outline-none"
                />
              </div>

              <div className="flex gap-2.5 pt-3">
                <button
                  type="button"
                  onClick={() => setIsAddProductOpen(false)}
                  className="flex-1 py-2.5 border border-stone-200 rounded-xl text-xs font-bold text-stone-600 hover:bg-stone-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-[#2D5A43] hover:bg-[#224433] text-white rounded-xl text-xs font-bold shadow-sm"
                >
                  Simpan Produk
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
