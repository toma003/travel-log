<!-- + NEW MEMORY MODAL -->


<div class="modal-backdrop hidden" id="memoryModal">
    <div class="modal-box">
        <div class="modal-header">
            <div>
                <span class="modal-eyebrow">NEW CHAPTER</span>
                <h2 class="serif-title" style="font-size: 1.4rem;">Pin a Travel Memory</h2>
            </div>
            <button type="button" class="modal-close-btn" id="closeModalBtn" aria-label="Close">&times;</button>
        </div>

        <form id="newMemoryForm" enctype="multipart/form-data">
            <div class="modal-body">
                <!-- Title & Date -->
                <div class="form-row-2">
                    <div class="form-group">
                        <label for="memoryTitle">Memory Title *</label>
                        <input type="text" id="memoryTitle" name="title" placeholder="e.g., Sunrise at Sajek Valley" required>
                    </div>
                    <div class="form-group">
                        <label for="memoryDate">Visit Date *</label>
                        <input type="date" id="memoryDate" name="visit_date" required>
                    </div>
                </div>

                <!-- Location Name & Search -->
                <div class="form-group">
                    <label for="memoryLocation">Place / Destination * <span class="label-hint">(Type a place or click on the map below)</span></label>
                    <div class="custom-tag-input-row">
                        <input type="text" id="memoryLocation" name="location_name" placeholder="e.g., Sajek Valley, Bangladesh" required>
                        <button type="button" class="btn-outline-green" id="searchPlaceBtn">Find on Map</button>
                    </div>
                </div>

                <!-- Interactive Pin-Picker Map -->
                <div class="form-group">
                    <div id="pickerMap" class="picker-map"></div>
                    <div class="coords-readout">
                        <span>Lat: <strong id="latDisplay">24.8949</strong></span>
                        <span>Lng: <strong id="lngDisplay">91.8687</strong></span>
                        <span style="margin-left: auto;">Click anywhere on the map to drop your pin</span>
                    </div>
                    <input type="hidden" id="memoryLat" name="latitude" value="24.8949">
                    <input type="hidden" id="memoryLng" name="longitude" value="91.8687">
                </div>

                <!-- Story / Notes -->
                <div class="form-group">
                    <label for="memoryStory">Your Story *</label>
                    <textarea id="memoryStory" name="story" rows="3" placeholder="What happened here? Write down the sights, sounds, and feelings..." required></textarea>
                </div>

                <!-- Place Rating -->
                <!-- Place Rating -->
                <div class="form-group">
                    <label id="ratingLabel">Place Rating *</label>
                    <div class="rating-card-box" role="radiogroup" aria-labelledby="ratingLabel">
                        <p class="rating-prompt">How would you rate this destination?</p>

                        <div class="rating-stars-wrap">
                            <div class="star-rating-input">
                                <input type="radio" id="star5" name="rating" value="5" checked>
                                <label for="star5" title="5 — Excellent">
                                    <svg viewBox="0 0 24 24" aria-hidden="true">
                                        <path d="M12 2.5l2.95 6.08 6.7.95-4.86 4.7 1.16 6.67L12 17.73 6.05 20.9l1.16-6.67-4.86-4.7 6.7-.95L12 2.5z"/>
                                    </svg>
                                </label>

                                <input type="radio" id="star4" name="rating" value="4">
                                <label for="star4" title="4 — Great">
                                    <svg viewBox="0 0 24 24" aria-hidden="true">
                                        <path d="M12 2.5l2.95 6.08 6.7.95-4.86 4.7 1.16 6.67L12 17.73 6.05 20.9l1.16-6.67-4.86-4.7 6.7-.95L12 2.5z"/>
                                    </svg>
                                </label>

                                <input type="radio" id="star3" name="rating" value="3">
                                <label for="star3" title="3 — Good">
                                    <svg viewBox="0 0 24 24" aria-hidden="true">
                                        <path d="M12 2.5l2.95 6.08 6.7.95-4.86 4.7 1.16 6.67L12 17.73 6.05 20.9l1.16-6.67-4.86-4.7 6.7-.95L12 2.5z"/>
                                    </svg>
                                </label>

                                <input type="radio" id="star2" name="rating" value="2">
                                <label for="star2" title="2 — Fair">
                                    <svg viewBox="0 0 24 24" aria-hidden="true">
                                        <path d="M12 2.5l2.95 6.08 6.7.95-4.86 4.7 1.16 6.67L12 17.73 6.05 20.9l1.16-6.67-4.86-4.7 6.7-.95L12 2.5z"/>
                                    </svg>
                                </label>

                                <input type="radio" id="star1" name="rating" value="1">
                                <label for="star1" title="1 — Bad">
                                    <svg viewBox="0 0 24 24" aria-hidden="true">
                                        <path d="M12 2.5l2.95 6.08 6.7.95-4.86 4.7 1.16 6.67L12 17.73 6.05 20.9l1.16-6.67-4.86-4.7 6.7-.95L12 2.5z"/>
                                    </svg>
                                </label>
                            </div>

                            <div class="rating-scale-labels">
                                <span>Bad</span>
                                <span>Excellent</span>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Multi-Tag Vibe Selector -->
                <div class="form-group">
                    <label>Vibes & Tags <span class="label-hint">(Select one or more)</span></label>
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

                <!-- Photo Upload -->
                <div class="form-group">
                    <label for="memoryPhotos">Photos <span class="label-hint">(Optional &middot; the first photo becomes the cover)</span></label>
                    <div class="photo-upload">
                        <input type="file" id="memoryPhotos" name="photos[]" accept="image/*" multiple class="photo-input">
                        <label for="memoryPhotos" class="photo-dropzone" id="photoDropzone">
                            <span class="dz-icon" aria-hidden="true">
                                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                                    <rect x="3" y="4" width="18" height="16" rx="3"/>
                                    <circle cx="9" cy="10" r="1.6"/>
                                    <path d="m21 16-5-5-8 8"/>
                                </svg>
                            </span>
                            <span class="dz-text">
                                <strong>Drop photos here</strong> or <span class="dz-link">browse</span>
                            </span>
                            <span class="dz-hint">JPG, PNG or WEBP &middot; select as many as you like</span>
                        </label>
                        <div class="photo-summary" id="photoSummary" hidden>
                            <span id="photoSummaryText"></span>
                            <button type="button" class="photo-clear-btn" id="photoClearBtn">Clear all</button>
                        </div>
                        <div class="photo-preview-grid" id="photoPreviewGrid"></div>
                    </div>
                </div>

                <!-- Visibility Selector (Public vs. Private) -->
                <div class="form-group">
                    <label id="visibilityLabel">Who can see this? *</label>
                    <div class="visibility-selector" role="radiogroup" aria-labelledby="visibilityLabel">
                        <label class="visibility-option">
                            <input type="radio" name="visibility" value="private" checked>
                            <div class="visibility-card">
                                <span class="vis-check" aria-hidden="true"></span>
                                <span class="vis-icon" aria-hidden="true">
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                                        <rect x="4" y="11" width="16" height="10" rx="2.5"/>
                                        <path d="M8 11V7a4 4 0 0 1 8 0v4"/>
                                    </svg>
                                </span>
                                <div class="vis-title">Private</div>
                                <div class="vis-desc">Only you can view this memory. It won&rsquo;t appear in the public feed.</div>
                            </div>
                        </label>
                        <label class="visibility-option">
                            <input type="radio" name="visibility" value="public">
                            <div class="visibility-card">
                                <span class="vis-check" aria-hidden="true"></span>
                                <span class="vis-icon" aria-hidden="true">
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                                        <circle cx="12" cy="12" r="9"/>
                                        <path d="M3 12h18"/>
                                        <path d="M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18Z"/>
                                    </svg>
                                </span>
                                <div class="vis-title">Public</div>
                                <div class="vis-desc">Anyone using Travel Log can discover and view this memory.</div>
                            </div>
                        </label>
                    </div>
                </div>
            </div>

            <div class="modal-footer">
                <button type="button" class="btn-ghost" id="cancelModalBtn">Cancel</button>
                <button type="submit" class="btn-primary-green">Save Memory & Pin</button>
            </div>
        </form>
    </div>
</div>