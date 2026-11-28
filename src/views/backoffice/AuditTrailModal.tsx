import React, { useState, useMemo } from 'react';
import { 
  X, 
  Search, 
  TrendingUp, 
  TrendingDown, 
  Clock, 
  User, 
  Download, 
  FileCode2, 
  Copy, 
  Check 
} from 'lucide-react';
import { usePOSContext } from '../../context/POSContext';

interface AuditTrailModalProps {
  isOpen: boolean;
  onClose: () => void;
  filterProductId?: string | null;
}

export const AuditTrailModal: React.FC<AuditTrailModalProps> = ({
  isOpen,
  onClose,
  filterProductId
}) => {
  const { auditLogs, products } = usePOSContext();
  const [search, setSearch] = useState('');
  const [selectedProductFilter, setSelectedProductFilter] = useState<string>(filterProductId || 'ALL');
  const [activeTab, setActiveTab] = useState<'logs' | 'schema'>('logs');
  const [copied, setCopied] = useState(false);

  React.useEffect(() => {
    if (filterProductId) {
      setSelectedProductFilter(filterProductId);
    }
  }, [filterProductId]);

  const SQL_SCHEMA = `-- DATABASE TABLE: inventory_audit_logs
CREATE TABLE IF NOT EXISTS public.inventory_audit_logs (
    id TEXT PRIMARY KEY,
    product_id TEXT NOT NULL,
    product_name TEXT,
    old_stock INTEGER NOT NULL,
    new_stock INTEGER NOT NULL,
    change_amount INTEGER NOT NULL,
    user_id TEXT,
    user_email TEXT,
    action_type TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);`;

  const handleCopySql = () => {
    navigator.clipboard.writeText(SQL_SCHEMA);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const filteredLogs = useMemo(() => {
    return auditLogs.filter(log => {
      if (selectedProductFilter !== 'ALL' && log.productId !== selectedProductFilter) {
        return false;
      }
      if (search.trim()) {
        const query = search.toLowerCase();
        const matchName = (log.productName || '').toLowerCase().includes(query);
        const matchSku = log.productId.toLowerCase().includes(query);
        const matchUser = (log.userId || '').toLowerCase().includes(query) || (log.userEmail || '').toLowerCase().includes(query);
        const matchNotes = (log.notes || '').toLowerCase().includes(query);
        return matchName || matchSku || matchUser || matchNotes;
      }
      return true;
    });
  }, [auditLogs, selectedProductFilter, search]);

  const handleExportCsv = () => {
    const headers = ['Log ID', 'SKU', 'Nama Produk', 'Stok Lama', 'Stok Baru', 'Perubahan', 'User ID', 'Email', 'Catatan', 'Waktu'];
    const rows = filteredLogs.map(l => [
      l.id,
      l.productId,
      `"${(l.productName || '').replace(/"/g, '""')}"`,
      l.oldStock,
      l.newStock,
      l.changeAmount,
      l.userId,
      l.userEmail || '',
      `"${(l.notes || '').replace(/"/g, '""')}"`,
      l.timestamp
    ]);
    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `inventory_audit_logs_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl w-full max-w-4xl overflow-hidden shadow-2xl border border-stone-200 flex flex-col h-[85vh] animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between bg-stone-50 shrink-0">
          <div>
            <h3 className="text-base font-extrabold text-stone-900">
              Audit Trail & Riwayat Perubahan Stok
            </h3>
            <p className="text-xs text-stone-500">
              Catatan riwayat opname, restok, dan mutasi stok kasir POS
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleExportCsv}
              className="px-3 py-1.5 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-xs font-bold text-stone-700 flex items-center gap-1.5 transition"
            >
              <Download size={14} />
              <span>Export CSV</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-200 transition"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Tab & Filter Bar */}
        <div className="px-6 py-3 border-b border-stone-200 flex flex-wrap gap-3 items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('logs')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                activeTab === 'logs' 
                  ? 'bg-[#2D5A43] text-white shadow-xs' 
                  : 'text-stone-600 hover:bg-stone-100'
              }`}
            >
              Catatan Log ({filteredLogs.length})
            </button>
            <button
              onClick={() => setActiveTab('schema')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1 ${
                activeTab === 'schema' 
                  ? 'bg-[#2D5A43] text-white shadow-xs' 
                  : 'text-stone-600 hover:bg-stone-100'
              }`}
            >
              <FileCode2 size={13} />
              <span>SQL Schema</span>
            </button>
          </div>

          {activeTab === 'logs' && (
            <div className="flex items-center gap-2 flex-1 max-w-md justify-end">
              {/* Product selector filter */}
              <select
                value={selectedProductFilter}
                onChange={(e) => setSelectedProductFilter(e.target.value)}
                className="text-xs border border-stone-200 rounded-xl px-2.5 py-1.5 bg-stone-50 text-stone-700 font-medium outline-none focus:border-[#2D5A43]"
              >
                <option value="ALL">Semua Produk</option>
                {products.map(p => (
                  <option key={p.id} value={p.id}>{p.id} - {p.name}</option>
                ))}
              </select>

              {/* Search */}
              <div className="relative flex-1 max-w-[200px]">
                <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-stone-400" />
                <input
                  type="text"
                  placeholder="Cari user / catatan..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full text-xs pl-8 pr-3 py-1.5 border border-stone-200 rounded-xl bg-stone-50 outline-none focus:border-[#2D5A43]"
                />
              </div>
            </div>
          )}
        </div>

        {/* Content View */}
        {activeTab === 'logs' ? (
          <div className="flex-1 overflow-y-auto p-6 space-y-2.5 bg-stone-50">
            {filteredLogs.length === 0 ? (
              <div className="text-center py-12 text-stone-400 text-xs font-medium">
                Tidak ada data audit log yang sesuai dengan filter.
              </div>
            ) : (
              filteredLogs.map(log => {
                const isPositive = log.changeAmount > 0;
                const isZero = log.changeAmount === 0;
                return (
                  <div key={log.id} className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3 hover:border-stone-300 transition">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-stone-100 text-stone-600">
                          {log.productId}
                        </span>
                        <h4 className="font-bold text-xs text-stone-900 truncate">
                          {log.productName || log.productId}
                        </h4>
                        <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-[#2D5A43]">
                          {log.actionType || 'MUTASI'}
                        </span>
                      </div>
                      
                      {log.notes && (
                        <p className="text-xs text-stone-600 mb-1.5">
                          <span className="text-stone-400 font-medium">Catatan:</span> {log.notes}
                        </p>
                      )}

                      <div className="flex items-center gap-3 text-[11px] text-stone-400 flex-wrap">
                        <span className="flex items-center gap-1">
                          <Clock size={12} />
                          {new Date(log.timestamp).toLocaleString('id-ID')}
                        </span>
                        <span className="flex items-center gap-1 text-stone-600 font-medium">
                          <User size={12} className="text-stone-400" />
                          {log.userEmail || log.userId}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 self-end md:self-center bg-stone-50 p-2.5 rounded-xl border border-stone-200">
                      <div className="text-right">
                        <span className="text-[10px] text-stone-400 block font-medium">Transisi Stok</span>
                        <div className="text-xs font-bold text-stone-700 flex items-center gap-1.5">
                          <span className="line-through text-stone-400">{log.oldStock}</span>
                          <span>➔</span>
                          <span className="text-stone-900 font-black">{log.newStock} pcs</span>
                        </div>
                      </div>

                      <div className={`px-2.5 py-1.5 rounded-xl flex items-center gap-1 text-xs font-extrabold ${
                        isZero 
                          ? 'bg-stone-200 text-stone-700' 
                          : isPositive 
                            ? 'bg-emerald-100 text-emerald-800' 
                            : 'bg-rose-100 text-rose-800'
                      }`}>
                        {isPositive && <TrendingUp size={13} />}
                        {!isPositive && !isZero && <TrendingDown size={13} />}
                        <span>{isPositive ? `+${log.changeAmount}` : `${log.changeAmount}`}</span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-6 bg-stone-900 text-stone-200 font-mono text-xs flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-stone-800 mb-4 shrink-0">
              <span className="text-stone-400 font-bold">SQL Migration: inventory_audit_logs</span>
              <button
                onClick={handleCopySql}
                className="px-3 py-1 bg-[#2D5A43] hover:bg-emerald-600 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition"
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                <span>{copied ? 'Tersalin!' : 'Salin SQL'}</span>
              </button>
            </div>
            <pre className="p-4 bg-black/50 rounded-xl border border-stone-800 text-emerald-400 overflow-x-auto whitespace-pre font-mono leading-relaxed">
              {SQL_SCHEMA}
            </pre>
          </div>
        )}

        {/* Footer */}
        <div className="px-6 py-3 border-t border-stone-200 bg-white flex items-center justify-between shrink-0">
          <span className="text-[11px] text-stone-500 font-medium">
            Total {filteredLogs.length} catatan riwayat mutasi stok tersimpan
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-stone-800 hover:bg-stone-900 text-white text-xs font-bold transition"
          >
            Tutup
          </button>
        </div>

      </div>
    </div>
  );
};
