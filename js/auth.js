// Cavin Otieno - n8n Workflow Automation Authentication
// Supabase Integration for user authentication and data sync

// Supabase Configuration
const SUPABASE_URL = 'https://whqjfakahvtjkgbhakrg.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_30IcbeYbjUVcMjL10Aj0lA_tMzcuf4l';

// Initialize Supabase client
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// DOM Elements
const loadingOverlay = document.getElementById('loadingOverlay');
const alertBox = document.getElementById('alertBox');
const authTabs = document.querySelectorAll('.auth-tab');
const authForms = document.querySelectorAll('.auth-form');
const passwordToggles = document.querySelectorAll('.password-toggle');

// Initialize on page load
function hideLoadingOverlay() {
    if (loadingOverlay) {
        loadingOverlay.style.display = 'none';
        loadingOverlay.setAttribute('aria-hidden', 'true');
    }
}

document.addEventListener('DOMContentLoaded', async () => {
    // Setup event listeners first so the page is usable even if the auth
    // backend is unreachable.
    setupTabs();
    setupPasswordToggles();
    setupForms();
    setupGuestLink();

    // Check for reset token in URL
    const hash = window.location.hash;
    if (hash.includes('type=recovery')) {
        showForm('reset');
    }

    try {
        // Check if user is already logged in
        const { data: { session } } = await supabaseClient.auth.getSession();

        if (session) {
            // User is logged in, redirect to dashboard
            window.location.href = 'dashboard.html';
            return;
        }
    } catch (error) {
        console.error('Session check failed', error);
        showAlert('Unable to reach the authentication service. You can continue as a guest.', 'error');
    } finally {
        hideLoadingOverlay();
    }
});

// Remember that the visitor chose to browse without an account.
function setupGuestLink() {
    const guestLink = document.getElementById('guestLink');
    if (!guestLink) return;
    guestLink.addEventListener('click', () => {
        try {
            localStorage.setItem('n8n_guest_mode', 'true');
        } catch (error) {
            console.error('Unable to store guest preference', error);
        }
    });
}

// Tab switching
function setupTabs() {
    authTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // showForm keeps the visible form and the tab ARIA state in sync.
            showForm(tab.dataset.tab);
        });
    });
}

// Password visibility toggle
function setupPasswordToggles() {
    passwordToggles.forEach(toggle => {
        toggle.addEventListener('click', () => {
            const input = document.getElementById(toggle.dataset.target);
            const type = input.type === 'password' ? 'text' : 'password';
            input.type = type;

            // Toggle icon
            const svg = toggle.querySelector('svg');
            if (type === 'text') {
                svg.innerHTML = '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>';
            } else {
                svg.innerHTML = '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>';
            }
        });
    });
}

// Form setup
function setupForms() {
    // Login form
    document.getElementById('loginForm').addEventListener('submit', handleLogin);

    // Signup form
    document.getElementById('signupForm').addEventListener('submit', handleSignup);

    // Forgot password form
    document.getElementById('forgotForm').addEventListener('submit', handleForgotPassword);
    document.getElementById('forgotPasswordLink').addEventListener('click', (e) => {
        e.preventDefault();
        showForm('forgot');
    });
    document.getElementById('backToLogin').addEventListener('click', (e) => {
        e.preventDefault();
        showForm('login');
    });

    // Reset password form
    document.getElementById('resetForm').addEventListener('submit', handleResetPassword);
}

// Show specific form
function showForm(formName) {
    authTabs.forEach(t => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
    });
    authForms.forEach(form => form.classList.remove('active'));

    const form = document.getElementById(`${formName}Form`);
    if (form) {
        form.classList.add('active');
    }

    // Keep the tab strip in sync when a non-tab form (forgot / reset) opens.
    const matchingTab = document.querySelector('.auth-tab[data-tab="' + formName + '"]');
    if (matchingTab) {
        matchingTab.classList.add('active');
        matchingTab.setAttribute('aria-selected', 'true');
    } else {
        authTabs.forEach(t => t.setAttribute('aria-selected', 'false'));
    }

    hideAlert();
}

// Alert management
function showAlert(message, type = 'error') {
    alertBox.textContent = message;
    alertBox.className = `alert ${type} visible`;
}

function hideAlert() {
    alertBox.classList.remove('visible');
}

// Set loading state
function setLoading(buttonId, isLoading) {
    const btn = document.getElementById(buttonId);
    const btnText = btn.querySelector('.btn-text');

    if (isLoading) {
        btn.disabled = true;
        btnText.innerHTML = '<div class="spinner"></div>';
    } else {
        btn.disabled = false;
    }
}

// Clear form errors
function clearErrors(formId) {
    const form = document.getElementById(formId);
    const inputs = form.querySelectorAll('.form-input');
    const errors = form.querySelectorAll('.form-error');

    inputs.forEach(input => {
        input.classList.remove('error');
        input.removeAttribute('aria-invalid');
    });
    errors.forEach(error => {
        error.textContent = '';
        error.classList.remove('visible');
    });
}

