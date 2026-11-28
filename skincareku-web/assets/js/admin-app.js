/**
 * Skincareku - Admin & POS Dashboard Application Logic
 * Mengelola Dasbor Operasional Klinik, Inventaris Stok, Klasifikasi ABC,
 * Mesin Kasir POS, Riwayat Transaksi, Cetak Struk Termal, dan Audit Log
 */

// ============================================================================
// STATE INITIALIZATION
// ============================================================================
let adminProducts = [];
let adminTransactions = [];
let adminAuditLogs = [];

// Session Kasir POS State
let posCart = [];
let todaySession = {
  revenue: 0,
  profit: 0,
  txCount: 0
};

// Filter States
let currentTab = 'overview';
let chartMode = 'donut';
let abcMode = 'stock'; // 'stock' | 'sales'
let catalogSearchQuery = '';
let catalogCategoryFilter = 'Semua';
let catalogStockChip = 'all';

let txSearchQuery = '';
let txStatusFilter = 'LUNAS';
let txPeriodFilter = 'HARIAN';

// Active Modal Data
let currentEditingProduct = null;
let currentStockEditProduct = null;
let activeReceiptTx = null;

// ============================================================================
// APP ENTRY POINT
// ============================================================================
document.addEventListener('DOMContentLoaded', () => {
  // 1. Guard akses halaman
  enforceAdminAuth();

  // 2. Load data
  adminProducts = getStoredPosProducts();
  adminTransactions = getStoredPosTransactions();
  adminAuditLogs = getStoredAuditLogs();

  // Hitung sesi awal dari transaksi Lunas hari ini
  const lunasHariIni = adminTransactions.filter(t => t.status === 'LUNAS' && t.period === 'HARIAN');
  todaySession.revenue = lunasHariIni.reduce((sum, t) => sum + t.total, 0);
  todaySession.profit = lunasHariIni.reduce((sum, t) => sum + t.profit, 0);
  todaySession.txCount = lunasHariIni.length;

  // 3. Pasang info dokter & klinik
  const adminInfo = getCurrentAdminInfo();
  const doctorNameEl = document.getElementById('admin-doctor-name');
  const clinicNameEl = document.getElementById('admin-clinic-name');
  if (doctorNameEl) doctorNameEl.textContent = adminInfo.name;
  if (clinicNameEl) clinicNameEl.textContent = adminInfo.clinic;

  // 4. Render seluruh komponen
  renderDashboardMetrics();
  renderCategoryChart();
  renderAbcCard();
  renderCatalogTable();
  renderPosProductGrid();
  renderPosCart();
  renderTransactionsTable();
  renderAuditLogs();

  // 5. Inisialisasi event listeners
  setupAdminEventListeners();
});

// ============================================================================
// TAB NAVIGATION CONTROLLER
// ============================================================================
function switchAdminTab(tabName) {
  currentTab = tabName;

  // Update tabs header pills
  document.querySelectorAll('.admin-nav-tab').forEach(btn => {
    if (btn.getAttribute('data-tab') === tabName) {
      btn.classList.add('active', 'bg-[#9d3c5e]', 'text-white');
      btn.classList.remove('bg-white', 'text-[#544246]');
    } else {
      btn.classList.remove('active', 'bg-[#9d3c5e]', 'text-white');
      btn.classList.add('bg-white', 'text-[#544246]');
    }
  });

  // Switch section visibility
  document.querySelectorAll('[data-admin-view]').forEach(section => {
    if (section.getAttribute('data-admin-view') === tabName) {
      section.classList.remove('hidden');
    } else {
      section.classList.add('hidden');
    }
  });

  // Refresh component sesuai tab
  if (tabName === 'overview') {
    renderDashboardMetrics();
    renderCategoryChart();
    renderAbcCard();
  } else if (tabName === 'kasir') {
    renderPosProductGrid();
    renderPosCart();
  } else if (tabName === 'katalog') {
    renderCatalogTable();
  } else if (tabName === 'transaksi') {
    renderTransactionsTable();
  } else if (tabName === 'audit') {
    renderAuditLogs();
  }
}

// ============================================================================
// DASHBOARD METRICS & OVERVIEW
// ============================================================================
function renderDashboardMetrics() {
  const totalStock = adminProducts.reduce((sum, p) => sum + p.stock, 0);
  const fastEmptyItems = adminProducts.filter(p => {
    const daysLeft = p.avgDailySales > 0 ? Math.floor(p.stock / p.avgDailySales) : 99;
    return daysLeft <= 7;
  });

  const revEl = document.getElementById('metric-today-revenue');
  const profitEl = document.getElementById('metric-today-profit');
  const txCountEl = document.getElementById('metric-today-tx-count');
  const stockEl = document.getElementById('metric-total-stock');
  const fastEmptyEl = document.getElementById('metric-fast-empty-count');

  if (revEl) revEl.textContent = formatRupiah(todaySession.revenue);
  if (profitEl) profitEl.textContent = formatRupiah(todaySession.profit);
  if (txCountEl) txCountEl.textContent = `${todaySession.txCount} Transaksi`;
  if (stockEl) stockEl.textContent = `${totalStock.toLocaleString('id-ID')} Pcs`;
  if (fastEmptyEl) fastEmptyEl.textContent = `${fastEmptyItems.length} SKU Berisiko Cepat Habis`;
}

// ============================================================================
// VISUAL CHARTS: DONUT & BAR CHART
// ============================================================================
function setChartVisualMode(mode) {
  chartMode = mode;
  const donutBtn = document.getElementById('btn-chart-donut');
  const barBtn = document.getElementById('btn-chart-bar');

  if (mode === 'donut') {
    if (donutBtn) donutBtn.className = 'px-3 py-1.5 rounded-full text-xs font-bold bg-[#9d3c5e] text-white transition-colors cursor-pointer';
    if (barBtn) barBtn.className = 'px-3 py-1.5 rounded-full text-xs font-bold bg-[#f7f3ed] text-[#544246] hover:bg-[#ebe8e2] transition-colors cursor-pointer';
  } else {
    if (donutBtn) donutBtn.className = 'px-3 py-1.5 rounded-full text-xs font-bold bg-[#f7f3ed] text-[#544246] hover:bg-[#ebe8e2] transition-colors cursor-pointer';
    if (barBtn) barBtn.className = 'px-3 py-1.5 rounded-full text-xs font-bold bg-[#9d3c5e] text-white transition-colors cursor-pointer';
  }

  renderCategoryChart();
}

