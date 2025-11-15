
/**
 * DigitalHub - Option 5: Multi-page Digital Products Store
 * - index.html -> product listing + filters + cart + hero stats
 * - library.html -> purchased items, download license files, filter by type
 * - affiliate.html -> affiliate code, referral link, referral stats
 *
 * All state is stored in localStorage to simulate a database.
 */

const PRODUCTS = [
  {
    id: "p1",
    title: "Launch a SaaS in 90 Days",
    type: "ebook",
    license: "single",
    price: 19,
    description: "A practical e-book for developers building and launching their first SaaS MVP.",
    icon: "📘"
  },
  {
    id: "p2",
    title: "DevPortfolio Pro Template",
    type: "template",
    license: "multi",
    price: 15,
    description: "A colorful, responsive portfolio template for indie developers and designers.",
    icon: "🎨"
  },
  {
    id: "p3",
    title: "Clean Code Snippets Pack",
    type: "software",
    license: "single",
    price: 25,
    description: "Reusable React components and utilities for your next dashboard project.",
    icon: "💻"
  },
  {
    id: "p4",
    title: "Abstract Gradients Pack",
    type: "photo",
    license: "multi",
    price: 10,
    description: "High‑resolution gradient backgrounds for landing pages and social posts.",
    icon: "🖼️"
  },
  {
    id: "p5",
    title: "Indie Hacker Productivity Kit",
    type: "ebook",
    license: "single",
    price: 12,
    description: "Notion templates and short guides to organise your solo dev life.",
    icon: "✅"
  }
];

const STORAGE_KEYS = {
  USERS: "digitalhub_users",
  CURRENT_USER: "digitalhub_current_user",
  CART: "digitalhub_cart"
};

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}

function saveJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

let users = loadJSON(STORAGE_KEYS.USERS, []);
let currentUser = loadJSON(STORAGE_KEYS.CURRENT_USER, null);
let cart = loadJSON(STORAGE_KEYS.CART, []);

// DOM helpers
function $(selector) {
  return document.querySelector(selector);
}
function $all(selector) {
  return Array.from(document.querySelectorAll(selector));
}

// Toast
let toastTimeout = null;
function showToast(message) {
  const toast = $("#toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.remove("hidden");
  toast.classList.add("show");
  if (toastTimeout) clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => toast.classList.add("hidden"), 200);
  }, 2200);
}

// User helpers
function findUserByEmail(email) {
  return users.find((u) => u.email.toLowerCase() === email.toLowerCase());
}

function generateAffiliateCode(email) {
  const base = email.split("@")[0].replace(/[^a-zA-Z0-9]/g, "").slice(0, 6) || "user";
  const random = Math.floor(Math.random() * 900 + 100);
  return base + random;
}

function generateLicenseKey(productId, email) {
  const raw = `${productId}|${email}|${Date.now()}`;
  let hash = 0;
  for (let i = 0; i < raw.length; i++) {
    hash = (hash * 31 + raw.charCodeAt(i)) & 0xffffffff;
  }
  return "LIC-" + Math.abs(hash).toString(16).toUpperCase();
}

// Render user UI (header)
function renderUserUI() {
  const userLabel = $("#current-user-label");
  const btnLogin = $("#btn-login-show");
  const btnLogout = $("#btn-logout");

  if (!userLabel || !btnLogin || !btnLogout) return;

  if (currentUser) {
    userLabel.textContent = `Signed in as ${currentUser.name}`;
    btnLogin.classList.add("hidden");
    btnLogout.classList.remove("hidden");
  } else {
    userLabel.textContent = "";
    btnLogin.classList.remove("hidden");
    btnLogout.classList.add("hidden");
  }
}

// Cart
function renderCart() {
  const cartItemsEl = $("#cart-items");
  const cartTotalEl = $("#cart-total");
  const cartCountEl = $("#cart-count");

  if (cartCountEl) {
    cartCountEl.textContent = cart.length.toString();
  }

  if (!cartItemsEl || !cartTotalEl) return;

  cartItemsEl.innerHTML = "";
  if (!cart.length) {
    cartItemsEl.innerHTML = '<p class="muted small">Your cart is empty. Add a product from the home page.</p>';
  } else {
    cart.forEach((id) => {
      const p = PRODUCTS.find((x) => x.id === id);
      if (!p) return;
      const row = document.createElement("div");
      row.className = "cart-item";
      row.innerHTML = `
        <div>
          <div class="cart-item-title">${p.title}</div>
          <div class="cart-item-meta">${p.type} • ${p.license} license</div>
        </div>
        <div>
          <div>$${p.price.toFixed(2)}</div>
          <button class="text-button" data-remove="${p.id}">Remove</button>
        </div>
      `;
      cartItemsEl.appendChild(row);
    });
  }

  const total = cart.reduce((sum, id) => {
    const p = PRODUCTS.find((x) => x.id === id);
    return p ? sum + p.price : sum;
  }, 0);
  cartTotalEl.textContent = total.toFixed(2);
}