// Show field error
function showFieldError(fieldId, message) {
    const input = document.getElementById(fieldId);
    const error = document.getElementById(`${fieldId}Error`);

    if (input) {
        input.classList.add('error');
        input.setAttribute('aria-invalid', 'true');
        if (error && error.id) {
            input.setAttribute('aria-describedby', error.id);
        }
    }
    if (error) {
        error.textContent = message;
        error.classList.add('visible');
    }
}

// Handle login
async function handleLogin(e) {
    e.preventDefault();
    clearErrors('loginForm');
    hideAlert();

    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;

    // Validation
    if (!email) {
        showFieldError('loginEmail', 'Email is required');
        return;
    }
    if (!password) {
        showFieldError('loginPassword', 'Password is required');
        return;
    }

    setLoading('loginBtn', true);

    try {
        const { data, error } = await supabaseClient.auth.signInWithPassword({
            email,
            password
        });

        if (error) {
            throw error;
        }

        // Success - redirect to dashboard
        showAlert('Login successful! Redirecting...', 'success');
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1000);

    } catch (error) {
        console.error('Login error:', error);
        showAlert(error.message || 'Failed to login. Please check your credentials.');
    } finally {
        setLoading('loginBtn', false);
    }
}

// Handle signup
async function handleSignup(e) {
    e.preventDefault();
    clearErrors('signupForm');
    hideAlert();

    const name = document.getElementById('signupName').value.trim();
    const email = document.getElementById('signupEmail').value.trim();
    const password = document.getElementById('signupPassword').value;
    const confirm = document.getElementById('signupConfirm').value;

    // Validation
    if (!name) {
        showFieldError('signupName', 'Name is required');
        return;
    }
    if (!email) {
        showFieldError('signupEmail', 'Email is required');
        return;
    }
    if (!password || password.length < 8) {
        showFieldError('signupPassword', 'Password must be at least 8 characters');
        return;
    }
    if (password !== confirm) {
        showFieldError('signupConfirm', 'Passwords do not match');
        return;
    }

    setLoading('signupBtn', true);

    try {
        const { data, error } = await supabaseClient.auth.signUp({
            email,
            password,
            options: {
                data: {
                    full_name: name
                }
            }
        });

        if (error) {
            throw error;
        }

        // Success message
        if (data.user && !data.session) {
            // Email confirmation required
            showAlert('Account created! Please check your email to confirm your account.', 'success');
        } else if (data.session) {
            // Auto logged in
            showAlert('Account created! Redirecting...', 'success');
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1000);
        }

    } catch (error) {
        console.error('Signup error:', error);
        showAlert(error.message || 'Failed to create account. Please try again.');
    } finally {
        setLoading('signupBtn', false);
    }
}

// Handle forgot password
async function handleForgotPassword(e) {
    e.preventDefault();
    clearErrors('forgotForm');
    hideAlert();

    const email = document.getElementById('forgotEmail').value.trim();

    if (!email) {
        showFieldError('forgotEmail', 'Email is required');
        return;
    }

    setLoading('forgotBtn', true);

    try {
        const { error } = await supabaseClient.auth.resetPasswordForEmail(email, {
            redirectTo: `${window.location.origin}/auth.html`
        });

        if (error) {
            throw error;
        }

        showAlert('Password reset link sent! Check your email.', 'success');
        document.getElementById('forgotEmail').value = '';

    } catch (error) {
        console.error('Forgot password error:', error);
        showAlert(error.message || 'Failed to send reset link. Please try again.');
    } finally {
        setLoading('forgotBtn', false);
    }
}

// Handle reset password
async function handleResetPassword(e) {
    e.preventDefault();
    clearErrors('resetForm');
    hideAlert();

    const password = document.getElementById('resetPassword').value;
    const confirm = document.getElementById('resetConfirm').value;

    if (!password || password.length < 8) {
        showFieldError('resetPassword', 'Password must be at least 8 characters');
        return;
    }
    if (password !== confirm) {
        showFieldError('resetConfirm', 'Passwords do not match');
        return;
    }

    setLoading('resetBtn', true);

    try {
        const { error } = await supabaseClient.auth.updateUser({
            password
        });

        if (error) {
            throw error;
        }

        showAlert('Password reset successful! Redirecting to login...', 'success');
        setTimeout(() => {
            window.location.href = 'auth.html';
        }, 2000);

    } catch (error) {
        console.error('Reset password error:', error);
        showAlert(error.message || 'Failed to reset password. Please try again.');
    } finally {
        setLoading('resetBtn', false);
    }
}

// Listen for auth state changes
supabaseClient.auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_IN' && session) {
        window.location.href = 'dashboard.html';
    } else if (event === 'SIGNED_OUT') {
        window.location.href = 'auth.html';
    }
});
