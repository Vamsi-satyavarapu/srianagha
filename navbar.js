const navbarHTML = `
<!-- Promotion Bar -->
<div class="promo-bar">
    <div class="marquee-content">
        <span>Free Shipping on Orders Above ₹999 | Use Code: SWEET10 &nbsp;&nbsp;&nbsp;&nbsp; Order on Whatsapp Also
            &nbsp;&nbsp;&nbsp;&nbsp; Authentic Atreyapuram Putharekulu</span>
        
    </div>
</div>

<!-- Header -->
<header class="header">
    <div class="container header-container" id="header-container">
        <div class="logo">
            <a href="index.html" style="text-decoration: none; color: inherit; display: flex; align-items: center;">
                <img src="images/logo.png" alt="Anagha Logo" id="header-logo"
                    onerror="this.style.display='none'; this.nextElementSibling.style.display='block'">
                <span class="logo-text"></span>
                శ్రీ అనఘా
            </a>
        </div>

        <!-- Hamburger Menu Button -->
        <button class="hamburger" id="hamburger-btn" aria-label="Toggle menu">
            <i class='bx bx-menu'></i>
        </button>

        <!-- Standard Nav Menu -->
        <nav class="nav-menu" id="nav-menu">
            <ul>
                <li><a href="index.html" data-page="index.html">Home</a></li>
                <li class="dropdown-parent">
                    <a href="#" data-page="shop.html">Shop <i class='bx bx-chevron-down'></i></a>
                    <ul class="dropdown-menu">
                        <li><a href="shop.html?category=all">All Products</a></li>
                        <li><a href="shop.html?category=Traditional">Traditional Putharekulu</a></li>
                        <li><a href="shop.html?category=Premium Delights">Premium Delights</a></li>
                        <li><a href="shop.html?category=Dry Fruit Specials">Dry Fruit Specials</a></li>
                        <li><a href="shop.html?category=Chocolate Fusion">Chocolate Fusion</a></li>
                        <li><a href="shop.html?category=Combo Packs">Combo Packs</a></li>

                    </ul>
                </li>
                <li><a href="#" data-page="corporate.html">Corporate Gifting</a></li>
                <li><a href="about.html" data-page="about.html">About Us</a></li>
                <li><a href="contact.html" data-page="contact.html">Contact Us</a></li>
                <li><a href="order.html" data-page="order.html">My Orders</a></li>
            </ul>
        </nav>

        <!-- Inline Search Container (Hidden by default, Visible in Search Mode) -->
        <div class="header-search-container" id="header-search-container">
            <div class="search-input-group">
                <input type="text" placeholder="Search products" id="search-input">
                <i class='bx bx-search'></i>
            </div>
            <div class="header-popular-searches">
                <span class="popular-label">Popular Searches:</span>
                <a href="shop.html?search=Traditional">Traditional</a>
                <a href="shop.html?search=Premium Delights">Premium Delights</a>
                <a href="shop.html?search="Dry Fruit Specials">Dry Fruit Specials</a>
                <a href="shop.html?search=Combo Packs">Combo Packs</a>
            </div>
        </div>

        <div class="header-icons">
            <button aria-label="Search" id="search-toggle-btn"><i
                    class='bx bx-search'></i></button>
            <a href="login.html" aria-label="Account" style="color: inherit;"><i class='bx bx-user'></i></a>
            <a href="wishlist.html" aria-label="Wishlist" class="wishlist-btn" style="color: inherit; text-decoration: none; position: relative;">
                <i class='bx bx-heart'></i>
                <span class="wishlist-count" style="position: absolute; top: -5px; right: -8px; background-color: #E53935; color: white; font-size: 0.7rem; width: 16px; height: 16px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold; display: none;">0</span>
            </a>
            <a href="cart.html" aria-label="Cart" class="cart-btn" style="color: inherit; text-decoration: none;">
                <i class='bx bx-shopping-bag'></i>
                <span class="cart-count">0</span>
            </a>
        </div>
    </div>
</header>
`;