function addToCart(productId) {
  cart.push(productId);
  saveJSON(STORAGE_KEYS.CART, cart);
  renderCart();
  showToast("Added to cart");
}

function removeFromCart(productId) {
  cart = cart.filter((id) => id !== productId);
  saveJSON(STORAGE_KEYS.CART, cart);
  renderCart();
  showToast("Removed from cart");
}

function handleCheckout() {
  const msgEl = $("#cart-message");
  if (msgEl) msgEl.textContent = "";

  if (!currentUser) {
    if (msgEl) msgEl.textContent = "Please login or register before checking out.";
    showToast("Login required for checkout");
    openAuthModal();
    return;
  }
  if (!cart.length) {
    if (msgEl) msgEl.textContent = "Your cart is empty.";
    return;
  }

  if (!currentUser.library) currentUser.library = [];

  cart.forEach((id) => {
    const product = PRODUCTS.find((p) => p.id === id);
    if (!product) return;
    const alreadyOwned = currentUser.library.some((entry) => entry.productId === id);
    if (alreadyOwned) return;
    const licenseKey = generateLicenseKey(id, currentUser.email);
    currentUser.library.push({ productId: id, licenseKey });
  });

  cart = [];
  saveJSON(STORAGE_KEYS.CART, cart);
  saveJSON(STORAGE_KEYS.CURRENT_USER, currentUser);
  users = users.map((u) => (u.email === currentUser.email ? currentUser : u));
  saveJSON(STORAGE_KEYS.USERS, users);

  renderCart();
  if (msgEl) msgEl.textContent = "Checkout complete! Items added to your digital library.";

  showToast("Checkout complete – library updated");
}

// Auth modal
function openAuthModal() {
  const modal = $("#auth-modal");
  if (!modal) return;
  modal.classList.remove("hidden");
}

function closeAuthModal() {
  const modal = $("#auth-modal");
  if (!modal) return;
  modal.classList.add("hidden");
  const loginMsg = $("#login-message");
  const regMsg = $("#register-message");
  if (loginMsg) loginMsg.textContent = "";
  if (regMsg) regMsg.textContent = "";
}

// Auth handlers
function handleRegistration(e) {
  e.preventDefault();
  const name = $("#register-name").value.trim();
  const email = $("#register-email").value.trim();
  const password = $("#register-password").value.trim();
  const refCode = $("#register-ref").value.trim();
  const msg = $("#register-message");

  if (!name || !email || !password) {
    msg.textContent = "All fields are required.";
    return;
  }
  if (findUserByEmail(email)) {
    msg.textContent = "User with this email already exists.";
    return;
  }

  const affiliateCode = generateAffiliateCode(email);
  const newUser = {
    name,
    email,
    password,
    library: [],
    affiliateCode,
    referrals: 0
  };

  if (refCode) {
    const refUser = users.find((u) => u.affiliateCode === refCode);
    if (refUser) {
      refUser.referrals = (refUser.referrals || 0) + 1;
    }
  }

  users.push(newUser);
  saveJSON(STORAGE_KEYS.USERS, users);

  currentUser = newUser;
  saveJSON(STORAGE_KEYS.CURRENT_USER, currentUser);

  msg.textContent = "Registration successful! You are now logged in.";
  renderUserUI();
  renderAffiliateSection();
  renderLibrarySection();
  updateHeroStats();
  showToast("Account created");
}

function handleLogin(e) {
  e.preventDefault();
  const email = $("#login-email").value.trim();
  const password = $("#login-password").value.trim();
  const msg = $("#login-message");

  const user = findUserByEmail(email);
  if (!user || user.password !== password) {
    msg.textContent = "Invalid email or password.";
    return;
  }
  currentUser = user;
  saveJSON(STORAGE_KEYS.CURRENT_USER, currentUser);
  msg.textContent = "Login successful.";
  renderUserUI();
  renderAffiliateSection();
  renderLibrarySection();
  updateHeroStats();
  showToast("Logged in");
}

function handleLogout() {
  currentUser = null;
  localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  renderUserUI();
  renderAffiliateSection();
  renderLibrarySection();
  updateHeroStats();
  showToast("Logged out");
}

