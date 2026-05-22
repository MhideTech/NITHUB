// import './style.css'

// Sample product data from JSONPlaceholder API
let allProducts = []
let filteredProducts = []
let selectedCategory = 'all'

const API_URL = 'https://fakestoreapi.com/products'

const DOM = {
  grid: document.getElementById('products-grid'),
  searchInput: document.getElementById('search-input'),
  errorMessage: document.getElementById('error-message'),
  noResults: document.getElementById('no-results'),
  productCount: document.getElementById('product-count'),
  menuToggle: document.getElementById('menu-toggle'),
  sidebar: document.querySelector('.sidebar'),
  navItems: document.querySelectorAll('.nav-item')
}

// Fetch products from API
async function fetchProducts() {
  try {
    DOM.grid.innerHTML = '<div class="loading">Loading products...</div>'
    DOM.errorMessage.style.display = 'none'

    const response = await fetch(API_URL)
    if (!response.ok) throw new Error('Failed to fetch products')

    const products = await response.json()
    console.log(products)
    allProducts = products.map(product => ({
      id: product.id,
      title: product.title,
      price: product.price,
      category: product.category,
      description: product.description,
      rating: (Math.random() * 2 + 3).toFixed(1),
      stock: Math.floor(Math.random() * 100)
    }))

    filteredProducts = allProducts
    renderProducts(filteredProducts)
    updateProductCount()
  } catch (error) {
    DOM.errorMessage.textContent = `Error loading products: ${error.message}`
    DOM.errorMessage.style.display = 'block'
    DOM.grid.innerHTML = ''
  }
}

// Render products to grid
function renderProducts(products) {
  if (products.length === 0) {
    DOM.grid.innerHTML = ''
    DOM.noResults.style.display = 'block'
    return
  }

  DOM.noResults.style.display = 'none'
  DOM.grid.innerHTML = products.map(product => createProductCard(product)).join('')
}

// Create product card HTML
function createProductCard(product) {
  const stockStatus = getStockStatus(product.stock)
  const emoji = getCategoryEmoji(product.category)

  return `
    <div class="product-card">
      <div class="product-image">${emoji}</div>
      <div class="product-body">
        <span class="product-category">${product.category}</span>
        <h3 class="product-title">${escapeHtml(product.title)}</h3>
        <p class="product-description">${escapeHtml(product.description.substring(0, 80))}...</p>
        <div class="product-meta">
          <div class="product-rating">
            <span>★</span>
            <span>${product.rating}</span>
          </div>
          <span class="product-stock ${stockStatus.class}">${stockStatus.text}</span>
        </div>
        <div class="product-footer">
          <div class="product-price">$${product.price.toFixed(2)}</div>
          <button class="btn-primary" onclick="alert('Added to cart: ${escapeHtml(product.title)}')">Buy</button>
        </div>
      </div>
    </div>
  `
}

// Get stock status badge
function getStockStatus(stock) {
  if (stock === 0) return { text: 'Out of Stock', class: 'out-of-stock' }
  if (stock < 20) return { text: 'Low Stock', class: 'low-stock' }
  return { text: 'In Stock', class: 'in-stock' }
}

// Get category emoji
function getCategoryEmoji(category) {
  const emojis = {
    'electronics': '⚡',
    'jewelery': '💎',
    "men's clothing": '👔',
    "women's clothing": '👗'
  }
  return emojis[category.toLowerCase()] || '📦'
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
  const div = document.createElement('div')
  div.textContent = text
  return div.innerHTML
}

// Filter products by search and category
function filterProducts() {
  const searchTerm = DOM.searchInput.value.toLowerCase()

  filteredProducts = allProducts.filter(product => {
    const matchesSearch =
      product.title.toLowerCase().includes(searchTerm) ||
      product.category.toLowerCase().includes(searchTerm) ||
      product.description.toLowerCase().includes(searchTerm) ||
      product.price.toString().includes(searchTerm)

    const matchesCategory = selectedCategory === 'all' || product.category.toLowerCase() === selectedCategory

    return matchesSearch && matchesCategory
  })

  renderProducts(filteredProducts)
  updateProductCount()
}

// Update product count
function updateProductCount() {
  DOM.productCount.textContent = `${filteredProducts.length} product${filteredProducts.length !== 1 ? 's' : ''}`
}

// Handle search input
DOM.searchInput.addEventListener('input', filterProducts)

// Handle category filtering
DOM.navItems.forEach(item => {
  item.addEventListener('click', e => {
    e.preventDefault()
    DOM.navItems.forEach(nav => nav.classList.remove('active'))
    item.classList.add('active')
    selectedCategory = item.dataset.category
    filterProducts()
    closeSidebar()
  })
})

// Mobile menu toggle
function closeSidebar() {
  if (window.innerWidth <= 768) {
    DOM.sidebar.classList.remove('active')
  }
}

DOM.menuToggle.addEventListener('click', () => {
  DOM.sidebar.classList.toggle('active')
})

// Close sidebar on outside click
document.addEventListener('click', e => {
  if (!e.target.closest('.sidebar') && !e.target.closest('.btn-menu')) {
    DOM.sidebar.classList.remove('active')
  }
})

// Initialize
fetchProducts()
