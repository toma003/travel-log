/* 
   dashboard module — memory crud & pin sync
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

function formatPrettyDate(isoDate) {
    if (!isoDate) return '';
    const d = new Date(isoDate + 'T00:00:00');
    return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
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

    let editingCard = null;
    const savedPins = [];

    // Open "+ New Memory" Modal & Initialize Pin-Picker Map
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

    newMemoryForm?.addEventListener('submit', (e) => {
        e.preventDefault();

        const title = document.getElementById('memoryTitle').value.trim();
        const location_name = document.getElementById('memoryLocation').value.trim();
        const visit_date = document.getElementById('memoryDate').value;
        const story = document.getElementById('memoryStory').value.trim();
        const latitude = document.getElementById('memoryLat').value;
        const longitude = document.getElementById('memoryLng').value;
        const tagsStr = selectedTagsInput?.value || 'Adventure';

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

            if (typeof window.renderJourneyPins === 'function') {
                window.renderJourneyPins(savedPins);
            }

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

    // Edit Memory & Delete Memory Actions
    document.addEventListener('click', (e) => {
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
}