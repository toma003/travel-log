/*
   COMMUNITY EXPLORE MODULE
   Loads public memories from api/get_memories.php?mode=public
   UI: minimal split view — story grid + map that highlights the pin of the hovered card
*/

const tagSvgs = {
    Mountains: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m8 3 4 8 5-5 5 15H2L8 3z"/></svg>`,
    Beach: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/></svg>`,
    City: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="16" height="20" x="4" y="2" rx="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01"/><path d="M16 6h.01"/><path d="M12 6h.01"/><path d="M12 10h.01"/><path d="M12 14h.01"/><path d="M16 10h.01"/><path d="M16 14h.01"/><path d="M8 10h.01"/><path d="M8 14h.01"/></svg>`,
    Roadtrip: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/></svg>`,
    Food: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>`,
    Nature: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`,
    Photography: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>`
};

const defaultTagSvg = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>`;
const cameraSvg = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>`;
const pinSvg = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`;
const calendarSvg = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>`;
const heartSvg = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`;
const commentSvg = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`;

let allPublicMemories = [];
let activeVibe = 'all';
let searchTerm = '';
let minRating = 0;
let sortMode = 'newest';
let communityMap = null;
let markersLayer = null;

function getCurrentUserId() {
    const fromGlobal = parseInt(window.CURRENT_USER_ID ?? '0', 10);
    if (!Number.isNaN(fromGlobal) && fromGlobal > 0) return fromGlobal;
    const fromBody = parseInt(document.body?.dataset?.userId || '0', 10);
    return Number.isNaN(fromBody) ? 0 : fromBody;
}

function isUserLoggedIn() {
    if (typeof window.IS_LOGGED_IN === 'boolean') return window.IS_LOGGED_IN;
    return document.body?.dataset?.loggedIn === '1';
}

function formatPrettyDate(isoDate) {
    if (!isoDate) return '';
    const d = new Date(isoDate + 'T00:00:00');
    return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

function formatShortDate(isoDate) {
    if (!isoDate) return '';
    const d = new Date(isoDate + 'T00:00:00');
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str ?? '';
    return div.innerHTML;
}

function buildStarsHtml(rawRating, filledClass = 'star-filled', emptyClass = 'star-empty') {
    const rating = Math.max(1, Math.min(5, parseInt(rawRating, 10) || 5));
    const filled = '★'.repeat(rating);
    const empty = '★'.repeat(5 - rating);
    return {
        rating,
        html: `<span class="${filledClass}">${filled}</span>${empty ? `<span class="${emptyClass}">${empty}</span>` : ''}`
    };
}

function updateCommunityStats(memories) {
    const storiesEl = document.getElementById('commStatStories');
    const explorersEl = document.getElementById('commStatExplorers');
    const avgEl = document.getElementById('commStatAvgRating');

    if (storiesEl) {
        storiesEl.textContent = String(memories.length).padStart(2, '0');
    }

    const uniqueAuthors = new Set(memories.map(m => m.user_id || m.author_name));
    if (explorersEl) {
        explorersEl.textContent = String(uniqueAuthors.size).padStart(2, '0');
    }

    if (avgEl) {
        if (memories.length === 0) {
            avgEl.textContent = '—';
        } else {
            const sum = memories.reduce((acc, m) => acc + (parseInt(m.rating, 10) || 5), 0);
            avgEl.textContent = `${(sum / memories.length).toFixed(1)} ★`;
        }
    }
}

function initCommunityMap() {
    const mapEl = document.getElementById('communityMap');
    if (!mapEl || typeof L === 'undefined') return;

    communityMap = L.map('communityMap').setView([23.8103, 90.4125], 6);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors'
    }).addTo(communityMap);

    markersLayer = L.layerGroup().addTo(communityMap);
}

const markerById = new Map();

function setPinHot(memoryId, on) {
    const marker = markerById.get(String(memoryId));
    const el = marker?.getElement?.();
    if (!el) return;
    el.classList.toggle('is-hot', on);
    marker.setZIndexOffset(on ? 1000 : 0);
}

