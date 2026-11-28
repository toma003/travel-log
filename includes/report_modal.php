<div class="report-modal-backdrop hidden" id="reportModalBackdrop" aria-hidden="true">
    <div class="report-modal-card" role="dialog" aria-modal="true" aria-labelledby="reportModalTitle">
        <div class="report-modal-head">
            <div>
                <h3 id="reportModalTitle">Report Story</h3>
                <p class="report-modal-sub" id="reportModalStoryTitle"></p>
            </div>
            <button type="button" class="report-close-btn" id="closeReportModalBtn" aria-label="Close modal">&times;</button>
        </div>

        <form id="reportStoryForm" class="report-modal-body">
            <input type="hidden" id="reportMemoryId" name="memory_id">

            <fieldset class="report-reasons-group">
                <legend>Why are you reporting this story?</legend>
                <?php
                $reasons = [
                    'Not travel-related',
                    'Spam or advertisement',
                    'Inappropriate content',
                    'Fake location or misleading information',
                    'Harassment or abusive content',
                    'Other'
                ];
                foreach ($reasons as $idx => $label):
                ?>
                    <label class="report-reason-option">
                        <input
                            type="radio"
                            name="reason"
                            value="<?php echo htmlspecialchars($label); ?>"
                            <?php echo $idx === 0 ? 'checked' : ''; ?>
                        >
                        <span><?php echo htmlspecialchars($label); ?></span>
                    </label>
                <?php endforeach; ?>
            </fieldset>

            <div class="report-details-wrap">
                <label for="reportDetailsInput">Additional details (optional, required for Other)</label>
                <textarea
                    id="reportDetailsInput"
                    name="details"
                    rows="3"
                    maxlength="500"
                    placeholder="Add context to help the admin review this story..."
                ></textarea>
            </div>

            <div class="report-modal-feedback hidden" id="reportModalFeedback"></div>

            <div class="report-modal-actions">
                <button type="button" class="report-btn-secondary" id="cancelReportModalBtn">Cancel</button>
                <button type="submit" class="report-btn-submit" id="submitReportBtn">Send to Admin</button>
            </div>
        </form>
    </div>
</div>