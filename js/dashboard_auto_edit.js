/* ==========================================================================
   MY JOURNAL — AUTO-OPEN EDIT MODAL FROM ?edit_memory=ID
   Standalone module: keeps js/dashboard.js and js/dashboard/memories.js clean
   ========================================================================== */
(function () {
    const params = new URLSearchParams(window.location.search);
    const targetId = params.get('edit_memory');
    if (!targetId) return;

    function triggerEditForMemory() {
        const directEditBtn = document.querySelector(
            `[data-edit-id="${targetId}"], [data-action="edit"][data-id="${targetId}"], [data-action="edit"][data-memory-id="${targetId}"], .btn-edit-memory[data-id="${targetId}"], .edit-memory-btn[data-memory-id="${targetId}"]`
        );
        if (directEditBtn) {
            directEditBtn.click();
            window.history.replaceState({}, '', 'dashboard.php');
            return true;
        }

        const card = document.querySelector(
            `[data-memory-id="${targetId}"], [data-id="${targetId}"], #memory-${targetId}`
        );
        if (card) {
            const editBtn = Array.from(card.querySelectorAll('button, a')).find((el) =>
                /\bedit\b/i.test(el.textContent || el.getAttribute('aria-label') || '')
            );
            if (editBtn) {
                editBtn.click();
                window.history.replaceState({}, '', 'dashboard.php');
                return true;
            }
        }

        return false;
    }

    document.addEventListener('DOMContentLoaded', () => {
        if (triggerEditForMemory()) return;

        const grid = document.querySelector('#memoriesGrid, .memories-grid');
        if (!grid) return;

        const observer = new MutationObserver(() => {
            if (triggerEditForMemory()) {
                observer.disconnect();
            }
        });
        observer.observe(grid, { childList: true, subtree: true });

        setTimeout(() => observer.disconnect(), 8000);
    });
})();
