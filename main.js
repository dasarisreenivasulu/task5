// ===== Theme =====
function applyStoredTheme() {
  const savedTheme = localStorage.getItem("zing_theme") || "dark";
  document.body.setAttribute("data-theme", savedTheme);
  const btn = document.getElementById("theme-toggle");
  if (btn) btn.textContent = savedTheme === "dark" ? "🌙" : "☀️";
}

function setupThemeToggle() {
  const btn = document.getElementById("theme-toggle");
  if (!btn) return;
  btn.addEventListener("click", () => {
    const current = document.body.getAttribute("data-theme") || "dark";
    const next = current === "dark" ? "light" : "dark";
    document.body.setAttribute("data-theme", next);
    localStorage.setItem("zing_theme", next);
    btn.textContent = next === "dark" ? "🌙" : "☀️";
  });
}

// ===== Navbar =====
function setupNavToggle() {
  const toggle = document.querySelector(".nav-toggle");
  const navLinks = document.querySelector(".nav-links");
  if (!toggle || !navLinks) return;
  toggle.addEventListener("click", () => {
    navLinks.classList.toggle("show");
  });
  navLinks.addEventListener("click", (e) => {
    if (e.target.tagName === "A") {
      navLinks.classList.remove("show");
    }
  });
}

// ===== Footer Year =====
function setCurrentYear() {
  const span = document.getElementById("year");
  if (span) span.textContent = new Date().getFullYear();
}

// ===== Cart Count in Navbar =====
function updateCartCount() {
  const countSpan = document.getElementById("cart-count");
  if (countSpan) {
    countSpan.textContent = getCartItemCount();
  }
}

// ===== Helper: Get URL query param =====
function getQueryParam(name) {
  const params = new URLSearchParams(window.location.search);
  return params.get(name);
}

// ===== Home Page (Featured Products) =====
function renderFeaturedProducts() {
  const container = document.getElementById("featured-products");
  if (!container || !products) return;
  const featured = products.slice(0, 3);
  container.innerHTML = "";
  featured.forEach((product) => {
    const card = createProductCard(product, true);
    container.appendChild(card);
  });
}

// ===== Product Card (Reusable) =====
function createProductCard(product, showQuickAdd = false) {
  const card = document.createElement("article");
  card.className = "product-card";

  const img = document.createElement("img");
  img.src = product.image;
  img.alt = product.name;
  img.loading = "lazy";
  card.appendChild(img);

  const body = document.createElement("div");
  body.className = "product-body";

  const name = document.createElement("h3");
  name.textContent = product.name;
  body.appendChild(name);

  const meta = document.createElement("p");
  meta.className = "product-meta-small";
  meta.textContent = `${product.category.toUpperCase()} · ⭐ ${product.rating}`;
  body.appendChild(meta);

  const price = document.createElement("div");
  price.className = "product-price";
  price.innerHTML = `₹${product.price.toLocaleString("en-IN")} <span>₹${product.oldPrice.toLocaleString(
    "en-IN"
  )}</span>`;
  body.appendChild(price);

  const actions = document.createElement("div");
  actions.style.display = "flex";
  actions.style.justifyContent = "space-between";
  actions.style.gap = "0.5rem";
  actions.style.marginTop = "0.8rem";

  const detailsBtn = document.createElement("a");
  detailsBtn.href = `product.html?id=${product.id}`;
  detailsBtn.className = "btn outline";
  detailsBtn.textContent = "Details";
  actions.appendChild(detailsBtn);

  if (showQuickAdd) {
    const addBtn = document.createElement("button");
    addBtn.className = "btn primary";
    addBtn.type = "button";
    addBtn.textContent = "Add to Cart";
    addBtn.addEventListener("click", () => {
      addToCart(product.id, 1);
      updateCartCount();
    });
    actions.appendChild(addBtn);
  }

  body.appendChild(actions);
  card.appendChild(body);

  return card;
}

