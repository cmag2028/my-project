/* Tabs for multi-part case studies. Without JS every panel simply shows in order. */
(function () {
  const list = document.querySelector('[role="tablist"]');
  if (!list) return;
  const tabs = Array.from(list.querySelectorAll('[role="tab"]'));
  const panels = tabs.map(t => document.getElementById(t.getAttribute('aria-controls')));

  function select(i, focus) {
    tabs.forEach((t, j) => {
      const on = i === j;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      panels[j].hidden = !on;
    });
    if (focus) tabs[i].focus();
    updateNext(i);
  }

  // Bottom "next" button: points to the next tab, and to the next project on the last tab
  const next = document.getElementById('hz-next');
  function updateNext(i) {
    if (!next) return;
    const label = next.querySelector('.label');
    const title = next.querySelector('.next__title');
    if (i < tabs.length - 1) {
      next.href = '#' + panels[i + 1].id;
      next.dataset.tab = i + 1;
      label.textContent = 'Next';
      title.textContent = tabs[i + 1].textContent + ' →';
    } else {
      next.href = next.getAttribute('data-final-href') || next.href;
      delete next.dataset.tab;
      label.textContent = next.dataset.finalLabel;
      title.textContent = next.dataset.finalTitle;
    }
  }
  if (next) {
    next.setAttribute('data-final-href', next.getAttribute('href'));
    next.addEventListener('click', e => {
      if (next.dataset.tab === undefined) return;
      e.preventDefault();
      const n = +next.dataset.tab;
      select(n);
      history.replaceState(null, '', '#' + panels[n].id);
      const top = list.getBoundingClientRect().top + window.scrollY - 24;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  }

  tabs.forEach((t, i) => {
    t.addEventListener('click', e => {
      e.preventDefault();
      select(i);
      history.replaceState(null, '', '#' + panels[i].id);
      const top = list.getBoundingClientRect().top + window.scrollY - 24;
      if (window.scrollY > top) window.scrollTo({ top, behavior: 'smooth' });
    });
    t.addEventListener('keydown', e => {
      const k = e.key;
      if (k !== 'ArrowRight' && k !== 'ArrowLeft' && k !== 'Home' && k !== 'End') return;
      e.preventDefault();
      const n = k === 'Home' ? 0 : k === 'End' ? tabs.length - 1
        : (i + (k === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      select(n, true);
      history.replaceState(null, '', '#' + panels[n].id);
    });
  });

  const start = panels.findIndex(p => '#' + p.id === location.hash);
  select(start < 0 ? 0 : start);
})();
