// ================= GLOBAL PRODUCT =================
let currentProduct = null;

// ================= LOAD PRODUCT =================
document.addEventListener('DOMContentLoaded', () => {

    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id');

    if (!productId) {
        window.location.href = 'shop.html';
        return;
    }

    try {
        console.log("Loading product ID:", productId);

        // Fetch from data.js products global array
        const product = products.find(p => p.id == productId);

        if (!product) {
            throw new Error("Product not found");
        }

        currentProduct = product;

        // ================= SET UI =================
        document.title = `${product.name} | ATPU`;

        document.getElementById('breadcrumb-product-name').textContent = product.name;
        document.getElementById('product-title').textContent = product.name;

        document.getElementById('product-description').textContent =
            product.description || "Authentic Atreyapuram Putharekulu.";

        document.getElementById('product-category').textContent =
            product.category || "Sweet";

        document.getElementById('product-price').textContent = `₹${product.price}`;

        const originalPrice = product.originalPrice || (product.price + 50);
        document.getElementById('product-original-price').textContent = `₹${originalPrice}`;

        const discount = Math.round(((originalPrice - product.price) / originalPrice) * 100);
        document.getElementById('product-discount').textContent = product.badge || `Save ${discount}%`;

        document.getElementById('product-reviews').textContent = `(${product.reviews || 12} Reviews)`;
        document.getElementById('product-rating-stars').innerHTML = getStarRating(product.rating || 4.5);

        document.getElementById('main-product-image').src = product.image;
        const thumb1 = document.getElementById('thumb-1');
        if(thumb1) thumb1.src = product.image;

        console.log("Product loaded successfully");

    } catch (error) {
        console.error("Error loading product:", error);
        const container = document.querySelector('.product-container');
        if(container) container.innerHTML = `<h2>Product not found</h2><a href="shop.html">Back to Shop</a>`;
    }
});


// ================= STAR RATING =================
function getStarRating(rating) {
    let stars = '';
    for (let i = 1; i <= 5; i++) {
        if (i <= rating) stars += "<i class='bx bxs-star'></i>";
        else if (i - 0.5 <= rating) stars += "<i class='bx bxs-star-half'></i>";
        else stars += "<i class='bx bx-star'></i>";
    }
    return stars;
}


// ================= QUANTITY =================
function increaseQuantity() {
    const input = document.getElementById('quantity');
    input.value = parseInt(input.value) + 1;
}

function decreaseQuantity() {
    const input = document.getElementById('quantity');
    if (parseInt(input.value) > 1) {
        input.value = parseInt(input.value) - 1;
    }
}


// ================= ADD TO CART =================
function addToCartCurrent() {

    console.log("Add to cart clicked");

    if (!currentProduct) {
        alert("Product not loaded yet");
        return;
    }

    const user = JSON.parse(localStorage.getItem("user"));
    const userId = (user && user.id) ? user.id : 'guest';

    const quantity = parseInt(document.getElementById('quantity').value) || 1;

    let cartItems = JSON.parse(localStorage.getItem('cart_' + userId)) || [];
    const existing = cartItems.find(i => i.product_id == currentProduct.id);
    
    if (existing) {
        existing.quantity += quantity;
    } else {
        cartItems.push({product_id: currentProduct.id, quantity: quantity});
    }
    
    localStorage.setItem('cart_' + userId, JSON.stringify(cartItems));

    if(typeof showToast === 'function') showToast("Product added to cart successfully!", "success");
    else alert("Product added to cart!");

    const btn = document.querySelector('.add-to-cart-btn');
    if(btn) {
        const originalText = btn.innerHTML;
        btn.innerHTML = `<i class='bx bx-check'></i> Added!`;
        btn.style.backgroundColor = '#4CAF50';
        setTimeout(() => {
            btn.innerHTML = originalText;
            btn.style.backgroundColor = '';
        }, 2000);
    }
    
    if (typeof updateCartCount === 'function') {
        updateCartCount();
    }
}


// ================= BUY NOW =================
function buyNowCurrent() {
    console.log("Buy now clicked");

    if (!currentProduct) {
        alert("Product not loaded yet");
        return;
    }

    const user = JSON.parse(localStorage.getItem("user"));
    if (!user || !user.id) {
        if(typeof showToast === 'function') showToast("Please login first to proceed with checkout!", "warning");
        else alert("Please login first to proceed with checkout!");
        window.location.href = "login.html";
        return;
    }

    const quantity = parseInt(document.getElementById('quantity').value) || 1;

    let cartItems = JSON.parse(localStorage.getItem('cart_' + user.id)) || [];
    const existing = cartItems.find(i => i.product_id == currentProduct.id);
    
    if (existing) {
        existing.quantity += quantity;
    } else {
        cartItems.push({product_id: currentProduct.id, quantity: quantity});
    }
    
    localStorage.setItem('cart_' + user.id, JSON.stringify(cartItems));

    window.location.href = "cart.html";
}
