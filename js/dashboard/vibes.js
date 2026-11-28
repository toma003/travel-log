/* 
   DASHBOARD MODULE — VIBE TAGS & CREATOR
 */

const SHARED_VIBES_KEY = 'travellog_custom_vibes';

function getStoredVibes() {
    try {
        const raw = JSON.parse(localStorage.getItem(SHARED_VIBES_KEY) || '[]');
        return Array.isArray(raw) ? raw : [];
    } catch {
        return [];
    }
}

function setStoredVibes(list) {
    try {
        localStorage.setItem(SHARED_VIBES_KEY, JSON.stringify(list));
    } catch {}
}

export function initVibeManager() {
    // Modal Tag Chip Selection
    const selectedTagsInput = document.getElementById('selectedTagsInput');
    const modalTagSelector = document.getElementById('modalTagSelector');

    function bindModalChip(chip) {
        if (!chip || chip.dataset.bound === '1') return;
        chip.dataset.bound = '1';
        chip.addEventListener('click', () => {
            chip.classList.toggle('selected');
            const activeTags = Array.from(document.querySelectorAll('#modalTagSelector .tag-choice.selected'))
                .map(el => el.dataset.tag);
            if (selectedTagsInput) selectedTagsInput.value = activeTags.join(',');
        });
    }

    document.querySelectorAll('#modalTagSelector .tag-choice').forEach(bindModalChip);

    // Sidebar "+ Add vibe" Creator
    const tagFilterList = document.getElementById('tagFilterList');
    const openAddVibeBtn = document.getElementById('openAddVibeBtn');
    const inlineVibeCreator = document.getElementById('inlineVibeCreator');
    const sidebarVibeInput = document.getElementById('sidebarVibeInput');
    const saveSidebarVibeBtn = document.getElementById('saveSidebarVibeBtn');
    const cancelSidebarVibeBtn = document.getElementById('cancelSidebarVibeBtn');

    function ensureModalChip(label) {
        if (!modalTagSelector) return;
        const exists = Array.from(modalTagSelector.querySelectorAll('.tag-choice'))
            .some(el => (el.dataset.tag || '').toLowerCase() === label.toLowerCase());
        if (exists) return;

        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'tag-choice';
        chip.dataset.tag = label;
        chip.textContent = `${label}`;
        modalTagSelector.appendChild(chip);
        bindModalChip(chip);
    }

    function renderCustomSidebarPill(val) {
        if (!tagFilterList || !openAddVibeBtn) return;
        const exists = Array.from(tagFilterList.querySelectorAll('.filter-pill[data-tag]'))
            .some(btn => (btn.dataset.tag || '').toLowerCase() === val.toLowerCase());
        if (exists) {
            ensureModalChip(val);
            return;
        }

        const pill = document.createElement('button');
        pill.type = 'button';
        pill.className = 'filter-pill custom-filter-pill';
        pill.dataset.tag = val;
        pill.innerHTML = `${val} <span class="remove-vibe-x" title="Remove">×</span>`;

        pill.querySelector('.remove-vibe-x')?.addEventListener('click', (e) => {
            e.stopPropagation();
            const updated = getStoredVibes().filter(v => v.toLowerCase() !== val.toLowerCase());
            setStoredVibes(updated);
            if (pill.classList.contains('active')) {
                tagFilterList.querySelector('.filter-pill[data-tag="all"]')?.click();
            }
            pill.remove();
        });

        openAddVibeBtn.before(pill);
        ensureModalChip(val);
    }

    // Restore custom vibes added in either Community or My Journal
    getStoredVibes().forEach(renderCustomSidebarPill);

    openAddVibeBtn?.addEventListener('click', () => {
        inlineVibeCreator?.classList.remove('hidden');
        sidebarVibeInput?.focus();
    });

    cancelSidebarVibeBtn?.addEventListener('click', () => {
        inlineVibeCreator?.classList.add('hidden');
        if (sidebarVibeInput) sidebarVibeInput.value = '';
    });

    function commitSidebarVibe() {
        const val = sidebarVibeInput?.value.trim().replace(/\s+/g, ' ');
        if (!val) return;
        const saved = getStoredVibes();
        if (!saved.some(v => v.toLowerCase() === val.toLowerCase())) {
            saved.push(val);
            setStoredVibes(saved);
        }
        renderCustomSidebarPill(val);
        sidebarVibeInput.value = '';
        inlineVibeCreator?.classList.add('hidden');
    }

    saveSidebarVibeBtn?.addEventListener('click', commitSidebarVibe);

    sidebarVibeInput?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            commitSidebarVibe();
        } else if (e.key === 'Escape') {
            inlineVibeCreator?.classList.add('hidden');
            sidebarVibeInput.value = '';
        }
    });
}