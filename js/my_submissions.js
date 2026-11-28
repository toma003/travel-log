/* ==========================================================================
   MY SUBMISSIONS — CLIENT CONTROLLER
   Reads api/get_memories.php?mode=mine and renders status table
   ========================================================================== */
(function () {
    const API_URL = 'api/get_memories.php?mode=mine';
    let allStories = [];
    let activeStatus = 'all';
    let searchQuery = '';

    function escapeHtml(value) {
        const div = document.createElement('div');
        div.textContent = value ?? '';
        return div.innerHTML;
    }

    function formatDate(raw) {
        if (!raw) return '—';
        const d = new Date(String(raw).includes('T') ? raw : `${raw}T00:00:00`);
        if (Number.isNaN(d.getTime())) return escapeHtml(raw);
        return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }

    function normalizeStatus(story) {
        const raw = String(story.approval_status || '').toLowerCase();
        if (raw === 'pending' || raw === 'approved' || raw === 'rejected') return raw;
        return story.visibility === 'public' ? 'approved' : 'pending';
    }

    function updateStats() {
        const total = allStories.length;
        const pending = allStories.filter((s) => normalizeStatus(s) === 'pending').length;
        const approved = allStories.filter((s) => normalizeStatus(s) === 'approved').length;
        const rejected = allStories.filter((s) => normalizeStatus(s) === 'rejected').length;

        const pad = (n) => String(n).padStart(2, '0');
        document.getElementById('statTotal').textContent = pad(total);
        document.getElementById('statPending').textContent = pad(pending);
        document.getElementById('statApproved').textContent = pad(approved);
        document.getElementById('statRejected').textContent = pad(rejected);
    }

    function renderTable() {
        const tbody = document.getElementById('submissionsTableBody');
        if (!tbody) return;

        const filtered = allStories.filter((story) => {
            const status = normalizeStatus(story);
            if (activeStatus !== 'all' && status !== activeStatus) return false;
            if (searchQuery) {
                const hay = `${story.title || ''} ${story.location_name || ''} ${story.rejection_reason || ''}`.toLowerCase();
                if (!hay.includes(searchQuery)) return false;
            }
            return true;
        });

        if (filtered.length === 0) {
            tbody.innerHTML = `<tr><td colspan="6" class="sub-empty-cell">No matching submissions found.</td></tr>`;
            return;
        }

        const hashMatch = window.location.hash.match(/^#memory-(\d+)$/);
        const highlightId = hashMatch ? Number(hashMatch[1]) : 0;

        tbody.innerHTML = filtered.map((story) => {
            const status = normalizeStatus(story);
            const isPublic = story.visibility === 'public';

            let statusBadge = `<span class="sub-badge pending">⏳ Pending</span>`;
            if (status === 'approved') {
                statusBadge = `<span class="sub-badge approved">✓ Approved</span>`;
            } else if (status === 'rejected') {
                statusBadge = `<span class="sub-badge rejected">✕ Rejected</span>`;
            }

            const visBadge = isPublic
                ? `<span class="sub-badge public-vis">Public</span>`
                : `<span class="sub-badge private-vis">Private</span>`;

            const noteHtml = status === 'rejected' && story.rejection_reason
                ? `<div class="sub-reason-text">${escapeHtml(story.rejection_reason)}</div>`
                : (status === 'pending'
                    ? `<span class="sub-muted">Awaiting admin review</span>`
                    : `<span class="sub-muted">—</span>`);

            const actionLabel = status === 'rejected' ? 'Edit &amp; Resubmit' : 'Open in Journal';
            const actionHref = status === 'rejected'
                ? `dashboard.php?edit_memory=${encodeURIComponent(story.id)}`
                : `dashboard.php#memory-${encodeURIComponent(story.id)}`;
            const rowClass = Number(story.id) === highlightId ? 'sub-row-highlight' : '';

            return `
                <tr id="memory-${story.id}" class="${rowClass}">
                    <td>
                        <div class="sub-story-cell">
                            <img class="sub-thumb" src="${escapeHtml(story.cover_photo || 'css/bg.jpg')}" alt="">
                            <div>
                                <span class="sub-story-title">${escapeHtml(story.title)}</span>
                                <span class="sub-story-loc">${escapeHtml(story.location_name || '')}</span>
                            </div>
                        </div>
                    </td>
                    <td>${visBadge}</td>
                    <td>${statusBadge}</td>
                    <td>${noteHtml}</td>
                    <td>${formatDate(story.visit_date)}</td>
                    <td><a href="${actionHref}" class="sub-action-btn">${actionLabel}</a></td>
                </tr>
            `;
        }).join('');

        if (highlightId > 0) {
            document.getElementById(`memory-${highlightId}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }

    async function loadSubmissions() {
        try {
            const res = await fetch(API_URL);
            const data = await res.json();
            if (!res.ok || !data.success) return;

            allStories = Array.isArray(data.memories) ? data.memories : [];
            updateStats();
            renderTable();
        } catch (err) {
            console.error('Failed to load submissions:', err);
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        document.querySelectorAll('#submissionStatusTabs .sub-tab').forEach((btn) => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('#submissionStatusTabs .sub-tab').forEach((b) => b.classList.remove('active'));
                btn.classList.add('active');
                activeStatus = btn.dataset.status || 'all';
                renderTable();
            });
        });

        document.getElementById('submissionsSearch')?.addEventListener('input', (e) => {
            searchQuery = e.target.value.trim().toLowerCase();
            renderTable();
        });

        loadSubmissions();
    });
})();
