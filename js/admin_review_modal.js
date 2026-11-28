/* ==========================================================================
   ADMIN STORY REVIEW MODAL MODULE
   ========================================================================== */
(function () {
    const backdrop = document.getElementById('storyReviewBackdrop');
    const titleEl = document.getElementById('reviewStoryTitle');
    const metaEl = document.getElementById('reviewStoryMeta');
    const badgeEl = document.getElementById('reviewStoryStatusBadge');
    const photosEl = document.getElementById('reviewStoryPhotos');
    const locationEl = document.getElementById('reviewStoryLocation');
    const visitDateEl = document.getElementById('reviewStoryVisitDate');
    const ratingEl = document.getElementById('reviewStoryRating');
    const tagsEl = document.getElementById('reviewStoryTags');
    const bodyEl = document.getElementById('reviewStoryBody');
    const reasonInput = document.getElementById('reviewRejectionReason');
    const approveBtn = document.getElementById('approveStorySubmitBtn');
    const rejectBtn = document.getElementById('rejectStorySubmitBtn');

    if (!backdrop) return;

    let currentStoryId = null;

    function resetActionButtons() {
        if (approveBtn) {
            delete approveBtn.dataset.busy;
            approveBtn.disabled = false;
            approveBtn.textContent = 'Approve & Publish';
        }
        if (rejectBtn) {
            delete rejectBtn.dataset.busy;
            rejectBtn.disabled = false;
            rejectBtn.textContent = 'Reject Story';
        }
    }

    function closeModal() {
        backdrop.classList.add('hidden');
        backdrop.setAttribute('aria-hidden', 'true');
        currentStoryId = null;
        resetActionButtons();
    }

    function openModal(storyId) {
        const story = window.AdminModeration?.getStoryById?.(storyId);
        if (!story) return;

        resetActionButtons();
        currentStoryId = Number(story.id);
        const status = String(story.approval_status || 'pending').toLowerCase();

        titleEl.textContent = story.title || `Story #${story.id}`;
        metaEl.textContent = `By ${story.author_name || 'Explorer'} • Submitted ${story.created_at || '—'}`;
        badgeEl.textContent = status.charAt(0).toUpperCase() + status.slice(1);
        badgeEl.className = `admin-badge ${status}`;

        locationEl.textContent = story.location_name || 'Not specified';
        visitDateEl.textContent = story.visit_date || '—';
        ratingEl.textContent = story.rating ? `${story.rating} / 5` : '—';
        tagsEl.textContent = story.tags || 'None';
        bodyEl.textContent = story.story || 'No description provided.';
        reasonInput.value = story.rejection_reason || '';

        const photos = Array.isArray(story.photos) ? story.photos : [];
        photosEl.innerHTML = photos.length
            ? photos.map((src) => `<img src="${src}" alt="Uploaded travel photo" class="admin-review-thumb">`).join('')
            : '<p class="admin-subtext">No photos attached to this story.</p>';

        backdrop.classList.remove('hidden');
        backdrop.setAttribute('aria-hidden', 'false');
    }

    window.openStoryReviewModal = openModal;

    document.getElementById('closeStoryReviewBtn')?.addEventListener('click', closeModal);
    document.getElementById('cancelStoryReviewBtn')?.addEventListener('click', closeModal);
    backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeModal();
    });

    approveBtn?.addEventListener('click', async () => {
        if (!currentStoryId || !window.AdminModeration || approveBtn.disabled) return;
        if (rejectBtn) rejectBtn.disabled = true;
        try {
            await window.AdminModeration.moderate('memory', 'approve_story', currentStoryId, approveBtn);
        } finally {
            closeModal();
        }
    });

    rejectBtn?.addEventListener('click', async () => {
        if (!currentStoryId || !window.AdminModeration || rejectBtn.disabled) return;
        const reason = reasonInput.value.trim();
        if (!reason) {
            alert('Please enter a rejection reason before rejecting.');
            reasonInput.focus();
            return;
        }
        if (approveBtn) approveBtn.disabled = true;
        try {
            await window.AdminModeration.moderate('memory', 'reject_story', currentStoryId, rejectBtn, {
                rejection_reason: reason
            });
        } finally {
            closeModal();
        }
    });
})();