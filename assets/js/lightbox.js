/* Lightbox: any <a data-lightbox="group" href="large.jpg"><img alt="…"></a> opens full-size.
   Arrow keys / buttons / swipe step through the group, Esc or backdrop click closes. */
(function () {
  const links = Array.from(document.querySelectorAll('a[data-lightbox]'));
  if (!links.length) return;

  const box = document.createElement('div');
  box.className = 'lightbox';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', 'Image viewer');
  box.hidden = true;
  box.innerHTML =
    '<button class="lightbox__btn lightbox__close" type="button" aria-label="Close">×</button>' +
    '<button class="lightbox__btn lightbox__prev" type="button" aria-label="Previous image">‹</button>' +
    '<figure class="lightbox__figure"><img class="lightbox__img" alt=""><figcaption class="lightbox__caption"></figcaption></figure>' +
    '<button class="lightbox__btn lightbox__next" type="button" aria-label="Next image">›</button>';
  document.body.appendChild(box);

  const img = box.querySelector('.lightbox__img');
  const cap = box.querySelector('.lightbox__caption');
  let group = [], index = 0, opener = null;

  function show(i) {
    index = (i + group.length) % group.length;
    const a = group[index];
    const thumb = a.querySelector('img');
    img.src = a.getAttribute('href');
    img.alt = thumb ? thumb.alt : '';
    cap.textContent = (a.dataset.caption || '') + (group.length > 1 ? '  ' + (index + 1) + ' / ' + group.length : '');
  }
  function open(a) {
    group = links.filter(l => l.dataset.lightbox === a.dataset.lightbox);
    opener = a;
    show(group.indexOf(a));
    box.hidden = false;
    document.documentElement.classList.add('lightbox-open');
    box.querySelector('.lightbox__close').focus();
  }
  function close() {
    box.hidden = true;
    img.removeAttribute('src');
    document.documentElement.classList.remove('lightbox-open');
    if (opener) opener.focus();
  }

  links.forEach(a => a.addEventListener('click', e => { e.preventDefault(); open(a); }));
  box.querySelector('.lightbox__close').addEventListener('click', close);
  box.querySelector('.lightbox__prev').addEventListener('click', () => show(index - 1));
  box.querySelector('.lightbox__next').addEventListener('click', () => show(index + 1));
  box.addEventListener('click', e => { if (e.target === box) close(); });
  document.addEventListener('keydown', e => {
    if (box.hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') show(index - 1);
    else if (e.key === 'ArrowRight') show(index + 1);
  });
  let x0 = null;
  box.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
    x0 = null;
  });
})();