function renderMapPins(memories) {
    const countPill = document.getElementById('communityPinCount');
    if (countPill) {
        countPill.textContent = `${memories.length} public ${memories.length === 1 ? 'pin' : 'pins'}`;
    }
    if (!communityMap || !markersLayer) return;

    markersLayer.clearLayers();
    markerById.clear();
    const bounds = [];

    const pinIcon = L.divIcon({
        className: 'cm-pin',
        html: '<span></span>',
        iconSize: [14, 14],
        iconAnchor: [7, 7],
        popupAnchor: [0, -10]
    });

    memories.forEach(mem => {
        const lat = parseFloat(mem.latitude);
        const lng = parseFloat(mem.longitude);
        if (Number.isNaN(lat) || Number.isNaN(lng)) return;

        const { rating } = buildStarsHtml(mem.rating);
        bounds.push([lat, lng]);

        const popupHtml = `
            <img class="cm-pop-img" src="${escapeHtml(mem.cover_photo || 'css/bg.jpg')}" alt="">
            <div class="cm-pop-body">
                <strong class="cm-pop-title">${escapeHtml(mem.title)}</strong>
                <span class="cm-pop-loc">${escapeHtml(mem.location_name)} &bull; ★ ${rating}.0</span>
                <button type="button" class="cm-pop-btn">Read story</button>
            </div>
        `;

        const marker = L.marker([lat, lng], { icon: pinIcon })
            .bindPopup(popupHtml, { className: 'cm-popup', closeButton: false })
            .addTo(markersLayer);

        marker.on('popupopen', (e) => {
            e.popup.getElement()?.querySelector('.cm-pop-btn')
                ?.addEventListener('click', () => openCommunityStoryModal(mem));
        });

        markerById.set(String(mem.id), marker);
    });

    if (bounds.length > 0) {
        communityMap.fitBounds(bounds, { padding: [40, 40], maxZoom: 12 });
    }
}

function openCommunityStoryModal(mem) {
    document.getElementById('storyViewerModal')?.remove();

    const title = escapeHtml(mem.title);
    const location = escapeHtml(mem.location_name);
    const author = escapeHtml(mem.author_name || 'Explorer');
    const date = formatPrettyDate(mem.visit_date);
    const story = escapeHtml(mem.story);
    const { rating, html: starsHtml } = buildStarsHtml(mem.rating, 'sv-star-filled', 'sv-star-empty');

    const photos = Array.isArray(mem.photos) && mem.photos.length > 0
        ? mem.photos
        : [mem.cover_photo || 'css/bg.jpg'];

    const tags = (mem.tags || '')
        .split(',')
        .map(t => t.trim())
        .filter(Boolean);

    const tagsMarkup = tags.length > 0
        ? `<div class="sv-tags">${tags.map(t => `<span class="sv-tag">${tagSvgs[t] || defaultTagSvg} ${escapeHtml(t)}</span>`).join('')}</div>`
        : '';

    const thumbsMarkup = photos.length > 1
        ? `
            <div class="sv-thumb-strip">
                ${photos.map((src, idx) => `
                    <button type="button" class="sv-thumb-btn ${idx === 0 ? 'active' : ''}" data-photo-idx="${idx}">
                        <img src="${escapeHtml(src)}" alt="${title} ${idx + 1}">
                    </button>
                `).join('')}
            </div>
        `
        : '';

    const viewer = document.createElement('div');
    viewer.id = 'storyViewerModal';
    viewer.className = 'sv-backdrop';
    viewer.innerHTML = `
        <article class="sv-modal" role="dialog" aria-modal="true">
            <div class="sv-hero">
                <img id="svHeroImg" src="${escapeHtml(photos[0])}" alt="${title}">
                <div class="sv-hero-gradient"></div>
                <div class="sv-hero-top">
                    <div class="sv-badges">
                        <span class="sv-pill">${starsHtml} <strong>${rating}.0</strong></span>
                        <span class="sv-pill">Shared by ${author}</span>
                    </div>
                    <button type="button" class="sv-close-btn" id="closeStoryViewer" aria-label="Close">&times;</button>
                </div>
            </div>

            ${thumbsMarkup}

            <div class="sv-content">
                <div class="sv-location-row">${pinSvg} <span>${location}</span></div>
                <h2 class="sv-title">${title}</h2>
                <div class="sv-meta-bar">
                    <span class="sv-meta-item">${calendarSvg} ${date}</span>
                    <span class="sv-meta-dot">&bull;</span>
                    <span class="sv-meta-item">${cameraSvg} ${photos.length} ${photos.length === 1 ? 'Photo' : 'Photos'}</span>
                </div>
                <hr class="sv-divider">
                <div class="sv-story-body">${story}</div>
                ${tagsMarkup}
            </div>

            <footer class="sv-footer">
                <button type="button" class="btn-ghost" id="svCloseFooterBtn">Close</button>
            </footer>
        </article>
    `;

    document.body.appendChild(viewer);
    const heroImg = viewer.querySelector('#svHeroImg');

    function closeStory() {
        document.removeEventListener('keydown', onEsc);
        viewer.remove();
    }

    function onEsc(ev) {
        if (ev.key === 'Escape') closeStory();
    }
    document.addEventListener('keydown', onEsc);

    viewer.addEventListener('click', (ev) => {
        const thumbBtn = ev.target.closest('.sv-thumb-btn');
        if (thumbBtn) {
            const idx = parseInt(thumbBtn.dataset.photoIdx, 10) || 0;
            if (heroImg) heroImg.src = photos[idx];
            viewer.querySelectorAll('.sv-thumb-btn').forEach(b => b.classList.remove('active'));
            thumbBtn.classList.add('active');
            return;
        }
        if (
            ev.target === viewer ||
            ev.target.closest('#closeStoryViewer') ||
            ev.target.closest('#svCloseFooterBtn')
        ) {
            closeStory();
        }
    });
}

