// ============ NEXCART MAIN JS ============
let visibleCount = 8;
let activeCategory = 'all';
let activePriceFilter = 'all';
let activeSortMode = 'default';
let searchQuery = '';

// Colour map per category for fallback card background
const CAT_COLORS = {
  electronics: ['#0d1b2a','#4fc3f7'],
  fashion:     ['#0d47a1','#bbdefb'],
  home:        ['#263238','#cfd8dc'],
  sports:      ['#1b5e20','#a5d6a7'],
  beauty:      ['#880e4f','#f8bbd0'],
  books:       ['#bf360c','#ffe0b2'],
  grocery:     ['#1b5e20','#dcedc8'],
};

function renderStars(rating) {
  const full  = Math.floor(rating);
  const half  = (rating % 1) >= 0.5 ? 1 : 0;
  const empty = 5 - full - half;
  return '<i class="fas fa-star"></i>'.repeat(full)
       + (half ? '<i class="fas fa-star-half-alt"></i>' : '')
       + '<i class="far fa-star"></i>'.repeat(empty);
}

function fmtReviews(n) {
  if (n >= 1000) return (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace('.0','') + 'k';
  return n.toString();
}

function fmtPrice(n) { return '₹' + n.toLocaleString('en-IN'); }
function calcDisc(orig, now) { return Math.round((orig - now) / orig * 100); }

// Generate a mini SVG data-URI for the product image — guaranteed to render
function makeProductSVG(p) {
  const cols = CAT_COLORS[p.category] || ['#1a1a2e','#febd69'];
  const bg = cols[0], ac = cols[1];
  const letter = p.name[0].toUpperCase();
  const brand  = p.brand.substring(0,10);
  const line1  = p.name.length > 20 ? p.name.substring(0,18) + '…' : p.name;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 200" width="300" height="200">
    <defs>
      <linearGradient id="g" x1="0%25" y1="0%25" x2="100%25" y2="100%25">
        <stop offset="0%25" style="stop-color:${bg}"/>
        <stop offset="100%25" style="stop-color:${bg}cc"/>
      </linearGradient>
    </defs>
    <rect width="300" height="200" fill="url(%23g)"/>
    <circle cx="250" cy="40" r="60" fill="${ac}" fill-opacity="0.08"/>
    <circle cx="50" cy="170" r="70" fill="${ac}" fill-opacity="0.06"/>
    <circle cx="150" cy="90" r="55" fill="${ac}" fill-opacity="0.13"/>
    <circle cx="150" cy="90" r="40" fill="${ac}" fill-opacity="0.18"/>
    <text x="150" y="104" font-family="Arial Black,Arial,sans-serif" font-size="48"
          font-weight="900" fill="${ac}" fill-opacity="0.85" text-anchor="middle">${letter}</text>
    <rect x="0" y="148" width="300" height="52" fill="${bg}ee"/>
    <text x="150" y="168" font-family="Arial,sans-serif" font-size="12" font-weight="700"
          fill="${ac}" fill-opacity="0.6" text-anchor="middle">${brand.toUpperCase()}</text>
    <text x="150" y="186" font-family="Arial Black,Arial,sans-serif" font-size="13"
          font-weight="900" fill="${ac}" fill-opacity="0.9" text-anchor="middle">${line1}</text>
  </svg>`;
  return 'data:image/svg+xml,' + svg.replace(/\n\s*/g, ' ');
}

function productCardHTML(p) {
  const disc = calcDisc(p.originalPrice, p.price);
  const wc   = isWishlisted(p.id) ? 'wishlisted' : '';
  const imgSrc = p.img;  

  return `
  <div class="col-6 col-md-4 col-lg-3"
       data-category="${p.category}" data-id="${p.id}">
    <div class="product-card">

      ${p.badge ? `<span class="product-badge ${p.badgeType}">${p.badge}</span>` : ''}

      <button class="wish-btn ${wc}" data-id="${p.id}"
              onclick="toggleWishlist(${p.id})">
        <i class="fas fa-heart"></i>
      </button>

      <!-- IMAGE — inline SVG data URI, always visible -->
      <div class="product-img-wrap">
        <img src="${imgSrc}" alt="${p.name}" />
      </div>

      <div class="product-body">
        <p class="product-brand">${p.brand}</p>
        <p class="product-name">${p.name}</p>
        <p class="product-desc">${p.description}</p>

        <!-- ★ STARS + RATING VALUE + REVIEW COUNT -->
        <div class="star-row">
          <span class="rating-val">${p.rating} ★</span>
          <span class="stars">${renderStars(p.rating)}</span>
          <span class="rating-count">(${fmtReviews(p.reviews)})</span>
        </div>

        <!-- PRICE ROW -->
        <div class="price-row">
          <span class="price-now">${fmtPrice(p.price)}</span>
          <span class="price-was">${fmtPrice(p.originalPrice)}</span>
          <span class="price-off">${disc}% off</span>
        </div>

        <!-- BUTTONS -->
        <div class="product-actions">
          <button class="btn-cart" onclick="addToCart(${p.id})">
            <i class="fas fa-cart-plus me-1"></i>Add to Cart
          </button>
          <button class="btn-buy" onclick="buyNow(${p.id})">Buy Now</button>
        </div>
      </div>

    </div>
  </div>`;
}

function getFiltered() {
  let list = [...ALL_PRODUCTS];
  if (activeCategory !== 'all') list = list.filter(p => p.category === activeCategory);
  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    list = list.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q));
  }
  if (activePriceFilter !== 'all') {
    const [mn, mx] = activePriceFilter.split('-').map(Number);
    list = list.filter(p => p.price >= mn && p.price <= mx);
  }
  if (activeSortMode === 'priceLow')  list.sort((a,b) => a.price - b.price);
  if (activeSortMode === 'priceHigh') list.sort((a,b) => b.price - a.price);
  if (activeSortMode === 'rating')    list.sort((a,b) => b.rating - a.rating);
  if (activeSortMode === 'reviews')   list.sort((a,b) => b.reviews - a.reviews);
  return list;
}

function renderProducts() {
  const grid  = document.getElementById('prodGrid');
  const noRes = document.getElementById('noResults');
  if (!grid) return;
  const list = getFiltered();
  const show = list.slice(0, visibleCount);
  if (list.length === 0) {
    grid.innerHTML = ''; noRes.classList.remove('d-none');
  } else {
    noRes.classList.add('d-none');
    grid.innerHTML = show.map(productCardHTML).join('');
  }
  const btn = document.querySelector('.load-more-btn');
  if (btn) btn.style.display = visibleCount >= list.length ? 'none' : 'inline-block';
}

function loadMore()  { visibleCount += 8; renderProducts(); }

function filterCategory(cat, el) {
  activeCategory = cat; visibleCount = 8; renderProducts();
  document.querySelectorAll('.cat-link').forEach(a => a.classList.remove('active'));
  if (el) el.classList.add('active');
}

function sortProducts() {
  const s = document.getElementById('sortSel');
  if (s) activeSortMode = s.value;
  renderProducts();
}

function applyPriceFilter() {
  const s = document.getElementById('priceSel');
  if (s) activePriceFilter = s.value;
  renderProducts();
}

function doSearch() {
  const inp = document.getElementById('searchInp');
  if (inp) searchQuery = inp.value;
  activeCategory = 'all'; visibleCount = 8; renderProducts();
  document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
}

function buyNow(id) { addToCart(id); window.location.href = 'pages/cart.html'; }

document.addEventListener('DOMContentLoaded', () => {
  const inp = document.getElementById('searchInp');
  if (inp) inp.addEventListener('keydown', e => { if (e.key === 'Enter') doSearch(); });
  renderProducts();
});
