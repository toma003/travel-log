/* 
   DASHBOARD MODULE — VIEWS, FILTERS & SORTING
 */

let activeTag = 'all';
let minRating = 0;

export function filterCards() {
    const yearFilter = document.getElementById('yearFilter');
    const searchInput = document.getElementById('searchInput');
    const year = yearFilter?.value || 'all';
    const q = (searchInput?.value || '').toLowerCase().trim();
    const cards = document.querySelectorAll('#memoriesGrid .memory-card');
    let visibleCount = 0;

    cards.forEach(card => {
        const tags = (card.dataset.tags || '').toLowerCase();
        const cardYear = card.dataset.year || '';
        const cardRating = parseInt(card.dataset.rating, 10) || 5;
        const text = card.textContent.toLowerCase();

        const matchTag = activeTag === 'all' || tags.includes(activeTag.toLowerCase());
        const matchYear = year === 'all' || cardYear === year;
        const matchRating = minRating === 0 || cardRating >= minRating;
        const matchSearch = !q || text.includes(q);

        if (matchTag && matchYear && matchRating && matchSearch) {
            card.classList.remove('hidden');
            visibleCount++;
        } else {
            card.classList.add('hidden');
        }
    });

    document.getElementById('emptyState')?.classList.toggle('hidden', visibleCount > 0);
}

export function sortCards() {
    const memoriesGrid = document.getElementById('memoriesGrid');
    const sortSelect = document.getElementById('sortFilter')
        || document.getElementById('sortSelect')
        || document.getElementById('memorySort')
        || document.querySelector('#memoriesSection select, .memories-header select, .sort-select');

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
        const ratingA = parseInt(a.dataset.rating, 10) || 5;
        const ratingB = parseInt(b.dataset.rating, 10) || 5;

        if (mode.includes('rated') || mode.includes('rating')) {
            return ratingB - ratingA || dateB - dateA;
        }
        if (mode.includes('oldest')) return dateA - dateB;
        if (mode.includes('updated')) return updB - updA;
        if (mode.includes('title') || mode.includes('a-z') || mode.includes('az')) return titleA.localeCompare(titleB);
        return dateB - dateA; // Default: Newest First
    });

    cards.forEach(card => memoriesGrid.appendChild(card));
}

export function initViewAndFilters() {
    // Top View Switcher ("Journal & Map" | "Memories Only" | "Full Map")
    const welcomeBanner = document.querySelector('.welcome-banner');
    const mapSection = document.getElementById('mapSection');
    const memoriesSection = document.getElementById('memoriesSection');
    const memoriesViewSwitcher = document.getElementById('memoriesViewSwitcher');

    document.querySelectorAll('.view-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const view = btn.dataset.view;
            document.querySelectorAll('.view-btn').forEach(b => {
                b.classList.toggle('active', b.dataset.view === view);
            });

            welcomeBanner?.classList.remove('hidden');
            mapSection?.classList.remove('hidden', 'full-height');
            memoriesSection?.classList.remove('hidden');
            memoriesViewSwitcher?.classList.add('hidden');

            if (view === 'cards') {
                mapSection?.classList.add('hidden');
                memoriesViewSwitcher?.classList.remove('hidden');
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

    // Grid / List View Toggle for Saved Memories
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

    // Live Filtering (Vibe Pills, Rating Pills, Year Select, Search Box) & Sorting
    const yearFilter = document.getElementById('yearFilter');
    const searchInput = document.getElementById('searchInput');
    const sortSelect = document.getElementById('sortFilter')
        || document.getElementById('sortSelect')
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

    document.getElementById('ratingFilterList')?.addEventListener('click', (e) => {
        const pill = e.target.closest('.filter-pill');
        if (!pill) return;
        document.querySelectorAll('#ratingFilterList .filter-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        minRating = parseInt(pill.dataset.rating, 10) || 0;
        filterCards();
    });

    yearFilter?.addEventListener('change', filterCards);
    searchInput?.addEventListener('input', filterCards);
    sortSelect?.addEventListener('change', sortCards);
}