// ================================
// ADMIN PANEL LOGIC
// ================================

let editingProductId = null;
let adminProducts = [];

// ================================
// ON PAGE LOAD
// ================================
document.addEventListener('DOMContentLoaded', () => {
    verifyAdmin();
    setupFormListener();
    showSection("dashboard");
});

// ================================
// VERIFY ADMIN LOGIN
// ================================
function verifyAdmin() {
    const isAdmin = localStorage.getItem('isAdmin') === 'true';
    const token = localStorage.getItem('adminToken');
    if (!isAdmin || !token) {
        alert('Unauthorized access. Redirecting to login...');
        window.location.href = 'login.html';
        return;
    }

    // Initialize admin products if not exists
    if(!localStorage.getItem("adminProducts") && typeof products !== "undefined") {
        localStorage.setItem("adminProducts", JSON.stringify(products));
    }

    // Fetch all data
    fetchProducts();
    fetchUsers();
    fetchOrders();
    loadAdminPayments();
}

// ================================
// LOGOUT
// ================================
function logout() {
    localStorage.removeItem('user');
    localStorage.removeItem('isAdmin');
    localStorage.removeItem('adminToken');
    window.location.href = "login.html";
}

// ================================
// TAB SWITCHING
// ================================
function showSection(section) {
    const pages = document.querySelectorAll(".admin-page");
    pages.forEach(page => page.style.display = "none");

    const activePage = document.getElementById(section + "-page");
    if (activePage) activePage.style.display = "block";

    if(section === "payments") {
        loadAdminPayments();
    }
}

// ================================
// FORM LISTENER
// ================================
function setupFormListener() {
    const form = document.querySelector(".admin-form");
    if (form) {
        form.addEventListener('submit', handleAddProduct);
    }
}

// ================================
// ================================
// PRODUCTS SECTION
// ================================
function fetchProducts() {
    const tbody = document.getElementById('admin-product-list');
    const countSpan = document.getElementById('total-products-count');

    if (!tbody) return;

    try {
        adminProducts = JSON.parse(localStorage.getItem('adminProducts')) || [];
        renderProducts();
    } catch (err) {
        console.error("Error fetching products:", err);
        tbody.innerHTML = `<tr><td colspan="5" style="color:red;text-align:center;">Failed to load products</td></tr>`;
        if (countSpan) countSpan.textContent = 0;
    }
}

