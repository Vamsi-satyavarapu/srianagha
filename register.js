// ==============================
// ROLE SELECTOR
// ==============================

function setRole(selectedRole) {

document.getElementById("role").value = selectedRole;

document.getElementById("btn-user").classList.remove("active");
document.getElementById("btn-admin").classList.remove("active");

document.getElementById(`btn-${selectedRole}`).classList.add("active");

const adminField = document.getElementById("admin-passcode-group");

if (selectedRole === "admin") {
adminField.style.display = "block";
} else {
adminField.style.display = "none";
}

}


// ==============================
// REGISTER FUNCTION
// ==============================

async function handleRegister(event) {
    event.preventDefault();

    const firstName = document.getElementById("first-name").value.trim();
    const lastName = document.getElementById("last-name").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();
    const role = document.getElementById("role").value;
    const adminPasscode = document.getElementById("admin-passcode").value.trim();

    if (!firstName || !lastName || !email || !password) {
        showToast("Please fill all fields", "warning");
        return;
    }

    if (role === "admin" && adminPasscode !== "ADMIN123") {
        showToast("Invalid Admin Passcode", "error");
        return;
    }

    const name = `${firstName} ${lastName}`;

    try {
        let usersTable = JSON.parse(localStorage.getItem('users_table')) || [];

        // Check if user already exists
        const existingUser = usersTable.find(u => u.email === email);
        if (existingUser) {
            showToast("User with this email already exists!", "error");
            return;
        }

        // Create new user object
        const newUser = {
            id: 'USER-' + Date.now(),
            name: name,
            email: email,
            password: password, // In a real app, never store plain text passwords!
            role: role,
            created_at: new Date().toISOString()
        };

        // Save to users table
        usersTable.push(newUser);
        localStorage.setItem('users_table', JSON.stringify(usersTable));

        // Push new User to Google Sheets 
        const sheetsData = {
            type: "user",
            id: newUser.id,
            name: newUser.name,
            email: newUser.email,
            role: newUser.role,
            password: newUser.password
        };
        await fetch("https://script.google.com/macros/s/AKfycbzl5Xi2-IPSxHz-yvdrG0EQ8ZSAGCgbg4IqyFtRIH9r2LijYfLwRWvtcejaGpT_JzqmSg/exec", {
            method: "POST",
            mode: "no-cors",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(sheetsData)
        }).catch(err => console.error("Sheet Error:", err));

        // Create auth token spoof
        const mockToken = 'mock_token_' + Date.now();
        sessionStorage.setItem("toastMessage", JSON.stringify({ message: "Registration Successful!", type: "success" }));
        
        // Return similar structure to what previous code expected
        const userInfo = {
            user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role },
            token: mockToken
        };
        localStorage.setItem("userInfo", JSON.stringify(userInfo));

        window.location.href = "login.html";

    } catch (error) {
        console.error("Error signing up:", error);
        showToast("Local Storage Error during registration.", "error");
    }
}