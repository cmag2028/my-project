/* Click-through viewer
   Markup:
   <div class="viewer" data-viewer aria-label="...">
     <div class="viewer-stage" tabindex="0">
       <figure class="slide">...</figure>  (one per page/item)
     </div>
   </div>
   Click the image or the › arrow to go forward, ‹ to go back.
   Arrow keys work when the viewer has focus. The last slide loops to the first. */
(function () {
  const chevron = (dir) =>
    `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="${dir === 'next' ? 'm9 6 6 6-6 6' : 'm15 6-6 6 6 6'}" stroke="#1A1A1A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  document.querySelectorAll('[data-viewer]').forEach((viewer) => {
    const stage = viewer.querySelector('.viewer-stage');
    const slides = Array.from(stage.querySelectorAll('.slide'));
    if (!slides.length) return;
    let index = 0;

    const controls = document.createElement('div');
    controls.className = 'viewer-controls';
    const prev = document.createElement('button');
    prev.className = 'arrow';
    prev.type = 'button';
    prev.setAttribute('aria-label', 'Previous');
    prev.innerHTML = chevron('prev');
    const next = document.createElement('button');
    next.className = 'arrow';
    next.type = 'button';
    next.setAttribute('aria-label', 'Next');
    next.innerHTML = chevron('next');
    const dots = document.createElement('div');
    dots.className = 'dots';
    const dotButtons = slides.map((_, i) => {
      const d = document.createElement('button');
      d.className = 'dot';
      d.type = 'button';
      d.setAttribute('aria-label', `Show ${i + 1} of ${slides.length}`);
      d.addEventListener('click', (e) => { e.stopPropagation(); go(i); });
      dots.appendChild(d);
      return d;
    });
    controls.append(prev, dots, next);
    viewer.appendChild(controls);

    function go(i) {
      index = (i + slides.length) % slides.length;
      slides.forEach((s, j) => {
        const active = j === index;
        s.classList.toggle('is-active', active);
        s.setAttribute('aria-hidden', active ? 'false' : 'true');
      });
      dotButtons.forEach((d, j) => {
        d.classList.toggle('is-active', j === index);
        d.setAttribute('aria-current', j === index ? 'true' : 'false');
      });
    }

    stage.addEventListener('click', () => go(index + 1));
    next.addEventListener('click', () => go(index + 1));
    prev.addEventListener('click', () => go(index - 1));
    stage.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(index + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(index - 1); }
    });

    // Swipe on touch screens
    let startX = null;
    stage.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
    stage.addEventListener('touchend', (e) => {
      if (startX === null) return;
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) { e.preventDefault(); go(index + (dx < 0 ? 1 : -1)); }
      startX = null;
    });

    go(0);
  });
})();
