/*
   photo picker — drag & drop, thumbnail previews, per-photo remove
 */

export function initPhotoPicker() {
    const input = document.getElementById('memoryPhotos');
    const zone = document.getElementById('photoDropzone');
    const grid = document.getElementById('photoPreviewGrid');
    const summary = document.getElementById('photoSummary');
    const summaryText = document.getElementById('photoSummaryText');
    const clearBtn = document.getElementById('photoClearBtn');
    const form = document.getElementById('newMemoryForm');
    if (!input || !zone || !grid) return;

    let files = [];
    let previewUrls = [];

    const sameFile = (a, b) =>
        a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;

    // Keep the real <input> in sync so the existing submit handler keeps working.
    function syncInput() {
        const dt = new DataTransfer();
        files.forEach(f => dt.items.add(f));
        input.files = dt.files;
    }

    function addFiles(incoming) {
        Array.from(incoming)
            .filter(f => f.type.startsWith('image/'))
            .forEach(f => {
                if (!files.some(existing => sameFile(existing, f))) files.push(f);
            });
        syncInput();
        render();
    }

    function render() {
        previewUrls.forEach(u => URL.revokeObjectURL(u));
        previewUrls = [];
        grid.innerHTML = '';

        files.forEach((file, i) => {
            const url = URL.createObjectURL(file);
            previewUrls.push(url);

            const thumb = document.createElement('div');
            thumb.className = 'photo-thumb';

            const img = document.createElement('img');
            img.src = url;
            img.alt = file.name;
            thumb.appendChild(img);

            if (i === 0) {
                const badge = document.createElement('span');
                badge.className = 'photo-cover-badge';
                badge.textContent = 'Cover';
                thumb.appendChild(badge);
            }

            const rm = document.createElement('button');
            rm.type = 'button';
            rm.className = 'photo-remove';
            rm.setAttribute('aria-label', `Remove ${file.name}`);
            rm.dataset.index = String(i);
            rm.innerHTML = '&times;';
            thumb.appendChild(rm);

            grid.appendChild(thumb);
        });

        if (summary) {
            summary.hidden = files.length === 0;
            if (summaryText) {
                summaryText.textContent = `${files.length} photo${files.length === 1 ? '' : 's'} selected`;
            }
        }
    }

    // Browse dialog (adds to the current selection instead of replacing it)
    input.addEventListener('change', () => {
        addFiles(input.files);
    });

    // Remove one photo
    grid.addEventListener('click', (e) => {
        const btn = e.target.closest('.photo-remove');
        if (!btn) return;
        files.splice(parseInt(btn.dataset.index, 10), 1);
        syncInput();
        render();
    });

    // Clear all
    clearBtn?.addEventListener('click', () => {
        files = [];
        syncInput();
        render();
    });

    // Drag & drop
    ['dragenter', 'dragover'].forEach(evt =>
        zone.addEventListener(evt, (e) => {
            e.preventDefault();
            zone.classList.add('is-dragover');
        })
    );
    ['dragleave', 'drop'].forEach(evt =>
        zone.addEventListener(evt, (e) => {
            e.preventDefault();
            zone.classList.remove('is-dragover');
        })
    );
    zone.addEventListener('drop', (e) => {
        if (e.dataTransfer?.files?.length) addFiles(e.dataTransfer.files);
    });

    // Reset after saving the memory
    form?.addEventListener('reset', () => {
        setTimeout(() => {
            files = [];
            render();
        }, 0);
    });
}