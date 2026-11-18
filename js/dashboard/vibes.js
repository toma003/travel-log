/* 
   DASHBOARD MODULE — VIBE TAGS & CREATOR
 */

export function initVibeManager() {
    // Modal Tag Chip Selection
    const selectedTagsInput = document.getElementById('selectedTagsInput');
    document.querySelectorAll('#modalTagSelector .tag-choice').forEach(chip => {
        chip.addEventListener('click', () => {
            chip.classList.toggle('selected');
            const activeTags = Array.from(document.querySelectorAll('#modalTagSelector .tag-choice.selected'))
                .map(el => el.dataset.tag);
            if (selectedTagsInput) selectedTagsInput.value = activeTags.join(',');
        });
    });

    // Sidebar "+ Add vibe" Creator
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
}