document.addEventListener('DOMContentLoaded', () => {

    const user = JSON.parse(localStorage.getItem("user"));
    const userId = (user && user.id) ? user.id : 'guest';

    loadCart(userId);
});


/* ================= LOAD CART ================= */

function loadCart(user_id) {

    const cartList = document.getElementById('cart-items-list');
    const subtotalEl = document.getElementById('summary-subtotal');
    const totalEl = document.getElementById('summary-total');
    const cartCountEl = document.querySelector('.cart-count');

    let cartItemsInfo = JSON.parse(localStorage.getItem('cart_' + user_id)) || [];

    // Join with products from data.js
    const detailedCartItems = cartItemsInfo.map(item => {
        const product = products.find(p => p.id == item.product_id);
        if (product) {
            return { ...product, quantity: item.quantity };
        }
        return null;
    }).filter(i => i !== null);

    cartList.innerHTML = "";

    if (detailedCartItems.length === 0) {

        cartList.innerHTML = `
            <div class="empty-cart-message">
                <p>Your cart is currently empty.</p>
                <a href="shop.html" class="btn-secondary">Continue Shopping</a>
            </div>
        `;

        if(subtotalEl) subtotalEl.innerText = 'Rs. 0.00';
        if(totalEl) totalEl.innerText = 'Rs. 0.00';
        if (cartCountEl) cartCountEl.innerText = 0;

        return;
    }

    let subtotal = 0;
    let totalCount = 0;

    detailedCartItems.forEach(item => {

        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;
        totalCount += parseInt(item.quantity);

        const row = `
            <div class="cart-item-row">
                <div class="col-product">
                    <div class="product-info">
                        <img src="${item.image}" width="80" alt="product">
                        <div class="product-details">
                            <h3>${item.name}</h3>
                            <button class="remove-btn" onclick="removeItem('${user_id}', '${item.id}')">
                                Remove
                            </button>
                        </div>
                    </div>
                </div>

                <div class="col-price item-price">
                    Rs. ${item.price}
                </div>

                <div class="col-quantity item-quantity">
                    <input type="number" 
                           value="${item.quantity}" 
                           min="1"
                           style="width: 60px; text-align: center; padding: 5px; border-radius: 4px; border: 1px solid #ccc;"
                           onchange="updateQuantity('${user_id}', '${item.id}', this.value)">
                </div>

                <div class="col-total item-total">
                    Rs. ${itemTotal.toFixed(2)}
                </div>
            </div>
        `;

        cartList.innerHTML += row;
    });

    if(subtotalEl) subtotalEl.innerText = 'Rs. ' + subtotal.toFixed(2);
    if(totalEl) totalEl.innerText = 'Rs. ' + subtotal.toFixed(2);

    if (cartCountEl) cartCountEl.innerText = totalCount;
    if (typeof updateCartCount === 'function') updateCartCount();
}


/* ================= UPDATE QUANTITY ================= */

function updateQuantity(user_id, product_id, quantity) {
    let cartItems = JSON.parse(localStorage.getItem('cart_' + user_id)) || [];
    const item = cartItems.find(i => i.product_id == product_id);
    if (item) {
        item.quantity = parseInt(quantity);
    }
    localStorage.setItem('cart_' + user_id, JSON.stringify(cartItems));
    loadCart(user_id);
}


/* ================= REMOVE ITEM ================= */

function removeItem(user_id, product_id) {
    let cartItems = JSON.parse(localStorage.getItem('cart_' + user_id)) || [];
    cartItems = cartItems.filter(i => i.product_id != product_id);
    localStorage.setItem('cart_' + user_id, JSON.stringify(cartItems));
    loadCart(user_id);
}

/* ================= CHECKOUT ================= */

function proceedToCheckout() {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user || !user.id) {
        alert("Please login first to proceed with checkout.");
        window.location.href = "login.html";
    } else {
        window.location.href = "payment.html";
    }
}