function renderCategoryChart() {
  const chartWrapper = document.getElementById('category-chart-display');
  const legendWrapper = document.getElementById('category-chart-legend');
  if (!chartWrapper || !legendWrapper) return;

  const totalStock = adminProducts.reduce((sum, p) => sum + p.stock, 0);

  // Hitung jumlah per kategori
  const stats = POS_CATEGORY_CONFIG.map(cfg => {
    const pcs = adminProducts
      .filter(p => p.category === cfg.name)
      .reduce((sum, p) => sum + p.stock, 0);
    const pct = totalStock > 0 ? (pcs / totalStock) * 100 : 0;
    return { ...cfg, pcs, pct };
  });

  if (chartMode === 'donut') {
    // Buat SVG Donut Chart
    const radius = 64;
    const circumference = 2 * Math.PI * radius;
    let accumulatedPct = 0;

    let svgCircles = '';
    stats.forEach(item => {
      const strokeDash = (item.pct / 100) * circumference;
      const strokeOffset = circumference - (accumulatedPct / 100) * circumference;
      accumulatedPct += item.pct;

      svgCircles += `
        <circle cx="90" cy="90" r="${radius}"
          fill="transparent"
          stroke="${item.color}"
          stroke-width="20"
          stroke-dasharray="${strokeDash} ${circumference - strokeDash}"
          stroke-dashoffset="${strokeOffset}"
          class="chart-donut-segment"
        >
          <title>${item.name}: ${item.pcs} Pcs (${item.pct.toFixed(1)}%)</title>
        </circle>
      `;
    });

    chartWrapper.innerHTML = `
      <div class="relative w-44 h-44 flex items-center justify-center mx-auto">
        <svg viewBox="0 0 180 180" class="w-full h-full -rotate-90">
          <circle cx="90" cy="90" r="${radius}" fill="transparent" stroke="#f1ede7" stroke-width="20" />
          ${svgCircles}
        </svg>
        <div class="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span class="text-[10px] font-bold uppercase tracking-wider text-[#877276]">Total Stok</span>
          <span class="font-headline text-2xl font-bold text-[#1c1c18]">${totalStock}</span>
          <span class="text-[10px] text-[#3f665c] font-semibold">Pcs Gudang</span>
        </div>
      </div>
    `;
  } else {
    // Mode Bar Horizontal
    let barsHtml = '<div class="space-y-4 w-full max-w-md mx-auto py-2">';
    stats.forEach(item => {
      barsHtml += `
        <div class="space-y-1">
          <div class="flex justify-between text-xs font-semibold">
            <span class="text-[#1c1c18]">${item.name}</span>
            <span class="text-[#877276]">${item.pcs} Pcs (${item.pct.toFixed(1)}%)</span>
          </div>
          <div class="w-full h-3 bg-[#f1ede7] rounded-full overflow-hidden">
            <div class="h-full rounded-full transition-all duration-500" style="width: ${item.pct}%; background-color: ${item.color};"></div>
          </div>
        </div>
      `;
    });
    barsHtml += '</div>';
    chartWrapper.innerHTML = barsHtml;
  }

  // Render Legend
  let legendHtml = '';
  stats.forEach(item => {
    legendHtml += `
      <div class="flex items-center justify-between p-2.5 rounded-xl bg-white border border-[#dac0c5]/40 shadow-2xs">
        <div class="flex items-center gap-2.5">
          <span class="w-3.5 h-3.5 rounded-full shrink-0" style="background-color: ${item.color}"></span>
          <span class="text-xs font-semibold text-[#1c1c18]">${item.name}</span>
        </div>
        <div class="text-right">
          <span class="text-xs font-bold text-[#1c1c18]">${item.pcs} Pcs</span>
          <span class="text-[10px] text-[#877276] ml-1">(${item.pct.toFixed(1)}%)</span>
        </div>
      </div>
    `;
  });
  legendWrapper.innerHTML = legendHtml;
}

// ============================================================================
// ABC INVENTORY ANALYSIS CARD
// ============================================================================
function setAbcMetricMode(mode) {
  abcMode = mode;
  const stockBtn = document.getElementById('btn-abc-stock');
  const salesBtn = document.getElementById('btn-abc-sales');

  if (mode === 'stock') {
    if (stockBtn) stockBtn.className = 'px-3 py-1.5 rounded-full text-xs font-bold bg-[#3f665c] text-white transition-colors cursor-pointer';
    if (salesBtn) salesBtn.className = 'px-3 py-1.5 rounded-full text-xs font-bold bg-[#f7f3ed] text-[#544246] hover:bg-[#ebe8e2] transition-colors cursor-pointer';
  } else {
    if (stockBtn) stockBtn.className = 'px-3 py-1.5 rounded-full text-xs font-bold bg-[#f7f3ed] text-[#544246] hover:bg-[#ebe8e2] transition-colors cursor-pointer';
    if (salesBtn) salesBtn.className = 'px-3 py-1.5 rounded-full text-xs font-bold bg-[#3f665c] text-white transition-colors cursor-pointer';
  }

  renderAbcCard();
}

