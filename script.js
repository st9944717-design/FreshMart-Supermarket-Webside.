// ===== PRODUCT CATALOG =====
const PRODUCTS = [
  { id: 1, name: "Fresh Shimla Apples", category: "Fruits", price: 160, unit: "1 kg", emoji: "🍎", featured: true },
  { id: 2, name: "Organic Bananas", category: "Fruits", price: 60, unit: "1 dozen", emoji: "🍌", featured: false },
  { id: 3, name: "Farm Fresh Tomatoes", category: "Vegetables", price: 45, unit: "1 kg", emoji: "🍅", featured: true },
  { id: 4, name: "Green Broccoli", category: "Vegetables", price: 85, unit: "500 g", emoji: "🥦", featured: false },
  { id: 5, name: "Full Cream Milk", category: "Dairy", price: 66, unit: "1 litre", emoji: "🥛", featured: true },
  { id: 6, name: "Artisan Whole Wheat Bread", category: "Dairy", price: 50, unit: "1 pack (400g)", emoji: "🍞", featured: false },
  { id: 7, name: "Aged Basmati Rice", category: "Grains", price: 145, unit: "1 kg", emoji: "🍚", featured: true },
  { id: 8, name: "Chakki Fresh Atta", category: "Grains", price: 240, unit: "5 kg pack", emoji: "🌾", featured: false },
  { id: 9, name: "Salted Potato Chips", category: "Snacks", price: 40, unit: "1 pack (150g)", emoji: "🥔", featured: false },
  { id: 10, name: "Roasted Almonds", category: "Snacks", price: 320, unit: "250 g pack", emoji: "🥜", featured: true },
  { id: 11, name: "Fresh Orange Juice", category: "Beverages", price: 110, unit: "1 litre", emoji: "🧃", featured: true },
  { id: 12, name: "Assam Gold Tea", category: "Beverages", price: 185, unit: "500 g pack", emoji: "🍵", featured: false },
  { id: 13, name: "Dishwash Lemon Liquid", category: "Household", price: 135, unit: "750 ml", emoji: "🧴", featured: false },
  { id: 14, name: "Laundry Detergent Powder", category: "Household", price: 290, unit: "2 kg pack", emoji: "🧺", featured: true },
  { id: 15, name: "Aloe Vera Herbal Shampoo", category: "Personal Care", price: 210, unit: "340 ml", emoji: "🧼", featured: false },
  { id: 16, name: "Charcoal Whitening Toothpaste", category: "Personal Care", price: 95, unit: "150 g pack", emoji: "🪥", featured: true }
];

// ===== CART STORAGE HELPERS =====
function getCart() {
  return JSON.parse(localStorage.getItem("freshmart_cart")) || [];
}

function saveCart(cart) {
  localStorage.setItem("freshmart_cart", JSON.stringify(cart));
  updateCartBadge();
}

function updateCartBadge() {
  const cart = getCart();
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  document.querySelectorAll(".cart-count").forEach(el => {
    el.textContent = count;
  });
}

function showToast(msg) {
  let toast = document.getElementById("toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.style.display = "block";
  setTimeout(() => { toast.style.display = "none"; }, 2200);
}

// ===== ADD TO CART =====
function addToCart(productId) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) return;
  const cart = getCart();
  const existing = cart.find(item => item.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id: product.id, name: product.name, price: product.price, unit: product.unit, qty: 1 });
  }
  saveCart(cart);
  showToast(`Added "${product.name}" to cart!`);
}

// ===== RENDER PRODUCT CARDS =====
function renderProducts(containerId, list) {
  const container = document.getElementById(containerId);
  if (!container) return;
  if (list.length === 0) {
    container.innerHTML = `<p>No products found matching your selection.</p>`;
    return;
  }
  container.innerHTML = list.map(p => `
    <div class="card product-card">
      <div class="product-img">${p.emoji}</div>
      <div class="product-body">
        <div class="product-cat">${p.category}</div>
        <div class="product-title">${p.name}</div>
        <div class="product-unit">Unit: ${p.unit}</div>
        <div class="product-price">₹${p.price}</div>
        <button class="btn btn-primary" onclick="addToCart(${p.id})">Add to Cart</button>
      </div>
    </div>
  `).join("");
}

// ===== FILTER BY SEARCH OR CATEGORY =====
function setupSearch() {
  const form = document.getElementById("searchForm");
  if (!form) return;
  form.addEventListener("submit", e => {
    e.preventDefault();
    const query = document.getElementById("searchInput").value.trim().toLowerCase();
    window.location.href = `products.html?search=${encodeURIComponent(query)}`;
  });
}