document.addEventListener("DOMContentLoaded", function () {
    const navbarPlaceholder = document.getElementById("navbar-placeholder");

    if (navbarPlaceholder) {
        navbarPlaceholder.innerHTML = navbarHTML;
        setActiveLink();
        updateCartCount();
        updateWishlistCount();
        checkLoginState();

        const isHomePage = window.location.pathname.endsWith('index.html') || window.location.pathname.endsWith('/');
        const header = document.querySelector('.header');

        if (isHomePage) {
            header.classList.add('transparent');

            window.addEventListener('scroll', () => {
                if (window.scrollY > 50) {
                    header.classList.remove('transparent');
                } else {
                    header.classList.add('transparent');
                }
            });
        } else {
            document.body.style.paddingTop = "105px";
        }

        const searchToggleBtn = document.getElementById('search-toggle-btn');
        if (searchToggleBtn) {
            searchToggleBtn.addEventListener('click', toggleSearch);
        }

        // Search Execution
        const searchInput = document.getElementById('search-input');
        const searchInputIcon = document.querySelector('.search-input-group i');

        if (searchInput && searchInputIcon) {
            const executeSearch = () => {
                const query = searchInput.value.trim();
                if (query) {
                    window.location.href = `shop.html?search=${encodeURIComponent(query)}`;
                }
            };

            searchInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    executeSearch();
                }
            });

            searchInputIcon.addEventListener('click', executeSearch);
            searchInputIcon.style.cursor = 'pointer';

            // Pre-fill if there's a search param
            const urlParams = new URLSearchParams(window.location.search);
            if (urlParams.has('search')) {
                searchInput.value = urlParams.get('search');
            }
        }

        const hamburgerBtn = document.getElementById('hamburger-btn');
        if (hamburgerBtn) {
            hamburgerBtn.addEventListener('click', toggleMenu);
        }
    }
});

function checkLoginState() {
    const userInfo = JSON.parse(localStorage.getItem('user'));
    const isAdmin = localStorage.getItem('isAdmin') === 'true';
    const loginLink = document.querySelector('a[href="login.html"]');

    if (userInfo && loginLink) {
        loginLink.innerHTML = `<i class='bx bx-log-out'></i>`;
        loginLink.setAttribute('title', `Logout (${userInfo.name})`);
        loginLink.href = "#";
        loginLink.onclick = (e) => {
            e.preventDefault();
            logout();
        };

        if (isAdmin) {
            const navMenuUl = document.querySelector('.nav-menu ul');
            if (navMenuUl && !document.getElementById('nav-admin-link')) {
                const adminLi = document.createElement('li');
                adminLi.id = 'nav-admin-link';
                // Standard nav styling instead of a button
                adminLi.innerHTML = `<a href="admin.html" data-page="admin.html">Admin Panel</a>`;
                navMenuUl.appendChild(adminLi);
            }
        }
    }
}

window.logout = function () {
    if (confirm("Are you sure you want to log out?")) {
        localStorage.removeItem('user');
        localStorage.removeItem('isAdmin'); // Clear admin status
        localStorage.removeItem('adminToken'); // Clear admin token
        // localStorage.removeItem('cart'); // Keep cart or clear? Keeping it.
        sessionStorage.setItem("toastMessage", JSON.stringify({ message: "Logged out successfully", type: "success" }));
        window.location.href = 'index.html';
    }
}

function setActiveLink() {
    const currentPath = window.location.pathname.split("/").pop() || "index.html";
    const navLinks = document.querySelectorAll(".nav-menu a");

    navLinks.forEach(link => {
        link.classList.remove("active");

        if (link.getAttribute("data-page") === currentPath) {
            link.classList.add("active");
        }
    });
}

window.toggleSearch = function () {
    const header = document.querySelector('.header');
    const searchIcon = document.querySelector('#search-toggle-btn i');
    const searchInput = document.getElementById('search-input');

    document.body.classList.toggle('search-active');
    header.classList.toggle('search-mode');

    if (header.classList.contains('search-mode')) {
        searchIcon.classList.remove('bx-search');
        searchIcon.classList.add('bx-x');
        setTimeout(() => searchInput?.focus(), 100);
    } else {
        searchIcon.classList.remove('bx-x');
        searchIcon.classList.add('bx-search');
    }
}