function renderAbcCard() {
  const container = document.getElementById('abc-analysis-container');
  if (!container) return;

  const getMetricValue = (p) => (abcMode === 'stock' ? p.price * p.stock : p.price * p.soldCount);

  const classA = adminProducts.filter(p => p.abcClass === 'A');
  const classB = adminProducts.filter(p => p.abcClass === 'B');
  const classC = adminProducts.filter(p => p.abcClass === 'C');

  const valA = classA.reduce((sum, p) => sum + getMetricValue(p), 0);
  const valB = classB.reduce((sum, p) => sum + getMetricValue(p), 0);
  const valC = classC.reduce((sum, p) => sum + getMetricValue(p), 0);
  const totalVal = valA + valB + valC;

  const pctA = totalVal > 0 ? Math.round((valA / totalVal) * 100) : 0;
  const pctB = totalVal > 0 ? Math.round((valB / totalVal) * 100) : 0;
  const pctC = Math.max(0, 100 - pctA - pctB);

  const topProduct = [...adminProducts].sort((a, b) => getMetricValue(b) - getMetricValue(a))[0];
  const topVal = topProduct ? getMetricValue(topProduct) : 0;
  const topPct = totalVal > 0 ? ((topVal / totalVal) * 100).toFixed(1) : '0.0';

  container.innerHTML = `
    <!-- Top Value Summary Bar -->
    <div class="p-4 rounded-2xl bg-[#f7f3ed] border border-[#dac0c5]/40 flex flex-wrap items-center justify-between gap-3">
      <div>
        <span class="text-[11px] uppercase font-bold text-[#544246] tracking-wider">
          Total Nilai ${abcMode === 'stock' ? 'Stok Inventaris' : 'Omset Penjualan'}
        </span>
        <h4 class="font-headline text-2xl font-bold text-[#1c1c18]">${formatRupiah(totalVal)}</h4>
      </div>
      ${topProduct ? `
        <div class="px-3.5 py-2 rounded-xl bg-white border border-[#dac0c5]/40 text-right">
          <span class="text-[10px] uppercase font-bold text-[#9d3c5e] block">Kontributor Terbesar</span>
          <span class="text-xs font-bold text-[#1c1c18] block truncate max-w-[200px]">${topProduct.name}</span>
          <span class="text-[11px] text-[#3f665c] font-semibold">${formatRupiah(topVal)} (${topPct}%)</span>
        </div>
      ` : ''}
    </div>

    <!-- 3 Tier Grid -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
      <!-- Kelas A -->
      <div class="p-4 rounded-2xl bg-white border border-[#9d3c5e]/30 shadow-xs space-y-2">
        <div class="flex items-center justify-between">
          <span class="px-2.5 py-0.5 rounded-full text-xs font-bold badge-abc-a">Kelas A (Prioritas Tinggi)</span>
          <span class="text-xs font-bold text-[#9d3c5e]">${pctA}% Nilai</span>
        </div>
        <p class="text-[11px] text-[#877276]">20% SKU Penyumbang ~70-80% Nilai Transaksi.</p>
        <div class="pt-2 border-t border-[#dac0c5]/30">
          <div class="flex justify-between text-xs">
            <span class="text-[#544246]">Jumlah SKU:</span>
            <span class="font-bold text-[#1c1c18]">${classA.length} Produk</span>
          </div>
          <div class="flex justify-between text-xs mt-1">
            <span class="text-[#544246]">Total Nilai:</span>
            <span class="font-bold text-[#9d3c5e]">${formatRupiah(valA)}</span>
          </div>
        </div>
      </div>

      <!-- Kelas B -->
      <div class="p-4 rounded-2xl bg-white border border-[#3f665c]/30 shadow-xs space-y-2">
        <div class="flex items-center justify-between">
          <span class="px-2.5 py-0.5 rounded-full text-xs font-bold badge-abc-b">Kelas B (Prioritas Sedang)</span>
          <span class="text-xs font-bold text-[#3f665c]">${pctB}% Nilai</span>
        </div>
        <p class="text-[11px] text-[#877276]">30% SKU Penyumbang ~15-20% Nilai Transaksi.</p>
        <div class="pt-2 border-t border-[#dac0c5]/30">
          <div class="flex justify-between text-xs">
            <span class="text-[#544246]">Jumlah SKU:</span>
            <span class="font-bold text-[#1c1c18]">${classB.length} Produk</span>
          </div>
          <div class="flex justify-between text-xs mt-1">
            <span class="text-[#544246]">Total Nilai:</span>
            <span class="font-bold text-[#3f665c]">${formatRupiah(valB)}</span>
          </div>
        </div>
      </div>

      <!-- Kelas C -->
      <div class="p-4 rounded-2xl bg-white border border-[#ba1a1a]/30 shadow-xs space-y-2">
        <div class="flex items-center justify-between">
          <span class="px-2.5 py-0.5 rounded-full text-xs font-bold badge-abc-c">Kelas C (Prioritas Rendah)</span>
          <span class="text-xs font-bold text-[#ba1a1a]">${pctC}% Nilai</span>
        </div>
        <p class="text-[11px] text-[#877276]">50% SKU Penyumbang ~5-10% Nilai Transaksi.</p>
        <div class="pt-2 border-t border-[#dac0c5]/30">
          <div class="flex justify-between text-xs">
            <span class="text-[#544246]">Jumlah SKU:</span>
            <span class="font-bold text-[#1c1c18]">${classC.length} Produk</span>
          </div>
          <div class="flex justify-between text-xs mt-1">
            <span class="text-[#544246]">Total Nilai:</span>
            <span class="font-bold text-[#ba1a1a]">${formatRupiah(valC)}</span>
          </div>
        </div>
      </div>
    </div>
  `;
}

// ============================================================================
// STOCK CATALOG & INVENTORY TABLE
// ============================================================================
function setCatalogStockFilter(chip) {
  catalogStockChip = chip;
  document.querySelectorAll('[data-stock-chip]').forEach(btn => {
    if (btn.getAttribute('data-stock-chip') === chip) {
      btn.className = 'px-3 py-1.5 rounded-full text-xs font-bold bg-[#9d3c5e] text-white transition-colors cursor-pointer shrink-0';
    } else {
      btn.className = 'px-3 py-1.5 rounded-full text-xs font-bold bg-white border border-[#dac0c5]/50 text-[#544246] hover:border-[#9d3c5e] hover:text-[#9d3c5e] transition-colors cursor-pointer shrink-0';
    }
  });
  renderCatalogTable();
}

