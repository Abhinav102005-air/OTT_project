/* ============================================================
   utils.js — Shared Utility Functions
   ============================================================ */

/* ── Storage Helpers ─────────────────────────────────────── */
const Storage = {
    get: (key) => {
        try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
    },
    set: (key, value) => {
        localStorage.setItem(key, JSON.stringify(value));
    },
    remove: (key) => {
        localStorage.removeItem(key);
    }
};

/* ── Session ─────────────────────────────────────────────── */
const Session = {
    getUser: () => Storage.get('ott_session'),
    setUser: (user) => Storage.set('ott_session', user),
    clear: () => Storage.remove('ott_session'),
    isLoggedIn: () => !!Storage.get('ott_session')
};

/* ── User DB ─────────────────────────────────────────────── */
const UserDB = {
    getAll: () => Storage.get('ott_users') || [],
    save: (users) => Storage.set('ott_users', users),
    find: (username) => {
        const users = UserDB.getAll();
        return users.find(u => u.username.toLowerCase() === username.toLowerCase()) || null;
    },
    create: (username, password) => {
        const users = UserDB.getAll();
        users.push({ username, password, createdAt: Date.now() });
        UserDB.save(users);
    }
};

/* ── Subscriptions DB ────────────────────────────────────── */
const SubsDB = {
    getAll: (username) => {
        const all = Storage.get('ott_subs') || {};
        return all[username.toLowerCase()] || [];
    },
    save: (username, subs) => {
        const all = Storage.get('ott_subs') || {};
        all[username.toLowerCase()] = subs;
        Storage.set('ott_subs', all);
    },
    add: (username, sub) => {
        const subs = SubsDB.getAll(username);
        sub.id = Date.now().toString();
        sub.addedAt = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
        subs.push(sub);
        SubsDB.save(username, subs);
        return sub;
    },
    remove: (username, id) => {
        let subs = SubsDB.getAll(username);
        subs = subs.filter(s => s.id !== id);
        SubsDB.save(username, subs);
    }
};

/* ── Toast ───────────────────────────────────────────────── */
const Toast = (() => {
    const ICONS = { success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️' };
    let container;

    const getContainer = () => {
        if (!container) {
            container = document.getElementById('toast-container');
            if (!container) {
                container = document.createElement('div');
                container.id = 'toast-container';
                document.body.appendChild(container);
            }
        }
        return container;
    };

    return {
        show: (message, type = 'info', duration = 3500) => {
            const c = getContainer();
            const el = document.createElement('div');
            el.className = `toast toast-${type}`;
            el.innerHTML = `<span class="toast-icon">${ICONS[type]}</span><span class="toast-msg">${message}</span>`;
            c.appendChild(el);

            const dismiss = () => {
                el.classList.add('hide');
                setTimeout(() => el.remove(), 320);
            };
            el.addEventListener('click', dismiss);
            setTimeout(dismiss, duration);
        },
        success: (msg, d) => Toast.show(msg, 'success', d),
        error: (msg, d) => Toast.show(msg, 'error', d),
        info: (msg, d) => Toast.show(msg, 'info', d),
        warning: (msg, d) => Toast.show(msg, 'warning', d),
    };
})();

/* ── Theme ───────────────────────────────────────────────── */
const Theme = {
    get: () => Storage.get('ott_theme') || 'dark',
    set: (t) => {
        document.documentElement.setAttribute('data-theme', t);
        Storage.set('ott_theme', t);
    },
    toggle: () => {
        const current = Theme.get();
        Theme.set(current === 'dark' ? 'light' : 'dark');
    },
    apply: () => Theme.set(Theme.get())
};

/* ── Particles Canvas ────────────────────────────────────── */
function initParticles(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let W = canvas.width = window.innerWidth;
    let H = canvas.height = window.innerHeight;

    const isDark = () => Theme.get() === 'dark';
    const count = 60;
    const particles = Array.from({ length: count }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        r: Math.random() * 2 + 0.5,
        dx: (Math.random() - 0.5) * 0.4,
        dy: (Math.random() - 0.5) * 0.4,
        op: Math.random() * 0.5 + 0.1,
    }));

    let raf;
    function draw() {
        ctx.clearRect(0, 0, W, H);
        const color = isDark() ? '255,255,255' : '100,80,200';
        particles.forEach(p => {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${color},${p.op})`;
            ctx.fill();
            p.x += p.dx; p.y += p.dy;
            if (p.x < 0 || p.x > W) p.dx *= -1;
            if (p.y < 0 || p.y > H) p.dy *= -1;
        });
        raf = requestAnimationFrame(draw);
    }

    window.addEventListener('resize', () => {
        W = canvas.width = window.innerWidth;
        H = canvas.height = window.innerHeight;
    });

    draw();
    return () => cancelAnimationFrame(raf);
}

/* ── Format currency ─────────────────────────────────────── */
function formatCurrency(amount) {
    return `₹${Number(amount).toLocaleString('en-IN')}`;
}

/* ── Get initials ────────────────────────────────────────── */
function getInitials(name) {
    return name ? name.slice(0, 2).toUpperCase() : '??';
}

/* ── Route Guard ─────────────────────────────────────────── */
function requireAuth() {
    if (!Session.isLoggedIn()) {
        window.location.href = 'index.html';
        return false;
    }
    return true;
}
function requireGuest() {
    if (Session.isLoggedIn()) {
        window.location.href = 'dashboard.html';
        return false;
    }
    return true;
}
