/* ==========================================================================
   ADMIN COMMUNITY REPORT INVESTIGATION MODAL
   Separate from pre-publication story approval modal
   ========================================================================== */

(function () {
    let activeReportId = 0;

    function escapeHtml(value) {
        const div = document.createElement('div');
        div.textContent = value ?? '';
        return div.innerHTML;
    }

    function openReportReviewModal(reportId) {
        const report = window.AdminModeration?.getReportById?.(reportId);
        if (!report) return;

        const story = window.AdminModeration?.getStoryById?.(report.memory_id) || {};
        activeReportId = Number(report.id);

        const backdrop = document.getElementById('reportReviewBackdrop');
        if (!backdrop) return;

        const status = String(report.status || 'pending').toLowerCase();
        const badge = document.getElementById('reportReviewStatusBadge');
        if (badge) {
            badge.className = `admin-badge ${status}`;
            badge.textContent = `Report: ${status.charAt(0).toUpperCase() + status.slice(1)}`;
        }

        document.getElementById('reportReviewTitle').textContent =
            story.title || report.story_title || `Story #${report.memory_id}`;
        document.getElementById('reportReviewMeta').textContent =
            `Author: ${story.author_name || 'Explorer'} • Reported ${report.created_at || ''}`;

        document.getElementById('reportReviewReporter').textContent = report.reporter_name || 'Explorer';
        document.getElementById('reportReviewReason').textContent = report.reason || 'Unspecified';

        const detailsWrap = document.getElementById('reportReviewDetailsWrap');
        const detailsEl = document.getElementById('reportReviewDetails');
        if (report.details && String(report.details).trim() !== '') {
            detailsWrap.style.display = '';
            detailsEl.textContent = report.details;
        } else {
            detailsWrap.style.display = 'none';
        }

        document.getElementById('reportReviewLocation').textContent =
            story.location_name || report.location_name || 'Not specified';
        document.getElementById('reportReviewVisitDate').textContent = story.visit_date || '—';
        document.getElementById('reportReviewRating').textContent =
            story.rating ? `${story.rating} / 5` : 'No rating';
        document.getElementById('reportReviewBody').textContent =
            story.story_text || story.body || story.description || '(No story description)';

        const photosWrap = document.getElementById('reportReviewPhotos');
        const photos = Array.isArray(story.photos) && story.photos.length > 0
            ? story.photos
            : (story.cover_photo ? [story.cover_photo] : []);

        photosWrap.innerHTML = photos.length > 0
            ? photos.map((src) => `<img src="${escapeHtml(src)}" alt="Reported story photo">`).join('')
            : '';

        const warningInput = document.getElementById('reportWarningMessage');
        if (warningInput) warningInput.value = '';

        backdrop.classList.remove('hidden');
        backdrop.setAttribute('aria-hidden', 'false');
    }

    function closeReportReviewModal() {
        const backdrop = document.getElementById('reportReviewBackdrop');
        if (!backdrop) return;
        backdrop.classList.add('hidden');
        backdrop.setAttribute('aria-hidden', 'true');
        activeReportId = 0;
    }

    async function handleReportDecision(action, btnEl) {
        if (!activeReportId || !window.AdminModeration?.moderate) return;

        const warningInput = document.getElementById('reportWarningMessage');
        const warningMessage = (warningInput?.value || '').trim();

        if ((action === 'warn_from_report' || action === 'unpublish_and_warn') && !warningMessage) {
            warningInput?.focus();
            alert('Please enter a warning message for the author before sending.');
            return;
        }

        await window.AdminModeration.moderate('report', action, activeReportId, btnEl, {
            warning_message: warningMessage
        });

        if (btnEl) btnEl.disabled = false;
        closeReportReviewModal();
    }

    window.openReportReviewModal = openReportReviewModal;

    document.addEventListener('DOMContentLoaded', () => {
        document.getElementById('closeReportReviewBtn')?.addEventListener('click', closeReportReviewModal);

        document.getElementById('reportReviewBackdrop')?.addEventListener('click', (e) => {
            if (e.target.id === 'reportReviewBackdrop') closeReportReviewModal();
        });

        document.getElementById('dismissReportModalBtn')?.addEventListener('click', function () {
            handleReportDecision('dismiss_report', this);
        });

        document.getElementById('warnAuthorModalBtn')?.addEventListener('click', function () {
            handleReportDecision('warn_from_report', this);
        });

        document.getElementById('unpublishAndWarnBtn')?.addEventListener('click', function () {
            handleReportDecision('unpublish_and_warn', this);
        });
    });
})();