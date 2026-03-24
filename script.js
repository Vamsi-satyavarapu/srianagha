// ===============================
// Product Gallery Image Switcher
// ===============================
function changeImage(imageSrc, thumbnailElement) {
    const mainImage = document.getElementById('main-product-image');
    if (!mainImage) return;

    mainImage.style.opacity = '0';

    setTimeout(() => {
        mainImage.src = imageSrc;
        mainImage.style.opacity = '1';

        mainImage.onerror = function () {
            this.onerror = null;
            this.src = 'https://via.placeholder.com/600x400?text=Product+Image';
        };
    }, 200);

    // Active thumbnail highlight
    document.querySelectorAll('.thumbnail').forEach(thumb => {
        thumb.classList.remove('active');
    });

    if (thumbnailElement) {
        thumbnailElement.classList.add('active');
    }
}


// ===============================
// Quantity Selector
// ===============================
function increaseQuantity() {
    const quantityInput = document.getElementById('quantity');
    if (!quantityInput) return;

    let currentValue = parseInt(quantityInput.value) || 1;
    quantityInput.value = currentValue + 1;
}

function decreaseQuantity() {
    const quantityInput = document.getElementById('quantity');
    if (!quantityInput) return;

    let currentValue = parseInt(quantityInput.value) || 1;

    if (currentValue > 1) {
        quantityInput.value = currentValue - 1;
    }
}


// ===============================
// Variant Selection
// ===============================
document.addEventListener('DOMContentLoaded', () => {

    const variantGroups = document.querySelectorAll('.variants');

    variantGroups.forEach(group => {
        const buttons = group.querySelectorAll('.variant-btn');

        buttons.forEach(btn => {
            btn.addEventListener('click', function () {
                buttons.forEach(b => b.classList.remove('active'));
                this.classList.add('active');
            });
        });
    });

});


// ===============================
// Add To Cart (Local Storage)
// ===============================
function addToCart() {

    const btn = document.querySelector('.add-to-cart-btn');
    const quantityInput = document.getElementById('quantity');

    if (!btn || !quantityInput) return;

    const user = JSON.parse(localStorage.getItem('user'));
    const userId = (user && user.id) ? user.id : 'guest';

    const originalText = btn.innerHTML;
    const quantity = parseInt(quantityInput.value) || 1;

    btn.innerHTML = `<i class='bx bx-check'></i> Adding...`;

    // Assuming this is a static trial pack page - update if dynamic
    const product_id = 1; // You might want this to be dynamic based on the page later

    let cartItems = JSON.parse(localStorage.getItem('cart_' + userId)) || [];
    const existing = cartItems.find(i => i.product_id == product_id);
    if(existing) {
        existing.quantity += quantity;
    } else {
        cartItems.push({product_id: product_id, quantity: quantity});
    }
    localStorage.setItem('cart_' + userId, JSON.stringify(cartItems));

    setTimeout(() => {
        btn.innerHTML = originalText;
        window.location.href = 'cart.html';
    }, 300);
}


// ===============================
// Update Cart Count On Load
// ===============================
document.addEventListener('DOMContentLoaded', () => {

    const cartCountEl = document.querySelector('.cart-count');
    if (!cartCountEl) return;

    const user = JSON.parse(localStorage.getItem('user'));
    const userId = (user && user.id) ? user.id : 'guest';

    try {
        let cartItems = JSON.parse(localStorage.getItem('cart_' + userId)) || [];
        const count = cartItems.reduce((sum, item) => sum + parseInt(item.quantity), 0);
        cartCountEl.innerText = count;
    } catch (err) {
        console.error("Count Update Error", err);
    }
});


// ===============================
// Header Search Toggle
// ===============================
function toggleSearch() {

    const header = document.querySelector('.header');
    const toggleBtn = document.getElementById('search-toggle-btn');

    if (!header || !toggleBtn) return;

    const searchIcon = toggleBtn.querySelector('i');

    header.classList.toggle('search-mode');

    if (header.classList.contains('search-mode')) {
        searchIcon.classList.remove('bx-search');
        searchIcon.classList.add('bx-x');

        const searchInput = document.getElementById('search-input');
        if (searchInput) searchInput.focus();
    } else {
        searchIcon.classList.remove('bx-x');
        searchIcon.classList.add('bx-search');
    }
}


// ===============================
// Close Search on ESC
// ===============================
document.addEventListener('keydown', function (event) {
    if (event.key === "Escape") {
        const header = document.querySelector('.header');
        if (header && header.classList.contains('search-mode')) {
            toggleSearch();
        }
    }
});