function renderCards(memories) {
    const grid = document.getElementById('communityGrid');
    const emptyState = document.getElementById('communityEmptyState');
    if (!grid) return;

    grid.setAttribute('aria-busy', 'false');

    emptyState?.classList.toggle('hidden', memories.length > 0);
    if (memories.length === 0) {
        grid.innerHTML = '';
        return;
    }

    const currentUserId = getCurrentUserId();
    const loggedIn = isUserLoggedIn();

    grid.innerHTML = memories.map((mem, idx) => {
        const title = escapeHtml(mem.title);
        const location = escapeHtml(mem.location_name);
        const author = escapeHtml(mem.author_name || 'Explorer');
        const authorInitial = escapeHtml((mem.author_name || 'E').trim().charAt(0).toUpperCase());
        const { rating } = buildStarsHtml(mem.rating);

        const followingBadge = mem.is_following_author
            ? `<span class="cm-following">Following</span>`
            : '';

        const reactionCount = parseInt(mem.reaction_count, 10) || 0;
        const commentCount = parseInt(mem.comment_count, 10) || 0;
        const reactedClass = mem.user_reacted ? 'is-active active' : '';
        const isOtherUserStory = loggedIn && Number(mem.user_id) !== currentUserId;

        const reportRowHtml = isOtherUserStory
            ? `
                <div class="community-card-report-row">
                    <button
                        type="button"
                        class="btn-report-story card-report-btn js-report-story-btn"
                        data-memory-id="${Number(mem.id)}"
                        data-memory-title="${title}"
                        title="Report this story"
                    >Report</button>
                </div>
            `
            : '';

        return `
            <article class="memory-card postcard-card" data-mem-idx="${idx}" data-memory-id="${Number(mem.id)}" data-author-id="${Number(mem.user_id)}" data-memory-title="${title}">
                <div class="card-image-wrap">
                    <img src="${escapeHtml(mem.cover_photo || 'css/bg.jpg')}" alt="${title}" loading="lazy">
                    ${reportRowHtml}
                </div>
                <div class="card-body">
                    <div class="postcard-meta-line">
                        <span class="postcard-location" title="${location}">
                            ${pinSvg}
                            <span>${location}</span>
                        </span>
                        <span class="postcard-dot">&bull;</span>
                        <span class="postcard-date">${formatShortDate(mem.visit_date)}</span>
                        <span class="postcard-rating" title="Rated ${rating} out of 5">★ ${rating}.0</span>
                    </div>

                    <h3 class="card-title" role="button" tabindex="0" title="${title}">${title}</h3>
                    <p class="card-excerpt">${escapeHtml(mem.story)}</p>

                    <div class="community-card-footer">
                        <span class="postcard-author-pill" role="link" tabindex="0" title="Shared by ${author}">
                            <span class="author-chip-avatar">${authorInitial}</span>
                            <span class="author-chip-name">${author}</span>
                            ${followingBadge}
                        </span>
                        <div class="community-card-actions">
                            <button type="button" class="card-social-pill social-action-btn reaction-btn js-reaction-btn ${reactedClass}" data-memory-id="${Number(mem.id)}" aria-label="Like story">
                                ${heartSvg}
                                <span class="reaction-count js-reaction-count">${reactionCount}</span>
                            </button>
                            <button type="button" class="card-social-pill social-action-btn comment-trigger-btn js-open-comments-btn" data-memory-id="${Number(mem.id)}" aria-label="Comments">
                                ${commentSvg}
                                <span class="comment-count js-comment-count">${commentCount}</span>
                            </button>
                        </div>
                    </div>
                </div>
            </article>
        `;
    }).join('');

    grid.querySelectorAll('.memory-card').forEach(card => {
        const idx = parseInt(card.dataset.memIdx, 10);
        const mem = memories[idx];
        if (!mem) return;

        const openStory = () => openCommunityStoryModal(mem);
        const goToAuthor = () => {
            const authorId = parseInt(mem.user_id, 10);
            if (authorId > 0) window.location.href = `public_profile.php?id=${authorId}`;
        };

        const author = card.querySelector('.postcard-author-pill');
        author?.addEventListener('click', (e) => { e.stopPropagation(); goToAuthor(); });
        author?.addEventListener('keydown', (e) => { if (e.key === 'Enter') goToAuthor(); });

        const titleEl = card.querySelector('.card-title');
        titleEl?.addEventListener('click', openStory);
        titleEl?.addEventListener('keydown', (e) => { if (e.key === 'Enter') openStory(); });

        card.querySelector('.card-image-wrap')?.addEventListener('click', (e) => {
            if (e.target.closest('.community-card-report-row')) return;
            openStory();
        });
    });
}

