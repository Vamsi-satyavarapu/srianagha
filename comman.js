document.addEventListener("DOMContentLoaded", function () {

    document.body.insertAdjacentHTML("beforeend", `
        <!-- water mark -->
        <img src="images/watermark.png" class="left-watermark">

        <!-- whatsapp -->
        <a href="https://wa.me/message/5J5P22RY5YSRM1" target="_blank" class="whatsapp-float">
            <img src="https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg" alt="WhatsApp">
        </a>
    `);

    // Check for pending toast messages from previous page
    const pendingToast = sessionStorage.getItem("toastMessage");
    if (pendingToast) {
        const toastData = JSON.parse(pendingToast);
        showToast(toastData.message, toastData.type);
        sessionStorage.removeItem("toastMessage");
    }

    // Auto-fill forms for logged-in users
    try {
        const user = JSON.parse(localStorage.getItem('user'));
        if (user) {
            const nameInput = document.getElementById('name');
            const emailInput = document.getElementById('email');
            const phoneInput = document.getElementById('phone');

            if (nameInput && !nameInput.value && user.name) nameInput.value = user.name;
            if (emailInput && !emailInput.value && user.email) emailInput.value = user.email;
            if (phoneInput && !phoneInput.value && user.phone) phoneInput.value = user.phone;
        }
    } catch (e) {
        console.error("Autofill error:", e);
    }

});

window.showToast = function(message, type = "success") {
    // Create toast container if it doesn't exist
    let toastContainer = document.getElementById("toast-container");
    if (!toastContainer) {
        toastContainer = document.createElement("div");
        toastContainer.id = "toast-container";
        document.body.appendChild(toastContainer);
    }

    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    
    // Add icon based on type
    const icon = type === "success" ? "<i class='bx bx-check-circle'></i>" : "<i class='bx bx-error-circle'></i>";
    
    toast.innerHTML = `${icon} <span>${message}</span>`;
    toastContainer.appendChild(toast);

    // Trigger animation
    setTimeout(() => toast.classList.add("show"), 100);

    // Auto remove after 3 seconds
    let removeTimeout = setTimeout(() => {
        toast.classList.remove("show");
        setTimeout(() => { if (toast && toast.parentNode) toast.remove(); }, 300);
    }, 3000);

    // Click to dismiss
    toast.style.cursor = "pointer";
    toast.onclick = function() {
        clearTimeout(removeTimeout);
        toast.classList.remove("show");
        setTimeout(() => { if (toast && toast.parentNode) toast.remove(); }, 300);
    };
};