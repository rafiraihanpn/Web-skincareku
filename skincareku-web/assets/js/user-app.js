/**
 * Skincareku - User Frontend Application Logic
 * Mengelola Keranjang Belanja, Wishlist, Quick View, Navigasi Pelanggan,
 * Checkout, dan Fitur Interaktif "Kenali Jenis Kulitmu" & Hasil Rekomendasi
 */

// ============================================================================
// STATE STORAGE KEYS & INITIALIZERS
// ============================================================================
const USER_STORAGE = {
  CART: 'skincareku_user_cart_v1',
  WISHLIST: 'skincareku_user_wishlist_v1',
  DIAGNOSIS: 'skincareku_skin_diagnosis_v1',
  ORDERS: 'skincareku_user_orders_v1'
};

// Keranjang Belanja (Default 1 item awal agar langsung dapat dieksplorasi)
function getUserCart() {
  try {
    const raw = localStorage.getItem(USER_STORAGE.CART);
    if (!raw) {
      const initial = [{ productId: 'prod-1', quantity: 1 }];
      localStorage.setItem(USER_STORAGE.CART, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(raw);
  } catch (e) {
    return [{ productId: 'prod-1', quantity: 1 }];
  }
}

function saveUserCart(cart) {
  try {
    localStorage.setItem(USER_STORAGE.CART, JSON.stringify(cart));
  } catch (e) {
    console.error('Gagal menyimpan keranjang', e);
  }
  updateCartBadge();
  renderCartDrawerContent();
}

// Wishlist
function getUserWishlist() {
  try {
    const raw = localStorage.getItem(USER_STORAGE.WISHLIST);
    if (!raw) {
      const initial = ['prod-2'];
      localStorage.setItem(USER_STORAGE.WISHLIST, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(raw);
  } catch (e) {
    return ['prod-2'];
  }
}

function saveUserWishlist(wishlist) {
  try {
    localStorage.setItem(USER_STORAGE.WISHLIST, JSON.stringify(wishlist));
  } catch (e) {
    console.error('Gagal menyimpan wishlist', e);
  }
  updateWishlistBadge();
  renderWishlistDrawerContent();
  updateWishlistIconsInPage();
}

// ============================================================================
// TOAST NOTIFICATIONS
// ============================================================================
function showToast(message, icon = 'check_circle') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = 'toast-item';
  toast.innerHTML = `
    <span class="material-symbols-outlined text-[#ffd9e1] text-base">${icon}</span>
    <span>${message}</span>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 3200);
}

// ============================================================================
// CART ACTIONS & DRAWER
// ============================================================================
function addToCart(productId, quantity = 1, showFeedback = true) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) return;

  const cart = getUserCart();
  const existingIndex = cart.findIndex(item => item.productId === productId);

  if (existingIndex > -1) {
    cart[existingIndex].quantity += quantity;
  } else {
    cart.push({ productId, quantity });
  }

  saveUserCart(cart);

  if (showFeedback) {
    showToast(`✓ "${product.name}" ditambahkan ke keranjang.`);
  }
}

function updateCartItemQty(productId, quantity) {
  let cart = getUserCart();
  if (quantity <= 0) {
    cart = cart.filter(item => item.productId !== productId);
    showToast('Produk dihapus dari keranjang.');
  } else {
    const item = cart.find(i => i.productId === productId);
    if (item) item.quantity = quantity;
  }
  saveUserCart(cart);
}

function removeCartItem(productId) {
  let cart = getUserCart();
  cart = cart.filter(item => item.productId !== productId);
  saveUserCart(cart);
  showToast('Produk dihapus dari keranjang.');
}

function updateCartBadge() {
  const cart = getUserCart();
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const badges = document.querySelectorAll('.cart-badge-count');
  badges.forEach(badge => {
    badge.textContent = totalItems;
    badge.style.display = totalItems > 0 ? 'flex' : 'none';
  });
}

function openCartDrawer() {
  const backdrop = document.getElementById('cart-drawer-backdrop');
  const panel = document.getElementById('cart-drawer-panel');
  if (backdrop && panel) {
    renderCartDrawerContent();
    backdrop.classList.add('active');
    panel.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
}

function closeCartDrawer() {
  const backdrop = document.getElementById('cart-drawer-backdrop');
  const panel = document.getElementById('cart-drawer-panel');
  if (backdrop && panel) {
    backdrop.classList.remove('active');
    panel.classList.remove('active');
    document.body.style.overflow = '';
  }
}

let activeVoucher = { code: 'KULITSEHAT', discount: 25000, applied: true };

function renderCartDrawerContent() {
  const container = document.getElementById('cart-drawer-items');
  const subtotalEl = document.getElementById('cart-subtotal');
  const discountEl = document.getElementById('cart-discount');
  const discountRow = document.getElementById('cart-discount-row');
  const shippingEl = document.getElementById('cart-shipping');
  const totalEl = document.getElementById('cart-total');
  const checkoutBtn = document.getElementById('cart-checkout-btn');
  const freeShippingTracker = document.getElementById('free-shipping-text');

  if (!container) return;

  const cart = getUserCart();

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="text-center py-16 space-y-3">
        <div class="w-16 h-16 rounded-full bg-[#f7f3ed] text-[#877276] flex items-center justify-center mx-auto">
          <span class="material-symbols-outlined text-3xl">shopping_bag</span>
        </div>
        <h3 class="font-headline text-lg text-[#1c1c18]">Keranjang Anda Masih Kosong</h3>
        <p class="text-xs text-[#877276] max-w-xs mx-auto">
          Temukan ritual perawatan botani yang sesuai untuk kebutuhan unik kulit wajah Anda.
        </p>
        <a href="katalog.html" class="inline-block mt-3 px-5 py-2.5 rounded-full bg-[#9d3c5e] text-white text-xs font-bold shadow hover:bg-[#85304e] transition-colors">
          Jelajahi Produk
        </a>
      </div>
    `;
    if (subtotalEl) subtotalEl.textContent = 'Rp 0';
    if (totalEl) totalEl.textContent = 'Rp 0';
    if (discountRow) discountRow.style.display = 'none';
    if (checkoutBtn) checkoutBtn.disabled = true;
    return;
  }

  let subtotal = 0;
  let itemsHtml = '';

  cart.forEach(item => {
    const product = PRODUCTS.find(p => p.id === item.productId);
    if (!product) return;

    const lineTotal = product.price * item.quantity;
    subtotal += lineTotal;

    itemsHtml += `
      <div class="p-3.5 bg-white rounded-2xl border border-[#dac0c5]/40 flex gap-3.5 items-center relative group">
        <img src="${product.image}" alt="${product.name}" class="w-16 h-16 rounded-xl object-cover bg-[#f7f3ed] shrink-0 border border-[#dac0c5]/30">
        <div class="flex-1 min-w-0">
          <h4 class="font-headline text-xs sm:text-sm font-semibold text-[#1c1c18] truncate">${product.name}</h4>
          <p class="text-[11px] text-[#877276]">${product.size} • ${product.bpomNo}</p>
          <div class="flex items-baseline gap-2 mt-1">
            <span class="text-xs font-bold text-[#9d3c5e]">${formatRupiah(product.price)}</span>
            ${product.originalPrice ? `<span class="text-[10px] text-[#877276] line-through">${formatRupiah(product.originalPrice)}</span>` : ''}
          </div>
        </div>

        <!-- Stepper -->
        <div class="flex items-center gap-1.5 bg-[#f7f3ed] p-1 rounded-lg border border-[#dac0c5]/40">
          <button onclick="updateCartItemQty('${product.id}', ${item.quantity - 1})" class="w-6 h-6 rounded flex items-center justify-center hover:bg-white text-[#1c1c18] text-xs font-bold transition-colors cursor-pointer">-</button>
          <span class="w-5 text-center text-xs font-bold text-[#1c1c18]">${item.quantity}</span>
          <button onclick="updateCartItemQty('${product.id}', ${item.quantity + 1})" class="w-6 h-6 rounded flex items-center justify-center hover:bg-white text-[#1c1c18] text-xs font-bold transition-colors cursor-pointer">+</button>
        </div>

        <!-- Delete -->
        <button onclick="removeCartItem('${product.id}')" class="text-[#877276] hover:text-[#ba1a1a] p-1 cursor-pointer transition-colors" title="Hapus">
          <span class="material-symbols-outlined text-sm">delete</span>
        </button>
      </div>
    `;
  });

  container.innerHTML = itemsHtml;

  // Kalkulasi Diskon & Ongkir
  const isFreeShipping = subtotal >= 150000;
  const shippingFee = isFreeShipping ? 0 : 15000;
  const discount = (activeVoucher.applied && subtotal >= 150000) ? activeVoucher.discount : 0;
  const grandTotal = Math.max(0, subtotal - discount + shippingFee);

  if (freeShippingTracker) {
    if (isFreeShipping) {
      freeShippingTracker.innerHTML = 'Selamat! Anda mendapatkan <strong class="font-bold">Gratis Ongkir</strong> ✨';
    } else {
      freeShippingTracker.innerHTML = `Tambah <strong class="font-bold">${formatRupiah(150000 - subtotal)}</strong> lagi untuk Gratis Ongkir!`;
    }
  }

  if (subtotalEl) subtotalEl.textContent = formatRupiah(subtotal);
  if (discountRow) {
    if (discount > 0) {
      discountRow.style.display = 'flex';
      if (discountEl) discountEl.textContent = `-${formatRupiah(discount)}`;
    } else {
      discountRow.style.display = 'none';
    }
  }
  if (shippingEl) shippingEl.textContent = isFreeShipping ? 'Gratis' : formatRupiah(shippingFee);
  if (totalEl) totalEl.textContent = formatRupiah(grandTotal);
  if (checkoutBtn) {
    checkoutBtn.disabled = false;
    checkoutBtn.innerHTML = `<span>Lanjut ke Pembayaran (${formatRupiah(grandTotal)})</span> <span class="material-symbols-outlined text-base">arrow_forward</span>`;
  }
}

// ============================================================================
// WISHLIST ACTIONS & DRAWER
// ============================================================================
function toggleWishlist(productId) {
  let wishlist = getUserWishlist();
  const product = PRODUCTS.find(p => p.id === productId);
  const exists = wishlist.includes(productId);

  if (exists) {
    wishlist = wishlist.filter(id => id !== productId);
    showToast(`Dihapus dari wishlist: ${product ? product.name : ''}`, 'heart_broken');
  } else {
    wishlist.push(productId);
    showToast(`✓ Disimpan ke wishlist: ${product ? product.name : ''}`, 'favorite');
  }

  saveUserWishlist(wishlist);
}

function updateWishlistBadge() {
  const wishlist = getUserWishlist();
  const badges = document.querySelectorAll('.wishlist-badge-count');
  badges.forEach(badge => {
    badge.textContent = wishlist.length;
    badge.style.display = wishlist.length > 0 ? 'flex' : 'none';
  });
}

function updateWishlistIconsInPage() {
  const wishlist = getUserWishlist();
  const buttons = document.querySelectorAll('[data-wishlist-btn]');
  buttons.forEach(btn => {
    const prodId = btn.getAttribute('data-wishlist-btn');
    const isSaved = wishlist.includes(prodId);
    const icon = btn.querySelector('.material-symbols-outlined');
    if (icon) {
      if (isSaved) {
        icon.classList.add('fill-icon', 'text-[#9d3c5e]');
        btn.classList.add('text-[#9d3c5e]');
      } else {
        icon.classList.remove('fill-icon', 'text-[#9d3c5e]');
        btn.classList.remove('text-[#9d3c5e]');
      }
    }
  });
}

function openWishlistDrawer() {
  const backdrop = document.getElementById('wishlist-drawer-backdrop');
  const panel = document.getElementById('wishlist-drawer-panel');
  if (backdrop && panel) {
    renderWishlistDrawerContent();
    backdrop.classList.add('active');
    panel.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
}

function closeWishlistDrawer() {
  const backdrop = document.getElementById('wishlist-drawer-backdrop');
  const panel = document.getElementById('wishlist-drawer-panel');
  if (backdrop && panel) {
    backdrop.classList.remove('active');
    panel.classList.remove('active');
    document.body.style.overflow = '';
  }
}

function renderWishlistDrawerContent() {
  const container = document.getElementById('wishlist-drawer-items');
  if (!container) return;

  const wishlist = getUserWishlist();
  if (wishlist.length === 0) {
    container.innerHTML = `
      <div class="text-center py-16 space-y-3">
        <div class="w-16 h-16 rounded-full bg-[#f7f3ed] text-[#877276] flex items-center justify-center mx-auto">
          <span class="material-symbols-outlined text-3xl">favorite</span>
        </div>
        <h3 class="font-headline text-lg text-[#1c1c18]">Wishlist Anda Kosong</h3>
        <p class="text-xs text-[#877276] max-w-xs mx-auto">
          Simpan produk botani favorit Anda untuk dibeli kapan saja.
        </p>
      </div>
    `;
    return;
  }

  let html = '';
  wishlist.forEach(id => {
    const product = PRODUCTS.find(p => p.id === id);
    if (!product) return;

    html += `
      <div class="p-3.5 bg-white rounded-2xl border border-[#dac0c5]/40 flex gap-3.5 items-center relative">
        <img src="${product.image}" alt="${product.name}" class="w-16 h-16 rounded-xl object-cover bg-[#f7f3ed] shrink-0 border border-[#dac0c5]/30">
        <div class="flex-1 min-w-0">
          <h4 class="font-headline text-xs sm:text-sm font-semibold text-[#1c1c18] truncate">${product.name}</h4>
          <p class="text-[11px] text-[#877276]">${product.size} • ${product.categoryLabel}</p>
          <div class="text-xs font-bold text-[#9d3c5e] mt-1">${formatRupiah(product.price)}</div>
        </div>
        <div class="flex flex-col gap-1.5">
          <button onclick="addToCart('${product.id}', 1); toggleWishlist('${product.id}');" class="px-3 py-1.5 bg-[#9d3c5e] text-white text-[11px] font-bold rounded-lg shadow-xs hover:bg-[#85304e] cursor-pointer">
            + Keranjang
          </button>
          <button onclick="toggleWishlist('${product.id}')" class="text-[10px] text-[#ba1a1a] hover:underline text-center cursor-pointer">
            Hapus
          </button>
        </div>
      </div>
    `;
  });

  container.innerHTML = html;
}

// ============================================================================
// QUICK VIEW MODAL
// ============================================================================
function openQuickView(productId) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) return;

  const backdrop = document.getElementById('quickview-modal-backdrop');
  const content = document.getElementById('quickview-modal-content');
  if (!backdrop || !content) return;

  content.innerHTML = `
    <div class="relative grid grid-cols-1 md:grid-cols-12 gap-6 p-6 sm:p-8">
      <button onclick="closeQuickView()" class="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#f7f3ed] hover:bg-[#ebe8e2] text-[#544246] flex items-center justify-center cursor-pointer z-10 transition-colors">
        <span class="material-symbols-outlined text-xl">close</span>
      </button>

      <!-- Foto -->
      <div class="md:col-span-5 bg-[#f7f3ed] rounded-2xl overflow-hidden aspect-square border border-[#dac0c5]/30">
        <img src="${product.image}" alt="${product.name}" class="w-full h-full object-cover">
      </div>

      <!-- Detail Info -->
      <div class="md:col-span-7 flex flex-col justify-between space-y-4">
        <div>
          <div class="flex flex-wrap items-center gap-2 mb-2">
            ${product.badge ? `<span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#9d3c5e] text-white">${product.badge}</span>` : ''}
            <span class="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#c1ebdf]/40 text-[#3f665c] border border-[#3f665c]/20">${product.bpomNo}</span>
            <span class="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#ebe8e2] text-[#544246]">${product.secondaryBadge || 'Halal MUI'}</span>
          </div>

          <h3 class="font-headline text-xl sm:text-2xl font-bold text-[#1c1c18] leading-snug">${product.name}</h3>
          <p class="text-xs text-[#877276] mt-1">${product.size} • Formula Klinis Botani</p>

          <div class="flex items-center gap-2 mt-2">
            <div class="flex text-amber-500">
              <span class="material-symbols-outlined text-sm fill-icon">star</span>
              <span class="material-symbols-outlined text-sm fill-icon">star</span>
              <span class="material-symbols-outlined text-sm fill-icon">star</span>
              <span class="material-symbols-outlined text-sm fill-icon">star</span>
              <span class="material-symbols-outlined text-sm fill-icon">star</span>
            </div>
            <span class="text-xs font-bold text-[#1c1c18]">${product.rating}</span>
            <span class="text-xs text-[#877276]">(${product.reviewsCount} ulasan)</span>
          </div>

          <div class="flex items-baseline gap-2.5 mt-3">
            <span class="font-headline text-2xl font-bold text-[#9d3c5e]">${formatRupiah(product.price)}</span>
            ${product.originalPrice ? `<span class="text-xs text-[#877276] line-through">${formatRupiah(product.originalPrice)}</span>` : ''}
            ${product.discountPercent ? `<span class="text-xs font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded">Hemat ${product.discountPercent}%</span>` : ''}
          </div>

          <p class="text-xs text-[#544246] leading-relaxed mt-3 border-t border-[#dac0c5]/30 pt-3">${product.description}</p>

          <div class="mt-3 bg-[#f7f3ed] p-3 rounded-xl border border-[#dac0c5]/30">
            <div class="text-[11px] font-bold text-[#3f665c] flex items-center gap-1.5 mb-1">
              <span class="material-symbols-outlined text-sm">science</span> Bahan Aktif Teruji
            </div>
            <div class="text-xs text-[#1c1c18]">${product.activeIngredients}</div>
          </div>
        </div>

        <div class="flex gap-3 pt-2">
          <button onclick="addToCart('${product.id}', 1); closeQuickView(); openCartDrawer();" class="flex-1 py-3 px-6 rounded-full bg-[#9d3c5e] hover:bg-[#85304e] text-white text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer">
            <span class="material-symbols-outlined text-base">shopping_bag</span>
            <span>Tambah ke Keranjang</span>
          </button>
          <a href="produk.html?id=${product.id}" class="py-3 px-5 rounded-full border border-[#9d3c5e] text-[#9d3c5e] hover:bg-[#fbf0f4] text-xs font-bold transition-colors flex items-center justify-center">
            Detail Lengkap
          </a>
        </div>
      </div>
    </div>
  `;

  backdrop.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeQuickView() {
  const backdrop = document.getElementById('quickview-modal-backdrop');
  if (backdrop) {
    backdrop.classList.remove('active');
    document.body.style.overflow = '';
  }
}

// Copy Coupon Code
function copyVoucherCode(code = 'KULITSEHAT') {
  navigator.clipboard?.writeText(code).then(() => {
    showToast(`✓ Kode promo "${code}" berhasil disalin!`, 'content_copy');
  }).catch(() => {
    showToast(`Gunakan kode promo: ${code}`, 'content_copy');
  });
}

// Global Event Listeners setup on document ready
document.addEventListener('DOMContentLoaded', () => {
  updateCartBadge();
  updateWishlistBadge();
  updateWishlistIconsInPage();

  // Close modals on Esc key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeCartDrawer();
      closeWishlistDrawer();
      closeQuickView();
    }
  });
});
