/* 
   TRAVEL LOG — LEAFLET MAP CONTROLLER
   1. Modal Pin-Picker Map (#pickerMap)
   2. Main Journey Map (#journeyMap)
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
        .map-geocoder-box {
            position: relative;
            width: 240px;
            font-family: 'Plus Jakarta Sans', sans-serif;
        }
        .map-geocoder-input {
            width: 100%;
            padding: 8px 12px;
            border: 1px solid #DCE3DE;
            border-radius: 10px;
            background: #FFFFFF;
            color: #1E2420;
            font-size: 0.82rem;
            box-shadow: 0 4px 14px rgba(0, 0, 0, 0.14);
            outline: none;
            box-sizing: border-box;
        }
        .map-geocoder-input:focus {
            border-color: #246B43;
        }
        .map-geocoder-results {
            position: absolute;
            top: 40px;
            left: 0;
            right: 0;
            background: #FFFFFF;
            border-radius: 10px;
            box-shadow: 0 8px 22px rgba(0, 0, 0, 0.16);
            max-height: 185px;
            overflow-y: auto;
            z-index: 1000;
            display: none;
        }
        .map-geocoder-item {
            padding: 8px 12px;
            font-size: 0.8rem;
            color: #1E2420;
            cursor: pointer;
            border-bottom: 1px solid #F1F4F2;
            line-height: 1.3;
        }
        .map-geocoder-item:last-child {
            border-bottom: none;
        }
        .map-geocoder-item:hover {
            background: #F2F7F4;
            color: #246B43;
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
        scrollWheelZoom: false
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

// Interactive Live Search Bar inside #pickerMap
function addPickerSearchControl(mapInstance) {
    const SearchControl = L.Control.extend({
        options: { position: 'topright' },
        onAdd: function () {
            const container = L.DomUtil.create('div', 'map-geocoder-box');
            const input = L.DomUtil.create('input', 'map-geocoder-input', container);
            const resultsBox = L.DomUtil.create('div', 'map-geocoder-results', container);

            input.type = 'text';
            input.placeholder = '🔍 Search place on map...';
            input.autocomplete = 'off';

            L.DomEvent.disableClickPropagation(container);
            L.DomEvent.disableScrollPropagation(container);

            let debounceTimer = null;

            input.addEventListener('input', () => {
                clearTimeout(debounceTimer);
                const query = input.value.trim();
                if (query.length < 2) {
                    resultsBox.style.display = 'none';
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
                            const fullLabel = labelParts.join(', ');

                            const item = document.createElement('div');
                            item.className = 'map-geocoder-item';
                            item.textContent = fullLabel || 'Selected Location';

                            item.addEventListener('click', () => {
                                mapInstance.setView([lat, lng], 14);
                                pickerMarker.setLatLng([lat, lng]);
                                updatePickerCoords(lat, lng);

                                const locationInput = document.getElementById('memoryLocation');
                                if (locationInput) locationInput.value = fullLabel;

                                input.value = fullLabel;
                                resultsBox.style.display = 'none';
                            });

                            resultsBox.appendChild(item);
                        });

                        resultsBox.style.display = 'block';
                    } catch (err) {
                        console.error('Autocomplete geocoding error:', err);
                    }
                }, 320);
            });

            document.addEventListener('click', (e) => {
                if (!container.contains(e.target)) {
                    resultsBox.style.display = 'none';
                }
            });

            return container;
        }
    });

    mapInstance.addControl(new SearchControl());
}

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

        addPickerSearchControl(pickerMap);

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

// 4. Geocode Place Name 
document.addEventListener('DOMContentLoaded', () => {
    const searchBtn = document.getElementById('searchPlaceBtn');
    const locationInput = document.getElementById('memoryLocation');

    async function locatePlace() {
        const query = locationInput?.value.trim();
        if (!query) {
            locationInput?.focus();
            return;
        }

        if (searchBtn) searchBtn.textContent = 'Searching...';
        try {
            const res = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=1`);
            const data = await res.json();

            if (data && data.features && data.features.length > 0) {
                const [lng, lat] = data.features[0].geometry.coordinates;
                if (!pickerMap && typeof window.initPickerMap === 'function') {
                    window.initPickerMap();
                }
                if (pickerMap && pickerMarker) {
                    pickerMap.setView([lat, lng], 13);
                    pickerMarker.setLatLng([lat, lng]);
                    updatePickerCoords(lat, lng);
                }
            } else {
                alert('Place not found. Try adding the city or country (e.g., "Sajek Valley, Bangladesh").');
            }
        } catch (err) {
            console.error('Geocoding error:', err);
            alert('Could not search location right now. You can click directly on the map to drop a pin.');
        } finally {
            if (searchBtn) searchBtn.textContent = 'Find on Map';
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