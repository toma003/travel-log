/* 
   DASHBOARD MODULE — STORY VIEWER & LIGHTBOX
 */

const tagEmojis = {
    Mountains: '⛰️',
    Beach: '🌊',
    City: '🏙️',
    Roadtrip: '🚗',
    Food: '🍜',
    Nature: '🌿',
    Photography: '📷'
};

function renderStoryStars(rawRating) {
    const rating = Math.max(1, Math.min(5, parseInt(rawRating, 10) || 5));
    const filled = '★'.repeat(rating);
    const empty = '★'.repeat(5 - rating);
    return {
        rating,
        html: `<span class="sv-star-filled">${filled}</span>${empty ? `<span class="sv-star-empty">${empty}</span>` : ''}`
    };
}

function openPhotoLightbox(photos, startIndex = 0, title = '') {
    document.getElementById('photoLightboxModal')?.remove();
    let currentIndex = startIndex;

    const lightbox = document.createElement('div');
    lightbox.id = 'photoLightboxModal';
    lightbox.style.cssText = `
        position:fixed; inset:0; background:rgba(12,16,14,0.94); backdrop-filter:blur(6px);
        z-index:10000; display:flex; align-items:center; justify-content:center; padding:24px;
        user-select:none;
    `;

    const showNav = photos.length > 1;
    lightbox.innerHTML = `
        <button type="button" id="closeLightboxBtn" aria-label="Close lightbox"
                style="position:absolute; top:20px; right:24px; border:none; background:rgba(255,255,255,0.16);
                       color:#FFFFFF; width:42px; height:42px; border-radius:50%; font-size:1.4rem; cursor:pointer;">×</button>
        ${showNav ? `
            <button type="button" id="prevLightboxBtn" aria-label="Previous photo"
                    style="position:absolute; left:22px; top:50%; transform:translateY(-50%); border:none;
                           background:rgba(255,255,255,0.16); color:#FFFFFF; width:46px; height:46px;
                           border-radius:50%; font-size:1.6rem; cursor:pointer;">‹</button>
            <button type="button" id="nextLightboxBtn" aria-label="Next photo"
                    style="position:absolute; right:22px; top:50%; transform:translateY(-50%); border:none;
                           background:rgba(255,255,255,0.16); color:#FFFFFF; width:46px; height:46px;
                           border-radius:50%; font-size:1.6rem; cursor:pointer;">›</button>
        ` : ''}
        <div style="max-width:90vw; max-height:86vh; display:flex; flex-direction:column; align-items:center; gap:12px;">
            <img id="lightboxActiveImg" src="${photos[currentIndex]}" alt="${title}"
                 style="max-width:90vw; max-height:78vh; object-fit:contain; border-radius:14px; box-shadow:0 24px 64px rgba(0,0,0,0.55);">
            <span id="lightboxCounter" style="color:#E2E8E4; font-size:0.85rem; font-weight:600; letter-spacing:0.6px;">
                ${currentIndex + 1} / ${photos.length}
            </span>
        </div>
    `;

    document.body.appendChild(lightbox);

    const activeImg = lightbox.querySelector('#lightboxActiveImg');
    const counterEl = lightbox.querySelector('#lightboxCounter');

    function updateSlide(newIndex) {
        currentIndex = (newIndex + photos.length) % photos.length;
        if (activeImg) activeImg.src = photos[currentIndex];
        if (counterEl) counterEl.textContent = `${currentIndex + 1} / ${photos.length}`;
    }

    function closeLightbox() {
        document.removeEventListener('keydown', handleKeydown);
        lightbox.remove();
    }

    function handleKeydown(ev) {
        if (ev.key === 'Escape') closeLightbox();
        if (showNav && ev.key === 'ArrowRight') updateSlide(currentIndex + 1);
        if (showNav && ev.key === 'ArrowLeft') updateSlide(currentIndex - 1);
    }

    document.addEventListener('keydown', handleKeydown);

    lightbox.querySelector('#prevLightboxBtn')?.addEventListener('click', (ev) => {
        ev.stopPropagation();
        updateSlide(currentIndex - 1);
    });
    lightbox.querySelector('#nextLightboxBtn')?.addEventListener('click', (ev) => {
        ev.stopPropagation();
        updateSlide(currentIndex + 1);
    });
    lightbox.addEventListener('click', (ev) => {
        if (ev.target === lightbox || ev.target.id === 'closeLightboxBtn') closeLightbox();
    });
}

