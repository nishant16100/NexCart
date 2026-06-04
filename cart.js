// ============ NEXCART CART & WISHLIST ============
function getCart()     { return JSON.parse(localStorage.getItem('nc_cart') || '[]'); }
function saveCart(c)   { localStorage.setItem('nc_cart', JSON.stringify(c)); updateCartBadge(); }
function getWishlist() { return JSON.parse(localStorage.getItem('nc_wish') || '[]'); }
function saveWishlist(w){ localStorage.setItem('nc_wish', JSON.stringify(w)); }

function addToCart(id, qty=1) {
  const p = (window.ALL_PRODUCTS||[]).find(x => x.id === id);
  if (!p) return;
  const cart = getCart();
  const ex = cart.find(x => x.id === id);
  if (ex) ex.qty += qty; else cart.push({...p, qty});
  saveCart(cart);
  showToast(`"${p.name.substring(0,26)}…" added to cart! 🛒`);
}
function removeFromCart(id) { saveCart(getCart().filter(x => x.id !== id)); }
function updateQty(id, delta) {
  const cart = getCart();
  const item = cart.find(x => x.id === id);
  if (item) { item.qty = Math.max(1, item.qty + delta); saveCart(cart); }
  if (typeof renderCart === 'function') renderCart();
}
function getCartTotal() { return getCart().reduce((s,i) => s + i.price * i.qty, 0); }
function getCartCount() { return getCart().reduce((s,i) => s + i.qty, 0); }
function updateCartBadge() {
  document.querySelectorAll('#cartCount').forEach(el => el.textContent = getCartCount());
}
function toggleWishlist(id) {
  let w = getWishlist();
  const idx = w.indexOf(id);
  if (idx === -1) { w.push(id); showToast('Added to Wishlist ❤️'); }
  else            { w.splice(idx,1); showToast('Removed from Wishlist'); }
  saveWishlist(w);
  document.querySelectorAll(`.wish-btn[data-id="${id}"]`)
    .forEach(b => b.classList.toggle('wishlisted', idx === -1));
}
function isWishlisted(id) { return getWishlist().includes(id); }
function showToast(msg) {
  const el = document.getElementById('cartToast');
  const ml = document.getElementById('toastMsg');
  if (!el || !ml) return;
  ml.textContent = msg;
  new bootstrap.Toast(el, {delay:2500}).show();
}
document.addEventListener('DOMContentLoaded', updateCartBadge);