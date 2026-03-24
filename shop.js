// ----------------------------
// SHOP.JS (Static Products Version)
// ----------------------------

// Initialize Shop
document.addEventListener('DOMContentLoaded', () => {
    // Setup filters
    setupFilters();

    // Check URL query for category (e.g., ?category=Traditional)
    const urlParams = new URLSearchParams(window.location.search);
    const categoryParam = urlParams.get('category');
    const searchParam = urlParams.get('search');

    if (categoryParam && categoryParam !== 'all') {
        const mapping = {
            'Traditional': 'cat-traditional',
            'Premium Delights': 'cat-premium',
            'Dry Fruit Specials': 'cat-dryfruits',
            'Chocolate Fusion': 'cat-chocolate',
            'Combo Packs': 'cat-festive'
        };
        const id = mapping[categoryParam];
        if (id) {
            const checkbox = document.getElementById(id);
            if (checkbox) {
                checkbox.checked = true;
            }
        }
    }
    
    filterProducts(); // Always filter on load to apply search/category param
    if (typeof updateCartCount === 'function') updateCartCount();
});

// ----------------------------
// FILTER SETUP
// ----------------------------
function setupFilters() {
    const inputs = document.querySelectorAll('.sidebar input[type="checkbox"], .sidebar input[type="range"]');
    inputs.forEach(input => {
        input.addEventListener('change', filterProducts);
        if (input.type === 'range') {
            input.addEventListener('input', updatePriceLabel);
        }
    });

    // Grid view switcher
    const gridBtns = document.querySelectorAll('.btn-view');
    const productsGrid = document.getElementById('products-grid');

    gridBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            gridBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            if(productsGrid) {
                productsGrid.classList.remove('grid-view-2', 'grid-view-3', 'grid-view-4');
                if (btn.id === 'grid-2') productsGrid.classList.add('grid-view-2');
                if (btn.id === 'grid-3') productsGrid.classList.add('grid-view-3');
            }
        });
    });
}

// ----------------------------
// PRICE SLIDER
// ----------------------------
function updatePriceLabel(e) {
    const val = e.target.value;
    const priceValue = document.getElementById('price-value');
    if (priceValue) priceValue.innerText = val;
}

// ----------------------------
// FILTER PRODUCTS
// ----------------------------
function filterProducts() {
    const catTraditional = document.getElementById('cat-traditional') ? document.getElementById('cat-traditional').checked : false;
    const catPremium = document.getElementById('cat-premium') ? document.getElementById('cat-premium').checked : false;
    const catDryFruits = document.getElementById('cat-dryfruits') ? document.getElementById('cat-dryfruits').checked : false;
    const catChocolate = document.getElementById('cat-chocolate') ? document.getElementById('cat-chocolate').checked : false;
    const catFestive = document.getElementById('cat-festive') ? document.getElementById('cat-festive').checked : false;

    const priceRange = document.getElementById('price-range') ? document.getElementById('price-range').value : 5000;
    const sweetenerJaggery = document.getElementById('sweetener-jaggery') ? document.getElementById('sweetener-jaggery').checked : false;
    const sweetenerSugar = document.getElementById('sweetener-sugar') ? document.getElementById('sweetener-sugar').checked : false;

    const urlParams = new URLSearchParams(window.location.search);
    const searchQuery = urlParams.get('search')?.toLowerCase() || '';

    const filtered = products.filter(product => {
        // Search filter
        let searchMatch = true;
        if (searchQuery) {
            const pName = (product.name || '').toLowerCase();
            const pCat = (product.category || '').toLowerCase();
            const pDesc = (product.description || '').toLowerCase();
            searchMatch = pName.includes(searchQuery) || pCat.includes(searchQuery) || pDesc.includes(searchQuery);
        }

        // Category filter (OR)
        let categoryMatch = !catTraditional && !catPremium && !catDryFruits && !catChocolate && !catFestive;
        if (!categoryMatch) {
            if (catTraditional && product.category === 'Traditional') categoryMatch = true;
            if (catPremium && product.category === 'Premium Delights') categoryMatch = true;
            if (catDryFruits && product.category === 'Dry Fruit Specials') categoryMatch = true;
            if (catChocolate && product.category === 'Chocolate Fusion') categoryMatch = true;
            if (catFestive && product.category === 'Combo Packs') categoryMatch = true;
        }

        // Price filter
        const priceMatch = product.price <= parseInt(priceRange);

        // Sweetener filter (OR)
        let sweetenerMatch = !sweetenerJaggery && !sweetenerSugar;
        if (!sweetenerMatch) {
            if (sweetenerJaggery && product.sweetener === 'Jaggery') sweetenerMatch = true;
            if (sweetenerSugar && product.sweetener === 'Sugar') sweetenerMatch = true;
        }

        return searchMatch && categoryMatch && priceMatch && sweetenerMatch;
    });

    renderProducts(filtered);

    const headerTitle = document.querySelector('.page-header h1');
    if (headerTitle) {
        if (searchQuery) {
            headerTitle.innerText = `Search Results for "${urlParams.get('search')}" (${filtered.length})`;
        } else {
            headerTitle.innerText = filtered.length === products.length ? 'All Products' : `Filtered Products (${filtered.length})`;
        }
    }
}