export function initStoryGallery() {
    document.addEventListener('click', (e) => {
        const viewBtn = e.target.closest('.view-story-action');
        if (!viewBtn) return;

        const card = viewBtn.closest('.memory-card');
        if (!card) return;

        document.querySelectorAll('.card-dropdown').forEach(d => d.classList.add('hidden'));

        const title = card.dataset.title || card.querySelector('.card-title')?.textContent?.trim() || '';
        const location = card.querySelector('.card-location span')?.textContent?.trim() || '';
        const date = card.querySelector('.card-date-text')?.textContent?.trim() || '';
        const story = card.querySelector('.card-excerpt')?.textContent?.trim() || '';
        const fallbackImg = card.querySelector('.card-image-wrap img')?.src || 'css/bg.jpg';
        const visibility = card.dataset.visibility === 'public' ? 'public' : 'private';
        const { rating, html: starsHtml } = renderStoryStars(card.dataset.rating);

        let photos = [fallbackImg];
        if (card.dataset.photos) {
            try {
                const parsed = JSON.parse(card.dataset.photos);
                if (Array.isArray(parsed) && parsed.length > 0) photos = parsed;
            } catch (_) {}
        }

        const tags = (card.dataset.tags || '')
            .split(',')
            .map(t => t.trim())
            .filter(Boolean);

        const tagsMarkup = tags.length > 0
            ? `<div class="sv-tags">${tags.map(t => `<span class="sv-tag">${tagEmojis[t] || '✨'} ${t}</span>`).join('')}</div>`
            : '';

        const thumbsMarkup = photos.length > 1
            ? `
                <div class="sv-thumb-strip" role="group" aria-label="Memory photos">
                    ${photos.map((src, idx) => `
                        <button type="button" class="sv-thumb-btn ${idx === 0 ? 'active' : ''}" data-photo-idx="${idx}" aria-label="View photo ${idx + 1}">
                            <img src="${src}" alt="${title} thumbnail ${idx + 1}">
                        </button>
                    `).join('')}
                </div>
            `
            : '';

        document.getElementById('storyViewerModal')?.remove();

        const viewer = document.createElement('div');
        viewer.id = 'storyViewerModal';
        viewer.className = 'sv-backdrop';

        viewer.innerHTML = `
            <article class="sv-modal" role="dialog" aria-modal="true" aria-labelledby="svStoryTitle">
                <!-- Hero Cover Image -->
                <div class="sv-hero">
                    <img id="svHeroImg" src="${photos[0]}" alt="${title}">
                    <div class="sv-hero-gradient"></div>

                    <div class="sv-hero-top">
                        <div class="sv-badges">
                            <span class="sv-pill sv-rating-pill" title="Rated ${rating} out of 5">
                                ${starsHtml} <strong>${rating}.0</strong>
                            </span>
                            <span class="sv-pill sv-vis-pill">
                                ${visibility === 'public' ? '🌍 Public' : '🔒 Private'}
                            </span>
                        </div>
                        <button type="button" class="sv-close-btn" id="closeStoryViewer" aria-label="Close story">&times;</button>
                    </div>

                    <button type="button" class="sv-zoom-btn" id="svZoomHeroBtn" title="Expand photo">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                            <polyline points="15 3 21 3 21 9"/>
                            <polyline points="9 21 3 21 3 15"/>
                            <line x1="21" y1="3" x2="14" y2="10"/>
                            <line x1="3" y1="21" x2="10" y2="14"/>
                        </svg>
                        <span>${photos.length > 1 ? `View Gallery (${photos.length})` : 'Expand Photo'}</span>
                    </button>
                </div>

                ${thumbsMarkup}

                <!-- Editorial Story Content -->
                <div class="sv-content">
                    <div class="sv-location-row">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3">
                            <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
                            <circle cx="12" cy="10" r="3"/>
                        </svg>
                        <span>${location}</span>
                    </div>

                    <h2 class="sv-title" id="svStoryTitle">${title}</h2>

                    <div class="sv-meta-bar">
                        <span class="sv-meta-item">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <rect x="3" y="4" width="18" height="18" rx="2"/>
                                <line x1="16" y1="2" x2="16" y2="6"/>
                                <line x1="8" y1="2" x2="8" y2="6"/>
                                <line x1="3" y1="10" x2="21" y2="10"/>
                            </svg>
                            ${date}
                        </span>
                        <span class="sv-meta-dot">&bull;</span>
                        <span class="sv-meta-item">
                            📷 ${photos.length} ${photos.length === 1 ? 'Photo' : 'Photos'}
                        </span>
                    </div>

                    <hr class="sv-divider">

                    <div class="sv-story-body">${story}</div>

                    ${tagsMarkup}
                </div>

                <!-- Modal Footer -->
                <footer class="sv-footer">
                    <button type="button" class="btn-ghost" id="svCloseFooterBtn">Close</button>
                    <button type="button" class="btn-primary-green" id="svEditMemoryBtn">✎ Edit Memory</button>
                </footer>
            </article>
        `;

        document.body.appendChild(viewer);

        let activePhotoIndex = 0;
        const heroImg = viewer.querySelector('#svHeroImg');

        function closeStoryModal() {
            document.removeEventListener('keydown', onStoryKeydown);
            viewer.remove();
        }

        function onStoryKeydown(ev) {
            if (ev.key === 'Escape' && !document.getElementById('photoLightboxModal')) {
                closeStoryModal();
            }
        }
        document.addEventListener('keydown', onStoryKeydown);

        viewer.addEventListener('click', (ev) => {
            // Switch hero photo via thumbnail strip
            const thumbBtn = ev.target.closest('.sv-thumb-btn');
            if (thumbBtn) {
                activePhotoIndex = parseInt(thumbBtn.dataset.photoIdx, 10) || 0;
                if (heroImg) heroImg.src = photos[activePhotoIndex];
                viewer.querySelectorAll('.sv-thumb-btn').forEach(b => b.classList.remove('active'));
                thumbBtn.classList.add('active');
                return;
            }

            // Open full-screen lightbox when clicking hero image or Expand button
            if (ev.target === heroImg || ev.target.closest('#svZoomHeroBtn')) {
                openPhotoLightbox(photos, activePhotoIndex, title);
                return;
            }

            // Transition directly to Edit Memory modal
            if (ev.target.closest('#svEditMemoryBtn')) {
                closeStoryModal();
                card.querySelector('.edit-action')?.click();
                return;
            }

            // Close triggers
            if (
                ev.target === viewer ||
                ev.target.closest('#closeStoryViewer') ||
                ev.target.closest('#svCloseFooterBtn')
            ) {
                closeStoryModal();
            }
        });
    });
}