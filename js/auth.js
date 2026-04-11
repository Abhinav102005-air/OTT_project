/* ============================================================
   auth.js — Login & Register Logic
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
    // Route guard – redirect if already logged in
    requireGuest();

    // Apply saved theme
    Theme.apply();

    // Init particles
    initParticles('particles-canvas');

    // ── View Switcher (Login ↔ Register) ──────────────────────
    const loginView = document.getElementById('login-view');
    const registerView = document.getElementById('register-view');
    const toRegister = document.getElementById('to-register');
    const toLogin = document.getElementById('to-login');

    function showLogin() {
        loginView.classList.add('active');
        registerView.classList.remove('active');
        clearErrors();
    }
    function showRegister() {
        registerView.classList.add('active');
        loginView.classList.remove('active');
        clearErrors();
    }

    toRegister && toRegister.addEventListener('click', (e) => { e.preventDefault(); showRegister(); });
    toLogin && toLogin.addEventListener('click', (e) => { e.preventDefault(); showLogin(); });

    // ── Theme Toggle ───────────────────────────────────────────
    document.querySelectorAll('.theme-toggle').forEach(btn => {
        btn.addEventListener('click', () => { Theme.toggle(); });
    });

    // ── Password Visibility Toggle ─────────────────────────────
    document.querySelectorAll('.pwd-toggle').forEach(btn => {
        btn.addEventListener('click', () => {
            const input = btn.parentElement.querySelector('input');
            const isHidden = input.type === 'password';
            input.type = isHidden ? 'text' : 'password';
            btn.textContent = isHidden ? '🙈' : '👁️';
        });
    });

    // ── Password Strength Meter ────────────────────────────────
    const regPwd = document.getElementById('reg-password');
    const strengthBars = document.querySelectorAll('.pwd-strength-bar');
    const strengthLabel = document.getElementById('strength-label');

    regPwd && regPwd.addEventListener('input', () => {
        const val = regPwd.value;
        const strength = getPasswordStrength(val);
        updateStrengthUI(strength);
    });

    function getPasswordStrength(pwd) {
        if (!pwd) return 0;
        let score = 0;
        if (pwd.length >= 6) score++;
        if (pwd.length >= 10) score++;
        if (/[A-Z]/.test(pwd)) score++;
        if (/[0-9]/.test(pwd)) score++;
        if (/[^A-Za-z0-9]/.test(pwd)) score++;
        if (score <= 2) return 1; // weak
        if (score <= 3) return 2; // medium
        return 3;                 // strong
    }

    function updateStrengthUI(level) {
        const labels = ['', 'Weak', 'Medium', 'Strong'];
        const classes = ['', 'weak', 'medium', 'strong'];
        strengthBars.forEach((bar, i) => {
            bar.className = 'pwd-strength-bar';
            if (i < level) bar.classList.add(classes[level]);
        });
        if (strengthLabel) {
            strengthLabel.textContent = regPwd.value ? labels[level] : '';
            strengthLabel.className = `pwd-strength-label ${classes[level]}`;
        }
    }

    // ── Error Helpers ──────────────────────────────────────────
    function showError(elId, msg) {
        const el = document.getElementById(elId);
        if (el) { el.textContent = msg; el.classList.add('show'); }
    }
    function hideError(elId) {
        const el = document.getElementById(elId);
        if (el) el.classList.remove('show');
    }
    function clearErrors() {
        document.querySelectorAll('.error-msg, .global-error').forEach(el => el.classList.remove('show'));
    }

    // ── Login ──────────────────────────────────────────────────
    const loginForm = document.getElementById('login-form');
    loginForm && loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        clearErrors();

        const username = document.getElementById('login-username').value.trim();
        const password = document.getElementById('login-password').value;
        const btn = document.getElementById('login-btn');

        // Basic validation
        if (!username) { showError('login-user-err', 'Username is required'); return; }
        if (!password) { showError('login-pass-err', 'Password is required'); return; }

        // Loading state
        btn.classList.add('loading');

        // Simulate async (for UX)
        setTimeout(() => {
            btn.classList.remove('loading');
            const user = UserDB.find(username);
            if (!user || user.password !== password) {
                showError('login-global-err', '❌ Invalid username or password');
                document.getElementById('login-password').value = '';
                return;
            }
            Session.setUser({ username: user.username, avatarInitials: getInitials(user.username) });
            Toast.success(`Welcome back, ${user.username}! 🎉`);
            setTimeout(() => { window.location.href = 'dashboard.html'; }, 600);
        }, 800);
    });

    // ── Register ───────────────────────────────────────────────
    const registerForm = document.getElementById('register-form');
    registerForm && registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        clearErrors();

        const username = document.getElementById('reg-username').value.trim();
        const password = document.getElementById('reg-password').value;
        const confirm = document.getElementById('reg-confirm').value;
        const btn = document.getElementById('register-btn');

        let valid = true;
        if (!username || username.length < 3) {
            showError('reg-user-err', 'Username must be at least 3 characters'); valid = false;
        }
        if (!password || password.length < 6) {
            showError('reg-pass-err', 'Password must be at least 6 characters'); valid = false;
        }
        if (password !== confirm) {
            showError('reg-confirm-err', 'Passwords do not match'); valid = false;
        }
        if (!valid) return;

        btn.classList.add('loading');
        setTimeout(() => {
            btn.classList.remove('loading');
            if (UserDB.find(username)) {
                showError('reg-global-err', '❌ Username already taken — try another');
                return;
            }
            UserDB.create(username, password);
            Session.setUser({ username, avatarInitials: getInitials(username) });
            Toast.success(`Account created! Welcome, ${username} 🚀`);
            setTimeout(() => { window.location.href = 'dashboard.html'; }, 700);
        }, 900);
    });

    // ── Real-time input validation clearance ───────────────────
    ['login-username', 'login-password'].forEach(id => {
        document.getElementById(id)?.addEventListener('input', () => {
            hideError('login-user-err');
            hideError('login-pass-err');
            hideError('login-global-err');
        });
    });
    ['reg-username', 'reg-password', 'reg-confirm'].forEach(id => {
        document.getElementById(id)?.addEventListener('input', () => {
            hideError('reg-user-err');
            hideError('reg-pass-err');
            hideError('reg-confirm-err');
            hideError('reg-global-err');
        });
    });
});