// ===== Products Page Listing =====
function setupProductsPage() {
  const container = document.getElementById("products-list");
  if (!container || !products) return;

  const searchInput = document.getElementById("product-search");
  const filterSelect = document.getElementById("filter-category");
  const sortSelect = document.getElementById("sort-by");

  let currentSearch = "";
  let currentCategory = "all";
  let currentSort = "default";

  // If category from URL
  const urlCategory = getQueryParam("category");
  if (urlCategory && filterSelect) {
    filterSelect.value = urlCategory;
    currentCategory = urlCategory;
  }

  function applyFilters() {
    let list = [...products];

    // Category
    if (currentCategory !== "all") {
      list = list.filter((p) => p.category === currentCategory);
    }

    // Search
    if (currentSearch.trim() !== "") {
      const q = currentSearch.toLowerCase();
      list = list.filter((p) => p.name.toLowerCase().includes(q));
    }

    // Sorting
    if (currentSort === "price-asc") {
      list.sort((a, b) => a.price - b.price);
    } else if (currentSort === "price-desc") {
      list.sort((a, b) => b.price - a.price);
    } else if (currentSort === "name-asc") {
      list.sort((a, b) => a.name.localeCompare(b.name));
    }

    renderProductList(list);
  }

  function renderProductList(list) {
    container.innerHTML = "";
    if (list.length === 0) {
      const p = document.createElement("p");
      p.textContent = "No products found.";
      container.appendChild(p);
      return;
    }
    list.forEach((product) => {
      container.appendChild(createProductCard(product, true));
    });
  }

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      currentSearch = searchInput.value;
      applyFilters();
    });
  }

  if (filterSelect) {
    filterSelect.addEventListener("change", () => {
      currentCategory = filterSelect.value;
      applyFilters();
    });
  }

  if (sortSelect) {
    sortSelect.addEventListener("change", () => {
      currentSort = sortSelect.value;
      applyFilters();
    });
  }

  applyFilters();
}

// ===== Product Detail Page =====
function setupProductDetailPage() {
  const container = document.getElementById("product-detail");
  if (!container || !products) return;

  const id = getQueryParam("id");
  const product = getProductById(id);
  if (!product) {
    container.innerHTML = "<p>Product not found.</p>";
    return;
  }

  container.innerHTML = "";

  const img = document.createElement("img");
  img.src = product.image;
  img.alt = product.name;
  img.loading = "lazy";

  const info = document.createElement("div");

  const cat = document.createElement("p");
  cat.className = "product-category";
  cat.textContent = product.category.toUpperCase();

  const title = document.createElement("h1");
  title.textContent = product.name;

  const rating = document.createElement("p");
  rating.className = "product-meta-small";
  rating.textContent = `⭐ ${product.rating} · Best in ${product.category}`;

  const price = document.createElement("div");
  price.className = "product-price-big";
  price.innerHTML = `₹${product.price.toLocaleString(
    "en-IN"
  )} <span style="font-size:0.9rem;color:var(--text-muted);text-decoration:line-through;margin-left:0.4rem;">₹${product.oldPrice.toLocaleString(
    "en-IN"
  )}</span>`;

  const desc = document.createElement("p");
  desc.className = "product-description";
  desc.textContent = product.description;

  const qtyWrapper = document.createElement("div");
  qtyWrapper.className = "qty-control";

  const minusBtn = document.createElement("button");
  minusBtn.type = "button";
  minusBtn.textContent = "-";

  const plusBtn = document.createElement("button");
  plusBtn.type = "button";
  plusBtn.textContent = "+";

  const qtyLabel = document.createElement("span");
  qtyLabel.textContent = "1";

  qtyWrapper.appendChild(minusBtn);
  qtyWrapper.appendChild(qtyLabel);
  qtyWrapper.appendChild(plusBtn);

  let qty = 1;

  minusBtn.addEventListener("click", () => {
    if (qty > 1) {
      qty -= 1;
      qtyLabel.textContent = qty.toString();
    }
  });

  plusBtn.addEventListener("click", () => {
    qty += 1;
    qtyLabel.textContent = qty.toString();
  });

  const actions = document.createElement("div");
  actions.style.display = "flex";
  actions.style.gap = "0.75rem";
  actions.style.marginTop = "0.75rem";

  const addBtn = document.createElement("button");
  addBtn.type = "button";
  addBtn.className = "btn primary";
  addBtn.textContent = "Add to Cart";
  addBtn.addEventListener("click", () => {
    addToCart(product.id, qty);
    updateCartCount();
  });

  const buyBtn = document.createElement("a");
  buyBtn.className = "btn secondary";
  buyBtn.textContent = "Buy Now";
  buyBtn.href = "checkout.html";

  actions.appendChild(addBtn);
  actions.appendChild(buyBtn);

  info.appendChild(cat);
  info.appendChild(title);
  info.appendChild(rating);
  info.appendChild(price);
  info.appendChild(desc);
  info.appendChild(qtyWrapper);
  info.appendChild(actions);

  container.appendChild(img);
  container.appendChild(info);
}

