// Clickable device prototypes: screens + hotspots (data-go="screen-id").
document.querySelectorAll('[data-proto]').forEach(function (proto) {
  var scroller = proto.querySelector('.mock-scroll');
  var screens = proto.querySelectorAll('[data-screen]');

  function show(id) {
    var target = null;
    screens.forEach(function (s) {
      var on = s.getAttribute('data-screen') === id;
      s.hidden = !on;
      if (on) target = s;
    });
    if (!target) return;
    proto.setAttribute('data-chrome', target.getAttribute('data-chrome') || '');
    if (scroller) scroller.scrollTop = 0;
  }

  proto.addEventListener('click', function (e) {
    var hot = e.target.closest('[data-go]');
    if (hot && proto.contains(hot)) {
      show(hot.getAttribute('data-go'));
      return;
    }
    // Tapped somewhere that does nothing: briefly reveal the hotspots, like Figma.
    proto.classList.remove('is-hinting');
    void proto.offsetWidth;
    proto.classList.add('is-hinting');
  });

  proto.addEventListener('animationend', function () {
    proto.classList.remove('is-hinting');
  });

  show(proto.getAttribute('data-start'));
});
