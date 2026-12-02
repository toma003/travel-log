/* 
   TRAVEL LOG — LEAFLET MAP CONTROLLER
 */

let journeyMap = null;
let journeyMarkersLayer = null;
let pickerMap = null;
let pickerMarker = null;


(function injectGeocoderStyles() {
    if (document.getElementById('picker-geocoder-styles')) return;
    const style = document.createElement('style');
    style.id = 'picker-geocoder-styles';
    style.textContent = `
        #mapPinCount.pin-counter,
        #mapPinCount.jr-map-count {
            left: auto !important;
            right: 12px !important;
            top: 12px !important;
            z-index: 1000;
        }
    `;
    document.head.appendChild(style);
})();


const greenPinIcon = L.divIcon({
    className: 'custom-travel-pin',
    html: `<div style="
        width: 28px; height: 28px;
        background: #246B43;
        border: 3px solid #FFFFFF;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        box-shadow: 0 4px 10px rgba(0,0,0,0.28);
    "></div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 28],
    popupAnchor: [0, -28]
});

// 1. Initialize Main Dashboard Journey Map
function initJourneyMap() {
    const mapEl = document.getElementById('journeyMap');
    if (!mapEl || journeyMap) return;

    journeyMap = L.map('journeyMap', {
        center: [23.8103, 90.4125],
        zoom: 6,
        // scrollWheelZoom: false
    });

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19
    }).addTo(journeyMap);

    journeyMarkersLayer = L.layerGroup().addTo(journeyMap);
}

// 2. Render Saved Memory Pins on Your Journey Map
window.renderJourneyPins = function (memories = []) {
    const mapEmpty = document.getElementById('mapEmptyState');
    const mapCanvas = document.getElementById('journeyMap');
    const pinBadge = document.getElementById('mapPinCount');

    const validPins = memories.filter(m => m.latitude && m.longitude);

    if (pinBadge) {
        pinBadge.textContent = `${validPins.length} ${validPins.length === 1 ? 'pin' : 'pins'} dropped`;
    }

    if (validPins.length === 0) {
        mapEmpty?.classList.remove('hidden');
        mapCanvas?.classList.add('hidden');
        return;
    }

    mapEmpty?.classList.add('hidden');
    mapCanvas?.classList.remove('hidden');

    if (!journeyMap) initJourneyMap();
    journeyMarkersLayer.clearLayers();

    const bounds = [];

    validPins.forEach(mem => {
        const lat = parseFloat(mem.latitude);
        const lng = parseFloat(mem.longitude);
        bounds.push([lat, lng]);

        const popupHtml = `
            <div style="min-width: 190px; font-family: 'Plus Jakarta Sans', sans-serif;">
                ${mem.cover_photo ? `<img src="${mem.cover_photo}" style="width:100%; height:95px; object-fit:cover; border-radius:8px; margin-bottom:6px;">` : ''}
                <strong style="display:block; font-size:0.92rem; color:#1E2420;">${mem.title}</strong>
                <span style="display:block; font-size:0.75rem; color:#246B43; font-weight:600; margin:2px 0;">📍 ${mem.location_name}</span>
                <span style="display:block; font-size:0.72rem; color:#5C665E;">${mem.visit_date || ''}</span>
            </div>
        `;

        L.marker([lat, lng], { icon: greenPinIcon })
            .bindPopup(popupHtml)
            .addTo(journeyMarkersLayer);
    });

    setTimeout(() => {
        journeyMap.invalidateSize();
        if (bounds.length === 1) {
            journeyMap.setView(bounds[0], 11);
        } else if (bounds.length > 1) {
            journeyMap.fitBounds(bounds, { padding: [40, 40] });
        }
    }, 150);
};

// 3. Initialize Mini Pin-Picker Map Inside "+ New Memory" Modal
window.initPickerMap = function () {
    const pickerEl = document.getElementById('pickerMap');
    if (!pickerEl) return;

    const defaultLat = parseFloat(document.getElementById('memoryLat')?.value) || 24.8949;
    const defaultLng = parseFloat(document.getElementById('memoryLng')?.value) || 91.8687;

    if (!pickerMap) {
        pickerMap = L.map('pickerMap', {
            center: [defaultLat, defaultLng],
            zoom: 10
        });

        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; OpenStreetMap contributors',
            maxZoom: 19
        }).addTo(pickerMap);

        pickerMarker = L.marker([defaultLat, defaultLng], {
            icon: greenPinIcon,
            draggable: true
        }).addTo(pickerMap);

        pickerMarker.on('dragend', () => {
            const pos = pickerMarker.getLatLng();
            updatePickerCoords(pos.lat, pos.lng);
        });

        pickerMap.on('click', (e) => {
            pickerMarker.setLatLng(e.latlng);
            updatePickerCoords(e.latlng.lat, e.latlng.lng);
        });
    }

    setTimeout(() => pickerMap.invalidateSize(), 180);
};

function updatePickerCoords(lat, lng) {
    const fixedLat = lat.toFixed(6);
    const fixedLng = lng.toFixed(6);
    document.getElementById('memoryLat').value = fixedLat;
    document.getElementById('memoryLng').value = fixedLng;
    document.getElementById('latDisplay').textContent = fixedLat;
    document.getElementById('lngDisplay').textContent = fixedLng;
}

// 4. Live Autocomplete & Geocode Place Name on #memoryLocation
document.addEventListener('DOMContentLoaded', () => {
    const searchBtn = document.getElementById('searchPlaceBtn');
    const locationInput = document.getElementById('memoryLocation');
    const searchCard = locationInput?.closest('.mm-search');

    let resultsBox = null;
    if (searchCard) {
        resultsBox = document.createElement('div');
        resultsBox.className = 'mm-place-suggestions';
        resultsBox.style.display = 'none';
        searchCard.appendChild(resultsBox);
    }

    let debounceTimer = null;

    function movePickerTo(lat, lng, zoom = 13) {
        if (!pickerMap && typeof window.initPickerMap === 'function') {
            window.initPickerMap();
        }
        if (pickerMap && pickerMarker) {
            pickerMap.setView([lat, lng], zoom);
            pickerMarker.setLatLng([lat, lng]);
            updatePickerCoords(lat, lng);
        }
    }

    locationInput?.addEventListener('input', () => {
        clearTimeout(debounceTimer);
        const query = locationInput.value.trim();

        if (!resultsBox || query.length < 2) {
            if (resultsBox) resultsBox.style.display = 'none';
            return;
        }

        debounceTimer = setTimeout(async () => {
            try {
                const res = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=5`);
                const data = await res.json();
                resultsBox.innerHTML = '';

                if (!data.features || data.features.length === 0) {
                    resultsBox.style.display = 'none';
                    return;
                }

                data.features.forEach(feature => {
                    const [lng, lat] = feature.geometry.coordinates;
                    const p = feature.properties;
                    const labelParts = [p.name, p.city || p.state, p.country].filter(Boolean);
                    const fullLabel = [...new Set(labelParts)].join(', ') || 'Selected Location';

                    const item = document.createElement('div');
                    item.textContent = fullLabel;

                    item.addEventListener('click', () => {
                        locationInput.value = fullLabel;
                        resultsBox.style.display = 'none';
                        movePickerTo(lat, lng, 14);
                    });

                    resultsBox.appendChild(item);
                });

                resultsBox.style.display = 'block';
            } catch (err) {
                console.error('Autocomplete geocoding error:', err);
            }
        }, 300);
    });

    document.addEventListener('click', (e) => {
        if (searchCard && resultsBox && !searchCard.contains(e.target)) {
            resultsBox.style.display = 'none';
        }
    });

    async function locatePlace() {
        const query = locationInput?.value.trim();
        if (!query) {
            locationInput?.focus();
            return;
        }

        if (resultsBox) resultsBox.style.display = 'none';
        if (searchBtn) searchBtn.textContent = 'Searching...';

        try {
            const res = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=1`);
            const data = await res.json();

            if (data && data.features && data.features.length > 0) {
                const [lng, lat] = data.features[0].geometry.coordinates;
                movePickerTo(lat, lng, 13);
            } else {
                alert('Place not found. Try adding the city or country (e.g., "Sajek Valley, Bangladesh").');
            }
        } catch (err) {
            console.error('Geocoding error:', err);
            alert('Could not search location right now. You can click directly on the map to drop a pin.');
        } finally {
            if (searchBtn) searchBtn.textContent = 'Find on map';
        }
    }

    searchBtn?.addEventListener('click', locatePlace);

    locationInput?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            locatePlace();
        }
    });
});