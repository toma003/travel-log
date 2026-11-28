<div class="report-modal-backdrop hidden" id="storyReviewBackdrop" aria-hidden="true">
    <div class="report-modal-card admin-review-modal-card" role="dialog" aria-modal="true" aria-labelledby="reviewStoryTitle">
        <div class="report-modal-head">
            <div>
                <span class="admin-badge pending" id="reviewStoryStatusBadge">Pending</span>
                <h3 id="reviewStoryTitle">Story Title</h3>
                <p class="report-modal-sub" id="reviewStoryMeta"></p>
            </div>
            <button type="button" class="report-close-btn" id="closeStoryReviewBtn" aria-label="Close review modal">&times;</button>
        </div>

        <div class="report-modal-body">
            <div class="admin-review-photos" id="reviewStoryPhotos"></div>

            <div class="admin-review-info">
                <p><strong>Location:</strong> <span id="reviewStoryLocation"></span></p>
                <p><strong>Visit Date:</strong> <span id="reviewStoryVisitDate"></span> &bull; <strong>Rating:</strong> <span id="reviewStoryRating"></span></p>
                <p><strong>Tags:</strong> <span id="reviewStoryTags"></span></p>
            </div>

            <div class="report-details-wrap">
                <strong>Story Description</strong>
                <p id="reviewStoryBody" class="admin-review-story-text"></p>
            </div>

            <div class="report-details-wrap">
                <label for="reviewRejectionReason">Rejection Reason (required if rejecting)</label>
                <textarea
                    id="reviewRejectionReason"
                    rows="3"
                    maxlength="500"
                    placeholder="Explain why this story cannot be published..."
                ></textarea>
            </div>

            <div class="report-modal-actions">
                <button type="button" class="report-btn-secondary" id="cancelStoryReviewBtn">Close</button>
                <button type="button" class="admin-btn danger" id="rejectStorySubmitBtn">Reject Story</button>
                <button type="button" class="report-btn-submit" id="approveStorySubmitBtn">Approve &amp; Publish</button>
            </div>
        </div>
    </div>
</div>