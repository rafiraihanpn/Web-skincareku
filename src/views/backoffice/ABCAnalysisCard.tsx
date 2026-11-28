import React, { useState, useMemo } from 'react';
import { POSProduct, ABCClass } from '../../types';
import { formatCurrency } from '../../utils/formatters';
import { Award, ShieldAlert, TrendingUp, Info } from 'lucide-react';
import { usePOSContext } from '../../context/POSContext';

interface ABCAnalysisCardProps {
  products: POSProduct[];
}

export const ABCAnalysisCard: React.FC<ABCAnalysisCardProps> = ({ products }) => {
  const { transactions } = usePOSContext();
  const [mode, setMode] = useState<'value' | 'sales'>('value');
  const [showInfo, setShowInfo] = useState(false);
  const [expandedClass, setExpandedClass] = useState<'A' | 'B' | 'C' | null>(null);

  // 1. Calculate Stock Value Classification
  const valueAnalysis = useMemo(() => {
    const sorted = [...products].sort((a, b) => {
      const valA = a.stock * a.price;
      const valB = b.stock * b.price;
      if (valB !== valA) return valB - valA;
      return a.id.localeCompare(b.id);
    });

    const totalValue = sorted.reduce((sum, p) => sum + (p.stock * p.price), 0);
    
    let running = 0;
    const groups = {
      A: [] as { product: POSProduct; value: number; percent: number; quantity?: number }[],
      B: [] as { product: POSProduct; value: number; percent: number; quantity?: number }[],
      C: [] as { product: POSProduct; value: number; percent: number; quantity?: number }[]
    };

    sorted.forEach((p) => {
      const value = p.stock * p.price;
      const percent = totalValue > 0 ? (value / totalValue) * 100 : 0;

      let abcClass: ABCClass = 'C';
      if (totalValue === 0 || value === 0) {
        abcClass = 'C';
      } else {
        running += percent;
        if (running <= 80.0) {
          abcClass = 'A';
        } else if (running <= 95.0) {
          abcClass = 'B';
        } else {
          abcClass = 'C';
        }
      }

      const item = { product: p, value, percent };
      if (abcClass === 'A') groups.A.push(item);
      else if (abcClass === 'B') groups.B.push(item);
      else groups.C.push(item);
    });

    const totalA = groups.A.reduce((sum, i) => sum + i.value, 0);
    const totalB = groups.B.reduce((sum, i) => sum + i.value, 0);
    const totalC = groups.C.reduce((sum, i) => sum + i.value, 0);

    return {
      groups,
      total: totalValue,
      totals: { A: totalA, B: totalB, C: totalC },
      percentages: {
        A: totalValue > 0 ? (totalA / totalValue) * 100 : 0,
        B: totalValue > 0 ? (totalB / totalValue) * 100 : 0,
        C: totalValue > 0 ? (totalC / totalValue) * 100 : 0
      },
      topProduct: sorted[0] ? {
        product: sorted[0],
        value: sorted[0].stock * sorted[0].price,
        percent: totalValue > 0 ? ((sorted[0].stock * sorted[0].price) / totalValue) * 100 : 0
      } : null
    };
  }, [products]);

  // 2. Calculate Sales Classification based on actual transactions
  const salesAnalysis = useMemo(() => {
    const salesMap = new Map<string, { quantity: number; revenue: number }>();
    products.forEach(p => {
      salesMap.set(p.id, { quantity: 0, revenue: 0 });
    });

    transactions.forEach(tx => {
      if (tx.status === 'LUNAS' || tx.status === 'PAID') {
        tx.items.forEach(item => {
          const current = salesMap.get(item.productId);
          const lineSubtotal = item.subtotal ?? (item.quantity * item.price);
          if (current) {
            current.quantity += item.quantity;
            current.revenue += lineSubtotal;
          } else {
            salesMap.set(item.productId, {
              quantity: item.quantity,
              revenue: lineSubtotal
            });
          }
        });
      }
    });

    const productsWithSales = products.map(p => {
      const sales = salesMap.get(p.id) || { quantity: 0, revenue: 0 };
      return {
        product: p,
        quantitySold: sales.quantity,
        revenue: sales.revenue
      };
    });

    productsWithSales.sort((a, b) => {
      if (b.revenue !== a.revenue) return b.revenue - a.revenue;
      return a.product.id.localeCompare(b.product.id);
    });

    const totalSalesRevenue = productsWithSales.reduce((sum, p) => sum + p.revenue, 0);

    let runningSales = 0;
    const groups = {
      A: [] as { product: POSProduct; value: number; percent: number; quantity?: number }[],
      B: [] as { product: POSProduct; value: number; percent: number; quantity?: number }[],
      C: [] as { product: POSProduct; value: number; percent: number; quantity?: number }[]
    };

    productsWithSales.forEach(p => {
      const percent = totalSalesRevenue > 0 ? (p.revenue / totalSalesRevenue) * 100 : 0;
      let abcClass: ABCClass = 'C';
      if (totalSalesRevenue === 0 || p.revenue === 0) {
        abcClass = 'C';
      } else {
        runningSales += percent;
        if (runningSales <= 80.0) abcClass = 'A';
        else if (runningSales <= 95.0) abcClass = 'B';
        else abcClass = 'C';
      }

      const item = { product: p.product, value: p.revenue, percent, quantity: p.quantitySold };
      if (abcClass === 'A') groups.A.push(item);
      else if (abcClass === 'B') groups.B.push(item);
      else groups.C.push(item);
    });

    const totalA = groups.A.reduce((sum, i) => sum + i.value, 0);
    const totalB = groups.B.reduce((sum, i) => sum + i.value, 0);
    const totalC = groups.C.reduce((sum, i) => sum + i.value, 0);

    return {
      groups,
      total: totalSalesRevenue,
      totals: { A: totalA, B: totalB, C: totalC },
      percentages: {
        A: totalSalesRevenue > 0 ? (totalA / totalSalesRevenue) * 100 : 0,
        B: totalSalesRevenue > 0 ? (totalB / totalSalesRevenue) * 100 : 0,
        C: totalSalesRevenue > 0 ? (totalC / totalSalesRevenue) * 100 : 0
      },
      topProduct: productsWithSales[0] ? {
        product: productsWithSales[0].product,
        value: productsWithSales[0].revenue,
        quantity: productsWithSales[0].quantitySold,
        percent: totalSalesRevenue > 0 ? (productsWithSales[0].revenue / totalSalesRevenue) * 100 : 0
      } : null
    };
  }, [products, transactions]);

  const activeData = mode === 'value' ? valueAnalysis : salesAnalysis;

  const groupAAlerts = useMemo(() => {
    return activeData.groups.A.filter(item => item.product.stock <= 10).map(item => item.product);
  }, [activeData]);

  return (
    <div className="bg-white rounded-3xl p-5 border border-stone-200 shadow-xs">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-extrabold text-stone-900 tracking-tight">
              ABC Inventory Matrix (Analisis Pareto)
            </h3>
            <button 
              onClick={() => setShowInfo(!showInfo)}
              className="text-stone-400 hover:text-stone-600 transition"
              title="Informasi ABC Analysis"
            >
              <Info size={16} />
            </button>
          </div>
          <p className="text-xs text-stone-500 mt-0.5">
            Klasifikasi prioritas stok berbasis kontribusi nilai (Prinsip 80/20)
          </p>
        </div>

        {/* Toggle Mode */}
        <div className="flex bg-stone-100 p-1 rounded-xl self-start sm:self-auto border border-stone-200">
          <button
            onClick={() => setMode('value')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              mode === 'value'
                ? 'bg-white text-[#2D5A43] shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Nilai Valuasi Stok
          </button>
          <button
            onClick={() => setMode('sales')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              mode === 'sales'
                ? 'bg-white text-[#2D5A43] shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Omset Penjualan
          </button>
        </div>
      </div>

      {showInfo && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-xs text-emerald-950 mb-4 animate-in fade-in">
          <p className="font-bold mb-1">Pedoman Klasifikasi ABC:</p>
          <ul className="list-disc pl-4 space-y-1">
            <li><strong>Kelas A (80% Nilai):</strong> Produk paling bernilai dan krusial. Stok tidak boleh sampai kosong.</li>
            <li><strong>Kelas B (15% Nilai):</strong> Produk dengan perputaran menengah dan stabil.</li>
            <li><strong>Kelas C (5% Nilai):</strong> Produk pelengkap dengan nilai kecil namun variatif.</li>
          </ul>
        </div>
      )}

      {/* Progress Bar Distribusi */}
      <div className="mb-4">
        <div className="flex justify-between text-xs font-bold text-stone-600 mb-1.5">
          <span>Distribusi Proporsi Nilai</span>
          <span>Total: {formatCurrency(activeData.total)}</span>
        </div>
        <div className="h-3 w-full bg-stone-100 rounded-full overflow-hidden flex">
          <div 
            style={{ width: `${activeData.percentages.A}%` }} 
            className="bg-emerald-600 h-full transition-all"
            title={`Kelas A: ${activeData.percentages.A.toFixed(1)}%`}
          />
          <div 
            style={{ width: `${activeData.percentages.B}%` }} 
            className="bg-amber-400 h-full transition-all"
            title={`Kelas B: ${activeData.percentages.B.toFixed(1)}%`}
          />
          <div 
            style={{ width: `${activeData.percentages.C}%` }} 
            className="bg-stone-300 h-full transition-all"
            title={`Kelas C: ${activeData.percentages.C.toFixed(1)}%`}
          />
        </div>
      </div>

      {/* 3 Grid Kartu Kelas A, B, C */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
        {/* Kelas A */}
        <div 
          onClick={() => setExpandedClass(expandedClass === 'A' ? null : 'A')}
          className={`p-3.5 rounded-2xl border transition cursor-pointer ${
            expandedClass === 'A' 
              ? 'bg-emerald-50/60 border-emerald-400 ring-2 ring-emerald-500/20' 
              : 'bg-stone-50 border-stone-200 hover:border-emerald-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-emerald-600 text-white uppercase tracking-wider">
              Kelas A (Prioritas Utama)
            </span>
            <span className="text-xs font-bold text-emerald-800">
              {activeData.percentages.A.toFixed(1)}%
            </span>
          </div>
          <div className="mt-2">
            <p className="text-lg font-black text-stone-900">{formatCurrency(activeData.totals.A)}</p>
            <p className="text-xs text-stone-500">{activeData.groups.A.length} jenis produk skincare</p>
          </div>
        </div>

        {/* Kelas B */}
        <div 
          onClick={() => setExpandedClass(expandedClass === 'B' ? null : 'B')}
          className={`p-3.5 rounded-2xl border transition cursor-pointer ${
            expandedClass === 'B' 
              ? 'bg-amber-50/60 border-amber-400 ring-2 ring-amber-500/20' 
              : 'bg-stone-50 border-stone-200 hover:border-amber-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-amber-400 text-stone-900 uppercase tracking-wider">
              Kelas B (Moderat)
            </span>
            <span className="text-xs font-bold text-amber-700">
              {activeData.percentages.B.toFixed(1)}%
            </span>
          </div>
          <div className="mt-2">
            <p className="text-lg font-black text-stone-900">{formatCurrency(activeData.totals.B)}</p>
            <p className="text-xs text-stone-500">{activeData.groups.B.length} jenis produk skincare</p>
          </div>
        </div>

        {/* Kelas C */}
        <div 
          onClick={() => setExpandedClass(expandedClass === 'C' ? null : 'C')}
          className={`p-3.5 rounded-2xl border transition cursor-pointer ${
            expandedClass === 'C' 
              ? 'bg-stone-100 border-stone-400 ring-2 ring-stone-400/20' 
              : 'bg-stone-50 border-stone-200 hover:border-stone-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-stone-300 text-stone-800 uppercase tracking-wider">
              Kelas C (Pelengkap)
            </span>
            <span className="text-xs font-bold text-stone-600">
              {activeData.percentages.C.toFixed(1)}%
            </span>
          </div>
          <div className="mt-2">
            <p className="text-lg font-black text-stone-900">{formatCurrency(activeData.totals.C)}</p>
            <p className="text-xs text-stone-500">{activeData.groups.C.length} jenis produk skincare</p>
          </div>
        </div>
      </div>

      {/* Critical Stock Alert for Class A */}
      {groupAAlerts.length > 0 && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-3.5 mb-4 flex items-start gap-2.5">
          <ShieldAlert className="text-rose-600 shrink-0 mt-0.5" size={18} />
          <div className="min-w-0">
            <h4 className="text-xs font-bold text-rose-900">Peringatan: Stok Rendah Produk Prioritas Kelas A!</h4>
            <p className="text-xs text-rose-700 mt-0.5 leading-relaxed">
              Terdapat {groupAAlerts.length} produk bernilai tinggi yang stok fisiknya menipis (&le; 10 pcs):
              <span className="font-semibold block mt-0.5 truncate">
                {groupAAlerts.map(p => `${p.name} (sisa ${p.stock})`).join(', ')}
              </span>
            </p>
          </div>
        </div>
      )}

      {/* Top Product Highlight */}
      {activeData.topProduct && (
        <div className="bg-stone-50 border border-stone-200 rounded-2xl p-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-amber-100 flex items-center justify-center text-amber-700 shrink-0">
              <Award size={18} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold text-[#2D5A43] uppercase tracking-wider">Top Contributor Skincare</p>
              <h4 className="text-xs font-bold text-stone-900 truncate">{activeData.topProduct.product.name}</h4>
              <p className="text-[11px] text-stone-500">Stok: {activeData.topProduct.product.stock} pcs • Kontribusi {activeData.topProduct.percent.toFixed(1)}%</p>
            </div>
          </div>
          <div className="text-right shrink-0">
            <p className="text-xs font-black text-stone-900">{formatCurrency(activeData.topProduct.value)}</p>
          </div>
        </div>
      )}

      {/* Expanded Class Product Breakdown */}
      {expandedClass && (
        <div className="mt-4 pt-4 border-t border-stone-200 animate-in fade-in">
          <div className="flex justify-between items-center mb-2">
            <h4 className="text-xs font-bold text-stone-800">
              Daftar Produk Kelas {expandedClass} ({activeData.groups[expandedClass].length} Item)
            </h4>
            <span className="text-[10px] text-stone-400">Klik kartu di atas untuk menutup</span>
          </div>
          <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
            {activeData.groups[expandedClass].map((it: { product: POSProduct; value: number; percent: number; quantity?: number }) => (
              <div key={it.product.id} className="p-2.5 bg-stone-50 rounded-xl border border-stone-200 flex justify-between items-center text-xs">
                <div className="min-w-0 pr-2">
                  <p className="font-bold text-stone-900 truncate">{it.product.name}</p>
                  <p className="text-[10px] text-stone-500 font-mono">{it.product.id} • Stok: {it.product.stock} pcs</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-bold text-stone-900">{formatCurrency(it.value)}</p>
                  <p className="text-[10px] text-[#2D5A43] font-semibold">{it.percent.toFixed(1)}%</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
