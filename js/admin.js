/* ==========================================================================
   ADMIN MODERATION PANEL MODULE
   Depends on: api/admin_overview.php, api/admin_moderate.php, css/admin.css
   ========================================================================== */

(function () {
    const OVERVIEW_API = 'api/admin_overview.php';
    const MODERATE_API = 'api/admin_moderate.php';

    let state = {
        stats: {},
        users: [],
        memories: [],
        comments: [],
        reports: [],
        activeTab: 'memories',
        statusFilter: 'all',
        visibilityFilter: 'all',
        sortOrder: 'newest',
        search: ''
    };

    function escapeText(value) {
        const div = document.createElement('div');
        div.textContent = value ?? '';
        return div.innerHTML;
    }

    function formatShortDate(raw) {
        if (!raw) return '—';
        const normalized = String(raw).includes('T') ? raw : String(raw).replace(' ', 'T');
        const d = new Date(normalized);
        if (Number.isNaN(d.getTime())) return String(raw);
        return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }

    function showToast(message) {
        const toast = document.getElementById('adminToast');
        if (!toast) return;
        toast.textContent = message;
        toast.classList.remove('hidden');
        clearTimeout(toast._timer);
        toast._timer = setTimeout(() => toast.classList.add('hidden'), 2600);
    }

    function padTwo(val) {
        return String(parseInt(val, 10) || 0).padStart(2, '0');
    }

    function getApprovalStatus(memory) {
        const raw = String(memory.approval_status || '').toLowerCase();
        if (raw === 'pending' || raw === 'approved' || raw === 'rejected') return raw;
        return memory.visibility === 'public' ? 'approved' : 'pending';
    }

    function switchTab(tab) {
        if (!tab) return;
        state.activeTab = tab;
        document.querySelectorAll('.admin-tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
        document.querySelectorAll('.admin-panel-card').forEach((panel) => {
            panel.classList.toggle('hidden', panel.dataset.panel !== tab);
        });
    }

    function setStatusFilter(status) {
        state.statusFilter = status || 'all';
        document.querySelectorAll('.admin-filter-btn').forEach((btn) => {
            btn.classList.toggle('active', btn.dataset.status === state.statusFilter);
        });
        renderMemoriesTable();
    }

    function renderStats() {
        const s = state.stats || {};
        const pendingFallback = state.memories.filter((m) => getApprovalStatus(m) === 'pending').length;
        const map = {
            adminStatUsers: padTwo(s.total_users),
            adminStatMemories: padTwo(s.total_memories),
            adminStatPending: padTwo(s.pending_approval ?? pendingFallback),
            adminStatPublic: padTwo(s.public_memories),
            adminStatComments: padTwo(s.total_comments)
        };
        Object.entries(map).forEach(([id, text]) => {
            const el = document.getElementById(id);
            if (el) el.textContent = text;
        });
    }

    function getFilteredSortedMemories() {
        const q = state.search.toLowerCase();

        const filtered = state.memories.filter((m) => {
            const approval = getApprovalStatus(m);
            if (state.statusFilter !== 'all' && approval !== state.statusFilter) return false;
            if (state.visibilityFilter !== 'all' && m.visibility !== state.visibilityFilter) return false;
            if (!q) return true;

            return (
                String(m.title || '').toLowerCase().includes(q) ||
                String(m.author_name || '').toLowerCase().includes(q) ||
                String(m.location_name || '').toLowerCase().includes(q) ||
                approval.includes(q)
            );
        });

        filtered.sort((a, b) => {
            if (state.sortOrder === 'oldest') {
                return new Date(a.created_at || 0) - new Date(b.created_at || 0);
            }
            if (state.sortOrder === 'visit_desc') {
                return new Date(b.visit_date || 0) - new Date(a.visit_date || 0);
            }
            return new Date(b.created_at || 0) - new Date(a.created_at || 0);
        });

        return filtered;
    }

    function renderMemoriesTable() {
        const tbody = document.getElementById('adminMemoriesBody');
        if (!tbody) return;

        const rows = getFilteredSortedMemories();
        if (rows.length === 0) {
            tbody.innerHTML = `<tr><td colspan="6" class="admin-empty-cell">No matching stories found.</td></tr>`;
            return;
        }

        tbody.innerHTML = rows.map((m) => {
            const approval = getApprovalStatus(m);
            const isApproved = approval === 'approved';
            const isPublic = m.visibility === 'public';
            const statusLabel = approval.charAt(0).toUpperCase() + approval.slice(1);

            return `
                <tr>
                    <td>
                        <strong>${escapeText(m.title)}</strong>
                        <span class="admin-subtext">${escapeText(m.location_name || 'No location')}</span>
                    </td>
                    <td>${escapeText(m.author_name)}</td>
                    <td>
                        <span class="admin-badge ${escapeText(approval)}">${escapeText(statusLabel)}</span>
                    </td>
                    <td>
                        <span class="admin-badge ${isPublic ? 'public' : 'private'}">${escapeText(m.visibility)}</span>
                    </td>
                    <td>${escapeText(formatShortDate(m.visit_date))}</td>
                    <td>
                        <div class="admin-actions-cell">
                            <button
                                type="button"
                                class="admin-btn js-review-story-btn"
                                data-id="${Number(m.id)}"
                            >Review</button>
                            ${isApproved ? `
                                <button
                                    type="button"
                                    class="admin-btn js-mod-btn"
                                    data-target="memory"
                                    data-action="toggle_visibility"
                                    data-id="${Number(m.id)}"
                                >${isPublic ? 'Make Private' : 'Make Public'}</button>
                            ` : ''}
                            <button
                                type="button"
                                class="admin-btn danger js-mod-btn"
                                data-target="memory"
                                data-action="delete_memory"
                                data-id="${Number(m.id)}"
                                data-confirm="Delete story '${escapeText(m.title)}' permanently?"
                            >Delete</button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    }

    function renderReportsTable() {
        const tbody = document.getElementById('adminReportsBody');
        if (!tbody) return;

        const q = state.search.toLowerCase();
        const rows = (state.reports || []).filter((r) =>
            !q ||
            String(r.story_title || '').toLowerCase().includes(q) ||
            String(r.reporter_name || '').toLowerCase().includes(q) ||
            String(r.reason || '').toLowerCase().includes(q) ||
            String(r.details || '').toLowerCase().includes(q)
        );

        if (rows.length === 0) {
            tbody.innerHTML = `<tr><td colspan="6" class="admin-empty-cell">No community reports found.</td></tr>`;
            return;
        }

        tbody.innerHTML = rows.map((r) => `
            <tr>
                <td>
                    <strong>${escapeText(r.story_title || `Story #${r.memory_id}`)}</strong>
                    <span class="admin-subtext">${escapeText(r.location_name || '')}</span>
                </td>
                <td>${escapeText(r.reporter_name || 'Explorer')}</td>
                <td>
                    <strong>${escapeText(r.reason)}</strong>
                    ${r.details ? `<span class="admin-subtext">${escapeText(r.details)}</span>` : ''}
                </td>
                <td><span class="admin-badge ${escapeText(r.status || 'pending')}">${escapeText(r.status || 'pending')}</span></td>
                <td>${escapeText(formatShortDate(r.created_at))}</td>
                <td>
                    <div class="admin-actions-cell">
                        <button type="button" class="admin-btn js-review-report-btn" data-report-id="${Number(r.id)}">Review Report</button>
                        <button
                            type="button"
                            class="admin-btn js-mod-btn"
                            data-target="report"
                            data-action="review_report"
                            data-id="${Number(r.id)}"
                        >Mark Reviewed</button>
                        <button
                            type="button"
                            class="admin-btn js-mod-btn"
                            data-target="report"
                            data-action="dismiss_report"
                            data-id="${Number(r.id)}"
                        >Dismiss</button>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    function renderCommentsTable() {
        const tbody = document.getElementById('adminCommentsBody');
        if (!tbody) return;

        const q = state.search.toLowerCase();
        const rows = state.comments.filter((c) =>
            !q ||
            String(c.body || '').toLowerCase().includes(q) ||
            String(c.author_name || '').toLowerCase().includes(q) ||
            String(c.memory_title || '').toLowerCase().includes(q)
        );

        if (rows.length === 0) {
            tbody.innerHTML = `<tr><td colspan="5" class="admin-empty-cell">No matching comments found.</td></tr>`;
            return;
        }

        tbody.innerHTML = rows.map((c) => `
            <tr>
                <td>
                    <strong>${escapeText(c.author_name)}</strong>
                    <span class="admin-subtext">${c.parent_comment_id ? 'Reply' : 'Comment'}</span>
                </td>
                <td>${escapeText(c.body)}</td>
                <td>${escapeText(c.memory_title)}</td>
                <td>${escapeText(formatShortDate(c.created_at))}</td>
                <td>
                    <button
                        type="button"
                        class="admin-btn danger js-mod-btn"
                        data-target="comment"
                        data-action="delete_comment"
                        data-id="${c.id}"
                        data-confirm="Remove this comment permanently?"
                    >Remove</button>
                </td>
            </tr>
        `).join('');
    }

    function renderUsersTable() {
        const tbody = document.getElementById('adminUsersBody');
        if (!tbody) return;

        const currentAdminId = parseInt(document.body.dataset.adminId || '0', 10);
        const q = state.search.toLowerCase();
        const rows = state.users.filter((u) =>
            !q ||
            String(u.full_name || '').toLowerCase().includes(q) ||
            String(u.email || '').toLowerCase().includes(q) ||
            String(u.location || '').toLowerCase().includes(q)
        );

        if (rows.length === 0) {
            tbody.innerHTML = `<tr><td colspan="6" class="admin-empty-cell">No matching users found.</td></tr>`;
            return;
        }

        tbody.innerHTML = rows.map((u) => {
            const isAdmin = String(u.role || 'user').toLowerCase() === 'admin';
            const isSelf = parseInt(u.id, 10) === currentAdminId;
            return `
                <tr>
                    <td>
                        <strong>${escapeText(u.full_name)}</strong>
                        <span class="admin-subtext">${escapeText(u.email)}</span>
                    </td>
                    <td>${escapeText(u.location || '—')}</td>
                    <td>${Number(u.memory_count || 0)}</td>
                    <td><span class="admin-badge ${isAdmin ? 'admin' : 'user'}">${isAdmin ? 'Admin' : 'User'}</span></td>
                    <td>${escapeText(formatShortDate(u.created_at))}</td>
                    <td>
                        <button
                            type="button"
                            class="admin-btn js-mod-btn"
                            data-target="user"
                            data-action="toggle_role"
                            data-id="${u.id}"
                            ${isSelf ? 'disabled title="You cannot change your own role"' : ''}
                        >${isAdmin ? 'Demote to User' : 'Promote to Admin'}</button>
                    </td>
                </tr>
            `;
        }).join('');
    }

    function renderAll() {
        renderStats();
        renderMemoriesTable();
        renderReportsTable();
        renderCommentsTable();
        renderUsersTable();
    }

    async function loadOverview() {
        try {
            const res = await fetch(OVERVIEW_API);
            const data = await res.json();
            if (!res.ok || !data.success) {
                showToast(data.message || 'Unable to load admin data.');
                return;
            }
            state.stats = data.stats || {};
            state.users = data.users || [];
            state.memories = data.memories || [];
            state.comments = data.comments || [];
            state.reports = data.reports || [];
            renderAll();

            const params = new URLSearchParams(window.location.search);
            const reviewId = parseInt(params.get('review_memory') || '0', 10);
            if (reviewId > 0 && typeof window.openStoryReviewModal === 'function') {
                window.openStoryReviewModal(reviewId);
                window.history.replaceState({}, '', 'admin.php');
            }
        } catch (err) {
            console.error('Admin overview failed:', err);
            showToast('Network error loading admin overview.');
        }
    }

    async function runModeration(targetType, action, id, buttonEl, extraPayload = {}) {
        if (buttonEl?.dataset.busy === '1') return;
        const originalText = buttonEl ? buttonEl.textContent : '';
        if (buttonEl) {
            buttonEl.dataset.busy = '1';
            buttonEl.disabled = true;
            buttonEl.textContent = action === 'approve_story' ? 'Approving...' : 'Working...';
        }
        try {
            const res = await fetch(MODERATE_API, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ target_type: targetType, action, id, ...extraPayload })
            });
            const data = await res.json();
            if (!res.ok || !data.success) {
                showToast(data.message || 'Action failed.');
                if (buttonEl) {
                    delete buttonEl.dataset.busy;
                    buttonEl.disabled = false;
                    buttonEl.textContent = originalText;
                }
                return;
            }
            showToast(data.message || 'Updated.');
            await loadOverview();
        } catch (err) {
            console.error('Moderation request failed:', err);
            showToast('Network error performing action.');
            if (buttonEl) {
                delete buttonEl.dataset.busy;
                buttonEl.disabled = false;
                buttonEl.textContent = originalText;
            }
        }
    }

    window.AdminModeration = {
        reload: loadOverview,
        moderate: runModeration,
        getStoryById: (id) => state.memories.find((m) => Number(m.id) === Number(id)) || null,
        getReportById: (id) => (state.reports || []).find((r) => Number(r.id) === Number(id)) || null
    };

    document.addEventListener('DOMContentLoaded', () => {
        document.querySelectorAll('.admin-tab-btn').forEach((btn) => {
            btn.addEventListener('click', () => switchTab(btn.dataset.tab));
        });

        document.querySelectorAll('.admin-filter-btn').forEach((btn) => {
            btn.addEventListener('click', () => setStatusFilter(btn.dataset.status));
        });

        document.getElementById('adminVisibilityFilter')?.addEventListener('change', (e) => {
            state.visibilityFilter = e.target.value;
            renderMemoriesTable();
        });

        document.getElementById('adminSortOrder')?.addEventListener('change', (e) => {
            state.sortOrder = e.target.value;
            renderMemoriesTable();
        });

        document.querySelectorAll('.admin-stat-card[data-jump-tab]').forEach((card) => {
            card.addEventListener('click', () => {
                switchTab(card.dataset.jumpTab);
                if (card.dataset.statusFilter) {
                    setStatusFilter(card.dataset.statusFilter);
                }
            });
        });

        const searchInput = document.getElementById('adminSearchInput');
        searchInput?.addEventListener('input', () => {
            state.search = searchInput.value.trim();
            renderAll();
        });

        document.addEventListener('click', (e) => {
            const reportReviewBtn = e.target.closest('.js-review-report-btn');
            if (reportReviewBtn) {
                const reportId = parseInt(reportReviewBtn.dataset.reportId, 10);
                if (typeof window.openReportReviewModal === 'function') {
                    window.openReportReviewModal(reportId);
                }
                return;
            }

            const reviewBtn = e.target.closest('.js-review-story-btn');
            if (reviewBtn) {
                const storyId = parseInt(reviewBtn.dataset.id, 10);
                if (typeof window.openStoryReviewModal === 'function') {
                    window.openStoryReviewModal(storyId);
                }
                return;
            }

            const modBtn = e.target.closest('.js-mod-btn');
            if (!modBtn || modBtn.disabled) return;

            const confirmMsg = modBtn.dataset.confirm;
            if (confirmMsg && !window.confirm(confirmMsg)) return;

            runModeration(
                modBtn.dataset.target,
                modBtn.dataset.action,
                parseInt(modBtn.dataset.id, 10),
                modBtn
            );
        });

        loadOverview();
    });
})();