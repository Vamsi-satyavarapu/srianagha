// DOM Elements
const stepEmail = document.getElementById('step-email');
const stepOtp = document.getElementById('step-otp');
const stepPassword = document.getElementById('step-password');
const displayEmailSpan = document.getElementById('display-email');
const resendBtn = document.querySelector('.btn-secondary-link');

let userEmail = '';
let otpTimer = null;
const MOCK_OTP = "123456"; // Static mock OTP for frontend-only demo

// Show a specific step
function showStep(stepElement) {
    document.querySelectorAll('.forgot-password-step').forEach(step => {
        step.classList.remove('active');
    });
    stepElement.classList.add('active');
}

// Validate email format
function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Disable a button temporarily
function disableButton(btn, duration = 3000) {
    btn.disabled = true;
    setTimeout(() => btn.disabled = false, duration);
}

// STEP 1: Send OTP
function handleEmailSubmit(event) {
    event.preventDefault();
    const submitBtn = event.target.querySelector('button[type="submit"]');

    userEmail = document.getElementById('email').value.trim();

    if (!isValidEmail(userEmail)) {
        alert("Please enter a valid email address");
        return;
    }

    disableButton(submitBtn);

    try {
        let usersTable = JSON.parse(localStorage.getItem('users_table')) || [];
        const userExists = usersTable.some(u => u.email === userEmail);

        if (!userExists) {
            alert("No account found with that email address.");
            return;
        }

        // Mock sending OTP
        setTimeout(() => {
            alert(`Mock OTP sent! For this demo, please use OTP: ${MOCK_OTP}`);
            displayEmailSpan.textContent = userEmail;
            showStep(stepOtp);
            startOtpCountdown();
        }, 800);

    } catch (err) {
        console.error("Local Storage Error:", err);
        alert("System error. Please clear cache and try again.");
    }
}

// STEP 2: Verify OTP
function handleOtpSubmit(event) {
    event.preventDefault();
    const submitBtn = event.target.querySelector('button[type="submit"]');
    const otp = document.getElementById('otp').value.trim();

    if (!otp) {
        alert("Please enter the OTP");
        return;
    }

    disableButton(submitBtn);

    try {
        if (otp === MOCK_OTP) {
            showStep(stepPassword);
        } else {
            alert("Invalid OTP. Please try again.");
        }
    } catch (err) {
        console.error(err);
        alert("Something went wrong. Please try again.");
    }
}

// STEP 3: Reset Password
function handlePasswordSubmit(event) {
    event.preventDefault();
    const submitBtn = event.target.querySelector('button[type="submit"]');
    const newPassword = document.getElementById('new-password').value;
    const confirmPassword = document.getElementById('confirm-password').value;

    if (!newPassword || !confirmPassword) {
        alert("Please fill in both password fields");
        return;
    }

    if (newPassword.length < 6) {
        alert("Password must be at least 6 characters");
        return;
    }

    if (newPassword !== confirmPassword) {
        alert("Passwords do not match");
        return;
    }

    disableButton(submitBtn);

    try {
        let usersTable = JSON.parse(localStorage.getItem('users_table')) || [];
        const userIndex = usersTable.findIndex(u => u.email === userEmail);

        if (userIndex !== -1) {
            usersTable[userIndex].password = newPassword;
            localStorage.setItem('users_table', JSON.stringify(usersTable));
            alert("Password reset successful!");
            window.location.href = "login.html";
        } else {
            alert("Account not found. Cannot reset password.");
        }
    } catch (err) {
        console.error(err);
        alert("Something went wrong updating localStorage. Please try again.");
    }
}

// Resend OTP handler
function resendOtp() {
    if (!userEmail) return;

    disableButton(resendBtn, 30000); // Disable resend for 30s

    setTimeout(() => {
        alert(`Mock OTP manually resent! For this demo, please use OTP: ${MOCK_OTP}`);
        startOtpCountdown();
    }, 500);
}

// Optional: OTP countdown display
function startOtpCountdown() {
    let countdown = 30;
    if(resendBtn) resendBtn.textContent = `Resend OTP (${countdown}s)`;
    clearInterval(otpTimer);

    otpTimer = setInterval(() => {
        countdown--;
        if(resendBtn) resendBtn.textContent = `Resend OTP (${countdown}s)`;
        if (countdown <= 0) {
            clearInterval(otpTimer);
            if(resendBtn) {
                resendBtn.textContent = "Resend OTP";
                resendBtn.disabled = false;
            }
        }
    }, 1000);
}