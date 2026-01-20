// DOM Elements
const signUpButton = document.getElementById('signUp');
const signInButton = document.getElementById('signIn');
const container = document.getElementById('container');
const registerForm = document.getElementById('registerForm');
const loginForm = document.getElementById('loginForm');
const messageContainer = document.getElementById('messageContainer');
const logoutBtn = document.getElementById('logoutBtn');
const extendSessionBtn = document.getElementById('extendSession');
const logoutNowBtn = document.getElementById('logoutNow');
const sessionModal = document.getElementById('sessionModal');

// Toggle between Login and Register forms
if (signUpButton && signInButton) {
    signUpButton.addEventListener('click', () => {
        container.classList.add("right-panel-active");
    });

    signInButton.addEventListener('click', () => {
        container.classList.remove("right-panel-active");
    });
}

// Show message function
function showMessage(message, type = 'success') {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    messageDiv.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
        <span style="margin-left: 10px;">${message}</span>
    `;
    
    if (messageContainer) {
        messageContainer.appendChild(messageDiv);
        
        // Remove message after 5 seconds
        setTimeout(() => {
            messageDiv.style.animation = 'slideIn 0.3s ease reverse';
            setTimeout(() => {
                messageContainer.removeChild(messageDiv);
            }, 300);
        }, 5000);
    } else {
        alert(message);
    }
}

// Form validation
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(String(email).toLowerCase());
}

function validatePassword(password) {
    return password.length >= 6;
}

// Register Form Submission
if (registerForm) {
    registerForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const name = document.getElementById('regName').value;
        const email = document.getElementById('regEmail').value;
        const password = document.getElementById('regPassword').value;
        const confirmPassword = document.getElementById('regConfirmPassword').value;
        const terms = document.getElementById('terms').checked;
        
        // Validation
        if (!name.trim()) {
            showMessage('Please enter your full name', 'error');
            return;
        }
        
        if (!validateEmail(email)) {
            showMessage('Please enter a valid email address', 'error');
            return;
        }
        
        if (!validatePassword(password)) {
            showMessage('Password must be at least 6 characters long', 'error');
            return;
        }
        
        if (password !== confirmPassword) {
            showMessage('Passwords do not match', 'error');
            return;
        }
        
        if (!terms) {
            showMessage('Please accept the terms and conditions', 'error');
            return;
        }
        
        // Store user data in localStorage
        const userData = {
            name: name,
            email: email,
            password: password,
            registeredAt: new Date().toISOString()
        };
        
        localStorage.setItem('user_' + email, JSON.stringify(userData));
        showMessage('Registration successful! Please login.');
        
        // Switch to login form
        container.classList.remove("right-panel-active");
        
        // Clear form
        registerForm.reset();
    });
}

// Login Form Submission
if (loginForm) {
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        const remember = document.getElementById('remember') ? document.getElementById('remember').checked : false;
        
        // Validation
        if (!validateEmail(email)) {
            showMessage('Please enter a valid email address', 'error');
            return;
        }
        
        if (!validatePassword(password)) {
            showMessage('Please enter your password', 'error');
            return;
        }
        
        // Check if user exists
        const userData = JSON.parse(localStorage.getItem('user_' + email));
        
        if (!userData) {
            showMessage('User not found. Please register first.', 'error');
            return;
        }
        
        if (userData.password !== password) {
            showMessage('Invalid password', 'error');
            return;
        }
        
        // Create session
        const session = {
            email: email,
            name: userData.name,
            loginTime: new Date().toISOString(),
            remember: remember
        };
        
        localStorage.setItem('currentSession', JSON.stringify(session));
        
        if (remember) {
            localStorage.setItem('rememberedUser', email);
        } else {
            localStorage.removeItem('rememberedUser');
        }
        
        showMessage('Login successful! Redirecting...', 'success');
        
        // Redirect to dashboard
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1500);
    });
}

// Dashboard Functions
function checkAuth() {
    const session = JSON.parse(localStorage.getItem('currentSession'));
    
    if (!session) {
        window.location.href = 'index.html';
        return null;
    }
    
    return session;
}

function updateDashboard() {
    const session = checkAuth();
    
    if (!session) return;
    
    // Update user info
    const userNameElement = document.getElementById('userName');
    const loginStatusElement = document.getElementById('loginStatus');
    const lastLoginElement = document.getElementById('lastLogin');
    
    if (userNameElement) {
        userNameElement.textContent = session.name;
    }
    
    if (lastLoginElement) {
        const loginTime = new Date(session.loginTime);
        const now = new Date();
        const diffMinutes = Math.floor((now - loginTime) / (1000 * 60));
        
        if (diffMinutes < 1) {
            lastLoginElement.textContent = 'Just now';
        } else if (diffMinutes < 60) {
            lastLoginElement.textContent = `${diffMinutes} minutes ago`;
        } else {
            const hours = Math.floor(diffMinutes / 60);
            lastLoginElement.textContent = `${hours} hour${hours > 1 ? 's' : ''} ago`;
        }
    }
}

// Session Timer
let sessionTimer;
let countdownTimer;
let sessionTimeout = 30 * 60; // 30 minutes in seconds

function startSessionTimer() {
    clearTimeout(sessionTimer);
    
    sessionTimer = setTimeout(() => {
        // Show timeout warning
        if (sessionModal) {
            sessionModal.style.display = 'flex';
            startCountdown(60); // 60 second countdown
        }
    }, (sessionTimeout - 60) * 1000); // Show warning 1 minute before timeout
}

function startCountdown(seconds) {
    let countdown = seconds;
    const countdownElement = document.getElementById('countdown');
    
    if (countdownElement) {
        countdownElement.textContent = countdown;
    }
    
    countdownTimer = setInterval(() => {
        countdown--;
        
        if (countdownElement) {
            countdownElement.textContent = countdown;
        }
        
        if (countdown <= 0) {
            clearInterval(countdownTimer);
            logout();
        }
    }, 1000);
}

function extendSession() {
    clearTimeout(sessionTimer);
    clearInterval(countdownTimer);
    
    if (sessionModal) {
        sessionModal.style.display = 'none';
    }
    
    startSessionTimer();
    showMessage('Session extended', 'success');
}

// Logout function
function logout() {
    localStorage.removeItem('currentSession');
    
    // Clear any modals
    if (sessionModal) {
        sessionModal.style.display = 'none';
    }
    
    // Redirect to login page
    window.location.href = 'index.html';
}

// Event Listeners
if (logoutBtn) {
    logoutBtn.addEventListener('click', logout);
}

if (extendSessionBtn) {
    extendSessionBtn.addEventListener('click', extendSession);
}

if (logoutNowBtn) {
    logoutNowBtn.addEventListener('click', logout);
}

// Initialize dashboard
document.addEventListener('DOMContentLoaded', function() {
    // Check if we're on dashboard
    if (window.location.pathname.includes('dashboard.html')) {
        const session = checkAuth();
        
        if (session) {
            updateDashboard();
            startSessionTimer();
            
            // Update session time every minute
            setInterval(updateSessionTime, 60000);
            
            function updateSessionTime() {
                const loginTime = new Date(session.loginTime);
                const now = new Date();
                const diffMinutes = Math.floor((now - loginTime) / (1000 * 60));
                const sessionTimeElement = document.getElementById('sessionTime');
                
                if (sessionTimeElement) {
                    if (diffMinutes < 60) {
                        sessionTimeElement.textContent = `${diffMinutes} minute${diffMinutes !== 1 ? 's' : ''}`;
                    } else {
                        const hours = Math.floor(diffMinutes / 60);
                        const minutes = diffMinutes % 60;
                        sessionTimeElement.textContent = `${hours} hour${hours > 1 ? 's' : ''} ${minutes} minute${minutes !== 1 ? 's' : ''}`;
                    }
                }
            }
            
            // Initial update
            updateSessionTime();
        }
    }
    
    // Check for remembered user
    if (loginForm) {
        const rememberedUser = localStorage.getItem('rememberedUser');
        if (rememberedUser) {
            const loginEmail = document.getElementById('loginEmail');
            const rememberCheckbox = document.getElementById('remember');
            
            if (loginEmail && rememberCheckbox) {
                loginEmail.value = rememberedUser;
                rememberCheckbox.checked = true;
            }
        }
    }
});

// Close modal if clicking outside
window.addEventListener('click', function(event) {
    if (event.target === sessionModal) {
        sessionModal.style.display = 'none';
        clearInterval(countdownTimer);
    }
});