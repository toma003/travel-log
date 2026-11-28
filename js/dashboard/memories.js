/* 
   dashboard module — memory crud & pin sync
 */

// import { initPhotoPicker } from '../photo-picker.js';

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
const globeSvg = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`;
const lockSvg = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`;

function formatPrettyDate(isoDate) {
    if (!isoDate) return '';
    const d = new Date(isoDate + 'T00:00:00');
    return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

function normalizeCountry(rawCountryOrLocation) {
    if (!rawCountryOrLocation) return '';
    const parts = String(rawCountryOrLocation).split(',');
    const candidate = parts[parts.length - 1].trim().toUpperCase();
    if (!candidate) return '';

    const aliases = {
        BD: 'BANGLADESH',
        BGD: 'BANGLADESH',
        BANGLADESH: 'BANGLADESH',
        IND: 'INDIA',
        INDIA: 'INDIA'
    };
    return aliases[candidate] || candidate;
}

function buildRatingMarkup(rawRating) {
    const rating = Math.max(1, Math.min(5, parseInt(rawRating, 10) || 5));
    const filled = '★'.repeat(rating);
    const empty = '★'.repeat(5 - rating);
    const starsHtml = `<span class="star-filled">${filled}</span>${empty ? `<span class="star-empty">${empty}</span>` : ''}`;

    return {
        rating,
        badgeHtml: `<span class="card-rating-badge" title="Rated ${rating} out of 5">${starsHtml} <span class="rating-num">${rating}.0</span></span>`,
        inlineHtml: `<span class="card-inline-stars" aria-label="${rating} out of 5 stars">${starsHtml}</span>`
    };
}

function syncPinsAndStats() {
    const allCards = Array.from(document.querySelectorAll('#memoriesGrid .memory-card'));
    const currentPins = allCards
        .filter(c => c.dataset.lat && c.dataset.lng)
        .map(c => ({
            title: c.dataset.title || c.querySelector('.card-title')?.textContent || '',
            location_name: c.querySelector('.card-location span')?.textContent || '',
            visit_date: c.dataset.date || '',
            story: c.querySelector('.card-excerpt')?.textContent || '',
            rating: parseInt(c.dataset.rating, 10) || 5,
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
    const statCnt = document.getElementById('statCountries');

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
    if (statCnt) {
        const uniqueCountries = new Set(
            allCards
                .map(c => normalizeCountry(c.dataset.country || c.querySelector('.card-location span')?.textContent))
                .filter(Boolean)
        );
        statCnt.textContent = String(uniqueCountries.size).padStart(2, '0');
    }
}

export function initMemoryCrud({ filterCards, sortCards }) {
    const modal = document.getElementById('memoryModal');
    const selectedTagsInput = document.getElementById('selectedTagsInput');
    const memoriesGrid = document.getElementById('memoriesGrid');
    const openBtns = [
        document.getElementById('openNewMemoryBtn'),
        document.getElementById('emptyNewMemoryBtn'),
        document.getElementById('mapEmptyAddBtn')
    ];
    const closeBtns = [
        document.getElementById('closeModalBtn'),
        document.getElementById('cancelModalBtn')
    ];

    // initPhotoPicker();

    let editingCard = null;
    const savedPins = [];

    function buildCardContent(mem) {
        const title = mem.title;
        const location_name = mem.location_name;
        const visit_date = mem.visit_date;
        const story = mem.story;
        const tagsStr = mem.tags || 'Adventure';
        const visibility = mem.visibility === 'public' ? 'public' : 'private';
        const { rating, badgeHtml, inlineHtml } = buildRatingMarkup(mem.rating);

        const visBadge = visibility === 'public'
            ? `<span class="card-vis-badge public">${globeSvg} Public</span>`
            : `<span class="card-vis-badge private">${lockSvg} Private</span>`;

        const photoUrls = Array.isArray(mem.photos) && mem.photos.length > 0
            ? mem.photos
            : [mem.cover_photo || 'css/bg.jpg'];
        const uploadedCount = parseInt(mem.photo_count ?? 0, 10) || 0;
        const cover_photo = mem.cover_photo || photoUrls[0];
        const photoCountBadge = photoUrls.length > 1 ? `<span class="card-photo-count">${cameraSvg} ${photoUrls.length} photos</span>` : '';

        const tagsHtml = tagsStr.split(',').filter(Boolean).map(t => {
            const clean = t.trim();
            const icon = tagSvgs[clean] || defaultTagSvg;
            return `<span class="mini-tag">${icon} ${clean}</span>`;
        }).join('');
        const year = visit_date ? visit_date.split('-')[0] : '2026';
        const prettyDate = formatPrettyDate(visit_date);

        return {
            rating,
            tagsStr,
            visibility,
            year,
            photoUrls,
            uploadedCount,
            cover_photo,
            html: `
                <div class="card-image-wrap">
                    <img src="${cover_photo}" alt="${title}">
                    ${badgeHtml}
                    ${visBadge}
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
                    <div class="card-meta-line">
                        <span class="card-date-text">${prettyDate}</span>
                        ${inlineHtml}
                    </div>
                    <p class="card-excerpt">${story}</p>
                    <div class="card-tags">${tagsHtml}</div>
                </div>
            `
        };
    }

    function applyCardData(card, mem) {
        const built = buildCardContent(mem);
        const normalizedCountry = normalizeCountry(mem.country || mem.location_name);
        if (mem.id) card.dataset.id = mem.id;
        card.dataset.tags = built.tagsStr;
        card.dataset.year = built.year;
        card.dataset.date = mem.visit_date;
        card.dataset.updated = mem.updated_at || String(Date.now());
        card.dataset.title = mem.title;
        card.dataset.lat = mem.latitude;
        card.dataset.lng = mem.longitude;
        card.dataset.visibility = built.visibility;
        card.dataset.rating = String(built.rating);
        card.dataset.photos = JSON.stringify(built.photoUrls);
        card.dataset.photoCount = String(built.uploadedCount);
        if (normalizedCountry) {
            card.dataset.country = normalizedCountry;
        } else {
            delete card.dataset.country;
        }
        card.innerHTML = built.html;
        return built;
    }

    function renderMemoryCard(mem, prepend = true) {
        if (!memoriesGrid) return null;
        const card = document.createElement('article');
        card.className = 'memory-card';
        applyCardData(card, mem);

        if (prepend) {
            memoriesGrid.prepend(card);
        } else {
            memoriesGrid.appendChild(card);
        }
        return card;
    }

    // Load saved memories from MySQL on page load
    async function loadMemoriesFromDb() {
        try {
            const res = await fetch('api/get_memories.php?mode=mine');
            const data = await res.json();
            if (data.success && Array.isArray(data.memories) && memoriesGrid) {
                memoriesGrid.innerHTML = '';
                savedPins.length = 0;
                data.memories.forEach(mem => {
                    renderMemoryCard(mem, false);
                    savedPins.push({
                        title: mem.title,
                        location_name: mem.location_name,
                        visit_date: mem.visit_date,
                        story: mem.story,
                        rating: parseInt(mem.rating, 10) || 5,
                        latitude: mem.latitude,
                        longitude: mem.longitude,
                        cover_photo: mem.cover_photo,
                        visibility: mem.visibility
                    });
                });
                syncPinsAndStats();
                sortCards();
                filterCards();
            }
        } catch (err) {
            console.error('Error loading memories:', err);
        }
    }
    loadMemoriesFromDb();

    // Open "+ New Memory" Modal & Initialize Pin-Picker Map
    openBtns.forEach(btn => {
        if (btn && modal) {
            btn.addEventListener('click', () => {
                editingCard = null;
                const defaultStar = document.getElementById('star5');
                if (defaultStar) defaultStar.checked = true;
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

    // Three-Dot Card Menu Toggle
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

    // Save Memory Form Submit (Create & Update)
    const newMemoryForm = document.getElementById('newMemoryForm');

    newMemoryForm?.addEventListener('submit', async (e) => {
        e.preventDefault();

        const formData = new FormData(newMemoryForm);
        // Ensure rating falls back to what was chosen in the modal if backend hasn't echoed it yet
        const selectedRating = formData.get('rating') || '5';

        let endpoint = 'api/add_memory.php';
        if (editingCard && editingCard.dataset.id) {
            endpoint = 'api/edit_memory.php';
            formData.append('memory_id', editingCard.dataset.id);
        }

        const res = await fetch(endpoint, { method: 'POST', body: formData });
        const result = await res.json();
        if (!result.success || !result.memory) {
            alert(result.message || 'Could not save memory.');
            return;
        }

        const saved = {
            ...result.memory,
            rating: result.memory.rating ?? selectedRating
        };

        if (editingCard) {
            applyCardData(editingCard, saved);
            editingCard = null;
            syncPinsAndStats();
            sortCards();
            filterCards();
        } else {
            const built = renderMemoryCard(saved, true);
            savedPins.push({
                title: saved.title,
                location_name: saved.location_name,
                visit_date: saved.visit_date,
                story: saved.story,
                rating: parseInt(saved.rating, 10) || 5,
                latitude: saved.latitude,
                longitude: saved.longitude,
                cover_photo: built?.querySelector('.card-image-wrap img')?.src || 'css/bg.jpg',
                visibility: saved.visibility
            });
            syncPinsAndStats();
            sortCards();
            filterCards();
        }

        newMemoryForm.reset();
        const defaultStar = document.getElementById('star5');
        if (defaultStar) defaultStar.checked = true;
        if (selectedTagsInput) selectedTagsInput.value = '';
        document.querySelectorAll('#modalTagSelector .tag-choice').forEach(c => c.classList.remove('selected'));
        modal?.classList.add('hidden');
    });

    // Edit Memory & Delete Memory Actions
    document.addEventListener('click', async (e) => {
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

            // Pre-fill existing rating in modal
            const cardRating = parseInt(card.dataset.rating, 10) || 5;
            const ratingRadio = newMemoryForm?.querySelector(`input[name="rating"][value="${cardRating}"]`);
            if (ratingRadio) ratingRadio.checked = true;

            const cardVis = card.dataset.visibility === 'public' ? 'public' : 'private';
            const visRadio = newMemoryForm?.querySelector(`input[name="visibility"][value="${cardVis}"]`);
            if (visRadio) visRadio.checked = true;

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

            if (card.dataset.id) {
                const fd = new FormData();
                fd.append('memory_id', card.dataset.id);
                const res = await fetch('api/delete_memory.php', { method: 'POST', body: fd });
                const data = await res.json();
                if (!data.success) {
                    alert('Failed to delete memory.');
                    return;
                }
            }

            const cardTitle = card.dataset.title || card.querySelector('.card-title')?.textContent?.trim();
            const pinIdx = savedPins.findIndex(p => p.title === cardTitle);
            if (pinIdx !== -1) savedPins.splice(pinIdx, 1);

            card.remove();
            filterCards();
            syncPinsAndStats();
        }
    });
}
