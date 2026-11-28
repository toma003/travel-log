/* ==========================================================================
   NOTIFICATIONS BELL & DROPDOWN MODULE
   Depends on: api/notifications.php, css/notifications.css
   ========================================================================== */

(function () {
    const NOTIF_API = 'api/notifications.php';
    const POLL_INTERVAL_MS = 20000;

    function escapeText(value) {
        const div = document.createElement('div');
        div.textContent = value ?? '';
        return div.innerHTML;
    }

    function formatNotifTime(rawDate) {
        if (!rawDate) return '';
        const normalized = String(rawDate).includes('T') ? rawDate : String(rawDate).replace(' ', 'T');
        const parsed = new Date(normalized);
        if (Number.isNaN(parsed.getTime())) return String(rawDate);
        return parsed.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    }

    function buildNotifMessage(item) {
        const actor = `<strong>${escapeText(item.actor_name || 'Explorer')}</strong>`;
        const story = `<strong>${escapeText(item.memory_title || 'a story')}</strong>`;

        if (item.type === 'story_pending') {
            return `📝 ${actor} submitted ${story} for approval`;
        }
        if (item.type === 'story_approved') {
            return `✅ Your story ${story} was approved and published!`;
        }
        if (item.type === 'story_rejected') {
            const reason = item.rejection_reason
                ? ` — <em>Reason: ${escapeText(item.rejection_reason)}</em>`
                : '';
            return `❌ Your story ${story} was rejected${reason}`;
        }
        if (item.type === 'account_warning') {
            const note = item.warning_note
                ? ` — <em>${escapeText(item.warning_note)}</em>`
                : '';
            return `⚠️ Admin warning on ${story}${note}`;
        }
        if (item.type === 'reaction') {
            return `♥ ${actor} liked ${story}`;
        }
        if (item.type === 'reply') {
            return `↩ ${actor} replied on ${story}`;
        }
        if (item.type === 'comment') {
            return `💬 ${actor} commented on ${story}`;
        }
        return item.message ? escapeText(item.message) : `🔔 ${actor} updated ${story}`;
    }

    function openStoryFromNotification(item) {
        const memoryId = parseInt(item.memory_id, 10);
        if (!memoryId) return;

        if (item.type === 'story_pending') {
            if (typeof window.openStoryReviewModal === 'function') {
                window.openStoryReviewModal(memoryId);
            } else {
                window.location.href = `admin.php?review_memory=${memoryId}`;
            }
            return;
        }

        if (item.type === 'story_approved' || item.type === 'story_rejected' || item.type === 'account_warning') {
            window.location.href = `my_submissions.php#memory-${memoryId}`;
            return;
        }

        const memories = Array.isArray(window.allPublicMemories) ? window.allPublicMemories : [];
        const matchedIdx = memories.findIndex((m) => parseInt(m.id, 10) === memoryId);

        if (matchedIdx >= 0) {
            const card = document.querySelector(`.memory-card[data-mem-idx="${matchedIdx}"]`)
                || document.querySelector(`.memory-card[data-memory-id="${memoryId}"]`);

            if (card) {
                card.scrollIntoView({ behavior: 'smooth', block: 'center' });
                card.querySelector('.btn-read-more')?.click();
                if (item.type === 'comment' || item.type === 'reply') {
                    requestAnimationFrame(() => {
                        setTimeout(() => {
                            document.querySelector('#storyViewerModal .sv-comments-section')?.scrollIntoView({
                                behavior: 'smooth',
                                block: 'nearest'
                            });
                        }, 120);
                    });
                }
                return;
            }
        }

        window.location.href = `community.php#memory-${memoryId}`;
    }

    function mountNotificationBell() {
        const accountWrap = document.querySelector('.dash-navbar .account-dropdown-wrap');
        if (!accountWrap || document.getElementById('notifWrap')) return;

        const wrap = document.createElement('div');
        wrap.className = 'notif-wrap';
        wrap.id = 'notifWrap';
        wrap.innerHTML = `
            <button type="button" class="notif-trigger-btn" id="notifTriggerBtn" aria-label="Notifications" aria-expanded="false">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
                    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                </svg>
                <span class="notif-badge is-hidden" id="notifBadge">0</span>
            </button>
            <div class="notif-dropdown is-hidden" id="notifDropdown" role="menu">
                <div class="notif-dropdown-header">
                    <span class="notif-dropdown-title">Notifications</span>
                    <button type="button" class="notif-mark-all-btn" id="notifMarkAllBtn">Mark all read</button>
                </div>
                <div class="notif-list" id="notifList">
                    <div class="notif-empty">Loading notifications...</div>
                </div>
            </div>
        `;

        accountWrap.parentNode.insertBefore(wrap, accountWrap);

        const triggerBtn = wrap.querySelector('#notifTriggerBtn');
        const badgeEl = wrap.querySelector('#notifBadge');
        const dropdownEl = wrap.querySelector('#notifDropdown');
        const markAllBtn = wrap.querySelector('#notifMarkAllBtn');
        const listEl = wrap.querySelector('#notifList');

        function setUnreadBadge(count) {
            const num = parseInt(count, 10) || 0;
            if (!badgeEl) return;
            badgeEl.textContent = num > 99 ? '99+' : String(num);
            badgeEl.classList.toggle('is-hidden', num <= 0);
        }

        function renderNotifications(items) {
            if (!Array.isArray(items) || items.length === 0) {
                listEl.innerHTML = `<div class="notif-empty">No notifications yet.</div>`;
                return;
            }

            listEl.innerHTML = items.map((item) => `
                <button
                    type="button"
                    class="notif-item ${item.is_read ? '' : 'is-unread'}"
                    data-notif-id="${item.id}"
                >
                    <span class="notif-item-text">${buildNotifMessage(item)}</span>
                    <span class="notif-item-time">${escapeText(formatNotifTime(item.created_at))}</span>
                </button>
            `).join('');

            listEl.querySelectorAll('.notif-item').forEach((btn, i) => {
                const item = items[i];
                if (!item) return;
                btn.addEventListener('click', async () => {
                    dropdownEl.classList.add('is-hidden');
                    triggerBtn.setAttribute('aria-expanded', 'false');

                    if (!item.is_read) {
                        try {
                            const res = await fetch(NOTIF_API, {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ action: 'mark_read', notification_id: item.id })
                            });
                            const data = await res.json();
                            if (res.ok && data.success) {
                                setUnreadBadge(data.unread_count);
                            }
                        } catch (err) {
                            console.error('Failed to mark notification read:', err);
                        }
                    }

                    openStoryFromNotification(item);
                });
            });
        }

        async function refreshNotifications() {
            try {
                const res = await fetch(NOTIF_API);
                if (!res.ok) return;
                const data = await res.json();
                if (data.success) {
                    setUnreadBadge(data.unread_count);
                    renderNotifications(data.notifications || []);
                }
            } catch (err) {
                console.error('Failed to fetch notifications:', err);
            }
        }

        triggerBtn?.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = !dropdownEl.classList.contains('is-hidden');
            dropdownEl.classList.toggle('is-hidden', isOpen);
            triggerBtn.setAttribute('aria-expanded', String(!isOpen));
            if (!isOpen) {
                refreshNotifications();
            }
        });

        markAllBtn?.addEventListener('click', async (e) => {
            e.stopPropagation();
            try {
                const res = await fetch(NOTIF_API, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ action: 'mark_all_read' })
                });
                const data = await res.json();
                if (res.ok && data.success) {
                    setUnreadBadge(data.unread_count);
                    await refreshNotifications();
                }
            } catch (err) {
                console.error('Failed to mark all read:', err);
            }
        });

        document.addEventListener('click', (e) => {
            if (!wrap.contains(e.target)) {
                dropdownEl.classList.add('is-hidden');
                triggerBtn.setAttribute('aria-expanded', 'false');
            }
        });

        refreshNotifications();
        setInterval(refreshNotifications, POLL_INTERVAL_MS);
    }

    document.addEventListener('DOMContentLoaded', mountNotificationBell);
})();