// ===== Cart Page =====
function setupCartPage() {
  const container = document.getElementById("cart-container");
  if (!container) return;

  function renderCart() {
    const items = getCartItems();
    if (items.length === 0) {
      container.innerHTML =
        '<div class="cart-empty"><p>Your cart is empty.</p><a href="products.html" class="btn primary">Shop Now</a></div>';
      return;
    }

    const wrapper = document.createElement("div");
    wrapper.className = "cart-items";

    items.forEach((item) => {
      const product = getProductById(item.productId);
      if (!product) return;

      const row = document.createElement("div");
      row.className = "cart-item";

      const img = document.createElement("img");
      img.src = product.image;
      img.alt = product.name;

      const info = document.createElement("div");
      info.className = "cart-item-info";
      const title = document.createElement("h3");
      title.textContent = product.name;
      const meta = document.createElement("p");
      meta.textContent = product.category.toUpperCase();
      info.appendChild(title);
      info.appendChild(meta);

      const qtyDiv = document.createElement("div");
      qtyDiv.className = "cart-item-qty-control";

      const minusBtn = document.createElement("button");
      minusBtn.type = "button";
      minusBtn.textContent = "-";

      const qtySpan = document.createElement("span");
      qtySpan.textContent = item.quantity.toString();

      const plusBtn = document.createElement("button");
      plusBtn.type = "button";
      plusBtn.textContent = "+";

      minusBtn.addEventListener("click", () => {
        const newQty = item.quantity - 1;
        updateCartQuantity(item.productId, newQty);
        updateCartCount();
        renderCart();
      });

      plusBtn.addEventListener("click", () => {
        const newQty = item.quantity + 1;
        updateCartQuantity(item.productId, newQty);
        updateCartCount();
        renderCart();
      });

      qtyDiv.appendChild(minusBtn);
      qtyDiv.appendChild(qtySpan);
      qtyDiv.appendChild(plusBtn);

      const priceDiv = document.createElement("div");
      priceDiv.className = "cart-item-price";
      priceDiv.textContent = "₹" + (product.price * item.quantity).toLocaleString("en-IN");

      const removeBtn = document.createElement("button");
      removeBtn.className = "cart-remove-btn";
      removeBtn.type = "button";
      removeBtn.textContent = "Remove";
      removeBtn.addEventListener("click", () => {
        removeCartItem(item.productId);
        updateCartCount();
        renderCart();
      });

      row.appendChild(img);
      row.appendChild(info);
      row.appendChild(qtyDiv);
      row.appendChild(priceDiv);
      row.appendChild(removeBtn);

      wrapper.appendChild(row);
    });

    const summary = document.createElement("div");
    summary.className = "cart-summary";
    const totals = getCartTotals();
    const text = document.createElement("div");
    text.className = "cart-summary-text";
    text.innerHTML = `Items: <strong>${totals.itemCount}</strong> · Subtotal: <strong>₹${totals.subtotal.toLocaleString(
      "en-IN"
    )}</strong>`;

    const actions = document.createElement("div");
    const checkoutBtn = document.createElement("a");
    checkoutBtn.href = "checkout.html";
    checkoutBtn.className = "btn primary";
    checkoutBtn.textContent = "Proceed to Checkout";

    const clearBtn = document.createElement("button");
    clearBtn.type = "button";
    clearBtn.className = "btn outline";
    clearBtn.textContent = "Clear Cart";
    clearBtn.addEventListener("click", () => {
      clearCart();
      updateCartCount();
      renderCart();
    });

    actions.appendChild(clearBtn);
    actions.appendChild(checkoutBtn);

    summary.appendChild(text);
    summary.appendChild(actions);

    container.innerHTML = "";
    container.appendChild(wrapper);
    container.appendChild(summary);
  }

  renderCart();
}

