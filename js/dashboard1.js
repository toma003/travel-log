/* =========================================
   TRAVEL LOG — DASHBOARD UI & INTERACTIVITY
========================================= */

document.addEventListener('DOMContentLoaded', () => {
    const modal = document.getElementById('memoryModal');
    const openBtns = [
        document.getElementById('openNewMemoryBtn'),
        document.getElementById('emptyNewMemoryBtn'),
        document.getElementById('mapEmptyAddBtn')
    ];
    const closeBtns = [
        document.getElementById('closeModalBtn'),
        document.getElementById('cancelModalBtn')
    ];

    let editingCard = null;

    // 1. Open "+ New Memory" Modal & Initialize Pin-Picker Map
    openBtns.forEach(btn => {
        if (btn && modal) {
            btn.addEventListener('click', () => {
                editingCard = null;
                modal.classList.remove('hidden');
                if (typeof initPickerMap === 'function') {
                    initPickerMap();
                }
            });
        }
    });

    // Close Modal
    closeBtns.forEach(btn => {
        if (btn && modal) {
            btn.addEventListener('click', () => {
                editingCard = null;
                modal.classList.add('hidden');
            });
        }
    });

    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                editingCard = null;
                modal.classList.add('hidden');
            }
        });
    }

    // 2. Modal Tag Chip Selection
    const selectedTagsInput = document.getElementById('selectedTagsInput');
    document.querySelectorAll('#modalTagSelector .tag-choice').forEach(chip => {
        chip.addEventListener('click', () => {
            chip.classList.toggle('selected');
            const activeTags = Array.from(document.querySelectorAll('#modalTagSelector .tag-choice.selected'))
                .map(el => el.dataset.tag);
            if (selectedTagsInput) selectedTagsInput.value = activeTags.join(',');
        });
    });

    // 3. Top View Switcher ("Journal & Map" | "Memories Only" | "Full Map")
    const welcomeBanner = document.querySelector('.welcome-banner');
    const mapSection = document.getElementById('mapSection');
    const memoriesSection = document.getElementById('memoriesSection');

    document.querySelectorAll('.view-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const view = btn.dataset.view;
            welcomeBanner?.classList.remove('hidden');
            mapSection?.classList.remove('hidden', 'full-height');
            memoriesSection?.classList.remove('hidden');

            if (view === 'cards') {
                mapSection?.classList.add('hidden');
            } else if (view === 'map') {
                welcomeBanner?.classList.add('hidden');
                memoriesSection?.classList.add('hidden');
                mapSection?.classList.add('full-height');
            }

            window.scrollTo({ top: 0, behavior: 'smooth' });

            if (typeof journeyMap !== 'undefined' && journeyMap && !document.getElementById('journeyMap').classList.contains('hidden')) {
                setTimeout(() => journeyMap.invalidateSize(), 150);
            }
        });
    });

    // 4. Grid / List View Toggle for Saved Memories
    const memoriesGrid = document.getElementById('memoriesGrid');
    document.querySelectorAll('.layout-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.layout-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            if (btn.dataset.layout === 'list') {
                memoriesGrid?.classList.add('list-view');
            } else {
                memoriesGrid?.classList.remove('list-view');
            }
        });
    });

    // 5. Three-Dot Card Menu Toggle
    document.addEventListener('click', (e) => {
        const moreBtn = e.target.closest('.card-more-btn');
        document.querySelectorAll('.card-dropdown').forEach(d => {
            if (!moreBtn || d !== moreBtn.nextElementSibling) d.classList.add('hidden');
        });
        if (moreBtn) {
            e.stopPropagation();
            moreBtn.nextElementSibling?.classList.toggle('hidden');
        }
    });

    // 6. Sidebar "+ Add vibe" Creator
    const openAddVibeBtn = document.getElementById('openAddVibeBtn');
    const inlineVibeCreator = document.getElementById('inlineVibeCreator');
    const sidebarVibeInput = document.getElementById('sidebarVibeInput');
    const saveSidebarVibeBtn = document.getElementById('saveSidebarVibeBtn');
    const cancelSidebarVibeBtn = document.getElementById('cancelSidebarVibeBtn');

    openAddVibeBtn?.addEventListener('click', () => {
        inlineVibeCreator?.classList.remove('hidden');
        sidebarVibeInput?.focus();
    });

    cancelSidebarVibeBtn?.addEventListener('click', () => {
        inlineVibeCreator?.classList.add('hidden');
        if (sidebarVibeInput) sidebarVibeInput.value = '';
    });

    saveSidebarVibeBtn?.addEventListener('click', () => {
        const val = sidebarVibeInput?.value.trim();
        if (!val) return;
        const pill = document.createElement('button');
        pill.className = 'filter-pill custom-filter-pill';
        pill.dataset.tag = val;
        pill.innerHTML = `✨ ${val} <span class="remove-vibe-x" title="Remove">×</span>`;
        openAddVibeBtn.before(pill);
        sidebarVibeInput.value = '';
        inlineVibeCreator.classList.add('hidden');
    });

    // 7. Live Filtering (Vibe Pills, Year Select, Search Box) & Sorting
    let activeTag = 'all';
    const yearFilter = document.getElementById('yearFilter');
    const searchInput = document.getElementById('searchInput');
    const sortSelect = document.getElementById('sortSelect')
        || document.getElementById('memorySort')
        || document.querySelector('#memoriesSection select, .memories-header select, .sort-select');

    document.getElementById('tagFilterList')?.addEventListener('click', (e) => {
        if (e.target.classList.contains('remove-vibe-x')) {
            e.stopPropagation();
            e.target.closest('.filter-pill')?.remove();
            activeTag = 'all';
            filterCards();
            return;
        }
        const pill = e.target.closest('.filter-pill');
        if (!pill || pill.id === 'openAddVibeBtn') return;
        document.querySelectorAll('#tagFilterList .filter-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        activeTag = pill.dataset.tag || 'all';
        filterCards();
    });

    yearFilter?.addEventListener('change', filterCards);
    searchInput?.addEventListener('input', filterCards);
    sortSelect?.addEventListener('change', sortCards);

    function sortCards() {
        if (!memoriesGrid || !sortSelect) return;
        const selectedOption = sortSelect.options[sortSelect.selectedIndex];
        const mode = `${sortSelect.value} ${selectedOption?.textContent || ''}`.toLowerCase();
        const cards = Array.from(memoriesGrid.querySelectorAll('.memory-card'));

        cards.sort((a, b) => {
            const titleA = (a.dataset.title || a.querySelector('.card-title')?.textContent || '').trim().toLowerCase();
            const titleB = (b.dataset.title || b.querySelector('.card-title')?.textContent || '').trim().toLowerCase();
            const dateA = new Date(a.dataset.date || a.querySelector('.card-date-text')?.textContent || 0).getTime() || 0;
            const dateB = new Date(b.dataset.date || b.querySelector('.card-date-text')?.textContent || 0).getTime() || 0;
            const updA = Number(a.dataset.updated) || new Date(a.dataset.updated || 0).getTime() || dateA;
            const updB = Number(b.dataset.updated) || new Date(b.dataset.updated || 0).getTime() || dateB;

            if (mode.includes('oldest')) return dateA - dateB;
            if (mode.includes('updated')) return updB - updA;
            if (mode.includes('title') || mode.includes('a-z') || mode.includes('az')) return titleA.localeCompare(titleB);
            return dateB - dateA; // Default: Newest First
        });

        cards.forEach(card => memoriesGrid.appendChild(card));
    }

    function filterCards() {
        const year = yearFilter?.value || 'all';
        const q = (searchInput?.value || '').toLowerCase().trim();
        const cards = document.querySelectorAll('#memoriesGrid .memory-card');
        let visibleCount = 0;

        cards.forEach(card => {
            const tags = (card.dataset.tags || '').toLowerCase();
            const cardYear = card.dataset.year || '';
            const text = card.textContent.toLowerCase();

            const matchTag = activeTag === 'all' || tags.includes(activeTag.toLowerCase());
            const matchYear = year === 'all' || cardYear === year;
            const matchSearch = !q || text.includes(q);

            if (matchTag && matchYear && matchSearch) {
                card.classList.remove('hidden');
                visibleCount++;
            } else {
                card.classList.add('hidden');
            }
        });

        document.getElementById('emptyState')?.classList.toggle('hidden', visibleCount > 0);
    }

    // Helper: Map tag names to emojis
    const tagEmojis = {
        Mountains: '⛰️',
        Beach: '🌊',
        City: '🏙️',
        Roadtrip: '🚗',
        Food: '🍜',
        Nature: '🌿',
        Photography: '📷'
    };

    // Helper: Format YYYY-MM-DD to "November 9, 2026"
    function formatPrettyDate(isoDate) {
        if (!isoDate) return '';
        const d = new Date(isoDate + 'T00:00:00');
        return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    }

    // Helper: Sync pins and Footprint stats from current DOM cards
    function syncPinsAndStats() {
        const allCards = Array.from(document.querySelectorAll('#memoriesGrid .memory-card'));
        const currentPins = allCards
            .filter(c => c.dataset.lat && c.dataset.lng)
            .map(c => ({
                title: c.dataset.title || c.querySelector('.card-title')?.textContent || '',
                location_name: c.querySelector('.card-location span')?.textContent || '',
                visit_date: c.dataset.date || '',
                story: c.querySelector('.card-excerpt')?.textContent || '',
                latitude: c.dataset.lat,
                longitude: c.dataset.lng,
                cover_photo: c.querySelector('.card-image-wrap img')?.src || 'css/bg.jpg'
            }));

        if (typeof window.renderJourneyPins === 'function') {
            window.renderJourneyPins(currentPins);
        }

        const countStr = String(allCards.length).padStart(2, '0');
        const statMem = document.getElementById('statMemories');
        const statPlc = document.getElementById('statPlaces');
        const statPho = document.getElementById('statPhotos');
        if (statMem) statMem.textContent = countStr;
        if (statPlc) statPlc.textContent = countStr;
        if (statPho) {
            let totalPhotos = 0;
            allCards.forEach(c => {
                if (c.dataset.photoCount) {
                    totalPhotos += parseInt(c.dataset.photoCount, 10) || 0;
                } else if (c.dataset.photos) {
                    try {
                        const parsed = JSON.parse(c.dataset.photos);
                        totalPhotos += Array.isArray(parsed) ? parsed.length : 1;
                    } catch (_) {
                        totalPhotos += 1;
                    }
                } else {
                    totalPhotos += 1;
                }
            });
            statPho.textContent = String(totalPhotos).padStart(2, '0');
        }
    }

    // Helper: Open In-Page Lightbox Zoom with Next & Previous Arrows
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

    // 8. Save Memory Form Submit (Uses Uploaded Photo + Drops Pin on Journey Map)
    const savedPins = [];
    const newMemoryForm = document.getElementById('newMemoryForm');

    newMemoryForm?.addEventListener('submit', (e) => {
        e.preventDefault();

        const title = document.getElementById('memoryTitle').value.trim();
        const location_name = document.getElementById('memoryLocation').value.trim();
        const visit_date = document.getElementById('memoryDate').value;
        const story = document.getElementById('memoryStory').value.trim();
        const latitude = document.getElementById('memoryLat').value;
        const longitude = document.getElementById('memoryLng').value;
        const tagsStr = selectedTagsInput?.value || 'Adventure';

        // Read uploaded photo files (falls back to existing or css/bg.jpg if none selected)
        const photoInput = document.getElementById('memoryPhotos');
        const files = photoInput?.files ? Array.from(photoInput.files) : [];

        let photoUrls = [];
        let uploadedCount = files.length;
        if (files.length > 0) {
            photoUrls = files.map(file => URL.createObjectURL(file));
        } else if (editingCard && editingCard.dataset.photos) {
            try {
                photoUrls = JSON.parse(editingCard.dataset.photos);
            } catch (_) {
                photoUrls = [editingCard.querySelector('.card-image-wrap img')?.src || 'css/bg.jpg'];
            }
            uploadedCount = parseInt(editingCard.dataset.photoCount || photoUrls.length, 10) || 0;
        } else if (editingCard) {
            photoUrls = [editingCard.querySelector('.card-image-wrap img')?.src || 'css/bg.jpg'];
            uploadedCount = parseInt(editingCard.dataset.photoCount || '1', 10) || 0;
        } else {
            photoUrls = ['css/bg.jpg'];
        }

        const cover_photo = photoUrls[0];
        const photoCountBadge = photoUrls.length > 1 ? `<span class="card-photo-count">📷 ${photoUrls.length} photos</span>` : '';

        const tagsHtml = tagsStr.split(',').filter(Boolean).map(t => {
            const icon = tagEmojis[t] || '✨';
            return `<span class="mini-tag">${icon} ${t}</span>`;
        }).join('');
        const year = visit_date ? visit_date.split('-')[0] : '2026';
        const prettyDate = formatPrettyDate(visit_date);

        const cardInnerHtml = `
            <div class="card-image-wrap">
                <img src="${cover_photo}" alt="${title}">
                ${photoCountBadge}
            </div>
            <div class="card-body">
                <div class="card-title-row">
                    <h3 class="card-title">${title}</h3>
                    <div class="card-more-wrap">
                        <button type="button" class="card-more-btn" aria-label="More options">•••</button>
                        <div class="card-dropdown hidden">
                            <button type="button" class="dropdown-item view-story-action">Read Full Story</button>
                            <button type="button" class="dropdown-item edit-action">Edit Memory</button>
                            <button type="button" class="dropdown-item delete-action danger">Delete</button>
                        </div>
                    </div>
                </div>
                <div class="card-location">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#246B43" stroke-width="2.2">
                        <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                        <circle cx="12" cy="10" r="3" />
                    </svg>
                    <span>${location_name}</span>
                </div>
                <span class="card-date-text">${prettyDate}</span>
                <p class="card-excerpt">${story}</p>
                <div class="card-tags">${tagsHtml}</div>
            </div>
        `;

        if (editingCard) {
            editingCard.dataset.tags = tagsStr;
            editingCard.dataset.year = year;
            editingCard.dataset.date = visit_date;
            editingCard.dataset.updated = String(Date.now());
            editingCard.dataset.title = title;
            editingCard.dataset.lat = latitude;
            editingCard.dataset.lng = longitude;
            editingCard.dataset.photos = JSON.stringify(photoUrls);
            editingCard.dataset.photoCount = String(uploadedCount);
            editingCard.innerHTML = cardInnerHtml;
            editingCard = null;
            syncPinsAndStats();
            sortCards();
        } else {
            savedPins.push({ title, location_name, visit_date, story, latitude, longitude, cover_photo });

            // Switch empty airplane illustration to live Leaflet map with pin
            if (typeof window.renderJourneyPins === 'function') {
                window.renderJourneyPins(savedPins);
            }

            // Update Footprint counters
            const countStr = String(savedPins.length).padStart(2, '0');
            const statMem = document.getElementById('statMemories');
            const statPlc = document.getElementById('statPlaces');
            const statPho = document.getElementById('statPhotos');
            if (statMem) statMem.textContent = countStr;
            if (statPlc) statPlc.textContent = countStr;
            if (statPho) {
                const prevPhotos = parseInt(statPho.textContent, 10) || 0;
                statPho.textContent = String(prevPhotos + files.length).padStart(2, '0');
            }

            // Add card to Saved Memories grid using the unified editorial structure
            if (memoriesGrid) {
                const card = document.createElement('article');
                card.className = 'memory-card';
                card.dataset.tags = tagsStr;
                card.dataset.year = year;
                card.dataset.date = visit_date;
                card.dataset.updated = String(Date.now());
                card.dataset.title = title;
                card.dataset.lat = latitude;
                card.dataset.lng = longitude;
                card.dataset.photos = JSON.stringify(photoUrls);
                card.dataset.photoCount = String(files.length);
                card.innerHTML = cardInnerHtml;
                memoriesGrid.prepend(card);
                sortCards();
            }
        }

        newMemoryForm.reset();
        if (selectedTagsInput) selectedTagsInput.value = '';
        document.querySelectorAll('#modalTagSelector .tag-choice').forEach(c => c.classList.remove('selected'));
        modal?.classList.add('hidden');
    });

    // 9. Read Full Story, Edit Memory & Delete Memory Actions
    document.addEventListener('click', (e) => {
        const viewBtn = e.target.closest('.view-story-action');
        if (viewBtn) {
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
            return;
        }

        const editBtn = e.target.closest('.edit-action');
        if (editBtn) {
            const card = editBtn.closest('.memory-card');
            if (!card || !modal) return;

            document.querySelectorAll('.card-dropdown').forEach(d => d.classList.add('hidden'));
            editingCard = card;

            const titleInput = document.getElementById('memoryTitle');
            const locInput = document.getElementById('memoryLocation');
            const dateInput = document.getElementById('memoryDate');
            const storyInput = document.getElementById('memoryStory');
            const latInput = document.getElementById('memoryLat');
            const lngInput = document.getElementById('memoryLng');

            if (titleInput) titleInput.value = card.dataset.title || card.querySelector('.card-title')?.textContent?.trim() || '';
            if (locInput) locInput.value = card.querySelector('.card-location span')?.textContent?.trim() || '';
            if (dateInput && card.dataset.date) dateInput.value = card.dataset.date;
            if (storyInput) storyInput.value = card.querySelector('.card-excerpt')?.textContent?.trim() || '';
            if (latInput && card.dataset.lat) latInput.value = card.dataset.lat;
            if (lngInput && card.dataset.lng) lngInput.value = card.dataset.lng;

            const cardTags = (card.dataset.tags || '').split(',').map(t => t.trim()).filter(Boolean);
            document.querySelectorAll('#modalTagSelector .tag-choice').forEach(chip => {
                chip.classList.toggle('selected', cardTags.includes(chip.dataset.tag));
            });
            if (selectedTagsInput) selectedTagsInput.value = cardTags.join(',');

            modal.classList.remove('hidden');
            if (typeof initPickerMap === 'function') {
                initPickerMap();
            }
            return;
        }

        const deleteBtn = e.target.closest('.delete-action');
        if (deleteBtn) {
            const card = deleteBtn.closest('.memory-card');
            if (!card) return;

            document.querySelectorAll('.card-dropdown').forEach(d => d.classList.add('hidden'));
            if (!confirm('Delete this memory?')) return;

            const cardTitle = card.dataset.title || card.querySelector('.card-title')?.textContent?.trim();
            const pinIdx = savedPins.findIndex(p => p.title === cardTitle);
            if (pinIdx !== -1) savedPins.splice(pinIdx, 1);

            card.remove();
            filterCards();
            syncPinsAndStats();
        }
    });
});