// payment.js

document.addEventListener('DOMContentLoaded', () => {
    loadCheckoutSummary();

    // Handle Form Submission
    const form = document.getElementById('checkout-form');
    if (form) {
        form.addEventListener('submit', handleOrderSubmission);
    }
});

function loadCheckoutSummary() {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || !user.id) {
        window.location.href = 'login.html';
        return;
    }

    const itemsList = document.getElementById('checkout-items-list');
    const subtotalEl = document.getElementById('checkout-subtotal');
    const totalEl = document.getElementById('checkout-total');

    try {
        let cartItemsInfo = JSON.parse(localStorage.getItem('cart_' + user.id)) || [];

        // Join with products from data.js
        const cartItems = cartItemsInfo.map(item => {
            const product = typeof products !== 'undefined' ? products.find(p => p.id == item.product_id) : null;
            if (product) {
                return { ...product, quantity: item.quantity };
            }
            return null;
        }).filter(i => i !== null);


        if (cartItems.length === 0) {
            itemsList.innerHTML = '<p>Your cart is empty.</p>';
            window.location.href = 'shop.html';
            return;
        }

        let subtotal = 0;
        let html = '';

        cartItems.forEach(item => {
            const itemTotal = item.price * item.quantity;
            subtotal += itemTotal;

            html += `
                <div class="checkout-item">
                    <img src="${item.image}" alt="${item.name}" onerror="this.src='https://via.placeholder.com/600x400?text=Product'">
                    <div class="checkout-item-details">
                        <span class="checkout-item-name">${item.name}</span>
                        <span class="checkout-item-meta">Qty: ${item.quantity}</span>
                    </div>
                    <span class="checkout-item-price">Rs. ${itemTotal}</span>
                </div>
            `;
        });

        itemsList.innerHTML = html;
        if (subtotalEl) subtotalEl.innerText = 'Rs. ' + subtotal.toFixed(2);
        if (totalEl) totalEl.innerText = 'Rs. ' + subtotal.toFixed(2);
    } catch (err) {
        console.error("Cart fetch error", err);
        itemsList.innerHTML = '<p>Error loading cart items.</p>';
    }
}

// Admin Page Navigation
function showSection(section) {
    document.querySelectorAll(".admin-page").forEach(page => {
        page.style.display = "none";
    });

    document.getElementById(section + "-page").style.display = "block";

    if (section === "payments") {
        loadAdminPayments();
    }
}

