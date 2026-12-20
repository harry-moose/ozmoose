// Orbit hero: scales the 1440×981 stage to the page and builds the turning ring
// of curved cards around the moose. Each card is cut into thin vertical strips
// placed on a cylinder of radius R, so it bends; the ring is tilted by .orb in
// orbit.css and seen slightly from below. Cards facing away fade to plain paper.
(function () {
  const root = document.querySelector('.oh');
  if (!root) return;
  const spin = root.querySelector('.spin');

  // ---- sizing --------------------------------------------------------------
  const MOBILE = 900;
  function size() {
    const w = root.clientWidth;
    const m = w < MOBILE;
    root.classList.toggle('m', m);
    let s, tx, ty, h;
    if (!m) { s = Math.min(w / 1440, 1.12); tx = (w - 1440 * s) / 2; ty = 0; h = 981 * s; }
    else { s = w / 760; tx = w / 2 - 729 * s; ty = -420 * s; h = (981 - 420) * s; } // crop to moose + ring
    root.style.setProperty('--oh-s', s);
    root.style.setProperty('--oh-tx', tx + 'px');
    root.style.setProperty('--oh-ty', ty + 'px');
    root.style.setProperty('--oh-h', h + 'px');
  }
  size();
  new ResizeObserver(size).observe(root);

  // ---- ring content --------------------------------------------------------
  const svg = (d) => '<svg viewBox="0 0 12 12" fill="none" stroke="#fff" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>';
  const ICON = {
    home: svg('<path d="M1.8 6 6 2.4 10.2 6v4.2H1.8z"/><path d="M5 10.2V7.6h2v2.6"/>'),
    camera: svg('<rect x="1.4" y="3.6" width="9.2" height="6.6" rx="1.3"/><path d="m4.2 3.6.8-1.4h2l.8 1.4"/><circle cx="6" cy="6.9" r="1.7"/>'),
    video: svg('<rect x="1.2" y="3.3" width="6.6" height="5.4" rx="1.1"/><path d="m7.8 5.4 3-1.6v4.4l-3-1.6z"/>'),
    spark: svg('<path d="M6 1.4 7.2 4.8l3.4 1.2-3.4 1.2L6 10.6 4.8 7.2 1.4 6l3.4-1.2z"/>'),
    tag: svg('<path d="M1.5 6.3V1.9h4.4l4.6 4.6-4.4 4.4z"/><circle cx="3.9" cy="4.3" r=".7"/>'),
    fork: svg('<path d="M3.6 1.6v3.8a1.3 1.3 0 0 0 2.6 0V1.6M4.9 1.6v8.8M9.4 10.4V1.6c-1.4.5-2 1.9-2 3.8v1.7h2"/>'),
    web: svg('<rect x="1.3" y="2" width="9.4" height="7.2" rx="1.1"/><path d="M1.3 4.2h9.4M4.4 10.6h3.2"/>'),
    megaphone: svg('<path d="M1.6 5v2c0 .3.3.6.6.6h1.4l3.4 2.1V2.3L3.6 4.4H2.2c-.3 0-.6.3-.6.6zM8.9 4.2a2.5 2.5 0 0 1 0 3.6"/>'),
    pin: svg('<path d="M6 10.8S2.8 7.9 2.8 5.2a3.2 3.2 0 0 1 6.4 0c0 2.7-3.2 5.6-3.2 5.6z"/><circle cx="6" cy="5.2" r="1.1"/>'),
  };
  const T = (n) => 'brand/thumbs/' + n + '.jpg';

  // [angle°, arc°, y, height, kind, extra]
  const P = [
    [-18.1, 33.5, -34.3, 84.2, 'card', ['ic-s', ICON.camera, 'Photography', 'Real estate & events.', 'real2']],
    [-4.9, 29.2, 102, 74.5, 'card', ['ic-c', ICON.video, 'Videography', 'Property & promo.']],
    [47.3, 38.9, 43.6, 74.1, 'card', ['ic-d', ICON.fork, 'Restaurants', 'Food & venue shoots.']],
    [-41.5, 29.6, 86.4, 89.7, 'tile', 'real1'],
    [44.3, 29, 157.6, 75.6, 'tile', 'p35'],
    [-72, 28, 4, 82, 'card', ['ic-b', ICON.web, 'Websites', 'Design & build.']],
    [86, 31, -30, 84, 'card', ['ic-m', ICON.megaphone, 'Marketing', 'Content & campaigns.']],
    [-103.8, 24, -30, 92, 'tile', 'p71'],
    [112.6, 20.8, -22, 90, 'tile', 'real3'],
    [-105.2, 21, 90.9, 73, 'tile', 'p51'],
    [84, 26, 98, 70, 'card', ['ic-s', ICON.home, 'Real Estate', 'Homes & listings.']],
    [-127.3, 16, 72.5, 78, 'glass'],
    [115.5, 25, 120, 70, 'card', ['ic-k', ICON.tag, '25% off', 'Client special.']],
    [150, 22, -30, 92, 'card', ['ic-b', ICON.pin, 'Geelong', 'Victoria, AU.']],
    [178, 26, 70, 84, 'tile', 'real4'],
    [-150, 22, -25, 100, 'tile', 'p88'],
    [-175, 18, 150, 50, 'glass'],
  ];

  function inner(k, x, W, H) {
    if (k === 'card') {
      const haze = x[4] ? 'background:linear-gradient(90deg,rgba(247,244,238,.96) 40%,rgba(247,244,238,.35)),url(' + T(x[4]) + ') center/cover;' : '';
      return '<div class="pn glass" style="width:' + W + 'px;height:' + H + 'px;' + haze + '"><div class="ct"><i class="' + x[0] + '">' + x[1] + '</i>' +
        '<b style="top:' + (H / 2 - 21) + 'px">' + x[2] + '</b><small style="top:' + (H / 2 + 4) + 'px">' + x[3] + '</small></div></div>';
    }
    if (k === 'tile') return '<div class="pn tile" style="width:' + W + 'px;height:' + H + 'px;background-image:url(' + T(x) + ')"></div>';
    return '<div class="pn ' + k + '" style="width:' + W + 'px;height:' + H + 'px"></div>';
  }

  const still = navigator.webdriver || /[?&]still/.test(location.search) ||
    matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (still) root.classList.add('still');

  const R = 339, MAXSTEP = 3.4, SPEED = 360 / 46; // one turn every 46 s
  const path = document.createElement('div');
  path.className = 'path';
  path.style.cssText = 'width:' + 2 * (R + 3) + 'px;height:' + 2 * (R + 3) + 'px;left:' + -(R + 3) + 'px;top:' + -(R + 3) + 'px;transform:translateY(-52px) rotateX(90deg)';
  spin.parentNode.insertBefore(path, spin);

  const rad = Math.PI / 180;
  const panels = P.map(([phi, arc, y, H, k, x]) => {
    const n = Math.ceil(arc / MAXSTEP), d = arc / n, W = R * arc * rad, slice = W / n,
      chord = 2 * R * Math.sin(d * rad / 2) + 1.2, el = document.createElement('div');
    let html = '';
    el.className = 'pnl';
    for (let i = 0; i < n; i++) {
      const a = phi - arc / 2 + d * (i + 0.5);
      html += '<div class="st" style="width:' + chord.toFixed(2) + 'px;height:' + H + 'px;left:' + (-chord / 2).toFixed(2) + 'px;top:' + (y - H / 2) +
        'px;transform:rotateY(' + a.toFixed(3) + 'deg) translateZ(' + (R * Math.cos(d * rad / 2)).toFixed(2) + 'px)"><div style="position:absolute;top:0;left:' +
        (-(i * slice) - (chord - slice) / 2).toFixed(2) + 'px">' + inner(k, x, W.toFixed(1), H) + '</div></div>';
    }
    el.innerHTML = html;
    spin.appendChild(el);
    return { el, phi, back: null };
  });

  const place = (a) => {
    spin.style.transform = 'rotateY(' + a.toFixed(2) + 'deg)';
    panels.forEach((p) => {
      const b = Math.cos((p.phi + a) * rad) < 0.02;
      if (b !== p.back) { p.back = b; p.el.classList.toggle('bk', b); }
    });
  };
  place(0);
  if (still) return;

  // Only animate while the hero is on screen.
  let raf = 0, visible = true, angle = 0, last = performance.now();
  const tick = (now) => {
    angle += (now - last) / 1000 * SPEED; last = now;
    place(angle);
    raf = requestAnimationFrame(tick);
  };
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    cancelAnimationFrame(raf);
    if (visible) { last = performance.now(); raf = requestAnimationFrame(tick); }
  }).observe(root);
})();