// Tabs
function setupTabs() {
  const tabButtons = $all(".tab-button");
  const tabs = $all(".tab");
  if (!tabButtons.length) return;

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.tab;
      tabButtons.forEach((b) => b.classList.remove("active"));
      tabs.forEach((t) => t.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById(target).classList.add("active");
    });
  });
}

// Products page
function renderProductsPage() {
  const grid = $("#products-grid");
  if (!grid) return;

  const filterCategory = $("#filter-category");
  const filterLicense = $("#filter-license");
  const searchInput = $("#search-input");

  function applyFilters() {
    const category = filterCategory.value;
    const license = filterLicense.value;
    const q = searchInput.value.trim().toLowerCase();

    const filtered = PRODUCTS.filter((p) => {
      const catMatch = category === "all" || p.type === category;
      const licMatch = license === "all" || p.license === license;
      const searchMatch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      return catMatch && licMatch && searchMatch;
    });

    grid.innerHTML = "";
    if (!filtered.length) {
      grid.innerHTML = '<p class="muted small">No products match your filters.</p>';
      return;
    }

    filtered.forEach((p) => {
      const card = document.createElement("article");
      card.className = "card";
      card.innerHTML = `
        <div class="product-icon">${p.icon}</div>
        <div class="product-title">${p.title}</div>
        <div class="product-meta">
          <span class="badge blue">${p.type}</span>
          <span class="badge orange">${p.license} license</span>
        </div>
        <p class="product-description">${p.description}</p>
        <div class="product-footer">
          <span class="price-tag">$${p.price.toFixed(2)}</span>
          <button class="primary-btn" data-add="${p.id}">Add to cart</button>
        </div>
      `;
      grid.appendChild(card);
    });
  }

  filterCategory.addEventListener("change", applyFilters);
  filterLicense.addEventListener("change", applyFilters);
  searchInput.addEventListener("input", applyFilters);

  grid.addEventListener("click", (e) => {
    const id = e.target.getAttribute("data-add");
    if (id) addToCart(id);
  });

  const ctaBrowse = $("#cta-browse");
  if (ctaBrowse) {
    ctaBrowse.addEventListener("click", () => {
      document.getElementById("products-section").scrollIntoView({ behavior: "smooth" });
    });
  }

  const ctaSignup = $("#cta-signup");
  if (ctaSignup) {
    ctaSignup.addEventListener("click", () => {
      openAuthModal();
    });
  }

  applyFilters();
}

// Library page
function renderLibrarySection() {
  const list = $("#library-list");
  const empty = $("#library-empty");
  const filterType = $("#library-filter-type");

  if (!list || !empty) return;

  function redraw() {
    list.innerHTML = "";

    if (!currentUser || !currentUser.library || !currentUser.library.length) {
      empty.classList.remove("hidden");
      return;
    }
    empty.classList.add("hidden");

    const selectedType = filterType ? filterType.value : "all";

    const entries = currentUser.library
      .map((entry) => {
        const p = PRODUCTS.find((prod) => prod.id === entry.productId);
        if (!p) return null;
        return { product: p, licenseKey: entry.licenseKey };
      })
      .filter(Boolean)
      .filter(({ product }) => selectedType === "all" || product.type === selectedType);

    if (!entries.length) {
      list.innerHTML = '<p class="muted small">No items match this filter.</p>';
      return;
    }

    entries.forEach(({ product, licenseKey }) => {
      const card = document.createElement("article");
      card.className = "card";
      card.innerHTML = `
        <div class="product-icon">${product.icon}</div>
        <div class="product-title">${product.title}</div>
        <div class="product-meta">
          <span class="badge blue">${product.type}</span>
          <span class="badge orange">${product.license} license</span>
          <span class="badge green">Owned</span>
        </div>
        <p class="product-description">${product.description}</p>
        <p class="product-description">
          License key: <span class="badge green">${licenseKey}</span>
        </p>
        <div class="product-footer">
          <button class="primary-btn" data-download="${product.id}">Download license</button>
          <button class="text-button" data-copy="${product.id}">Copy key</button>
        </div>
      `;
      list.appendChild(card);
    });
  }

  if (filterType) {
    filterType.addEventListener("change", redraw);
  }

  list.addEventListener("click", (e) => {
    const downloadId = e.target.getAttribute("data-download");
    const copyId = e.target.getAttribute("data-copy");
    if (downloadId) {
      downloadLicenseFile(downloadId);
    } else if (copyId) {
      copyLicenseKey(copyId);
    }
  });

  redraw();
}

