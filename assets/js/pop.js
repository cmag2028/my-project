/* Pop-in for [data-pop] collages: adds .is-in when the collage scrolls into view. */
(function () {
  const els = document.querySelectorAll('[data-pop]');
  if (!els.length) return;
  if (!('IntersectionObserver' in window)) { els.forEach(el => el.classList.add('is-in')); return; }
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
  }, { threshold: 0.35 });
  els.forEach(el => { el.classList.add('pop-ready'); io.observe(el); });
})();
