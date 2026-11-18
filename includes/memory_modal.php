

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
                    <label for="memoryPhotos">Upload Photos <span class="label-hint">(Optional)</span></label>
                    <input type="file" id="memoryPhotos" name="photos[]" accept="image/*" multiple class="file-input-box">
                </div>
            </div>

            <div class="modal-footer">
                <button type="button" class="btn-ghost" id="cancelModalBtn">Cancel</button>
                <button type="submit" class="btn-primary-green">Save Memory & Pin</button>
            </div>
        </form>
    </div>
</div>