function applyFilters() {
    const filtered = allPublicMemories.filter(mem => {
        const rating = parseInt(mem.rating, 10) || 5;
        const matchesVibe = activeVibe === 'all' || (mem.tags || '').toLowerCase().includes(activeVibe.toLowerCase());
        const matchesRating = minRating === 0 || rating >= minRating;
        const haystack = `${mem.title} ${mem.location_name} ${mem.story} ${mem.tags} ${mem.author_name}`.toLowerCase();
        const matchesSearch = !searchTerm || haystack.includes(searchTerm);
        return matchesVibe && matchesRating && matchesSearch;
    });

    filtered.sort((a, b) => {
        // Keep posts from followed explorers pinned at the top
        const followDiff = (b.is_following_author ? 1 : 0) - (a.is_following_author ? 1 : 0);
        if (followDiff !== 0) return followDiff;

        if (sortMode === 'highest_rated') {
            return (parseInt(b.rating, 10) || 5) - (parseInt(a.rating, 10) || 5);
        }
        if (sortMode === 'oldest') {
            return new Date(a.visit_date || 0) - new Date(b.visit_date || 0);
        }
        if (sortMode === 'az') {
            return (a.title || '').localeCompare(b.title || '');
        }
        return new Date(b.visit_date || 0) - new Date(a.visit_date || 0);
    });

    /* NEW: "Showing X of Y stories" line */
    const countEl = document.getElementById('communityResultCount');
    if (countEl) {
        countEl.innerHTML = `Showing <strong>${filtered.length}</strong> of ${allPublicMemories.length} stories`;
    }

    renderCards(filtered);
    renderMapPins(filtered);
}

