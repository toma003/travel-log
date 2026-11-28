/* ==========================================================
   COMMUNITY CARD REPORT BUTTON & REASON MODAL HANDLER
   ========================================================== */
(function () {
    const backdrop = document.getElementById('reportModalBackdrop');
    const form = document.getElementById('reportStoryForm');
    const memoryIdInput = document.getElementById('reportMemoryId');
    const storyTitleEl = document.getElementById('reportModalStoryTitle');
    const detailsInput = document.getElementById('reportDetailsInput');
    const feedbackEl = document.getElementById('reportModalFeedback');
    const submitBtn = document.getElementById('submitReportBtn');

    if (!backdrop || !form) return;

    function setFeedback(message, type) {
        if (!feedbackEl) {
            alert(message);
            return;
        }
        feedbackEl.textContent = message;
        feedbackEl.className = `report-modal-feedback ${type}`;
    }

    function clearFeedback() {
        if (!feedbackEl) return;
        feedbackEl.textContent = '';
        feedbackEl.className = 'report-modal-feedback hidden';
    }

    function openModal(memoryId, storyTitle) {
        memoryIdInput.value = String(memoryId);
        if (storyTitleEl) {
            storyTitleEl.textContent = storyTitle ? `Story: "${storyTitle}"` : '';
        }
        if (detailsInput) detailsInput.value = '';
        const firstRadio = form.querySelector('input[name="reason"]');
        if (firstRadio) firstRadio.checked = true;
        clearFeedback();
        backdrop.classList.remove('hidden');
        backdrop.setAttribute('aria-hidden', 'false');
    }

    function closeModal() {
        backdrop.classList.add('hidden');
        backdrop.setAttribute('aria-hidden', 'true');
    }

    document.addEventListener('click', (e) => {
        const trigger = e.target.closest('.card-report-btn, .btn-report-story, .js-report-story-btn');
        if (!trigger) return;

        if (document.body.dataset.loggedIn !== '1') {
            if (confirm('Create a free Travel Log account or log in to report stories. Go to Login now?')) {
                window.location.href = 'login.php';
            }
            return;
        }

        const card = trigger.closest('.memory-card, .postcard-card');
        const memoryId = trigger.dataset.memoryId || card?.dataset?.memoryId || '';
        const storyTitle =
            trigger.dataset.memoryTitle ||
            card?.dataset?.memoryTitle ||
            card?.querySelector('.card-title, .postcard-title, h3, h4')?.textContent?.trim() ||
            '';

        if (memoryId) {
            openModal(memoryId, storyTitle);
        }
    });

    document.getElementById('closeReportModalBtn')?.addEventListener('click', closeModal);
    document.getElementById('cancelReportModalBtn')?.addEventListener('click', closeModal);

    backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeModal();
    });

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        clearFeedback();

        const selectedReason = form.querySelector('input[name="reason"]:checked')?.value || '';
        const details = detailsInput ? detailsInput.value.trim() : '';

        if (selectedReason === 'Other' && !details) {
            setFeedback('Please enter details when selecting "Other".', 'error');
            detailsInput?.focus();
            return;
        }

        if (submitBtn) submitBtn.disabled = true;
        try {
            const res = await fetch('api/report_memory.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    memory_id: Number(memoryIdInput.value),
                    reason: selectedReason,
                    details
                })
            });
            const data = await res.json();
            if (!res.ok || !data.success) {
                setFeedback(data.message || 'Could not submit report.', 'error');
                if (submitBtn) submitBtn.disabled = false;
                return;
            }

            setFeedback(data.message || 'Report sent to admin.', 'success');
            setTimeout(() => {
                if (submitBtn) submitBtn.disabled = false;
                closeModal();
            }, 900);
        } catch (err) {
            setFeedback('Network error while sending report.', 'error');
            if (submitBtn) submitBtn.disabled = false;
        }
    });
})();