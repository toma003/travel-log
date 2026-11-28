<div class="report-modal-backdrop hidden" id="reportReviewBackdrop" aria-hidden="true">
    <div class="report-modal-card admin-review-modal-card" role="dialog" aria-modal="true" aria-labelledby="reportReviewTitle">
        <div class="report-modal-head">
            <div>
                <span class="admin-badge pending" id="reportReviewStatusBadge">Pending Report</span>
                <h3 id="reportReviewTitle">Reported Story Title</h3>
                <p class="report-modal-sub" id="reportReviewMeta"></p>
            </div>
            <button type="button" class="report-close-btn" id="closeReportReviewBtn" aria-label="Close report modal">&times;</button>
        </div>

        <div class="report-modal-body">
            <div class="admin-review-info" style="background: #fff7ed; border-color: #fed7aa;">
                <p><strong>Reported By:</strong> <span id="reportReviewReporter"></span></p>
                <p><strong>Reason:</strong> <span id="reportReviewReason"></span></p>
                <p id="reportReviewDetailsWrap"><strong>Reporter Details:</strong> <span id="reportReviewDetails"></span></p>
            </div>

            <div class="admin-review-photos" id="reportReviewPhotos"></div>

            <div class="admin-review-info">
                <p><strong>Location:</strong> <span id="reportReviewLocation"></span></p>
                <p><strong>Visit Date:</strong> <span id="reportReviewVisitDate"></span> &bull; <strong>Rating:</strong> <span id="reportReviewRating"></span></p>
            </div>

            <div class="report-details-wrap">
                <strong>Full Story Content</strong>
                <p id="reportReviewBody" class="admin-review-story-text"></p>
            </div>

            <div class="report-details-wrap">
                <label for="reportWarningMessage">Warning Message to Author (required if warning)</label>
                <textarea
                    id="reportWarningMessage"
                    rows="3"
                    maxlength="500"
                    placeholder="Write a clear community guideline warning for the author..."
                ></textarea>
            </div>

            <div class="report-modal-actions">
                <button type="button" class="report-btn-secondary" id="dismissReportModalBtn">Dismiss Report</button>
                <button type="button" class="admin-btn" id="warnAuthorModalBtn">Send Warning</button>
                <button type="button" class="admin-btn danger" id="unpublishAndWarnBtn">Unpublish &amp; Warn</button>
            </div>
        </div>
    </div>
</div>