function setupCommunityCustomVibes() {
    const vibeBar = document.getElementById('communityVibeBar');
    const openBtn = document.getElementById('communityOpenAddVibeBtn');
    const creatorBox = document.getElementById('communityInlineVibeCreator');
    const input = document.getElementById('communitySidebarVibeInput');
    const saveBtn = document.getElementById('communitySaveVibeBtn');
    const cancelBtn = document.getElementById('communityCancelVibeBtn');

    if (!vibeBar || !openBtn || !creatorBox || !input) return;

    const STORAGE_KEY = 'travellog_custom_vibes';

    function getSavedVibes() {
        try {
            const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    }

    function saveVibes(list) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
        } catch {}
    }

    function appendVibePill(label, activate = false) {
        const existing = Array.from(vibeBar.querySelectorAll('.filter-pill[data-vibe]'))
            .find(btn => (btn.dataset.vibe || '').toLowerCase() === label.toLowerCase());

        if (existing) {
            if (activate) existing.click();
            return existing;
        }

        const pill = document.createElement('button');
        pill.type = 'button';
        pill.className = 'filter-pill custom-filter-pill';
        pill.dataset.vibe = label;
        pill.innerHTML = `${escapeHtml(label)} <span class="remove-vibe-x" title="Remove">×</span>`;

        pill.querySelector('.remove-vibe-x')?.addEventListener('click', (e) => {
            e.stopPropagation();
            const updated = getSavedVibes().filter(v => v.toLowerCase() !== label.toLowerCase());
            saveVibes(updated);
            if (pill.classList.contains('active')) {
                vibeBar.querySelector('.filter-pill[data-vibe="all"]')?.click();
            }
            pill.remove();
        });

        vibeBar.insertBefore(pill, openBtn);

        if (activate) pill.click();
        return pill;
    }

    // Restore custom vibes added in either Community or My Journal
    getSavedVibes().forEach(v => appendVibePill(v, false));

    function openCreator() {
        creatorBox.classList.remove('hidden');
        openBtn.classList.add('hidden');
        input.value = '';
        input.focus();
    }

    function closeCreator() {
        creatorBox.classList.add('hidden');
        openBtn.classList.remove('hidden');
        input.value = '';
    }

    function commitVibe() {
        const clean = input.value.trim().replace(/\s+/g, ' ');
        if (!clean) {
            closeCreator();
            return;
        }
        const saved = getSavedVibes();
        if (!saved.some(v => v.toLowerCase() === clean.toLowerCase())) {
            saved.push(clean);
            saveVibes(saved);
        }
        appendVibePill(clean, true);
        closeCreator();
    }

    openBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        openCreator();
    });

    saveBtn?.addEventListener('click', commitVibe);
    cancelBtn?.addEventListener('click', closeCreator);

    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            commitVibe();
        } else if (e.key === 'Escape') {
            closeCreator();
        }
    });
}

/* NEW: replace skeletons with a clear message if loading fails */
function showFeedError() {
    const grid = document.getElementById('communityGrid');
    if (!grid) return;
    grid.setAttribute('aria-busy', 'false');
    grid.innerHTML = '<p class="community-loading-msg">Could not load stories. Refresh the page to try again.</p>';
}

document.addEventListener('DOMContentLoaded', async () => {
    initCommunityMap();
    setupCommunityCustomVibes();

    // Hovering a story card enlarges its pin on the map
    const gridEl = document.getElementById('communityGrid');
    let hotId = null;
    const setHot = (id) => {
        if (id === hotId) return;
        if (hotId) setPinHot(hotId, false);
        hotId = id;
        if (hotId) setPinHot(hotId, true);
    };
    gridEl?.addEventListener('mouseover', (e) => setHot(e.target.closest('.postcard-card')?.dataset.memoryId || null));
    gridEl?.addEventListener('mouseleave', () => setHot(null));
    gridEl?.addEventListener('focusin', (e) => setHot(e.target.closest('.postcard-card')?.dataset.memoryId || null));
    gridEl?.addEventListener('focusout', () => setHot(null));

    document.getElementById('communitySearch')?.addEventListener('input', (e) => {
        searchTerm = e.target.value.trim().toLowerCase();
        applyFilters();
    });

    document.getElementById('communityVibeBar')?.addEventListener('click', (e) => {
        const pill = e.target.closest('.filter-pill');
        if (!pill || pill.id === 'communityOpenAddVibeBtn') return;
        document.querySelectorAll('#communityVibeBar .filter-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        activeVibe = pill.dataset.vibe || 'all';
        applyFilters();
    });

    document.getElementById('communityRatingFilter')?.addEventListener('change', (e) => {
        minRating = parseInt(e.target.value, 10) || 0;
        applyFilters();
    });

    document.getElementById('communitySortFilter')?.addEventListener('change', (e) => {
        sortMode = e.target.value || 'newest';
        applyFilters();
    });

    try {
        const res = await fetch('api/get_memories.php?mode=public');
        const data = await res.json();
        if (data.success && Array.isArray(data.memories)) {
            allPublicMemories = data.memories;
            window.allPublicMemories = allPublicMemories;
            updateCommunityStats(allPublicMemories);
            applyFilters();
        } else {
            showFeedError();
        }
    } catch (err) {
        console.error('Failed to load community feed:', err);
        showFeedError();
    }
});