function downloadLicenseFile(productId) {
  if (!currentUser || !currentUser.library) return;
  const entry = currentUser.library.find((x) => x.productId === productId);
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!entry || !product) return;

  const content =
    `Thank you for purchasing "${product.title}".\n\n` +
    `License key: ${entry.licenseKey}\n\n` +
    `This is a demo digital license file generated in the browser.`;

  const blob = new Blob([content], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${product.id}-license.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);

  showToast("License file downloaded");
}

function copyLicenseKey(productId) {
  if (!currentUser || !currentUser.library) return;
  const entry = currentUser.library.find((x) => x.productId === productId);
  if (!entry) return;
  navigator.clipboard.writeText(entry.licenseKey).then(
    () => showToast("License key copied"),
    () => showToast("Unable to copy license key")
  );
}

// Affiliate page
function renderAffiliateSection() {
  const codeEl = $("#affiliate-code");
  const linkEl = $("#affiliate-link");
  const countEl = $("#referral-count");
  const earningsEl = $("#referral-earnings");

  if (!codeEl) return;

  if (!currentUser) {
    codeEl.textContent = "Login required";
    if (linkEl) linkEl.value = "";
    if (countEl) countEl.textContent = "0";
    if (earningsEl) earningsEl.textContent = "0";
    return;
  }

  codeEl.textContent = currentUser.affiliateCode;
  if (countEl) countEl.textContent = (currentUser.referrals || 0).toString();
  if (earningsEl) {
    const earnings = (currentUser.referrals || 0) * 3; // demo: $3 per referral
    earningsEl.textContent = earnings.toFixed(2);
  }

  if (linkEl) {
    const url = new URL(window.location.href);
    url.searchParams.set("ref", currentUser.affiliateCode);
    linkEl.value = url.toString();
  }
}

// Hero stats
function updateHeroStats() {
  const libCountEl = $("#hero-library-count");
  const licCountEl = $("#hero-license-count");
  if (!libCountEl || !licCountEl) return;

  const count = currentUser && currentUser.library ? currentUser.library.length : 0;
  libCountEl.textContent = count.toString();
  licCountEl.textContent = count.toString();
}

// Referral from URL
function applyReferralFromURL() {
  const params = new URLSearchParams(window.location.search);
  const ref = params.get("ref");
  if (!ref) return;
  const input = $("#register-ref");
  if (input && !input.value) {
    input.value = ref;
  }
}

// Init
function init() {
  const page = document.body.dataset.page;

  renderUserUI();
  renderCart();
  renderAffiliateSection();
  renderLibrarySection();
  updateHeroStats();

  const btnCart = $("#btn-cart");
  const cartPanel = $("#cart-panel");
  const cartClose = $("#cart-close");
  const btnCheckout = $("#btn-checkout");
  if (btnCart && cartPanel && cartClose) {
    btnCart.addEventListener("click", () => {
      cartPanel.classList.remove("hidden");
      cartPanel.classList.add("open");
    });
    cartClose.addEventListener("click", () => {
      cartPanel.classList.remove("open");
      setTimeout(() => cartPanel.classList.add("hidden"), 200);
    });
  }
  if (btnCheckout) {
    btnCheckout.addEventListener("click", handleCheckout);
  }

  const btnLogin = $("#btn-login-show");
  const btnLogout = $("#btn-logout");
  const authClose = $("#auth-close");
  if (btnLogin) btnLogin.addEventListener("click", openAuthModal);
  if (btnLogout) btnLogout.addEventListener("click", handleLogout);
  if (authClose) authClose.addEventListener("click", closeAuthModal);

  const loginForm = $("#login-form");
  const registerForm = $("#register-form");
  if (loginForm) loginForm.addEventListener("submit", handleLogin);
  if (registerForm) registerForm.addEventListener("submit", handleRegistration);

  const cartItemsEl = $("#cart-items");
  if (cartItemsEl) {
    cartItemsEl.addEventListener("click", (e) => {
      const id = e.target.getAttribute("data-remove");
      if (id) removeFromCart(id);
    });
  }

  const btnCopyLink = $("#btn-copy-link");
  if (btnCopyLink) {
    btnCopyLink.addEventListener("click", () => {
      const linkEl = $("#affiliate-link");
      if (linkEl && linkEl.value) {
        navigator.clipboard.writeText(linkEl.value).then(
          () => showToast("Referral link copied"),
          () => showToast("Unable to copy link")
        );
      }
    });
  }

  setupTabs();
  applyReferralFromURL();

  if (page === "home") {
    renderProductsPage();
  }
}

document.addEventListener("DOMContentLoaded", init);
