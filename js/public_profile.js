(function () {
    const appEl = document.getElementById('publicProfileApp');
    const profileId = parseInt(window.PUBLIC_PROFILE_ID || document.body?.dataset?.profileId || '0', 10);

    const pinSvg = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`;
    const calendarSvg = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>`;
    const cameraSvg = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>`;
    const heartSvg = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`;
    const commentSvg = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`;

    function escapeHtml(str) {
        const div = document.createElement('div');
        div.textContent = str ?? '';
        return div.innerHTML;
    }

    function formatShortDate(isoDate) {
        if (!isoDate) return '';
        const d = new Date(String(isoDate).slice(0, 10) + 'T00:00:00');
        if (Number.isNaN(d.getTime())) return '';
        return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }

    function formatPrettyDate(isoDate) {
        if (!isoDate) return '';
        const d = new Date(String(isoDate).slice(0, 10) + 'T00:00:00');
        if (Number.isNaN(d.getTime())) return '';
        return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    }

    function formatMemberYear(rawDate) {
        if (!rawDate) return 'Explorer';
        const normalized = String(rawDate).includes('T') ? rawDate : String(rawDate).replace(' ', 'T');
        const d = new Date(normalized);
        if (Number.isNaN(d.getTime())) return 'Explorer';
        return `Joined ${d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}`;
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

    function renderPublicCards(memories, isOwnProfile) {
        if (!Array.isArray(memories) || memories.length === 0) {
            return `
                <div class="pub-empty-box">
                    <h3>No public stories yet</h3>
                    <p>This explorer hasn't published any approved public travel stories yet.</p>
                </div>
            `;
        }

        const loggedIn = document.body?.dataset?.loggedIn === '1';

        return `
            <div class="community-grid" id="communityGrid">
                ${memories.map((mem, idx) => {
                    const title = escapeHtml(mem.title);
                    const location = escapeHtml(mem.location_name);
                    const author = escapeHtml(mem.author_name || 'Explorer');
                    const authorInitial = escapeHtml((mem.author_name || 'E').trim().charAt(0).toUpperCase());
                    const { rating, html: badgeStars } = buildStarsHtml(mem.rating);
                    const reactionCount = parseInt(mem.reaction_count, 10) || 0;
                    const commentCount = parseInt(mem.comment_count, 10) || 0;
                    const reactedClass = mem.user_reacted ? 'is-active active' : '';

                    const photoCount = Array.isArray(mem.photos) ? mem.photos.length : (parseInt(mem.photo_count, 10) || 1);
                    const photoCountBadge = photoCount > 1
                        ? `<span class="card-photo-count">${cameraSvg} ${photoCount}</span>`
                        : '';

                    const tagsHtml = (mem.tags || 'Adventure').split(',').filter(Boolean).map(t => {
                        const clean = t.trim();
                        return `<span class="mini-tag">${escapeHtml(clean)}</span>`;
                    }).join('');

                    const reportRowHtml = (loggedIn && !isOwnProfile)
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
                            <div class="card-image-wrap" style="cursor:pointer;">
                                <img src="${escapeHtml(mem.cover_photo || 'css/bg.jpg')}" alt="${title}">
                                <div class="postcard-img-scrim"></div>
                                <span class="card-rating-badge" title="Rated ${rating} out of 5">
                                    ${badgeStars} <span class="rating-num">${rating}.0</span>
                                </span>
                                ${photoCountBadge}
                                <span class="postcard-author-pill">
                                    <span class="author-chip-avatar">${authorInitial}</span>
                                    <span class="author-chip-name">${author}</span>
                                </span>
                            </div>
                            <div class="card-body">
                                <h3 class="card-title" title="${title}">${title}</h3>
                                <div class="postcard-meta-line">
                                    <span class="postcard-location" title="${location}">
                                        ${pinSvg}
                                        <span>${location}</span>
                                    </span>
                                    <span class="postcard-dot">&bull;</span>
                                    <span class="postcard-date">${formatShortDate(mem.visit_date)}</span>
                                </div>
                                <p class="card-excerpt">${escapeHtml(mem.story)}</p>
                                <div class="card-tags">${tagsHtml}</div>
                                <div class="community-card-footer">
                                    <button type="button" class="btn-read-more">Read Story →</button>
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
                                ${reportRowHtml}
                            </div>
                        </article>
                    `;
                }).join('')}
            </div>
        `;
    }

    function openStoryModal(mem) {
        document.getElementById('storyViewerModal')?.remove();
        const photos = Array.isArray(mem.photos) && mem.photos.length > 0 ? mem.photos : [mem.cover_photo || 'css/bg.jpg'];
        const title = escapeHtml(mem.title);
        const location = escapeHtml(mem.location_name);
        const author = escapeHtml(mem.author_name || 'Explorer');
        const story = escapeHtml(mem.story);
        const date = formatPrettyDate(mem.visit_date);
        const { rating, html: starsHtml } = buildStarsHtml(mem.rating, 'sv-star-filled', 'sv-star-empty');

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

        const modal = document.createElement('div');
        modal.id = 'storyViewerModal';
        modal.className = 'sv-backdrop';
        modal.innerHTML = `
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
                </div>
                <footer class="sv-footer">
                    <button type="button" class="btn-ghost" id="svCloseFooterBtn">Close</button>
                </footer>
            </article>
        `;

        document.body.appendChild(modal);
        const heroImg = modal.querySelector('#svHeroImg');
        const close = () => modal.remove();
        modal.addEventListener('click', (e) => {
            const thumbBtn = e.target.closest('.sv-thumb-btn');
            if (thumbBtn) {
                const idx = parseInt(thumbBtn.dataset.photoIdx, 10) || 0;
                if (heroImg) heroImg.src = photos[idx];
                modal.querySelectorAll('.sv-thumb-btn').forEach(b => b.classList.remove('active'));
                thumbBtn.classList.add('active');
                return;
            }
            if (e.target === modal || e.target.closest('#closeStoryViewer, #svCloseFooterBtn')) {
                close();
            }
        });
    }

    document.addEventListener('DOMContentLoaded', async () => {
        if (!appEl) return;
        if (!profileId) {
            appEl.innerHTML = '<div class="pub-empty-box"><h3>Profile not specified</h3><p>Open a story card on Community and click the explorer name to view their public profile.</p></div>';
            return;
        }

        try {
            const res = await fetch(`api/get_public_profile.php?user_id=${encodeURIComponent(profileId)}`);
            const data = await res.json();
            if (!res.ok || !data.success) {
                appEl.innerHTML = `<div class="pub-empty-box"><h3>${escapeHtml(data.message || 'Profile unavailable')}</h3></div>`;
                return;
            }

            const p = data.profile;
            const s = data.stats;
            const memories = Array.isArray(data.memories) ? data.memories : [];
            const loggedIn = document.body?.dataset?.loggedIn === '1';
            window.allPublicMemories = memories;

            const initial = escapeHtml((p.full_name || 'E').trim().charAt(0).toUpperCase());
            const avatarMarkup = p.avatar_path
                ? `<img src="${escapeHtml(p.avatar_path)}" alt="${escapeHtml(p.full_name)}" class="pub-avatar-img">`
                : `<div class="pub-avatar-fallback">${initial}</div>`;

            const locationMarkup = p.location
                ? `<span class="pub-meta-chip">${pinSvg} ${escapeHtml(p.location)}</span>`
                : '';

            const bioMarkup = p.bio
                ? `<p class="pub-bio">${escapeHtml(p.bio)}</p>`
                : `<p class="pub-bio pub-bio-muted">This explorer hasn't added a bio yet.</p>`;

            let ownActionMarkup = '';
            if (data.is_own_profile) {
                ownActionMarkup = `<a href="profile.php" class="btn-primary nav-link-clean">Edit My Profile &amp; Security</a>`;
            } else if (loggedIn) {
                const isFollowing = Boolean(data.is_following);
                ownActionMarkup = `<button type="button" id="pubFollowBtn" class="btn-primary pub-follow-btn ${isFollowing ? 'is-following' : ''}" data-user-id="${Number(p.id)}">${isFollowing ? 'Following ✓' : '+ Follow'}</button>`;
            }

            // Unique places this explorer has written about
            const places = [...new Set(memories.map(m => (m.location_name || '').trim()).filter(Boolean))];
            const placesMarkup = places.length
                ? `<div class="pub-route">
                        <span class="pub-places-label">Travel route</span>
                        <ol class="pub-route-list">
                            ${places.map((pl, i) => `<li class="pub-route-stop"><span class="pub-route-num">${i + 1}</span><span class="pub-route-name" title="${escapeHtml(pl)}">${escapeHtml(pl)}</span></li>`).join('')}
                        </ol>
                   </div>`
                : '';

            const statIcon = {
                stories: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`,
                places: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m16.2 7.8-2.1 6.3-6.3 2.1 2.1-6.3z"/></svg>`,
                likes: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`,
                rating: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/></svg>`
            };
            const statMarkup = (icon, val, label, valId = '') => `
                <div class="pub-stat-card">
                    <span class="pub-stat-val"${valId ? ` id="${valId}"` : ''}>${val}</span>
                    <span class="pub-stat-lbl">${label}</span>
                </div>`;
            appEl.innerHTML = `
                <section class="pub-profile-card">
                    <div class="pub-profile-top">
                        <div class="pub-identity">
                            <div class="pub-avatar-ring">${avatarMarkup}</div>
                            <div>
                                <span class="pub-eyebrow">Explorer</span>
                                <h1 class="pub-name">${escapeHtml(p.full_name)}</h1>
                                <div class="pub-meta-row">
                                    ${locationMarkup}
                                    <span class="pub-meta-chip">${calendarSvg} ${escapeHtml(formatMemberYear(p.member_since))}</span>
                                </div>
                            </div>
                        </div>
                        <div class="pub-actions-top">
                            ${ownActionMarkup}
                        </div>
                    </div>

                    ${bioMarkup}
                    ${placesMarkup}

                    <div class="pub-stats-grid">
                        ${statMarkup(statIcon.stories, Number(s.public_stories) || 0, 'Public Stories')}
                        ${statMarkup(statIcon.places, places.length, places.length === 1 ? 'Place Explored' : 'Places Explored')}
                        ${statMarkup(statIcon.stories, Number(s.followers) || 0, 'Followers', 'pubStatFollowers')}
                        ${statMarkup(statIcon.stories, Number(s.following) || 0, 'Following', 'pubStatFollowing')}
                        ${statMarkup(statIcon.likes, Number(s.total_likes) || 0, 'Total Likes')}
                        ${statMarkup(statIcon.rating, s.avg_rating !== null ? `${s.avg_rating} <span class="star">★</span>` : '—', 'Avg Rating')}
                    </div>
                </section>

                <section class="pub-stories-section">
                    <div class="pub-section-head">
                        <div class="pub-section-title">
                            <h2>Stories by ${escapeHtml(p.full_name)}</h2>
                            <span class="pub-count-pill">${memories.length} ${memories.length === 1 ? 'Story' : 'Stories'}</span>
                            <span class="pub-section-rule"></span>
                        </div>
                        ${memories.length > 1 ? `
                        <div class="pub-sort" role="group" aria-label="Sort stories">
                            <button type="button" class="pub-sort-btn is-active" data-sort="latest">Latest</button>
                            <button type="button" class="pub-sort-btn" data-sort="top">Top rated</button>
                            <button type="button" class="pub-sort-btn" data-sort="liked">Most liked</button>
                        </div>` : ''}
                    </div>
                    <div id="pubStoriesMount"></div>
                </section>
            `;

            const followBtn = appEl.querySelector('#pubFollowBtn');
            followBtn?.addEventListener('click', async () => {
                followBtn.disabled = true;
                try {
                    const fRes = await fetch('api/toggle_follow.php', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ user_id: Number(p.id) })
                    });
                    const fData = await fRes.json();
                    if (fRes.ok && fData.success) {
                        followBtn.classList.toggle('is-following', Boolean(fData.is_following));
                        followBtn.textContent = fData.is_following ? 'Following ✓' : '+ Follow';
                        const followersEl = appEl.querySelector('#pubStatFollowers');
                        const followingEl = appEl.querySelector('#pubStatFollowing');
                        if (followersEl) followersEl.textContent = Number(fData.followers_count) || 0;
                        if (followingEl) followingEl.textContent = Number(fData.following_count) || 0;
                    }
                } catch (err) {
                    console.error('Follow toggle failed:', err);
                } finally {
                    followBtn.disabled = false;
                }
            });

            const sorters = {
                latest: (a, b) => String(b.visit_date || '').localeCompare(String(a.visit_date || '')),
                top:    (a, b) => (parseInt(b.rating, 10) || 0) - (parseInt(a.rating, 10) || 0),
                liked:  (a, b) => (parseInt(b.reaction_count, 10) || 0) - (parseInt(a.reaction_count, 10) || 0)
            };
            const mountEl = appEl.querySelector('#pubStoriesMount');

            function mountStories(sortKey) {
                const list = [...memories].sort(sorters[sortKey] || sorters.latest);
                window.allPublicMemories = list;
                mountEl.innerHTML = renderPublicCards(list, Boolean(data.is_own_profile));
                mountEl.querySelectorAll('.memory-card').forEach((card) => {
                    const mem = list[parseInt(card.dataset.memIdx, 10)];
                    if (!mem) return;
                    card.querySelector('.btn-read-more')?.addEventListener('click', () => openStoryModal(mem));
                    card.querySelector('.card-image-wrap')?.addEventListener('click', () => openStoryModal(mem));
                });
            }

            appEl.querySelectorAll('.pub-sort-btn').forEach((btn) => {
                btn.addEventListener('click', () => {
                    appEl.querySelectorAll('.pub-sort-btn').forEach(b => b.classList.remove('is-active'));
                    btn.classList.add('is-active');
                    mountStories(btn.dataset.sort);
                });
            });

            mountStories('latest');
        } catch (err) {
            console.error(err);
            appEl.innerHTML = '<div class="pub-empty-box"><h3>Unable to load profile</h3><p>Please try again in a moment.</p></div>';
        }
    });
})();