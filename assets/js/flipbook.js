/* Flipbook: turns a list of page images into a book you can click through.
   Markup: <div class="flipbook" data-flipbook><div class="flipbook__src"><img ...>...</div></div>
   Wide screens show two-page spreads with 3D page turns (cover alone on the right,
   back cover alone on the left). Narrow screens show one page at a time. */
(function () {
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var narrowQuery = window.matchMedia('(max-width: 760px)');
  var TURN_MS = reduceMotion ? 0 : 900;

  function el(tag, cls, attrs) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (attrs) for (var k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }

  function pageImg(page) {
    return el('img', '', { src: page.src, alt: page.alt, draggable: 'false', decoding: 'async' });
  }

  // Book pages are background images, not <img>: Chrome drops <img> content on the
  // back of a turned page. They load only when near the open spread (see loadNear).
  function pageFace(page, side) {
    var face = el('div', 'flipbook__face flipbook__face--' + side);
    if (page) {
      face.setAttribute('role', 'img');
      face.setAttribute('aria-label', page.alt);
      face.dataset.src = page.src;
    }
    return face;
  }

  function init(root) {
    var src = root.querySelector('.flipbook__src');
    var pages = Array.prototype.map.call(src.querySelectorAll('img'), function (img) {
      return { src: img.getAttribute('src'), alt: img.getAttribute('alt') || '' };
    });
    src.remove();
    var N = pages.length;
    var L = Math.ceil(N / 2); // leaves: front = odd page, back = even page

    /* ---------- build ---------- */
    var stage = el('div', 'flipbook__stage');
    var book = el('div', 'flipbook__book');
    var leaves = [];
    for (var i = 0; i < L; i++) {
      var leaf = el('div', 'flipbook__leaf');
      var front = pageFace(pages[2 * i], 'front');
      var back = pageFace(pages[2 * i + 1], 'back');
      leaf.appendChild(front);
      leaf.appendChild(back);
      book.appendChild(leaf);
      leaves.push({ el: leaf, timer: null });
    }
    stage.appendChild(book);

    var single = el('div', 'flipbook__single');
    var singleBase = pageImg(pages[0]);
    single.appendChild(singleBase);

    var controls = el('div', 'flipbook__controls');
    var prevBtn = el('button', 'flipbook__btn', { type: 'button', 'aria-label': 'Previous page' });
    prevBtn.innerHTML = '<span aria-hidden="true">←</span>';
    var nextBtn = el('button', 'flipbook__btn', { type: 'button', 'aria-label': 'Next page' });
    nextBtn.innerHTML = '<span aria-hidden="true">→</span>';
    var status = el('p', 'flipbook__status small-caps', { 'aria-live': 'polite' });
    controls.appendChild(prevBtn);
    controls.appendChild(status);
    controls.appendChild(nextBtn);

    var tools = el('div', 'flipbook__tools');
    var hint = el('p', 'flipbook__hint');
    hint.textContent = 'Click a page or swipe to turn · Arrow keys work too';
    tools.appendChild(hint);
    var fsBtn = null;
    if (document.fullscreenEnabled) {
      fsBtn = el('button', 'flipbook__link', { type: 'button' });
      fsBtn.textContent = 'Full screen';
      tools.appendChild(fsBtn);
    }

    root.appendChild(stage);
    root.appendChild(single);
    root.appendChild(controls);
    root.appendChild(tools);
    root.classList.add('is-ready');

    /* ---------- state ---------- */
    var flipped = 0; // spread mode: leaves turned to the left (0..L)
    var cur = 0;     // single mode: current page index (0..N-1)
    var narrow = narrowQuery.matches;

    function stackOrder() {
      leaves.forEach(function (lf, i) {
        if (lf.timer) return; // mid-turn leaves stay on top
        lf.el.style.zIndex = i < flipped ? i + 1 : 2 * L - i;
      });
    }

    function loadNear(leafIndex) {
      for (var j = leafIndex - 2; j <= leafIndex + 2; j++) {
        if (!leaves[j]) continue;
        leaves[j].el.querySelectorAll('[data-src]').forEach(function (face) {
          face.style.backgroundImage = 'url("' + face.dataset.src + '")';
          face.removeAttribute('data-src');
        });
      }
    }

    function renderSpread() {
      loadNear(flipped);
      book.classList.toggle('is-closed-front', flipped === 0);
      book.classList.toggle('is-closed-back', flipped === L && N % 2 === 0);
      var left = flipped > 0 ? 2 * flipped : 0;           // 1-based page numbers
      var right = flipped < L ? 2 * flipped + 1 : 0;
      if (right > N) right = 0;
      var label;
      if (flipped === 0) label = 'Cover';
      else if (!right) label = 'Back cover';
      else label = 'Pages ' + left + '–' + right + ' of ' + N;
      status.textContent = label;
      prevBtn.disabled = flipped === 0;
      nextBtn.disabled = flipped === L;
    }

    function turn(i, forward) {
      var lf = leaves[i];
      clearTimeout(lf.timer);
      lf.el.style.zIndex = 4 * L;
      lf.el.classList.toggle('is-flipped', forward);
      lf.el.classList.add('is-turning');
      lf.timer = setTimeout(function () {
        lf.timer = null;
        lf.el.classList.remove('is-turning');
        stackOrder();
      }, TURN_MS);
    }

    function renderSingle() {
      singleBase.src = pages[cur].src;
      singleBase.alt = pages[cur].alt;
      status.textContent = cur === 0 ? 'Cover' : cur === N - 1 ? 'Back cover' : 'Page ' + (cur + 1) + ' of ' + N;
      prevBtn.disabled = cur === 0;
      nextBtn.disabled = cur === N - 1;
      [cur - 1, cur + 1].forEach(function (j) { if (pages[j]) new Image().src = pages[j].src; });
    }

    function singleTurn(to) {
      var forward = to > cur;
      var from = cur;
      cur = to;
      if (reduceMotion) { renderSingle(); return; }
      var sheet = pageImg(pages[forward ? from : to]);
      sheet.className = 'flipbook__sheet' + (forward ? '' : ' is-in');
      single.appendChild(sheet);
      if (forward) renderSingle();
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { sheet.classList.toggle('is-out', forward); sheet.classList.remove('is-in'); });
      });
      setTimeout(function () {
        if (!forward) renderSingle();
        sheet.remove();
      }, 560);
    }

    function next() {
      if (narrow) { if (cur < N - 1) singleTurn(cur + 1); return; }
      if (flipped >= L) return;
      turn(flipped, true);
      flipped++;
      renderSpread();
    }

    function prev() {
      if (narrow) { if (cur > 0) singleTurn(cur - 1); return; }
      if (flipped <= 0) return;
      flipped--;
      turn(flipped, false);
      renderSpread();
    }

    function setMode(isNarrow) {
      if (isNarrow && !narrow) cur = flipped === 0 ? 0 : Math.min(2 * flipped - 1, N - 1);
      if (!isNarrow && narrow) {
        flipped = Math.floor((cur + 1) / 2);
        leaves.forEach(function (lf, i) { lf.el.classList.toggle('is-flipped', i < flipped); });
      }
      narrow = isNarrow;
      root.classList.toggle('is-single', narrow);
      stackOrder();
      if (narrow) renderSingle(); else renderSpread();
    }

    /* ---------- input ---------- */
    prevBtn.addEventListener('click', prev);
    nextBtn.addEventListener('click', next);

    function sideClick(e, box) {
      var r = box.getBoundingClientRect();
      if (e.clientX - r.left > r.width / 2) next(); else prev();
    }
    var downX = null, downY = null, swiped = false;
    [stage, single].forEach(function (area) {
      area.addEventListener('pointerdown', function (e) { downX = e.clientX; downY = e.clientY; swiped = false; });
      area.addEventListener('pointerup', function (e) {
        if (downX === null) return;
        var dx = e.clientX - downX, dy = e.clientY - downY;
        downX = null;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { swiped = true; if (dx < 0) next(); else prev(); }
      });
      area.addEventListener('click', function (e) {
        if (swiped) { swiped = false; return; }
        sideClick(e, area === stage ? stage : single);
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.target.closest && e.target.closest('input, textarea, select')) return;
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var r = root.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return; // only when the book is on screen
      e.preventDefault();
      if (e.key === 'ArrowRight') next(); else prev();
    });

    if (fsBtn) {
      fsBtn.addEventListener('click', function () {
        if (document.fullscreenElement) document.exitFullscreen(); else root.requestFullscreen();
      });
      document.addEventListener('fullscreenchange', function () {
        fsBtn.textContent = document.fullscreenElement === root ? 'Exit full screen' : 'Full screen';
      });
    }

    narrowQuery.addEventListener('change', function (e) { setMode(e.matches); });
    narrow = !narrowQuery.matches; // force first setMode to apply
    setMode(narrowQuery.matches);
  }

  document.querySelectorAll('[data-flipbook]').forEach(init);
})();