// ===== RENDER CART PAGE =====
function renderCartTable() {
  const tbody = document.getElementById("cartTableBody");
  const totalEl = document.getElementById("cartGrandTotal");
  const subtotalEl = document.getElementById("cartSubtotal");
  if (!tbody) return;

  const cart = getCart();
  if (cart.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;">Your cart is empty. <a href="products.html" style="color:#1b8a3f;font-weight:700;">Shop now</a></td></tr>`;
    if (subtotalEl) subtotalEl.textContent = "₹0";
    if (totalEl) totalEl.textContent = "₹0";
    return;
  }

  let grandTotal = 0;
  tbody.innerHTML = cart.map((item, idx) => {
    const subtotal = item.price * item.qty;
    grandTotal += subtotal;
    return `
      <tr>
        <td><strong>${item.name}</strong><br><small style="color:#6b7280">${item.unit}</small></td>
        <td>₹${item.price}</td>
        <td>
          <input type="number" min="1" value="${item.qty}" class="qty-input"
            onchange="updateQty(${idx}, this.value)">
        </td>
        <td><strong>₹${subtotal}</strong></td>
        <td><button class="btn btn-danger" onclick="removeItem(${idx})">Remove</button></td>
      </tr>
    `;
  }).join("");

  const delivery = grandTotal >= 500 ? 0 : 40;
  if (subtotalEl) subtotalEl.textContent = `₹${grandTotal}`;
  const delEl = document.getElementById("cartDelivery");
  if (delEl) delEl.textContent = delivery === 0 ? "FREE" : `₹${delivery}`;
  if (totalEl) totalEl.textContent = `₹${grandTotal + delivery}`;
}

function updateQty(index, newQty) {
  const cart = getCart();
  cart[index].qty = Math.max(1, parseInt(newQty) || 1);
  saveCart(cart);
  renderCartTable();
}

function removeItem(index) {
  const cart = getCart();
  cart.splice(index, 1);
  saveCart(cart);
  renderCartTable();
}

// ===== RENDER CHECKOUT SUMMARY =====
function renderCheckoutSummary() {
  const listEl = document.getElementById("checkoutSummary");
  const totalEl = document.getElementById("checkoutTotal");
  if (!listEl) return;

  const cart = getCart();
  if (cart.length === 0) {
    listEl.innerHTML = `<p>No items in cart. Please add items before checking out.</p>`;
    if (totalEl) totalEl.textContent = "₹0";
    return;
  }
  let sum = 0;
  listEl.innerHTML = cart.map(item => {
    const sub = item.price * item.qty;
    sum += sub;
    return `<div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #e5e7eb;">
      <span>${item.name} × ${item.qty}</span><strong>₹${sub}</strong>
    </div>`;
  }).join("");
  const delivery = sum >= 500 ? 0 : 40;
  if (totalEl) totalEl.textContent = `₹${sum + delivery}`;
}

function handleCheckout(e) {
  e.preventDefault();
  const cart = getCart();
  if (cart.length === 0) {
    alert("Your cart is empty!");
    return;
  }
  const name = document.getElementById("custName").value;
  alert(`Demo Order Placed Successfully!\nThank you, ${name}. Your order will be delivered soon.`);
  localStorage.removeItem("freshmart_cart");
  updateCartBadge();
  window.location.href = "index.html";
}

function handleContactForm(e) {
  e.preventDefault();
  alert("Thank you for contacting FreshMart! Our support team will reply within 24 hours.");
  e.target.reset();
}

// ===== INIT =====
document.addEventListener("DOMContentLoaded", () => {
  updateCartBadge();
  setupSearch();

  // Home featured products
  renderProducts("featuredProductsGrid", PRODUCTS.filter(p => p.featured));

  // Products page with search & category filter
  if (document.getElementById("allProductsGrid")) {
    const params = new URLSearchParams(window.location.search);
    const search = (params.get("search") || "").toLowerCase();
    const cat = params.get("category") || "";
    let filtered = PRODUCTS;
    if (search) {
      filtered = filtered.filter(p => p.name.toLowerCase().includes(search) || p.category.toLowerCase().includes(search));
    }
    if (cat) {
      filtered = filtered.filter(p => p.category.toLowerCase() === cat.toLowerCase());
    }
    renderProducts("allProductsGrid", filtered);
  }

  renderCartTable();
  renderCheckoutSummary();
});