function renderProducts() {
    const tbody = document.getElementById('admin-product-list');
    const countSpan = document.getElementById('total-products-count');
    if (!tbody) return;

    tbody.innerHTML = '';
    if (countSpan) countSpan.textContent = adminProducts.length;

    if (adminProducts.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;">No products found</td></tr>`;
        return;
    }

    adminProducts.forEach(product => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>
                <img src="${product.image}" class="admin-product-img" onerror="this.src='https://via.placeholder.com/50'" style="width:50px;height:50px;object-fit:cover;border-radius:4px;">
            </td>
            <td><strong>${product.name}</strong></td>
            <td>${product.category}</td>
            <td style="font-weight:bold;color:green;">₹${product.price}</td>
            <td>
                <div class="action-buttons">
                    <button class="edit-btn" onclick="editProduct(${product.id})">Edit</button>
                    <button class="delete-btn" onclick="deleteProduct(${product.id})">Delete</button>
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function handleAddProduct(e) {
    e.preventDefault();
    const form = e.target;

    const nameStr = document.getElementById('product-name').value;
    const catStr = document.getElementById('product-category').value;
    const priceStr = document.getElementById('product-price').value;
    const origPriceStr = document.getElementById('product-original-price').value;
    const imageStr = document.getElementById('product-image').value;
    const badgeStr = document.getElementById('product-badge').value;
    const descStr = document.getElementById('product-description').value;

    const productData = {
        name: nameStr,
        category: catStr,
        sweetener: 'Jaggery',
        price: parseFloat(priceStr),
        original_price: parseFloat(origPriceStr) || (parseFloat(priceStr) + 50),
        image: imageStr,
        badge: badgeStr,
        description: descStr,
        rating: 5.0,
        reviews: 0
    };

    try {
        if (editingProductId) {
            productData.id = editingProductId;
            const index = adminProducts.findIndex(p => p.id === editingProductId);
            if (index !== -1) adminProducts[index] = productData;
        } else {
            productData.id = Date.now();
            adminProducts.push(productData);
        }

        localStorage.setItem("adminProducts", JSON.stringify(adminProducts));

        alert(editingProductId ? "Product updated!" : "Product added!");
        form.reset();
        editingProductId = null;
        fetchProducts();
    } catch (err) {
        console.error("Error saving product:", err);
        alert("Local storage error. Check console.");
    }
}

function editProduct(productId) {
    const product = adminProducts.find(p => p.id === productId);
    if (!product) return;

    document.getElementById("product-name").value = product.name || '';
    document.getElementById("product-category").value = product.category || '';
    document.getElementById("product-price").value = product.price || '';
    document.getElementById("product-original-price").value = product.original_price || '';
    document.getElementById("product-image").value = product.image || '';
    document.getElementById("product-badge").value = product.badge || '';
    document.getElementById("product-description").value = product.description || '';

    editingProductId = productId;
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function deleteProduct(productId) {
    if (!confirm("Are you sure you want to delete this product?")) return;

    try {
        adminProducts = adminProducts.filter(p => p.id !== productId);
        localStorage.setItem("adminProducts", JSON.stringify(adminProducts));
        
        alert("Product deleted!");
        fetchProducts();
    } catch (err) {
        console.error("Error deleting product:", err);
        alert("Local storage error. Check console.");
    }
}

// ================================
// USERS SECTION
// ================================
function fetchUsers() {
    const tbody = document.getElementById("admin-users-list");
    const countSpan = document.getElementById("total-users-count");

    if (!tbody) return;

    try {
        let users = JSON.parse(localStorage.getItem('users_table')) || [];
        renderUsersList(users);
    } catch (err) {
        console.error("Error fetching users:", err);
        tbody.innerHTML = `<tr><td colspan="4" style="color:red;text-align:center;">Failed to load users</td></tr>`;
        if (countSpan) countSpan.textContent = 0;
    }
}

function renderUsersList(users) {
    const tbody = document.getElementById("admin-users-list");
    const countSpan = document.getElementById("total-users-count");
    if (!tbody) return;

    tbody.innerHTML = '';
    if (countSpan) countSpan.textContent = users.length;

    if (!users.length) {
        tbody.innerHTML = `<tr><td colspan="4" style="text-align:center;">No users found</td></tr>`;
        return;
    }

    users.forEach(user => {
        const tr = document.createElement("tr");
        const loginTime = user.last_login ? new Date(user.last_login).toLocaleString() : "Never";
        tr.innerHTML = `
            <td>${user.name}</td>
            <td>${user.email}</td>
            <td>${user.role}</td>
            <td>${loginTime}</td>
        `;
        tbody.appendChild(tr);
    });
}

// ================================
// ORDERS SECTION
// ================================
function fetchOrders() {
    const tbody = document.getElementById('admin-orders-list');
    if (!tbody) return;

    try {
        let orders = JSON.parse(localStorage.getItem('orders_table')) || [];
        // Sort newest first
        orders.sort((a,b) => new Date(b.created_at) - new Date(a.created_at));
        renderOrdersList(orders);
    } catch (err) {
        console.error("Error fetching orders:", err);
        tbody.innerHTML = `<tr><td colspan="4" style="color:red;text-align:center;">Failed to load orders</td></tr>`;
    }
}

function renderOrdersList(orders) {
    const tbody = document.getElementById('admin-orders-list');
    if (!tbody) return;

    tbody.innerHTML = '';
    orders.forEach(order => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>#${order.order_id}</strong></td>
            <td>
                <div><b>${order.full_name}</b></div>
                <div style="font-size:0.85em;color:#555;">${order.email} | ${order.phone}</div>
                <div style="font-size:0.85em;color:#777;margin-top:5px;">${order.address}, ${order.city} - ${order.zip}</div>
            </td>
            <td style="font-weight:bold;color:green;">
                ₹${order.total_amount}
                <div style="font-size:0.8em;color:#555;">Payment: ${order.payment_method}</div>
            </td>
            <td>
                <select onchange="updateStatus('${order.order_id}', this.value)">
                    <option ${order.status==="Order Placed"?"selected":""}>Order Placed</option>
                    <option ${order.status==="Packing"?"selected":""}>Packing</option>
                    <option ${order.status==="Out for Delivery"?"selected":""}>Out for Delivery</option>
                    <option ${order.status==="Delivered"?"selected":""}>Delivered</option>
                </select>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function updateStatus(orderId, status) {
    try {
        let orders = JSON.parse(localStorage.getItem('orders_table')) || [];
        const index = orders.findIndex(o => o.order_id === orderId);
        if(index !== -1) {
            orders[index].status = status;
            localStorage.setItem('orders_table', JSON.stringify(orders));
            alert("Order status updated");
        } else {
            alert("Order not found.");
        }
    } catch (err) {
        console.error("Error updating status:", err);
        alert("Failed to update order status");
    }
}

// ================================
// PAYMENTS SECTION
// ================================
function loadAdminPayments() {
    const tbody = document.getElementById('admin-payments-list');
    if (!tbody) return;

    try {
        let payments = JSON.parse(localStorage.getItem('payments_table')) || [];

        if (!payments || payments.length === 0) {
            tbody.innerHTML = `<tr><td colspan="9">No payments found</td></tr>`;
            return;
        }

        tbody.innerHTML = payments.map(p => `
           <tr>
                <td>${p.payment_id}</td>
                <td>${p.order_id}</td>
                <td>${p.user_id}</td>
                <td>${p.user_name || '-'}</td>
                <td>${p.email || '-'}</td>
                <td>Rs. ${parseFloat(p.amount).toFixed(2)}</td>
                <td>${p.payment_method}</td>
                <td>${p.payment_status}</td>
                <td>${p.payment_date ? new Date(p.payment_date).toLocaleString() : '-'}</td>
            </tr>
        `).join('');
    } catch(err) {
        console.error("Error loading payments:", err);
    }
}