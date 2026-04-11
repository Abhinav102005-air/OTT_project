/* ============================================================
   dashboard.js — Dashboard Page Logic
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
    // Route guard
    if (!requireAuth()) return;

    Theme.apply();

    const user = Session.getUser();
    const manager = new SubscriptionManager(user.username);

    // ── Populate user info ────────────────────────────────────
    const initials = getInitials(user.username);
    document.querySelectorAll('.user-initials').forEach(el => el.textContent = initials);
    document.querySelectorAll('.user-name-display').forEach(el => el.textContent = user.username);
    document.getElementById('navbar-username').textContent = user.username;
    document.getElementById('welcome-name').textContent = user.username;
    document.getElementById('profile-initials').textContent = initials;
    document.getElementById('profile-name-display').textContent = user.username;
    document.getElementById('profile-username-field').value = user.username;
    document.getElementById('profile-joined').textContent = new Date().toLocaleDateString('en-IN', {
        day: '2-digit', month: 'long', year: 'numeric'
    });

    // ── Sidebar & Navigation ──────────────────────────────────
    const sidebar = document.getElementById('sidebar');
    const sidebarOverlay = document.getElementById('sidebar-overlay');
    const menuToggle = document.getElementById('menu-toggle');
    const navItems = document.querySelectorAll('.nav-item[data-section]');
    const sections = document.querySelectorAll('.page-section');

    function openSidebar() { sidebar.classList.add('open'); sidebarOverlay.classList.add('open'); }
    function closeSidebar() { sidebar.classList.remove('open'); sidebarOverlay.classList.remove('open'); }

    menuToggle?.addEventListener('click', openSidebar);
    sidebarOverlay?.addEventListener('click', closeSidebar);

    function activateSection(sectionId) {
        sections.forEach(s => s.classList.toggle('active', s.id === sectionId));
        navItems.forEach(n => n.classList.toggle('active', n.dataset.section === sectionId));
        document.getElementById('page-title').textContent = {
            'section-dashboard': 'Dashboard',
            'section-subscriptions': 'Subscriptions',
            'section-profile': 'Profile'
        }[sectionId] || 'Dashboard';
        closeSidebar();
        if (sectionId === 'section-dashboard') refreshDashboard();
        if (sectionId === 'section-subscriptions') refreshSubscriptions();
    }

    navItems.forEach(item => {
        item.addEventListener('click', () => activateSection(item.dataset.section));
    });
    activateSection('section-dashboard');

    // ── Logout ────────────────────────────────────────────────
    document.getElementById('logout-btn')?.addEventListener('click', () => {
        Session.clear();
        Toast.info('Logged out successfully 👋');
        setTimeout(() => window.location.href = 'index.html', 600);
    });

    // ── Theme Toggle ──────────────────────────────────────────
    document.querySelectorAll('.theme-toggle').forEach(btn => {
        btn.addEventListener('click', () => Theme.toggle());
    });

    // ── Stats Refresh ─────────────────────────────────────────
    function refreshDashboard() {
        const subs = manager.getAll();
        const total = manager.getTotalMonthly();
        const count = subs.length;
        const platCount = manager.getPlatformCount();

        document.getElementById('stat-total-subs').textContent = count;
        document.getElementById('stat-monthly-cost').textContent = `₹${total.toLocaleString('en-IN')}`;
        document.getElementById('stat-platforms').textContent = platCount;
        document.getElementById('stat-saved').textContent = count >= 2 ? `₹${(count * 30)}` : '₹0';

        // Quick sub preview on dashboard
        const preview = document.getElementById('dashboard-subs-preview');
        if (preview) renderSubsList(preview, manager, (id) => {
            manager.remove(id);
            Toast.success('Subscription removed');
            refreshDashboard();
        });
    }

    // ── Subscriptions Section ─────────────────────────────────
    function refreshSubscriptions() {
        const platformGrid = document.getElementById('platform-grid');
        const subsList = document.getElementById('subs-list');

        renderPlatformCards(platformGrid, manager, (platformId, planId) => {
            openAddModal(platformId, planId);
        });

        renderSubsList(subsList, manager, (id) => {
            manager.remove(id);
            Toast.success('✅ Subscription removed');
            refreshSubscriptions();
            refreshDashboard();
        });
    }

    // ── Add Subscription Modal ────────────────────────────────
    const modal = document.getElementById('add-sub-modal');
    const modalBtn = document.getElementById('add-sub-btn');
    const modalBtnDash = document.getElementById('add-sub-btn-dash');

    function openAddModal(preSelectPlatform = null, preSelectPlan = null) {
        renderModalContent(preSelectPlatform, preSelectPlan);
        modal.classList.add('open');
    }
    function closeModal() { modal.classList.remove('open'); }

    modalBtn?.addEventListener('click', () => openAddModal());
    modalBtnDash?.addEventListener('click', () => openAddModal());
    document.getElementById('modal-close')?.addEventListener('click', closeModal);
    modal?.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

    let selectedPlatform = null;
    let selectedPlan = null;

    function renderModalContent(prePlatform, prePlan) {
        selectedPlatform = prePlatform;
        selectedPlan = prePlan;

        const pillsCont = document.getElementById('modal-platforms');
        const plansCont = document.getElementById('modal-plans');
        const saveBtn = document.getElementById('modal-save-btn');

        pillsCont.innerHTML = Object.values(PLATFORMS).map(p => `
      <div class="platform-pill ${selectedPlatform === p.id ? 'active' : ''}" data-pid="${p.id}">
        <span class="p-icon">${p.emoji}</span>${p.name}
      </div>`).join('');

        pillsCont.querySelectorAll('.platform-pill').forEach(pill => {
            pill.addEventListener('click', () => {
                selectedPlatform = pill.dataset.pid;
                selectedPlan = null;
                pill.parentElement.querySelectorAll('.platform-pill').forEach(p => p.classList.remove('active'));
                pill.classList.add('active');
                renderPlanCards(plansCont);
                updateSaveBtn(saveBtn);
            });
        });

        renderPlanCards(plansCont);
        updateSaveBtn(saveBtn);
    }

    function renderPlanCards(container) {
        if (!selectedPlatform) {
            container.innerHTML = `<p style="color:var(--text-muted);font-size:0.9rem;padding:8px 0">← Select a platform first</p>`;
            return;
        }
        const plans = PLATFORMS[selectedPlatform].plans;
        container.innerHTML = `<div class="plan-select-grid">
      ${plans.map(pl => `
        <div class="plan-select-card ${selectedPlan === pl.id ? 'active' : ''}" data-plan="${pl.id}">
          <div class="plan-name">${pl.name}</div>
          <div class="plan-price"><strong>₹${pl.price}</strong>/mo</div>
          <div style="font-size:0.72rem;color:var(--text-muted);margin-top:6px">${pl.features.join(' · ')}</div>
        </div>`).join('')}
    </div>`;

        container.querySelectorAll('.plan-select-card').forEach(card => {
            card.addEventListener('click', () => {
                selectedPlan = card.dataset.plan;
                container.querySelectorAll('.plan-select-card').forEach(c => c.classList.remove('active'));
                card.classList.add('active');
                const saveBtn = document.getElementById('modal-save-btn');
                updateSaveBtn(saveBtn);
            });
        });
    }

    function updateSaveBtn(btn) {
        btn.disabled = !(selectedPlatform && selectedPlan);
        btn.classList.toggle('btn-primary', !!(selectedPlatform && selectedPlan));
        btn.classList.toggle('btn-glass', !(selectedPlatform && selectedPlan));
    }

    document.getElementById('modal-save-btn')?.addEventListener('click', () => {
        if (!selectedPlatform || !selectedPlan) return;

        const platform = PLATFORMS[selectedPlatform];
        const planData = platform.plans.find(p => p.id === selectedPlan);

        // Remove old sub for same platform (replace)
        const existing = manager.getPlanForPlatform(selectedPlatform);
        if (existing) manager.remove(existing.id);

        manager.add({
            platformId: selectedPlatform,
            planId: selectedPlan,
            planName: planData.name,
            price: planData.price,
            features: planData.features,
            platformName: platform.name,
        });

        Toast.success(`🎉 ${platform.name} ${planData.name} plan added!`);
        closeModal();
        refreshSubscriptions();
        refreshDashboard();
    });

    // ── Profile section ───────────────────────────────────────
    document.getElementById('profile-save-btn')?.addEventListener('click', () => {
        Toast.success('Profile updated successfully! ✅');
    });

    // ── Initial render ────────────────────────────────────────
    refreshDashboard();
});