// ----------------------------
// RENDER PRODUCTS
// ----------------------------
function renderProducts(productList) {
    const grid = document.getElementById('products-grid');
    if(!grid) return;
    grid.innerHTML = ''; // Clear previous

    let wishlistIds = [];
    const user = JSON.parse(localStorage.getItem("user"));
    const userId = (user && user.id) ? user.id : 'guest';
    wishlistIds = JSON.parse(localStorage.getItem('wishlist_' + userId)) || [];

    productList.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';

        const isInWishlist = wishlistIds.some(id => id == product.id);
        const heartIconClass = isInWishlist ? 'bx bxs-heart' : 'bx bx-heart';
        const heartColor = isInWishlist ? 'color: #E53935;' : '';

        card.innerHTML = `
            <div class="card-image" onclick="goToProduct('${product.id}')" style="position: relative;">
                <button class="btn-wishlist" 
                        onclick="addToWishlistById('${product.id}', event)"
                        style="position: absolute; top: 10px; right: 10px; background: white; border: none; border-radius: 50%; width: 35px; height: 35px; display: flex; align-items: center; justify-content: center; cursor: pointer; box-shadow: 0 2px 5px rgba(0,0,0,0.1); z-index: 10;">
                    <i class='${heartIconClass}' style="font-size: 1.2rem; ${heartColor}"></i>
                </button>
                <span class="card-badge">${product.badge}</span>
                <img src="${product.image}" alt="${product.name}" onerror="this.src='https://via.placeholder.com/300x250?text=Product'">
            </div>
            <div class="card-details">
                <span class="card-category">${product.category}</span>
                <h3 class="card-title" onclick="goToProduct('${product.id}')">${product.name}</h3>
                <div class="card-rating">
                    ${getStarRating(product.rating)}
                    <span>(${product.reviews} reviews)</span>
                </div>
                <div class="card-price">
                    ₹${product.price} <span class="original">₹${product.originalPrice}</span>
                </div>
                <div class="card-actions">
                    <button class="btn-card btn-add-cart" onclick="addToCart('${product.id}')">
                        <i class='bx bx-cart-add'></i> Add
                    </button>
                    <button class="btn-card btn-buy-now" onclick="buyNow('${product.id}')">
                        Buy Now
                    </button>
                </div>
            </div>
        `;

        grid.appendChild(card);
    });
}

// ----------------------------
// WISHLIST HELPER
// ----------------------------
window.addToWishlistById = function (id, event) {
    if (event) event.stopPropagation();

    const user = JSON.parse(localStorage.getItem("user"));
    const userId = (user && user.id) ? user.id : 'guest';

    let targetIcon = null;
    if (event && event.currentTarget && event.currentTarget.querySelector('i')) {
        targetIcon = event.currentTarget.querySelector('i');
    } else if (event && event.target) {
        // Fallback for button child
        targetIcon = event.target.tagName === 'I' ? event.target : event.target.querySelector('i') || event.target;
    }

    const isAdding = !(targetIcon && targetIcon.classList.contains('bxs-heart'));

    let wishlistIds = JSON.parse(localStorage.getItem('wishlist_' + userId)) || [];

    if (isAdding) {
        if(!wishlistIds.includes(parseInt(id))) wishlistIds.push(parseInt(id));
        if(typeof showToast === 'function') showToast("Added to wishlist!", "success");
        if (targetIcon) {
            targetIcon.classList.remove('bx-heart');
            targetIcon.classList.add('bxs-heart');
            targetIcon.style.color = '#E53935';
        }
    } else {
        wishlistIds = wishlistIds.filter(i => i != id);
        if(typeof showToast === 'function') showToast("Removed from wishlist", "success");
        if (targetIcon) {
            targetIcon.classList.remove('bxs-heart');
            targetIcon.classList.add('bx-heart');
            targetIcon.style.color = '';
        }
    }

    localStorage.setItem('wishlist_' + userId, JSON.stringify(wishlistIds));
    if (typeof updateWishlistCount === 'function') updateWishlistCount();
}

// ----------------------------
// STAR RATING
// ----------------------------
function getStarRating(rating) {
    let stars = '';
    for (let i = 1; i <= 5; i++) {
        if (i <= rating) stars += "<i class='bx bxs-star'></i>";
        else if (i - 0.5 <= rating) stars += "<i class='bx bxs-star-half'></i>";
        else stars += "<i class='bx bx-star'></i>";
    }
    return stars;
}

// ----------------------------
// NAVIGATION
// ----------------------------
function goToProduct(id) {
    window.location.href = `product.html?id=${id}`;
}

// ----------------------------
// CART FUNCTIONS
// ----------------------------
function addToCart(id) {
    const user = JSON.parse(localStorage.getItem("user"));
    const userId = (user && user.id) ? user.id : 'guest';

    let cartItems = JSON.parse(localStorage.getItem('cart_' + userId)) || [];
    const existing = cartItems.find(i => i.product_id == id);
    if(existing) {
        existing.quantity += 1;
    } else {
        cartItems.push({product_id: parseInt(id), quantity: 1});
    }
    localStorage.setItem('cart_' + userId, JSON.stringify(cartItems));

    if(typeof showToast === 'function') showToast("Product added to cart!", "success");
    else alert("Product added to cart!");
    
    if (typeof updateCartCount === 'function') updateCartCount();
}

function buyNow(id) {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user || !user.id) {
        if(typeof showToast === 'function') showToast("Please login first to proceed with your order!", "warning");
        else alert("Please login first to proceed with your order!");
        window.location.href = "login.html";
        return;
    }
    addToCart(id);
    window.location.href = 'cart.html';
}

function updateCartCount() {
    const user = JSON.parse(localStorage.getItem("user"));
    const userId = (user && user.id) ? user.id : 'guest';
    const cartCountEl = document.querySelector('.cart-count');

    let cartItems = JSON.parse(localStorage.getItem('cart_' + userId)) || [];
    const count = cartItems.reduce((sum, item) => sum + parseInt(item.quantity), 0);
    if (cartCountEl) cartCountEl.innerText = count;
}