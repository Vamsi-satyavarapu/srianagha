function setRole(selectedRole) {
    document.getElementById('role').value = selectedRole;
    document.getElementById('btn-user').classList.remove('active');
    document.getElementById('btn-admin').classList.remove('active');
    document.getElementById(`btn-${selectedRole}`).classList.add('active');
}

async function handleLogin(event) {
    event.preventDefault();

    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    if (!email || !password) {
        showToast("Please fill in all fields.", "error");
        return;
    }

    try {
        // Built-in Admin bypass for safety in case they haven't registered
        if (email === "admin@admin.com" && password === "admin") {
            const adminUser = {
                id: 'ADMIN-0',
                name: 'Super Admin',
                email: 'admin@admin.com',
                role: 'admin'
            };
            finalizeLogin(adminUser, "mock_admin_token_0");
            return;
        }

        // Fetch Live Database Array from Google Sheets
        const response = await fetch("https://script.google.com/macros/s/AKfycbzl5Xi2-IPSxHz-yvdrG0EQ8ZSAGCgbg4IqyFtRIH9r2LijYfLwRWvtcejaGpT_JzqmSg/exec?action=getUsers");
        const usersTable = await response.json();

        // Cross-examine the Cloud Registry
        const user = usersTable.find(u => u.email === email && u.password === password);

        if (user) {
            // Mock token
            const token = 'mock_token_' + Date.now();
            finalizeLogin(user, token);
        } else {
            showToast("Invalid email or password. Could not find user in database.", "error");
        }

    } catch (error) {
        console.error("Login Error:", error);
        showToast("Cloud Connection Error.", "error");
    }
}

function finalizeLogin(user, token) {
    // Save basic user info
    localStorage.setItem("user", JSON.stringify(user));
    // Save login time
    const loginTime = new Date().toLocaleString();
    localStorage.setItem("loginTime", loginTime);

    if (user.role === 'admin') {
        // Admin Login Logic
        localStorage.setItem("isAdmin", "true");
        localStorage.setItem("adminToken", token);
        sessionStorage.setItem("toastMessage", JSON.stringify({ message: "Admin Login Successful ✅", type: "success" }));
        window.location.href = "admin.html";
    } else {
        // Normal User Login
        localStorage.setItem("isAdmin", "false");
        localStorage.removeItem("adminToken");

        sessionStorage.setItem("toastMessage", JSON.stringify({ message: "Login Successful ✅", type: "success" }));
        window.location.href = "index.html";
    }
}