// ===== Checkout Page =====
function setupCheckoutPage() {
  const summaryContainer = document.getElementById("checkout-summary");
  const form = document.getElementById("checkout-form");
  const status = document.getElementById("checkout-status");
  if (!summaryContainer || !form) return;

  // Render summary
  const items = getCartItems();
  const totals = getCartTotals();
  summaryContainer.innerHTML = "";

  if (items.length === 0) {
    summaryContainer.innerHTML =
      '<p>Your cart is empty. <a href="products.html">Shop products</a>.</p>';
  } else {
    items.forEach((item) => {
      const product = getProductById(item.productId);
      if (!product) return;
      const row = document.createElement("div");
      row.className = "checkout-summary-item";
      row.innerHTML = `<span>${product.name} × ${item.quantity}</span><span>₹${(
        product.price * item.quantity
      ).toLocaleString("en-IN")}</span>`;
      summaryContainer.appendChild(row);
    });

    const totalRow = document.createElement("div");
    totalRow.className = "checkout-summary-total";
    totalRow.innerHTML = `<span>Total</span><span>₹${totals.subtotal.toLocaleString(
      "en-IN"
    )}</span>`;
    summaryContainer.appendChild(totalRow);
  }

  function setError(field, message) {
    const small = form.querySelector(`.error-msg[data-for="${field}"]`);
    if (small) small.textContent = message || "";
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let valid = true;
    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const address = form.address.value.trim();
    const city = form.city.value.trim();
    const zip = form.zip.value.trim();

    setError("name", "");
    setError("email", "");
    setError("address", "");
    setError("city", "");
    setError("zip", "");
    if (status) status.textContent = "";

    if (name.length < 2) {
      setError("name", "Please enter your full name.");
      valid = false;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
      setError("email", "Please enter a valid email.");
      valid = false;
    }

    if (address.length < 5) {
      setError("address", "Please enter full address.");
      valid = false;
    }

    if (city.length < 2) {
      setError("city", "Please enter your city.");
      valid = false;
    }

    if (zip.length < 4) {
      setError("zip", "Please enter a valid ZIP code.");
      valid = false;
    }

    if (!valid) return;

    if (items.length === 0) {
      if (status) status.textContent = "Your cart is empty. Add items before checkout.";
      return;
    }

    // Simulated order success
    clearCart();
    updateCartCount();
    form.reset();
    if (status) status.textContent = "Order placed successfully! (Demo front-end only)";
    summaryContainer.innerHTML =
      "<p>Thank you for shopping at ZingShop. Your order summary will appear here in a real app.</p>";
  });
}

// ===== Init =====
document.addEventListener("DOMContentLoaded", () => {
  applyStoredTheme();
  setupThemeToggle();
  setupNavToggle();
  setCurrentYear();
  updateCartCount();

  const page = document.body.getAttribute("data-page");

  if (page === "home") {
    renderFeaturedProducts();
  } else if (page === "products") {
    setupProductsPage();
  } else if (page === "product") {
    setupProductDetailPage();
  } else if (page === "cart") {
    setupCartPage();
  } else if (page === "checkout") {
    setupCheckoutPage();
  }
});
