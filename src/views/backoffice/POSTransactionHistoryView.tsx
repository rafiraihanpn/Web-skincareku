import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Download, 
  QrCode, 
  Banknote, 
  CreditCard, 
  Printer, 
  FileText,
  Calendar,
  CheckCircle2,
  Filter
} from 'lucide-react';
import { POSTransaction } from '../../types';
import { formatCurrency } from '../../utils/formatters';
import { usePOSContext } from '../../context/POSContext';
import { ReceiptPrintModal, ReceiptData } from './ReceiptPrintModal';

export const POSTransactionHistoryView: React.FC = () => {
  const { transactions } = usePOSContext();
  const [search, setSearch] = useState('');
  const [methodFilter, setMethodFilter] = useState('ALL');
  const [selectedTxForPrint, setSelectedTxForPrint] = useState<POSTransaction | null>(null);

  const filtered = useMemo(() => {
    return transactions.filter(tx => {
      const matchSearch = tx.customerName.toLowerCase().includes(search.toLowerCase()) ||
                          tx.id.toLowerCase().includes(search.toLowerCase()) ||
                          String(tx.orderNumber).includes(search);
      const matchMethod = methodFilter === 'ALL' || (tx.paymentMethod || '').toUpperCase().includes(methodFilter.toUpperCase());
      return matchSearch && matchMethod;
    });
  }, [transactions, search, methodFilter]);

  const totalRevenue = useMemo(() => {
    return transactions.reduce((sum, tx) => sum + (tx.finalTotal ?? tx.totalAmount), 0);
  }, [transactions]);

  const handleExportCsv = () => {
    let csv = "ID Transaksi,No Antrian,Tanggal,Waktu,Pelanggan,Metode Bayar,Total,Status\n";
    filtered.forEach(tx => {
      const tot = tx.finalTotal ?? tx.totalAmount;
      const cleanName = tx.customerName.replace(/"/g, '""');
      csv += `"${tx.id}",#${tx.orderNumber},"${tx.date || ''}","${tx.timestamp}","${cleanName}","${tx.paymentMethod || 'Tunai'}",${tot},"${tx.status}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `riwayat_transaksi_kasir_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-stone-900 tracking-tight flex items-center gap-2">
            <span className="material-symbols-outlined text-[#2D5A43]">receipt_long</span>
            <span>Riwayat Transaksi Kasir POS</span>
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Log rekaman seluruh transaksi penjualan kasir offline toko & klinik
          </p>
        </div>

        <button
          onClick={handleExportCsv}
          className="px-4 py-2 bg-white hover:bg-stone-50 text-stone-700 border border-stone-200 rounded-xl text-xs font-bold flex items-center gap-2 shadow-2xs transition self-start sm:self-auto"
        >
          <Download size={15} className="text-[#2D5A43]" />
          <span>Export Laporan Transaksi (CSV)</span>
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-4 bg-white rounded-2xl border border-stone-200 shadow-2xs">
          <p className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">Total Omset Kasir</p>
          <p className="text-xl font-black text-stone-900 mt-1">{formatCurrency(totalRevenue)}</p>
          <p className="text-xs text-stone-500 mt-0.5">{transactions.length} struk tercetak</p>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-stone-200 shadow-2xs">
          <p className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">Transaksi Tunai (Cash)</p>
          <p className="text-xl font-black text-stone-900 mt-1">
            {formatCurrency(transactions.filter(t => (t.paymentMethod || '').toLowerCase().includes('tunai') || (t.paymentMethod || '').toLowerCase().includes('cash')).reduce((s, t) => s + (t.finalTotal ?? t.totalAmount), 0))}
          </p>
          <p className="text-xs text-stone-500 mt-0.5">Uang kas di laci kasir</p>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-stone-200 shadow-2xs">
          <p className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">Transaksi QRIS & Non-Tunai</p>
          <p className="text-xl font-black text-emerald-800 mt-1">
            {formatCurrency(transactions.filter(t => (t.paymentMethod || '').toUpperCase().includes('QRIS') || (t.paymentMethod || '').toLowerCase().includes('debit')).reduce((s, t) => s + (t.finalTotal ?? t.totalAmount), 0))}
          </p>
          <p className="text-xs text-emerald-600 font-semibold mt-0.5">Settlement bank / merchant</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            placeholder="Cari No Order, ID atau Nama Pelanggan..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium outline-none focus:border-[#2D5A43]"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value)}
            className="text-xs border border-stone-200 rounded-xl px-3 py-2 bg-stone-50 font-bold text-stone-700 outline-none w-full sm:w-auto"
          >
            <option value="ALL">Semua Metode Pembayaran</option>
            <option value="CASH">Tunai (Cash)</option>
            <option value="QRIS">QRIS Digital</option>
            <option value="DEBIT">Debit / Kartu</option>
          </select>
        </div>
      </div>

      {/* Transaction List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="p-12 text-center text-stone-400 text-xs font-medium bg-white rounded-2xl border border-stone-200">
            Tidak ada transaksi kasir yang ditemukan.
          </div>
        ) : (
          filtered.map((tx) => {
            const tot = tx.finalTotal ?? tx.totalAmount;
            return (
              <div 
                key={tx.id} 
                className="bg-white p-4 rounded-2xl border border-stone-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-3 hover:border-stone-300 transition"
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-[#2D5A43] shrink-0 mt-0.5">
                    <FileText size={20} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-black text-sm text-stone-900">{tx.customerName}</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                        Order #{tx.orderNumber}
                      </span>
                      <span className="text-xs font-mono text-stone-400">{tx.id}</span>
                    </div>

                    {/* Items snippet */}
                    <p className="text-xs text-stone-600 mt-1">
                      {tx.items?.map(it => `${it.productName || it.productId} (${it.quantity}x)`).join(', ')}
                    </p>

                    <div className="flex items-center gap-3 text-[11px] text-stone-400 mt-1 flex-wrap font-medium">
                      <span>{tx.date || 'Hari ini'}</span>
                      <span>•</span>
                      <span>{tx.timestamp} WIB</span>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1 text-stone-600 font-semibold">
                        {(tx.paymentMethod || '').toUpperCase().includes('QRIS') ? <QrCode size={12} className="text-emerald-700" /> : <Banknote size={12} className="text-blue-600" />}
                        {tx.paymentMethod || 'Tunai'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-4 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-stone-100">
                  <div className="text-left md:text-right">
                    <span className="text-[10px] text-stone-400 block font-medium">Total Pembayaran</span>
                    <span className="text-base font-black text-stone-900">{formatCurrency(tot)}</span>
                  </div>

                  <button
                    onClick={() => setSelectedTxForPrint(tx)}
                    className="px-3.5 py-2 bg-stone-100 hover:bg-[#2D5A43] hover:text-white text-stone-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition active:scale-95"
                    title="Cetak Ulang Struk Thermal"
                  >
                    <Printer size={15} />
                    <span>Cetak Struk</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Modal Cetak Struk */}
      {selectedTxForPrint && (
        <ReceiptPrintModal
          isOpen={!!selectedTxForPrint}
          onClose={() => setSelectedTxForPrint(null)}
          receiptData={{
            orderNumber: selectedTxForPrint.orderNumber,
            transactionId: selectedTxForPrint.id,
            customerName: selectedTxForPrint.customerName,
            paymentMethod: selectedTxForPrint.paymentMethod || 'Tunai',
            cashierName: 'Kasir Resmi Skincareku',
            date: selectedTxForPrint.date ? `${selectedTxForPrint.date} ${selectedTxForPrint.timestamp}` : new Date(),
            items: selectedTxForPrint.items?.map(i => ({
              name: i.productName || `Produk ${i.productId}`,
              quantity: i.quantity,
              price: i.price,
              subtotal: i.subtotal || (i.quantity * i.price)
            })),
            subtotal: selectedTxForPrint.subtotal || selectedTxForPrint.totalAmount,
            discount: selectedTxForPrint.discountAmount || 0,
            total: selectedTxForPrint.finalTotal ?? selectedTxForPrint.totalAmount
          }}
        />
      )}

    </div>
  );
};
