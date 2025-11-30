// Simple cart system using localStorage

const CART_KEY = "zingshop_cart";

function getCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function addToCart(productId, quantity = 1) {
  const cart = getCart();
  const existing = cart.find((item) => item.productId === productId);
  if (existing) {
    existing.quantity += quantity;
  } else {
    cart.push({ productId, quantity });
  }
  saveCart(cart);
}

function updateCartQuantity(productId, quantity) {
  const cart = getCart();
  const item = cart.find((i) => i.productId === productId);
  if (!item) return;
  item.quantity = quantity;
  if (item.quantity <= 0) {
    removeCartItem(productId);
  } else {
    saveCart(cart);
  }
}

function removeCartItem(productId) {
  let cart = getCart();
  cart = cart.filter((i) => i.productId !== productId);
  saveCart(cart);
}

function clearCart() {
  saveCart([]);
}

function getCartItems() {
  return getCart();
}

function getCartItemCount() {
  const cart = getCart();
  return cart.reduce((sum, item) => sum + item.quantity, 0);
}

function getCartTotals() {
  const cart = getCart();
  let subtotal = 0;
  let itemCount = 0;

  cart.forEach((item) => {
    const product = getProductById(item.productId);
    if (!product) return;
    subtotal += product.price * item.quantity;
    itemCount += item.quantity;
  });

  return { subtotal, itemCount };
}
