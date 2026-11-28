import React, { useState, useEffect, useRef } from 'react';
import { X, Loader2, Database, AlertCircle, CheckCircle2 } from 'lucide-react';
import { POSProduct } from '../../types';

interface EditStockModalProps {
  product: POSProduct | null;
  isOpen: boolean;
  onClose: () => void;
  onSaveStock: (productId: string, newStock: number, notes?: string) => Promise<boolean>;
}

export const EditStockModal: React.FC<EditStockModalProps> = ({
  product,
  isOpen,
  onClose,
  onSaveStock
}) => {
  const [stockInput, setStockInput] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen && product) {
      setStockInput(product.stock.toString());
      setNotes('');
      setValidationError(null);
      setIsSubmitting(false);
      setTimeout(() => {
        if (inputRef.current) {
          inputRef.current.focus();
          inputRef.current.select();
        }
      }, 50);
    }
  }, [isOpen, product]);

  if (!isOpen || !product) return null;

  const currentParsed = parseInt(stockInput.trim(), 10);
  const isValidNum = !isNaN(currentParsed);
  const delta = isValidNum ? currentParsed - product.stock : 0;

  const handleQuickAdjust = (change: number) => {
    const current = parseInt(stockInput, 10);
    const base = isNaN(current) ? product.stock : current;
    const nextVal = Math.max(0, base + change);
    setStockInput(nextVal.toString());
    setValidationError(null);
  };

  const handleApplyNoteTag = (tag: string) => {
    setNotes(prev => prev ? `${prev}, ${tag}` : tag);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const parsedStock = parseInt(stockInput.trim(), 10);

    if (isNaN(parsedStock)) {
      setValidationError('Jumlah stok harus berupa angka valid.');
      return;
    }

    if (parsedStock < 0) {
      setValidationError('Jumlah stok tidak boleh bernilai negatif (< 0).');
      return;
    }

    setValidationError(null);
    setIsSubmitting(true);

    try {
      const success = await onSaveStock(product.id, parsedStock, notes.trim() || undefined);
      if (success) {
        onClose();
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl border border-stone-200 flex flex-col animate-in zoom-in-95 duration-200 max-h-[92vh]">
        {/* Header */}
        <div className="px-5 py-4 border-b border-stone-100 flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-[#2D5A43]">
              <Database size={16} strokeWidth={2.5} />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-stone-900 leading-tight">
                Ubah Stok & Catat Audit
              </h3>
              <p className="text-[11px] text-stone-500 font-medium">
                Pencatatan Riwayat Audit Stok Otomatis
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="p-1.5 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition disabled:opacity-40"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content & Form */}
        <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-4 overflow-y-auto">
          {/* Target Product Summary */}
          <div className="p-3.5 bg-stone-50 border border-stone-200 rounded-2xl flex items-center justify-between">
            <div className="min-w-0 pr-2">
              <span className="text-[10px] font-bold text-[#2D5A43] uppercase tracking-wider block">
                SKU: {product.id} • Kategori: {product.category}
              </span>
              <h4 className="font-bold text-sm text-stone-900 truncate mt-0.5">
                {product.name}
              </h4>
            </div>
            <div className="text-right shrink-0">
              <span className="text-[10px] text-stone-400 block font-medium">Stok Saat Ini</span>
              <span className="text-base font-black text-stone-900">{product.stock} {product.unit || 'pcs'}</span>
            </div>
          </div>

          {/* New Stock Input */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label htmlFor="stock-input" className="text-xs font-bold text-stone-700">
                Jumlah Stok Baru (Fisik)
              </label>
              {delta !== 0 && (
                <span className={`text-xs font-extrabold px-2 py-0.5 rounded-md ${
                  delta > 0 
                    ? 'bg-emerald-100 text-emerald-800' 
                    : 'bg-rose-100 text-rose-800'
                }`}>
                  {delta > 0 ? `+${delta}` : delta} unit selisih
                </span>
              )}
            </div>
            <div className="relative flex items-center">
              <input
                ref={inputRef}
                id="stock-input"
                type="number"
                min="0"
                step="1"
                disabled={isSubmitting}
                value={stockInput}
                onChange={(e) => {
                  setStockInput(e.target.value);
                  setValidationError(null);
                }}
                className={`w-full text-xl font-black py-2.5 px-4 bg-stone-50 border rounded-xl outline-none transition-all ${
                  validationError 
                    ? 'border-rose-400 bg-rose-50/40 text-rose-900' 
                    : 'border-stone-300 focus:border-[#2D5A43] focus:ring-2 focus:ring-[#2D5A43]/15'
                }`}
              />
              <span className="absolute right-4 text-xs font-bold text-stone-400 uppercase pointer-events-none">
                {product.unit || 'PCS'}
              </span>
            </div>

            {validationError && (
              <p className="mt-1.5 text-xs font-semibold text-rose-600 flex items-center gap-1">
                <AlertCircle size={13} className="shrink-0" />
                {validationError}
              </p>
            )}
          </div>

          {/* Quick Increment/Decrement Buttons */}
          <div>
            <span className="block text-[11px] font-semibold text-stone-500 mb-1.5">
              Tombol Penyesuaian Cepat:
            </span>
            <div className="grid grid-cols-4 gap-2">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => handleQuickAdjust(-5)}
                className="py-1.5 px-2 bg-stone-100 hover:bg-stone-200 text-xs font-bold text-stone-700 rounded-xl transition"
              >
                -5
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => handleQuickAdjust(-1)}
                className="py-1.5 px-2 bg-stone-100 hover:bg-stone-200 text-xs font-bold text-stone-700 rounded-xl transition"
              >
                -1
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => handleQuickAdjust(1)}
                className="py-1.5 px-2 bg-emerald-50 hover:bg-emerald-100 text-xs font-bold text-emerald-800 rounded-xl transition"
              >
                +1
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => handleQuickAdjust(10)}
                className="py-1.5 px-2 bg-emerald-50 hover:bg-emerald-100 text-xs font-bold text-emerald-800 rounded-xl transition"
              >
                +10
              </button>
            </div>
          </div>

          {/* Audit Notes Input */}
          <div>
            <label htmlFor="audit-notes" className="block text-xs font-bold text-stone-700 mb-1">
              Catatan Audit / Alasan Perubahan
            </label>
            <input
              id="audit-notes"
              type="text"
              disabled={isSubmitting}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contoh: Hasil stok opname fisik, barang rusak, restok supplier..."
              className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-800 placeholder:text-stone-400 focus:border-[#2D5A43] focus:ring-2 focus:ring-[#2D5A43]/15 outline-none transition"
            />
            <div className="flex flex-wrap gap-1.5 mt-2">
              {['Restok Supplier', 'Opname Fisik', 'Koreksi Salah Input', 'Tester Klinik', 'Barang Rusak/Kadaluarsa'].map(tag => (
                <button
                  key={tag}
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleApplyNoteTag(tag)}
                  className="text-[10px] font-medium px-2 py-1 rounded-lg bg-stone-100 hover:bg-emerald-50 hover:text-[#2D5A43] text-stone-600 transition"
                >
                  +{tag}
                </button>
              ))}
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex items-center gap-3 pt-3 border-t border-stone-100 mt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="flex-1 py-3 px-4 rounded-xl border border-stone-200 text-sm font-bold text-stone-600 hover:bg-stone-50 transition"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 py-3 px-4 rounded-xl bg-[#2D5A43] hover:bg-[#224433] text-white text-sm font-bold shadow-md transition flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={16} className="animate-spin text-white" />
                  <span>Merekam Audit...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 size={16} />
                  <span>Simpan & Catat Audit</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
