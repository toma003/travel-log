/* ==========================================================
   STORY VIEWER ENHANCER
   Works with the story modal on dashboard, community and public
   profile pages — no changes needed in their own JS files.
   Adds: prev/next arrows, photo counter, ← → keys, ticket info strip.
   ========================================================== */
(function () {
    'use strict';

    const chevron = (dir) =>
        `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="${dir === 'left' ? '15 18 9 12 15 6' : '9 18 15 12 9 6'}"/></svg>`;

    function makeCell(label, value, withStar) {
        const cell = document.createElement('div');
        cell.className = 'sv-ticket-cell';
        const l = document.createElement('span');
        l.className = 'sv-ticket-label';
        l.textContent = label;
        const v = document.createElement('span');
        v.className = 'sv-ticket-value';
        v.textContent = value;
        if (withStar) {
            const s = document.createElement('span');
            s.className = 'sv-star-filled';
            s.textContent = '★';
            v.appendChild(s);
        }
        cell.append(l, v);
        return cell;
    }

    function buildTicket(viewer) {
        const bar = viewer.querySelector('.sv-meta-bar');
        const items = viewer.querySelectorAll('.sv-meta-item');
        if (!bar || items.length < 2) return;

        const date = items[0].textContent.trim();
        const photoCount = (items[1].textContent.match(/\d+/) || ['1'])[0];
        const rating = (viewer.querySelector('.sv-pill strong')?.textContent || '').trim();

        const ticket = document.createElement('div');
        ticket.className = 'sv-ticket';
        ticket.append(makeCell('Visited', date));
        if (rating) ticket.append(makeCell('Rating', rating, true));
        ticket.append(makeCell('Photos', photoCount));

        bar.replaceWith(ticket);
        viewer.querySelector('.sv-divider')?.remove();
    }

    function buildGalleryControls(viewer) {
        const hero = viewer.querySelector('.sv-hero');
        const strip = viewer.querySelector('.sv-thumb-strip');
        const thumbs = Array.from(viewer.querySelectorAll('.sv-thumb-btn'));
        if (!hero || thumbs.length < 2) return;

        const prev = document.createElement('button');
        prev.type = 'button';
        prev.className = 'sv-nav-btn sv-nav-prev';
        prev.setAttribute('aria-label', 'Previous photo');
        prev.innerHTML = chevron('left');

        const next = document.createElement('button');
        next.type = 'button';
        next.className = 'sv-nav-btn sv-nav-next';
        next.setAttribute('aria-label', 'Next photo');
        next.innerHTML = chevron('right');

        const counter = document.createElement('span');
        counter.className = 'sv-counter';
        hero.append(prev, next, counter);

        const current = () => Math.max(0, thumbs.findIndex(b => b.classList.contains('active')));

        function refresh() {
            const i = current();
            counter.textContent = `${i + 1} / ${thumbs.length}`;
            if (strip && thumbs[i]) {
                strip.scrollTo({
                    left: thumbs[i].offsetLeft - strip.clientWidth / 2 + thumbs[i].clientWidth / 2,
                    behavior: 'smooth'
                });
            }
        }

        // The page's own handler already swaps the photo when a thumbnail is clicked,
        // so the arrows simply click the neighbouring thumbnail.
        function go(delta) {
            thumbs[(current() + delta + thumbs.length) % thumbs.length].click();
        }

        prev.addEventListener('click', (e) => { e.stopPropagation(); go(-1); });
        next.addEventListener('click', (e) => { e.stopPropagation(); go(1); });
        viewer.addEventListener('click', () => requestAnimationFrame(refresh));

        function onKey(e) {
            if (!document.body.contains(viewer)) {
                document.removeEventListener('keydown', onKey);
                return;
            }
            if (document.getElementById('photoLightboxModal')) return;
            if (e.key === 'ArrowLeft') go(-1);
            if (e.key === 'ArrowRight') go(1);
        }
        document.addEventListener('keydown', onKey);

        refresh();
    }

    function enhance(viewer) {
        if (viewer.dataset.svEnhanced) return;
        viewer.dataset.svEnhanced = '1';
        buildTicket(viewer);
        buildGalleryControls(viewer);
    }

    new MutationObserver((mutations) => {
        for (const m of mutations) {
            m.addedNodes.forEach((node) => {
                if (node.nodeType === 1 && node.id === 'storyViewerModal') enhance(node);
            });
        }
    }).observe(document.body, { childList: true });
})();