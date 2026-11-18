/* 
   DASHBOARD MODULE — STORY VIEWER & LIGHTBOX
 */

function openPhotoLightbox(photos, startIndex = 0, title = '') {
    document.getElementById('photoLightboxModal')?.remove();
    let currentIndex = startIndex;

    const lightbox = document.createElement('div');
    lightbox.id = 'photoLightboxModal';
    lightbox.style.cssText = `
        position:fixed; inset:0; background:rgba(12,16,14,0.92); z-index:10000;
        display:flex; align-items:center; justify-content:center; padding:24px;
        user-select:none;
    `;

    const showNav = photos.length > 1;
    lightbox.innerHTML = `
        <button type="button" id="closeLightboxBtn" aria-label="Close lightbox"
                style="position:absolute; top:20px; right:24px; border:none; background:rgba(255,255,255,0.16);
                       color:#FFFFFF; width:40px; height:40px; border-radius:50%; font-size:1.35rem; cursor:pointer;">×</button>
        ${showNav ? `
            <button type="button" id="prevLightboxBtn" aria-label="Previous photo"
                    style="position:absolute; left:22px; top:50%; transform:translateY(-50%); border:none;
                           background:rgba(255,255,255,0.16); color:#FFFFFF; width:44px; height:44px;
                           border-radius:50%; font-size:1.5rem; cursor:pointer;">‹</button>
            <button type="button" id="nextLightboxBtn" aria-label="Next photo"
                    style="position:absolute; right:22px; top:50%; transform:translateY(-50%); border:none;
                           background:rgba(255,255,255,0.16); color:#FFFFFF; width:44px; height:44px;
                           border-radius:50%; font-size:1.5rem; cursor:pointer;">›</button>
        ` : ''}
        <div style="max-width:90vw; max-height:86vh; display:flex; flex-direction:column; align-items:center; gap:12px;">
            <img id="lightboxActiveImg" src="${photos[currentIndex]}" alt="${title}"
                 style="max-width:90vw; max-height:78vh; object-fit:contain; border-radius:12px; box-shadow:0 20px 60px rgba(0,0,0,0.5);">
            <span id="lightboxCounter" style="color:#E2E8E4; font-size:0.85rem; letter-spacing:0.5px;">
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

        const title = card.querySelector('.card-title')?.textContent || '';
        const location = card.querySelector('.card-location span')?.textContent || '';
        const date = card.querySelector('.card-date-text')?.textContent || '';
        const story = card.querySelector('.card-excerpt')?.textContent || '';
        const fallbackImg = card.querySelector('.card-image-wrap img')?.src || 'css/bg.jpg';

        let photos = [fallbackImg];
        if (card.dataset.photos) {
            try {
                const parsed = JSON.parse(card.dataset.photos);
                if (Array.isArray(parsed) && parsed.length > 0) photos = parsed;
            } catch (_) {}
        }

        document.getElementById('storyViewerModal')?.remove();

        const galleryHtml = photos.map((src, idx) => `
            <img src="${src}" alt="${title} photo ${idx + 1}"
                 data-photo-idx="${idx}"
                 class="story-gallery-thumb"
                 style="width:100%; height:${photos.length === 1 ? '320px' : '200px'}; object-fit:cover; border-radius:12px; cursor:zoom-in;">
        `).join('');

        const viewer = document.createElement('div');
        viewer.id = 'storyViewerModal';
        viewer.style.cssText = `
            position:fixed; inset:0; background:rgba(20,26,22,0.65); z-index:9999;
            display:flex; align-items:center; justify-content:center; padding:20px;
        `;
        viewer.innerHTML = `
            <div style="background:#FAF9F5; max-width:680px; width:100%; max-height:88vh; overflow-y:auto;
                        border-radius:18px; padding:26px; box-shadow:0 20px 50px rgba(0,0,0,0.28); position:relative;">
                <button type="button" id="closeStoryViewer"
                        style="position:absolute; top:16px; right:18px; border:none; background:#E9EDE9;
                               width:32px; height:32px; border-radius:50%; font-size:1.1rem; cursor:pointer;">×</button>
                <span style="font-size:0.78rem; font-weight:700; color:#246B43; text-transform:uppercase;">📍 ${location}</span>
                <h2 style="margin:6px 0 4px; color:#1E2420; font-size:1.45rem;">${title}</h2>
                <p style="margin:0 0 16px; font-size:0.82rem; color:#5C665E;">${date} • ${photos.length} ${photos.length === 1 ? 'Photo' : 'Photos'}</p>
                <div style="display:grid; grid-template-columns:${photos.length > 1 ? 'repeat(auto-fit, minmax(220px, 1fr))' : '1fr'}; gap:12px; margin-bottom:18px;">
                    ${galleryHtml}
                </div>
                <p style="line-height:1.7; color:#2A332D; white-space:pre-line; font-size:0.95rem;">${story}</p>
            </div>
        `;

        document.body.appendChild(viewer);
        viewer.addEventListener('click', (ev) => {
            const thumb = ev.target.closest('.story-gallery-thumb');
            if (thumb) {
                const idx = parseInt(thumb.dataset.photoIdx, 10) || 0;
                openPhotoLightbox(photos, idx, title);
                return;
            }
            if (ev.target === viewer || ev.target.id === 'closeStoryViewer') viewer.remove();
        });
    });
}