// Handle Order & Payment Submission
function handleOrderSubmission(e) {
    e.preventDefault();

    const btn = document.querySelector('.place-order-btn');
    const originalText = btn.innerText;

    // 1. Basic Validation
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const phone = document.getElementById('phone').value;
    const address = document.getElementById('address').value;
    const city = document.getElementById('city').value;
    const zip = document.getElementById('zip').value;

    let paymentMethod = 'none';
    const activePayment = document.querySelector('input[name="payment"]:checked');
    if (activePayment) paymentMethod = activePayment.value === 'upi' ? 'UPI / QR Code' : activePayment.value;

    const user = JSON.parse(localStorage.getItem('user'));
    // Allow guest checkout if no user is found
    const userId = user && user.id ? user.id : 'guest';

    const subtotalText = document.getElementById('checkout-subtotal');
    if (!subtotalText) return;
    const totalAmount = parseFloat(subtotalText.innerText.replace('Rs. ', ''));

    if (totalAmount <= 0 || isNaN(totalAmount)) {
        alert("Cannot place order with an empty cart.");
        return;
    }

    // Processing UI
    btn.disabled = true;
    btn.innerText = 'Formatting Order...';

    setTimeout(() => {
        // Fetch cart items to list in the message
        let cartItemsInfo = JSON.parse(localStorage.getItem('cart_' + userId)) || [];

        let orderItemsText = "";
        cartItemsInfo.forEach(item => {
            const product = typeof products !== 'undefined' ? products.find(p => p.id == item.product_id) : null;
            if (product) {
                orderItemsText += `▪ ${product.name} (Qty: ${item.quantity}) - Rs. ${product.price * item.quantity}\n`;
            }
        });

        // Construct WhatsApp Message
        const messageTitle = `*Welcome to Sri Anagha* 🛍️\n\n`;
        const customerDetails = `*Customer Details:*\nName: ${name}\nPhone: ${phone}\nEmail: ${email}\n\n*Delivery Address:*\n${address}, ${city} - ${zip}\n\n`;
        const orderDetails = `*Order Items:*\n${orderItemsText}\n`;
        const paymentDetails = `*Total Amount:* Rs. ${totalAmount.toFixed(2)}\n*Payment Method:* ${paymentMethod}\n`;

        const fullMessage = messageTitle + customerDetails + orderDetails + paymentDetails;

        // **IMPORTANT: Change this number to your actual Business WhatsApp Number starting with 91 (for India)**
        const whatsappNumber = "919063429957";

        const encodedMessage = encodeURIComponent(fullMessage);
        const whatsappURL = `https://wa.me/${whatsappNumber}?text=${encodedMessage}`;

        // Save order to localStorage for local "My Orders" and Admin history
        const orderId = 'ORD-' + Math.floor(100000 + Math.random() * 900000);
        const orderData = {
            order_id: orderId,
            user_id: userId,
            full_name: name,
            email: email,
            phone: phone,
            address: address,
            city: city,
            zip: zip,
            payment_method: paymentMethod,
            total_amount: totalAmount,
            status: 'Order Placed',
            created_at: new Date().toISOString()
        };
        let ordersTable = JSON.parse(localStorage.getItem('orders_table')) || [];
        ordersTable.push(orderData);
        localStorage.setItem('orders_table', JSON.stringify(ordersTable));

        // Create Payment representation for Admin
        const paymentData = {
            payment_id: 'PAY-' + Math.floor(100000 + Math.random() * 900000),
            order_id: orderId,
            user_id: userId,
            user_name: name,
            email: email,
            amount: totalAmount,
            payment_method: paymentMethod,
            payment_status: paymentMethod === 'cod' ? 'Pending' : 'Success',
            payment_date: new Date().toISOString()
        };

        let paymentsTable = JSON.parse(localStorage.getItem('payments_table')) || [];
        paymentsTable.push(paymentData);
        localStorage.setItem('payments_table', JSON.stringify(paymentsTable));

        // Clear Cart
        localStorage.removeItem('cart_' + userId);
        if (typeof updateCartCount === 'function') updateCartCount();

        // Send data to Google Sheets via Web App
        const sheetsData = {
            type: "order",
            order_id: orderId,
            full_name: name,
            phone: phone,
            email: email,
            address: address + ', ' + zip,
            city: city,
            payment_method: paymentMethod,
            total_amount: totalAmount,
            items_ordered: orderItemsText
        };

        fetch("https://script.google.com/macros/s/AKfycbzl5Xi2-IPSxHz-yvdrG0EQ8ZSAGCgbg4IqyFtRIH9r2LijYfLwRWvtcejaGpT_JzqmSg/exec", {
            method: "POST",
            mode: "no-cors",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(sheetsData)
        }).catch(err => console.error("Sheet Error:", err));

        // Redirect to WhatsApp
        window.open(whatsappURL, '_blank');

        // Populate Success Modal Data
        const modalOrderId = document.getElementById('modal-order-id');
        if (modalOrderId) modalOrderId.innerText = orderId;
        const modalName = document.getElementById('modal-customer-name');
        if (modalName) modalName.innerText = name;
        const modalPhone = document.getElementById('modal-customer-phone');
        if (modalPhone) modalPhone.innerText = phone;
        const modalAddress = document.getElementById('modal-customer-address');
        if (modalAddress) modalAddress.innerText = address + ', ' + city + ' - ' + zip;
        const modalPayment = document.getElementById('modal-payment-method');
        if (modalPayment) modalPayment.innerText = paymentMethod;
        const modalTotal = document.getElementById('modal-total-amount');
        if (modalTotal) modalTotal.innerText = 'Rs. ' + totalAmount.toFixed(2);

        // Show Success Modal
        const modal = document.getElementById('success-modal');
        if (modal) modal.style.display = 'flex';

        btn.disabled = false;
        btn.innerText = originalText;
    }, 800);
}

// Load Payments for Admin Panel
function loadAdminPayments() {
    let payments = JSON.parse(localStorage.getItem('payments_table')) || [];

    const tbody = document.getElementById('payments-table-body');
    if (!tbody) return;

    if (payments.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7">No payments found</td></tr>`;
        return;
    }

    tbody.innerHTML = payments.map(p => `
        <tr>
            <td>${p.payment_id}</td>
            <td>${p.order_id}</td>
            <td>${p.user_id}</td>
            <td>${p.amount}</td>
            <td>${p.payment_method}</td>
            <td>${p.payment_status}</td>
            <td>${new Date(p.payment_date).toLocaleString()}</td>
        </tr>
    `).join('');
}