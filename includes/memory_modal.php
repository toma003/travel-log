<!-- + NEW / EDIT MEMORY MODAL (map-first split layout) -->
<?php
// Single source of truth for the star glyph, reused five times below
$star = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.95 6.08 6.7.95-4.86 4.7 1.16 6.67L12 17.73 6.05 20.9l1.16-6.67-4.86-4.7 6.7-.95L12 2.5z"/></svg>';
$ratings = [5 => 'Excellent', 4 => 'Great', 3 => 'Good', 2 => 'Fair', 1 => 'Bad'];
?>
<div class="modal-backdrop hidden" id="memoryModal">
    <div class="modal-box" role="dialog" aria-modal="true" aria-labelledby="memoryModalTitle">

        <div class="modal-header">
            <div class="mm-titleblock">
                <span class="modal-eyebrow" id="memoryModalEyebrow">New chapter</span>
                <h2 class="serif-title" id="memoryModalTitle">Pin a Travel Memory</h2>
            </div>
            <button type="button" class="modal-close-btn" id="closeModalBtn" aria-label="Close">&times;</button>
        </div>

        <form id="newMemoryForm" enctype="multipart/form-data">

            <!-- LEFT: the map is the hero. Search floats on top of it. -->
            <section class="mm-map-pane" aria-label="Choose location">
                <div id="pickerMap" class="picker-map"></div>

                <div class="mm-search form-group">
                    <label for="memoryLocation" class="mm-search-label">
                        Place <span class="label-hint">Type a place, or tap the map</span>
                    </label>
                    <div class="custom-tag-input-row">
                        <input type="text" id="memoryLocation" name="location_name" placeholder="e.g., Sajek Valley, Bangladesh" required autocomplete="off">
                        <button type="button" class="btn-outline-green" id="searchPlaceBtn">Find on map</button>
                    </div>
                </div>

                <div class="coords-readout">
                    <span class="mm-coord">Lat <strong id="latDisplay">24.8949</strong></span>
                    <span class="mm-coord">Lng <strong id="lngDisplay">91.8687</strong></span>
                    <span class="mm-coord-hint">Tap anywhere to move the pin</span>
                </div>

                <input type="hidden" id="memoryLat" name="latitude" value="24.8949">
                <input type="hidden" id="memoryLng" name="longitude" value="91.8687">
            </section>

            <!-- RIGHT: details, scrolls on its own -->
            <div class="modal-body">

                <fieldset class="mm-section">
                    <legend>The trip</legend>
                    <div class="form-row-2">
                        <div class="form-group">
                            <label for="memoryTitle">Title</label>
                            <input type="text" id="memoryTitle" name="title" placeholder="e.g., Sunrise at Sajek Valley" required>
                        </div>
                        <div class="form-group">
                            <label for="memoryDate">Visit date</label>
                            <input type="date" id="memoryDate" name="visit_date" required>
                        </div>
                    </div>
                    <div class="form-group">
                        <label for="memoryStory">Your story</label>
                        <textarea id="memoryStory" name="story" rows="4" placeholder="What did you see, hear and feel here?" required></textarea>
                    </div>
                </fieldset>

                <fieldset class="mm-section">
                    <legend>How it felt</legend>

                    <div class="form-group">
                        <label id="ratingLabel">Rating</label>
                        <div class="rating-card-box" role="radiogroup" aria-labelledby="ratingLabel">
                            <div class="star-rating-input">
                                <?php foreach ($ratings as $value => $word): ?>
                                    <input type="radio" id="star<?= $value ?>" name="rating" value="<?= $value ?>"<?= $value === 5 ? ' checked' : '' ?>>
                                    <label for="star<?= $value ?>" title="<?= $value ?> — <?= $word ?>"><?= $star ?></label>
                                <?php endforeach; ?>
                            </div>
                            <!-- Word updates with the selected star, CSS only -->
                            <div class="rating-verdict" aria-live="polite">
                                <?php foreach ($ratings as $value => $word): ?>
                                    <span class="rv rv-<?= $value ?>"><?= $word ?></span>
                                <?php endforeach; ?>
                            </div>
                        </div>
                    </div>

                    <div class="form-group">
                        <label>Vibes <span class="label-hint">Pick any</span></label>
                        <div class="modal-tag-selector" id="modalTagSelector">
                            <button type="button" class="tag-choice" data-tag="Mountains">⛰️ Mountains</button>
                            <button type="button" class="tag-choice" data-tag="Beach">🌊 Beach</button>
                            <button type="button" class="tag-choice" data-tag="City">🏙️ City</button>
                            <button type="button" class="tag-choice" data-tag="Roadtrip">🚗 Roadtrip</button>
                            <button type="button" class="tag-choice" data-tag="Food">🍜 Food</button>
                            <button type="button" class="tag-choice" data-tag="Nature">🌿 Nature</button>
                            <button type="button" class="tag-choice" data-tag="Photography">📷 Photography</button>
                        </div>
                        <input type="hidden" id="selectedTagsInput" name="tags" value="">
                    </div>
                </fieldset>

                <fieldset class="mm-section">
                    <legend>Photos</legend>
                    <div class="form-group">
                        <div class="photo-upload">
                            <input type="file" id="memoryPhotos" name="photos[]" accept="image/*" multiple class="photo-input">
                            <label for="memoryPhotos" class="photo-dropzone" id="photoDropzone">
                                <span class="dz-icon" aria-hidden="true">
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                                        <rect x="3" y="4" width="18" height="16" rx="3"/>
                                        <circle cx="9" cy="10" r="1.6"/>
                                        <path d="m21 16-5-5-8 8"/>
                                    </svg>
                                </span>
                                <span class="dz-copy">
                                    <span class="dz-text"><strong>Drop photos here</strong> or <span class="dz-link">browse</span></span>
                                    <span class="dz-hint">JPG, PNG or WEBP. The first photo becomes the cover.</span>
                                </span>
                            </label>
                            <div class="photo-summary" id="photoSummary" hidden>
                                <span id="photoSummaryText"></span>
                                <button type="button" class="photo-clear-btn" id="photoClearBtn">Clear all</button>
                            </div>
                            <div class="photo-preview-grid" id="photoPreviewGrid"></div>
                        </div>
                    </div>
                </fieldset>

                <fieldset class="mm-section">
                    <legend>Who can see this</legend>
                    <div class="visibility-selector" role="radiogroup" aria-label="Who can see this memory">
                        <label class="visibility-option">
                            <input type="radio" name="visibility" value="private" checked>
                            <div class="visibility-card">
                                <span class="vis-check" aria-hidden="true"></span>
                                <span class="vis-icon" aria-hidden="true">
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                                        <rect x="4" y="11" width="16" height="10" rx="2.5"/>
                                        <path d="M8 11V7a4 4 0 0 1 8 0v4"/>
                                    </svg>
                                </span>
                                <div class="vis-title">Private</div>
                                <div class="vis-desc">Only you can see it. It stays out of the public feed.</div>
                            </div>
                        </label>
                        <label class="visibility-option">
                            <input type="radio" name="visibility" value="public">
                            <div class="visibility-card">
                                <span class="vis-check" aria-hidden="true"></span>
                                <span class="vis-icon" aria-hidden="true">
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                                        <circle cx="12" cy="12" r="9"/>
                                        <path d="M3 12h18"/>
                                        <path d="M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18Z"/>
                                    </svg>
                                </span>
                                <div class="vis-title">Public</div>
                                <div class="vis-desc">Anyone on Travel Log can find and read it.</div>
                            </div>
                        </label>
                    </div>
                </fieldset>
            </div>

            <div class="modal-footer">
                <button type="button" class="btn-ghost" id="cancelModalBtn">Cancel</button>
                <button type="submit" class="btn-primary-green">Save memory &amp; pin</button>
            </div>
        </form>
    </div>
</div>