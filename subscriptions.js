/* ============================================================
   subscriptions.js — OTT Platform & Plan Data + Sub Logic
   ============================================================ */

/* ── Platform & Plan Data ────────────────────────────────── */
const PLATFORMS = {
    netflix: {
        id: 'netflix',
        name: 'Netflix',
        emoji: '🎬',
        desc: 'Movies, shows & documentaries',
        colorClass: 'platform-netflix',
        color: '#E50914',
        plans: [
            { id: 'mobile', name: 'Mobile', price: 149, features: ['480p', '1 Screen', 'Mobile Only'] },
            { id: 'basic', name: 'Basic', price: 199, features: ['480p', '1 Screen', 'All Devices'] },
            { id: 'standard', name: 'Standard', price: 499, features: ['1080p', '2 Screens', 'All Devices'] },
            { id: 'premium', name: 'Premium', price: 649, features: ['4K+HDR', '4 Screens', 'Spatial Audio'] },
        ]
    },
    prime: {
        id: 'prime',
        name: 'Prime Video',
        emoji: '📦',
        desc: 'Amazon originals & more',
        colorClass: 'platform-prime',
        color: '#00A8E0',
        plans: [
            { id: 'monthly', name: 'Monthly', price: 299, features: ['HD', 'All Screens', 'Offline'] },
            { id: 'quarterly', name: 'Quarterly', price: 599, features: ['HD', 'All Screens', 'Prime Music'] },
            { id: 'yearly', name: 'Yearly', price: 1499, features: ['4K', 'All Screens', 'Free Delivery'] },
        ]
    },
    hotstar: {
        id: 'hotstar',
        name: 'Hotstar',
        emoji: '⭐',
        desc: 'Disney, Sports & Live TV',
        colorClass: 'platform-hotstar',
        color: '#1F80E0',
        plans: [
            { id: 'mobile', name: 'Mobile', price: 149, features: ['480p', '1 Screen', 'Sports'] },
            { id: 'super', name: 'Super', price: 299, features: ['1080p', '2 Screens', 'Sports+Disney'] },
            { id: 'premium', name: 'Premium', price: 899, features: ['4K', '4 Screens', 'IMAX+Dolby'] },
        ]
    }
};

/* ── SubscriptionManager Class ───────────────────────────── */
class SubscriptionManager {
    constructor(username) {
        this.username = username;
    }

    getAll() { return SubsDB.getAll(this.username); }
    add(sub) { return SubsDB.add(this.username, sub); }
    remove(id) { SubsDB.remove(this.username, id); }

    getTotalMonthly() {
        return this.getAll().reduce((sum, s) => sum + (s.price || 0), 0);
    }

    getPlatformCount() {
        const unique = new Set(this.getAll().map(s => s.platformId));
        return unique.size;
    }

    hasPlatform(platformId) {
        return this.getAll().some(s => s.platformId === platformId);
    }

    getPlanForPlatform(platformId) {
        return this.getAll().find(s => s.platformId === platformId) || null;
    }
}

/* ── Render helpers ──────────────────────────────────────── */
function renderPlatformCards(container, manager, onSelect) {
    container.innerHTML = Object.values(PLATFORMS).map(p => {
        const active = manager.hasPlatform(p.id);
        return `
      <div class="platform-card ${active ? 'selected' : ''}" data-pid="${p.id}">
        <div class="platform-logo ${p.colorClass}">${p.emoji}</div>
        <div class="platform-name">${p.name}</div>
        <div class="platform-desc">${p.desc}</div>
        <div class="platform-plans">
          ${p.plans.map(pl => `
            <span class="plan-chip ${active && manager.getPlanForPlatform(p.id)?.planId === pl.id ? 'selected' : ''}"
                  data-pid="${p.id}" data-plan="${pl.id}">
              ${pl.name} — ₹${pl.price}
            </span>`).join('')}
        </div>
        ${active ? `<div style="margin-top:12px"><span class="badge badge-green">✓ Subscribed</span></div>` : ''}
      </div>`;
    }).join('');

    container.querySelectorAll('.plan-chip').forEach(chip => {
        chip.addEventListener('click', (e) => {
            e.stopPropagation();
            onSelect(chip.dataset.pid, chip.dataset.plan);
        });
    });
}

function renderSubsList(container, manager, onDelete) {
    const subs = manager.getAll();
    if (!subs.length) {
        container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📺</div>
        <h3>No Subscriptions Yet</h3>
        <p>Add your favourite OTT platforms to get started!</p>
      </div>`;
        return;
    }

    container.innerHTML = subs.map(sub => {
        const p = PLATFORMS[sub.platformId];
        return `
      <div class="sub-item" data-id="${sub.id}">
        <div class="sub-platform-icon ${p?.colorClass || ''}">${p?.emoji || '📺'}</div>
        <div class="sub-info">
          <div class="sub-name">${p?.name || sub.platformId} — <span class="badge badge-cyan">${sub.planName}</span></div>
          <div class="sub-meta">Added ${sub.addedAt} · ${sub.features?.join(' · ') || ''}</div>
        </div>
        <div class="sub-right">
          <div class="sub-price">₹${sub.price}<span style="font-size:0.75rem;color:var(--text-muted)">/mo</span></div>
          <div class="sub-actions">
            <button class="btn btn-danger btn-sm btn-delete" data-id="${sub.id}" title="Remove">🗑️ Remove</button>
          </div>
        </div>
      </div>`;
    }).join('');

    container.querySelectorAll('.btn-delete').forEach(btn => {
        btn.addEventListener('click', () => onDelete(btn.dataset.id));
    });
}