window.toggleMenu = function () {
    const navMenu = document.getElementById('nav-menu');
    const hamburgerIcon = document.querySelector('#hamburger-btn i');
    const header = document.querySelector('.header');

    navMenu.classList.toggle('active');
    header.classList.toggle('menu-open');

    if (navMenu.classList.contains('active')) {
        hamburgerIcon.classList.remove('bx-menu');
        hamburgerIcon.classList.add('bx-x');
    } else {
        hamburgerIcon.classList.remove('bx-x');
        hamburgerIcon.classList.add('bx-menu');
    }
}

window.updateCartCount = function () {
    const user = JSON.parse(localStorage.getItem('user'));
    const userId = (user && user.id) ? user.id : 'guest';
    const cartCountEl = document.querySelector('.cart-count');

    try {
        let cartItems = JSON.parse(localStorage.getItem('cart_' + userId)) || [];
        const count = cartItems.reduce((sum, item) => sum + parseInt(item.quantity), 0);
        
        if (cartCountEl) {
            cartCountEl.innerText = count;
            cartCountEl.style.display = count > 0 ? 'flex' : 'none';
        }
    } catch (err) {
        console.error("Cart Count Update Error", err);
    }
}

window.getWishlist = function () {
    const user = JSON.parse(localStorage.getItem('user'));
    const userId = (user && user.id) ? user.id : 'guest';
    
    let wishlistIds = JSON.parse(localStorage.getItem('wishlist_' + userId)) || [];
    let wishlistItems = wishlistIds.map(id => {
        return products.find(p => p.id == id);
    }).filter(p => p);
    return wishlistItems;
}

window.saveWishlist = function (wishlist) {
    const user = JSON.parse(localStorage.getItem('user'));
    const userId = (user && user.id) ? user.id : 'guest';
    const wishlistIds = wishlist.map(p => p.id);
    localStorage.setItem('wishlist_' + userId, JSON.stringify(wishlistIds));
    updateWishlistCount();
}

window.addToWishlist = function (product, event) {
    if (event) {
        event.stopPropagation();
        event.preventDefault();
    }

    const user = JSON.parse(localStorage.getItem('user'));
    const userId = (user && user.id) ? user.id : 'guest';

    let isAdding = true;
    let targetIcon = null;

    if (event && event.currentTarget) {
        targetIcon = event.currentTarget.querySelector('i') || event.currentTarget;
        if (targetIcon.classList && targetIcon.classList.contains('bxs-heart')) {
            isAdding = false;
        }
    }

    try {
        let wishlistIds = JSON.parse(localStorage.getItem('wishlist_' + userId)) || [];

        if (isAdding) {
            if(!wishlistIds.includes(parseInt(product.id))) {
                wishlistIds.push(parseInt(product.id));
            }

            localStorage.setItem('wishlist_' + userId, JSON.stringify(wishlistIds));
            if (window.updateWishlistCount) window.updateWishlistCount();

            if (targetIcon) {
                targetIcon.classList.remove('bx-heart');
                targetIcon.classList.add('bxs-heart');
                targetIcon.style.color = '#E53935';
            }
            if(typeof showToast === 'function') showToast(`${product.name} added to wishlist!`, "success");

        } else {
            wishlistIds = wishlistIds.filter(id => id != parseInt(product.id));
            localStorage.setItem('wishlist_' + userId, JSON.stringify(wishlistIds));

            if (window.updateWishlistCount) window.updateWishlistCount();

            if (targetIcon) {
                targetIcon.classList.remove('bxs-heart');
                targetIcon.classList.add('bx-heart');
                targetIcon.style.color = '';
            }
            if(typeof showToast === 'function') showToast(`${product.name} removed from wishlist`, "success");
        }
    } catch (err) {
        console.error("Wishlist toggle error", err);
    }
}

window.updateWishlistCount = function () {
    const user = JSON.parse(localStorage.getItem('user'));
    const userId = (user && user.id) ? user.id : 'guest';
    const wishlistCountEl = document.querySelector('.wishlist-count');

    try {
        let wishlistIds = JSON.parse(localStorage.getItem('wishlist_' + userId)) || [];
        const count = wishlistIds.length;

        if (wishlistCountEl) {
            wishlistCountEl.innerText = count;
            wishlistCountEl.style.display = count > 0 ? 'flex' : 'none';
        }
    } catch (err) {
        console.error("Wishlist Count Update Error", err);
    }
}
