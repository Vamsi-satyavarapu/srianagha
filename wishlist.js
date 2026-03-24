// Wishlist Logic

document.addEventListener('DOMContentLoaded', () => {
    if (typeof updateCartCount === 'function') {
        updateCartCount();
    }
    renderWishlist();
});

function getWishlistItems() {
    const user = JSON.parse(localStorage.getItem('user'));
    const userId = (user && user.id) ? user.id : 'guest';
    
    let wishlistIds = JSON.parse(localStorage.getItem('wishlist_' + userId)) || [];
    
    // Join with products from data.js
    let wishlistItems = wishlistIds.map(id => {
        return products.find(p => p.id == id);
    }).filter(p => p);
    
    return wishlistItems;
}

function removeFromWishlist(product_id) {
    const user = JSON.parse(localStorage.getItem('user'));
    const userId = (user && user.id) ? user.id : 'guest';

    let wishlistIds = JSON.parse(localStorage.getItem('wishlist_' + userId)) || [];
    wishlistIds = wishlistIds.filter(id => id != product_id);
    localStorage.setItem('wishlist_' + userId, JSON.stringify(wishlistIds));
    
    renderWishlist(); 
}

function renderWishlist() {
    const grid = document.getElementById('wishlist-grid');
    if (!grid) return; 

    const user = JSON.parse(localStorage.getItem('user'));
    const userId = (user && user.id) ? user.id : 'guest';

    const wishlist = getWishlistItems();
    grid.innerHTML = '';

    if (wishlist.length === 0) {
        grid.innerHTML = `
            <div class="empty-state">
                <i class='bx bx-heart'></i>
                <p>Your wishlist is empty.</p>
                <a href="shop.html" class="btn-primary" style="padding: 10px 20px; background: var(--primary-color); color: white; border-radius: 6px; text-decoration: none;">Start Shopping</a>
            </div>
        `;
        return;
    }

    wishlist.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';

        const imgUrl = product.image ? product.image : 'https://via.placeholder.com/300x250?text=Product';
        const price = parseFloat(product.price).toFixed(2);

        card.innerHTML = `
            <div class="card-image" style="position: relative;">
                <button class="btn-remove-wishlist" onclick="removeFromWishlist('${product.id}')" title="Remove" style="z-index: 10;">
                    <i class='bx bxs-trash'></i>
                </button>
                <span class="card-badge">${product.badge || 'Sale'}</span>
                <img src="${imgUrl}" alt="${product.name}" onerror="this.src='https://via.placeholder.com/300x250?text=Product'">
            </div>
            <div class="card-details">
                <span class="card-category">${product.category || 'Sweet'}</span>
                <h3 class="card-title">${product.name}</h3>
                <div class="card-price">
                    ₹${price}
                </div>
                
                <div class="card-actions">
                    <button class="btn-card btn-add-cart" onclick="addToCartFromWishlist('${product.id}')">
                        <i class='bx bx-cart-add'></i> Add to Cart
                    </button>
                </div>
            </div>
        `;

        grid.appendChild(card);
    });
}

function addToCartFromWishlist(id) {
    const user = JSON.parse(localStorage.getItem('user'));
    const userId = (user && user.id) ? user.id : 'guest';

    let cartItems = JSON.parse(localStorage.getItem('cart_' + userId)) || [];
    const existing = cartItems.find(i => i.product_id == id);
    if(existing) {
        existing.quantity += 1;
    } else {
        cartItems.push({product_id: id, quantity: 1});
    }
    localStorage.setItem('cart_' + userId, JSON.stringify(cartItems));

    if (typeof showToast === 'function') {
        showToast("Added to cart!", "success");
    } else {
        alert("Added to cart!");
    }
    
    if (typeof updateCartCount === 'function') {
        updateCartCount();
    }
}