function renderCatalogTable() {
  const tbody = document.getElementById('catalog-table-body');
  if (!tbody) return;

  const filtered = adminProducts.filter(p => {
    // Kategori
    if (catalogCategoryFilter !== 'Semua' && p.category !== catalogCategoryFilter) return false;

    // Chip
    if (catalogStockChip === 'fast-empty') {
      const days = p.avgDailySales > 0 ? Math.floor(p.stock / p.avgDailySales) : 99;
      if (days > 7) return false;
    } else if (catalogStockChip === 'low-stock') {
      if (p.stock > 15) return false;
    } else if (catalogStockChip === 'class-a' && p.abcClass !== 'A') {
      return false;
    } else if (catalogStockChip === 'class-b' && p.abcClass !== 'B') {
      return false;
    } else if (catalogStockChip === 'class-c' && p.abcClass !== 'C') {
      return false;
    }

    // Search query
    if (catalogSearchQuery.trim()) {
      const q = catalogSearchQuery.toLowerCase().trim();
      const matchName = p.name.toLowerCase().includes(q);
      const matchSku = p.sku.toLowerCase().includes(q);
      const matchCat = p.category.toLowerCase().includes(q);
      if (!matchName && !matchSku && !matchCat) return false;
    }

    return true;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" class="py-12 text-center text-xs text-[#877276]">
          Tidak ada SKU produk yang sesuai dengan filter pencarian.
        </td>
      </tr>
    `;
    return;
  }

  let html = '';
  filtered.forEach(item => {
    const stockRatio = item.maxCapacity > 0 ? (item.stock / item.maxCapacity) * 100 : 0;
    const daysLeft = item.avgDailySales > 0 ? Math.floor(item.stock / item.avgDailySales) : 99;
    const isCritical = daysLeft <= 3 || item.stock <= 5;
    const isLow = daysLeft <= 7 || item.stock <= 15;

    const stockBadgeClass = isCritical
      ? 'bg-red-50 text-red-600 border border-red-200'
      : isLow
      ? 'bg-amber-50 text-amber-700 border border-amber-200'
      : 'bg-emerald-50 text-emerald-700 border border-emerald-200';

    const abcBadgeClass = item.abcClass === 'A' ? 'badge-abc-a' : item.abcClass === 'B' ? 'badge-abc-b' : 'badge-abc-c';

    html += `
      <tr class="border-b border-[#dac0c5]/20 hover:bg-[#f7f3ed]/60 transition-colors">
        <!-- Produk & SKU -->
        <td class="py-3 px-4">
          <div class="flex items-center gap-3">
            <img src="${item.image || 'assets/images/logo-skincareku.png'}" alt="${item.name}" class="w-10 h-10 rounded-lg object-cover bg-white border border-[#dac0c5]/30 shrink-0">
            <div>
              <span class="font-headline font-semibold text-xs text-[#1c1c18] block leading-tight">${item.name}</span>
              <span class="text-[11px] font-mono text-[#877276]">${item.sku} • ${item.size}</span>
            </div>
          </div>
        </td>

        <!-- Kategori -->
        <td class="py-3 px-4 text-xs text-[#544246]">${item.category}</td>

        <!-- Klasifikasi ABC -->
        <td class="py-3 px-4">
          <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${abcBadgeClass}">Kelas ${item.abcClass}</span>
        </td>

        <!-- Harga Jual & HPP -->
        <td class="py-3 px-4 text-xs">
          <span class="font-bold text-[#1c1c18] block">${formatRupiah(item.price)}</span>
          <span class="text-[10px] text-[#877276]">HPP: ${formatRupiah(item.costPrice)}</span>
        </td>

        <!-- Stok & Kapasitas -->
        <td class="py-3 px-4 min-w-[140px]">
          <div class="flex items-center justify-between text-xs mb-1">
            <span class="font-bold text-[#1c1c18]">${item.stock} / ${item.maxCapacity} Pcs</span>
            <span class="px-1.5 py-0.2 rounded text-[10px] font-bold ${stockBadgeClass}">
              ${isCritical ? 'Segera Habis' : isLow ? 'Menipis' : 'Aman'}
            </span>
          </div>
          <div class="w-full h-1.5 bg-[#f1ede7] rounded-full overflow-hidden">
            <div class="h-full rounded-full ${isCritical ? 'bg-red-500' : isLow ? 'bg-amber-500' : 'bg-emerald-500'}" style="width: ${Math.min(100, stockRatio)}%"></div>
          </div>
          <span class="text-[10px] text-[#877276] mt-0.5 block">± ${daysLeft} hari lagi (${item.avgDailySales}/hari)</span>
        </td>

        <!-- Terjual -->
        <td class="py-3 px-4 text-xs text-center font-semibold text-[#1c1c18]">
          ${item.soldCount} Pcs
        </td>

        <!-- Aksi -->
        <td class="py-3 px-4 text-right">
          <div class="inline-flex items-center gap-1.5">
            <button onclick="openQuickStockModal('${item.id}')" class="px-2.5 py-1 rounded-lg bg-[#f1ede7] hover:bg-[#9d3c5e] hover:text-white text-[#1c1c18] text-xs font-semibold transition-colors cursor-pointer" title="Sesuaikan Stok">
              + / - Stok
            </button>
            <button onclick="openEditProductModal('${item.id}')" class="p-1 rounded-lg hover:bg-[#f1ede7] text-[#544246] hover:text-[#9d3c5e] transition-colors cursor-pointer" title="Edit Produk">
              <span class="material-symbols-outlined text-base">edit</span>
            </button>
          </div>
        </td>
      </tr>
    `;
  });

  tbody.innerHTML = html;
}

// ============================================================================
// QUICK STOCK ADJUSTMENT (+ / -) MODAL
// ============================================================================
function openQuickStockModal(productId) {
  const product = adminProducts.find(p => p.id === productId);
  if (!product) return;

  currentStockEditProduct = product;
  const modal = document.getElementById('quick-stock-modal');
  const prodNameEl = document.getElementById('quick-stock-prod-name');
  const currentStockEl = document.getElementById('quick-stock-current');
  const inputEl = document.getElementById('quick-stock-delta-input');

  if (prodNameEl) prodNameEl.textContent = `${product.name} (${product.sku})`;
  if (currentStockEl) currentStockEl.textContent = `${product.stock} Pcs (Maks. ${product.maxCapacity} Pcs)`;
  if (inputEl) inputEl.value = '10';

  if (modal) {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }
}

function closeQuickStockModal() {
  const modal = document.getElementById('quick-stock-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
  currentStockEditProduct = null;
}

function applyQuickStockAdjustment(actionType) {
  if (!currentStockEditProduct) return;

  const inputEl = document.getElementById('quick-stock-delta-input');
  const delta = parseInt(inputEl ? inputEl.value : '0', 10);

  if (isNaN(delta) || delta <= 0) {
    alert('Masukkan jumlah penyesuaian stok yang valid.');
    return;
  }

  const oldStock = currentStockEditProduct.stock;
  let newStock = oldStock;

  if (actionType === 'add') {
    newStock = oldStock + delta;
  } else if (actionType === 'subtract') {
    newStock = Math.max(0, oldStock - delta);
  }

  // Update object
  currentStockEditProduct.stock = newStock;
  saveStoredPosProducts(adminProducts);

  // Catat Audit Trail
  const logEntry = {
    id: `aud-${Date.now()}`,
    sku: currentStockEditProduct.sku,
    productName: currentStockEditProduct.name,
    action: actionType === 'add' ? 'Restok Gudang' : 'Penyesuaian Manual / Retur',
    detail: `Stok diubah ${actionType === 'add' ? '+' : '-'}${delta} Pcs (${oldStock} -> ${newStock} Pcs)`,
    actor: getCurrentAdminInfo().name,
    timestamp: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) + ' · ' +
               new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
  };

  adminAuditLogs.unshift(logEntry);
  saveStoredAuditLogs(adminAuditLogs);

  // Refresh tampilan
  renderCatalogTable();
  renderDashboardMetrics();
  renderCategoryChart();
  renderAbcCard();
  renderAuditLogs();
  closeQuickStockModal();

  alert(`✓ Stok "${currentStockEditProduct.name}" berhasil diperbarui menjadi ${newStock} Pcs.`);
}

// ============================================================================
// FULL EDIT PRODUCT MODAL
// ============================================================================
function openEditProductModal(productId) {
  const product = adminProducts.find(p => p.id === productId);
  if (!product) return;

  currentEditingProduct = product;
  const modal = document.getElementById('edit-product-modal');

  document.getElementById('edit-prod-name').value = product.name;
  document.getElementById('edit-prod-sku').value = product.sku;
  document.getElementById('edit-prod-category').value = product.category;
  document.getElementById('edit-prod-price').value = product.price;
  document.getElementById('edit-prod-cost-price').value = product.costPrice;
  document.getElementById('edit-prod-stock').value = product.stock;
  document.getElementById('edit-prod-max-cap').value = product.maxCapacity;
  document.getElementById('edit-prod-abc').value = product.abcClass;

  if (modal) {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }
}

function closeEditProductModal() {
  const modal = document.getElementById('edit-product-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
  currentEditingProduct = null;
}

function saveEditedProduct(e) {
  if (e) e.preventDefault();
  if (!currentEditingProduct) return;

  const name = document.getElementById('edit-prod-name').value.trim();
  const sku = document.getElementById('edit-prod-sku').value.trim();
  const category = document.getElementById('edit-prod-category').value;
  const price = parseInt(document.getElementById('edit-prod-price').value, 10);
  const costPrice = parseInt(document.getElementById('edit-prod-cost-price').value, 10);
  const stock = parseInt(document.getElementById('edit-prod-stock').value, 10);
  const maxCapacity = parseInt(document.getElementById('edit-prod-max-cap').value, 10);
  const abcClass = document.getElementById('edit-prod-abc').value;

  if (!name || !sku || isNaN(price)) {
    alert('Mohon isi semua data produk dengan benar.');
    return;
  }

  currentEditingProduct.name = name;
  currentEditingProduct.sku = sku;
  currentEditingProduct.category = category;
  currentEditingProduct.price = price;
  currentEditingProduct.costPrice = isNaN(costPrice) ? Math.round(price * 0.6) : costPrice;
  currentEditingProduct.stock = isNaN(stock) ? 0 : stock;
  currentEditingProduct.maxCapacity = isNaN(maxCapacity) ? 100 : maxCapacity;
  currentEditingProduct.abcClass = abcClass;

  saveStoredPosProducts(adminProducts);

  // Catat Audit Trail
  const logEntry = {
    id: `aud-${Date.now()}`,
    sku: currentEditingProduct.sku,
    productName: currentEditingProduct.name,
    action: 'Edit Master Produk',
    detail: `Pembaruan data harga ${formatRupiah(price)}, HPP ${formatRupiah(costPrice)}, stok ${stock} Pcs`,
    actor: getCurrentAdminInfo().name,
    timestamp: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) + ' · ' +
               new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
  };

  adminAuditLogs.unshift(logEntry);
  saveStoredAuditLogs(adminAuditLogs);

  renderCatalogTable();
  renderDashboardMetrics();
  renderCategoryChart();
  renderAbcCard();
  renderAuditLogs();
  closeEditProductModal();

  alert('✓ Data produk berhasil disimpan ke sistem inventaris.');
}

// ============================================================================
// KASIR POS (POINT OF SALE) ENGINE
// ============================================================================
let posSearchTerm = '';

function renderPosProductGrid() {
  const grid = document.getElementById('pos-products-grid');
  if (!grid) return;

  const filtered = adminProducts.filter(p => {
    if (!posSearchTerm.trim()) return true;
    const q = posSearchTerm.toLowerCase().trim();
    return p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
  });

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="col-span-full py-12 text-center text-xs text-[#877276]">
        Tidak ada produk kasir yang sesuai.
      </div>
    `;
    return;
  }

  let html = '';
  filtered.forEach(p => {
    const isOutOfStock = p.stock <= 0;

    html += `
      <div onclick="${isOutOfStock ? '' : `addPosCartItem('${p.id}')`}"
        class="p-3 bg-white rounded-2xl border border-[#dac0c5]/40 flex flex-col justify-between transition-all duration-200 select-none ${
          isOutOfStock ? 'opacity-50 cursor-not-allowed' : 'hover:border-[#9d3c5e] hover:shadow-md cursor-pointer active:scale-98'
        }">
        <div class="flex gap-3">
          <img src="${p.image || 'assets/images/logo-skincareku.png'}" alt="${p.name}" class="w-14 h-14 rounded-xl object-cover bg-[#f7f3ed] shrink-0 border border-[#dac0c5]/20">
          <div class="min-w-0 flex-1">
            <span class="text-[10px] font-mono text-[#877276]">${p.sku}</span>
            <h4 class="font-headline text-xs font-semibold text-[#1c1c18] line-clamp-2 leading-tight">${p.name}</h4>
          </div>
        </div>
        <div class="flex items-center justify-between mt-2 pt-2 border-t border-[#dac0c5]/20">
          <span class="text-xs font-bold text-[#9d3c5e]">${formatRupiah(p.price)}</span>
          <span class="text-[10px] px-2 py-0.5 rounded-full font-bold ${
            isOutOfStock ? 'bg-red-100 text-red-600' : p.stock <= 5 ? 'bg-amber-100 text-amber-700' : 'bg-[#c1ebdf]/50 text-[#3f665c]'
          }">
            ${isOutOfStock ? 'Habis' : `Stok: ${p.stock}`}
          </span>
        </div>
      </div>
    `;
  });

  grid.innerHTML = html;
}

function addPosCartItem(productId) {
  const product = adminProducts.find(p => p.id === productId);
  if (!product || product.stock <= 0) return;

  const existingIndex = posCart.findIndex(item => item.productId === productId);
  if (existingIndex > -1) {
    if (posCart[existingIndex].qty < product.stock) {
      posCart[existingIndex].qty += 1;
    } else {
      alert(`Stok produk "${product.name}" hanya tersisa ${product.stock} Pcs.`);
      return;
    }
  } else {
    posCart.push({
      productId: product.id,
      name: product.name,
      sku: product.sku,
      price: product.price,
      costPrice: product.costPrice,
      qty: 1
    });
  }

  renderPosCart();
}

function updatePosCartQty(productId, newQty) {
  const product = adminProducts.find(p => p.id === productId);
  if (newQty <= 0) {
    posCart = posCart.filter(item => item.productId !== productId);
  } else {
    if (product && newQty > product.stock) {
      alert(`Stok tidak mencukupi (sisa ${product.stock} Pcs).`);
      return;
    }
    const item = posCart.find(i => i.productId === productId);
    if (item) item.qty = newQty;
  }
  renderPosCart();
}

function clearPosCart() {
  posCart = [];
  renderPosCart();
}

function renderPosCart() {
  const container = document.getElementById('pos-cart-items');
  const countEl = document.getElementById('pos-cart-count');
  const subtotalEl = document.getElementById('pos-cart-subtotal');
  const grandTotalEl = document.getElementById('pos-cart-total');
  const checkoutBtn = document.getElementById('btn-process-pos');

  if (!container) return;

  const totalItems = posCart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = posCart.reduce((sum, item) => sum + item.price * item.qty, 0);

  if (countEl) countEl.textContent = `${totalItems} Item`;

  if (posCart.length === 0) {
    container.innerHTML = `
      <div class="text-center py-12 text-[#877276] space-y-2">
        <span class="material-symbols-outlined text-3xl">shopping_cart</span>
        <p class="text-xs">Keranjang kasir masih kosong.<br>Pilih produk di sebelah kiri.</p>
      </div>
    `;
    if (subtotalEl) subtotalEl.textContent = 'Rp 0';
    if (grandTotalEl) grandTotalEl.textContent = 'Rp 0';
    if (checkoutBtn) checkoutBtn.disabled = true;
    return;
  }

  let html = '';
  posCart.forEach(item => {
    html += `
      <div class="p-2.5 bg-white rounded-xl border border-[#dac0c5]/40 flex items-center justify-between gap-2">
        <div class="min-w-0 flex-1">
          <h5 class="text-xs font-semibold text-[#1c1c18] truncate">${item.name}</h5>
          <span class="text-[10px] text-[#877276]">${formatRupiah(item.price)} × ${item.qty} = <strong>${formatRupiah(item.price * item.qty)}</strong></span>
        </div>
        <div class="flex items-center gap-1">
          <button onclick="updatePosCartQty('${item.productId}', ${item.qty - 1})" class="w-6 h-6 rounded bg-[#f1ede7] hover:bg-[#ebe8e2] text-xs font-bold transition-colors cursor-pointer">-</button>
          <span class="w-6 text-center text-xs font-bold">${item.qty}</span>
          <button onclick="updatePosCartQty('${item.productId}', ${item.qty + 1})" class="w-6 h-6 rounded bg-[#f1ede7] hover:bg-[#ebe8e2] text-xs font-bold transition-colors cursor-pointer">+</button>
          <button onclick="updatePosCartQty('${item.productId}', 0)" class="text-red-500 hover:text-red-700 p-1 cursor-pointer">
            <span class="material-symbols-outlined text-sm">delete</span>
          </button>
        </div>
      </div>
    `;
  });

  container.innerHTML = html;
  if (subtotalEl) subtotalEl.textContent = formatRupiah(subtotal);
  if (grandTotalEl) grandTotalEl.textContent = formatRupiah(subtotal);
  if (checkoutBtn) checkoutBtn.disabled = false;
}

function processPosTransaction() {
  if (posCart.length === 0) return;

  const custNameInput = document.getElementById('pos-customer-name');
  const payMethodInput = document.getElementById('pos-payment-method');
  const payStatusInput = document.getElementById('pos-payment-status');

  const customerName = (custNameInput && custNameInput.value.trim()) || 'Pelanggan Umum';
  const paymentMethod = (payMethodInput && payMethodInput.value) || 'QRIS';
  const status = (payStatusInput && payStatusInput.value) || 'LUNAS';

  const total = posCart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const totalCost = posCart.reduce((sum, item) => sum + item.costPrice * item.qty, 0);
  const profit = total - totalCost;

  const newReceiptNo = `#${adminTransactions.length + 1}`;
  const now = new Date();
  const timeStr = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

  // 1. Kurangi stok masing-masing produk
  posCart.forEach(cartItem => {
    const prod = adminProducts.find(p => p.id === cartItem.productId);
    if (prod) {
      prod.stock = Math.max(0, prod.stock - cartItem.qty);
      prod.soldCount += cartItem.qty;
    }
  });
  saveStoredPosProducts(adminProducts);

  // 2. Buat objek transaksi
  const newTx = {
    id: `${Date.now()}`,
    receiptNo: newReceiptNo,
    customerName,
    time: timeStr,
    period: 'HARIAN',
    total,
    profit,
    status,
    paymentMethod,
    items: posCart.map(i => ({
      name: i.name,
      sku: i.sku,
      qty: i.qty,
      price: i.price
    }))
  };

  adminTransactions.unshift(newTx);
  saveStoredPosTransactions(adminTransactions);

  // 3. Tambah jejak audit log
  const auditEntry = {
    id: `aud-${Date.now()}`,
    sku: posCart[0]?.sku || 'POS-TRX',
    productName: `Transaksi Kasir ${newReceiptNo} (${customerName})`,
    action: `Kasir POS [${status}]`,
    detail: `${posCart.length} item terjual, total ${formatRupiah(total)} via ${paymentMethod}`,
    actor: getCurrentAdminInfo().name,
    timestamp: now.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) + ' · ' + timeStr
  };
  adminAuditLogs.unshift(auditEntry);
  saveStoredAuditLogs(adminAuditLogs);

  // 4. Update session stats jika LUNAS
  if (status === 'LUNAS') {
    todaySession.revenue += total;
    todaySession.profit += profit;
    todaySession.txCount += 1;
  }

  // 5. Bersihkan keranjang kasir
  posCart = [];
  if (custNameInput) custNameInput.value = 'Pelanggan Umum';

  // 6. Refresh UI
  renderDashboardMetrics();
  renderCategoryChart();
  renderAbcCard();
  renderCatalogTable();
  renderPosProductGrid();
  renderPosCart();
  renderTransactionsTable();
  renderAuditLogs();

  // 7. Buka modal struk belanja kasir
  openReceiptModal(newTx);
}

// ============================================================================
// THERMAL RECEIPT MODAL & PRINTER SIMULATOR
// ============================================================================
function openReceiptModal(transaction) {
  activeReceiptTx = transaction;
  const modal = document.getElementById('receipt-modal');
  const paper = document.getElementById('receipt-thermal-paper');
  if (!modal || !paper) return;

  const itemsRows = transaction.items.map(item => `
    <div style="display: flex; justify-content: space-between; margin-bottom: 4px; font-size: 11px;">
      <div style="max-width: 65%;">
        <div>${item.name}</div>
        <div style="color: #666;">${item.qty} × ${formatRupiah(item.price)}</div>
      </div>
      <div style="font-weight: bold;">${formatRupiah(item.qty * item.price)}</div>
    </div>
  `).join('');

  paper.innerHTML = `
    <div style="text-align: center; border-bottom: 1px dashed #ccc; padding-bottom: 12px; margin-bottom: 12px;">
      <h3 style="font-family: var(--font-display); font-size: 18px; margin: 0; font-weight: bold; color: #6b1d2f;">SKINCAREKU</h3>
      <p style="font-size: 10px; color: #666; margin: 2px 0;">Klinik &amp; Farmasi Estetika Botani</p>
      <p style="font-size: 9px; color: #888; margin: 0;">Jl. Senopati No. 42, Kebayoran Baru, Jakarta Selatan</p>
      <p style="font-size: 9px; color: #888; margin: 0;">Telp: (021) 7890-1234 • Izin: 445/KPL/2024</p>
    </div>

    <div style="font-size: 10px; margin-bottom: 10px; border-bottom: 1px dashed #ccc; padding-bottom: 8px;">
      <div style="display: flex; justify-content: space-between;">
        <span>No. Struk: <strong>${transaction.receiptNo}</strong></span>
        <span>${transaction.time} WIB</span>
      </div>
      <div style="display: flex; justify-content: space-between; margin-top: 2px;">
        <span>Pelanggan: <strong>${transaction.customerName}</strong></span>
        <span>Kasir: Audrey</span>
      </div>
    </div>

    <div style="border-bottom: 1px dashed #ccc; padding-bottom: 8px; margin-bottom: 10px;">
      ${itemsRows}
    </div>

    <div style="font-size: 11px; margin-bottom: 12px;">
      <div style="display: flex; justify-content: space-between; font-weight: bold; font-size: 13px;">
        <span>TOTAL:</span>
        <span style="color: #6b1d2f;">${formatRupiah(transaction.total)}</span>
      </div>
      <div style="display: flex; justify-content: space-between; font-size: 10px; color: #555; margin-top: 4px;">
        <span>Metode Pembayaran:</span>
        <span>${transaction.paymentMethod}</span>
      </div>
      <div style="display: flex; justify-content: space-between; font-size: 10px; color: #555;">
        <span>Status Transaksi:</span>
        <span style="font-weight: bold; color: ${transaction.status === 'LUNAS' ? '#166534' : '#991b1b'};">${transaction.status}</span>
      </div>
    </div>

    <div style="text-align: center; font-size: 9px; color: #666; border-top: 1px dashed #ccc; padding-top: 10px;">
      <p style="margin: 0; font-weight: bold;">TERIMA KASIH ATAS KUNJUNGAN ANDA</p>
      <p style="margin: 2px 0;">Produk kosmetika klinis telah teruji BPOM &amp; Halal MUI.</p>
      <p style="margin: 0;">Konsultasi Online: www.skincareku.id</p>
    </div>
  `;

  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeReceiptModal() {
  const modal = document.getElementById('receipt-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
  activeReceiptTx = null;
}

function printActiveReceipt() {
  window.print();
}

// ============================================================================
// TRANSACTION HISTORY TABLE & FILTER
// ============================================================================
function renderTransactionsTable() {
  const tbody = document.getElementById('transactions-table-body');
  if (!tbody) return;

  const filtered = adminTransactions.filter(t => {
    // Status
    if (txStatusFilter && t.status !== txStatusFilter) return false;

    // Period
    if (txPeriodFilter && t.period !== txPeriodFilter) return false;

    // Search query
    if (txSearchQuery.trim()) {
      const q = txSearchQuery.toLowerCase().trim();
      const matchId = t.id.toLowerCase().includes(q);
      const matchCust = t.customerName.toLowerCase().includes(q);
      const matchReceipt = t.receiptNo.toLowerCase().includes(q);
      if (!matchId && !matchCust && !matchReceipt) return false;
    }

    return true;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" class="py-12 text-center text-xs text-[#877276]">
          Tidak ada data transaksi yang sesuai dengan filter.
        </td>
      </tr>
    `;
    return;
  }

  let html = '';
  filtered.forEach(t => {
    const statusBadgeClass = t.status === 'LUNAS'
      ? 'badge-status-lunas'
      : t.status === 'BATAL'
      ? 'badge-status-batal'
      : 'badge-status-pending';

    const itemsSummary = t.items.map(i => `${i.name} (x${i.qty})`).join(', ');

    html += `
      <tr class="border-b border-[#dac0c5]/20 hover:bg-[#f7f3ed]/60 transition-colors">
        <td class="py-3 px-4 font-mono font-bold text-xs text-[#9d3c5e]">${t.receiptNo}</td>
        <td class="py-3 px-4 text-xs font-semibold text-[#1c1c18]">${t.customerName}</td>
        <td class="py-3 px-4 text-xs text-[#877276]">${t.time} WIB</td>
        <td class="py-3 px-4 text-xs text-[#544246] max-w-xs truncate" title="${itemsSummary}">${itemsSummary}</td>
        <td class="py-3 px-4 text-xs font-bold text-[#1c1c18]">${formatRupiah(t.total)}</td>
        <td class="py-3 px-4">
          <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${statusBadgeClass}">${t.status}</span>
        </td>
        <td class="py-3 px-4 text-right">
          <button onclick="viewPastReceipt('${t.id}')" class="px-2.5 py-1 rounded-lg bg-[#f1ede7] hover:bg-[#9d3c5e] hover:text-white text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-1">
            <span class="material-symbols-outlined text-sm">receipt</span>
            <span>Cetak</span>
          </button>
        </td>
      </tr>
    `;
  });

  tbody.innerHTML = html;
}

function viewPastReceipt(txId) {
  const tx = adminTransactions.find(t => t.id === txId);
  if (tx) {
    openReceiptModal(tx);
  }
}

// ============================================================================
// AUDIT LOGS DISPLAY
// ============================================================================
function renderAuditLogs() {
  const container = document.getElementById('audit-logs-container');
  if (!container) return;

  if (adminAuditLogs.length === 0) {
    container.innerHTML = `
      <div class="py-12 text-center text-xs text-[#877276]">
        Belum ada riwayat log audit aktivitas inventaris.
      </div>
    `;
    return;
  }

  let html = '';
  adminAuditLogs.forEach(log => {
    html += `
      <div class="p-3.5 bg-white rounded-2xl border border-[#dac0c5]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-2xs">
        <div class="space-y-0.5">
          <div class="flex items-center gap-2">
            <span class="px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#f1ede7] text-[#1c1c18]">${log.action}</span>
            <span class="font-mono text-xs font-bold text-[#9d3c5e]">${log.sku}</span>
            <span class="text-xs font-semibold text-[#1c1c18]">${log.productName}</span>
          </div>
          <p class="text-xs text-[#544246]">${log.detail}</p>
        </div>
        <div class="text-left sm:text-right text-[11px] text-[#877276] shrink-0">
          <span class="font-medium text-[#3f665c] block">${log.actor}</span>
          <span>${log.timestamp}</span>
        </div>
      </div>
    `;
  });

  container.innerHTML = html;
}

// ============================================================================
// EVENT LISTENERS BINDING
// ============================================================================
function setupAdminEventListeners() {
  // Tab Navigation Buttons
  document.querySelectorAll('.admin-nav-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-tab');
      if (target) switchAdminTab(target);
    });
  });

  // Search Catalog Input
  const catalogInput = document.getElementById('catalog-search-input');
  if (catalogInput) {
    catalogInput.addEventListener('input', (e) => {
      catalogSearchQuery = e.target.value;
      renderCatalogTable();
    });
  }

  // Category Catalog Select
  const categorySelect = document.getElementById('catalog-category-select');
  if (categorySelect) {
    categorySelect.addEventListener('change', (e) => {
      catalogCategoryFilter = e.target.value;
      renderCatalogTable();
    });
  }

  // Search Kasir Input
  const posSearchInput = document.getElementById('pos-search-input');
  if (posSearchInput) {
    posSearchInput.addEventListener('input', (e) => {
      posSearchTerm = e.target.value;
      renderPosProductGrid();
    });
  }

  // Search Transactions Input
  const txSearchInput = document.getElementById('tx-search-input');
  if (txSearchInput) {
    txSearchInput.addEventListener('input', (e) => {
      txSearchQuery = e.target.value;
      renderTransactionsTable();
    });
  }

  // Status Transactions Filter Select
  const txStatusSelect = document.getElementById('tx-status-select');
  if (txStatusSelect) {
    txStatusSelect.addEventListener('change', (e) => {
      txStatusFilter = e.target.value;
      renderTransactionsTable();
    });
  }

  // Period Transactions Filter Select
  const txPeriodSelect = document.getElementById('tx-period-select');
  if (txPeriodSelect) {
    txPeriodSelect.addEventListener('change', (e) => {
      txPeriodFilter = e.target.value;
      renderTransactionsTable();
    });
  }

  // Edit Product Form Submit
  const editProdForm = document.getElementById('edit-product-form');
  if (editProdForm) {
    editProdForm.addEventListener('submit', saveEditedProduct);
  }
}
