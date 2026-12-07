// Vanilla ports of two React Bits effects (reactbits.dev, read from the live registry source, 2026-12-06;
// the site has no React, so these are hand ports, not the components). All are off under reduced motion
// and without script the page stands as written.
//  - Magnet: the header and hero buttons lean a few pixels toward a fine pointer, on a spring with no bounce
//  - GlareHover is CSS only (index.html)
// BlurText (every section heading blurring in word by word) was removed on 2026-12-07: the same entrance on every
// section read as a template, so headings now stand as written.
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------------------------------------------------------- Magnet */
// the source's spring and pull (padding, strength, max offset, the nearest one wins), with critical damping so it never bounces.
// It moves the CSS `translate` property, so the buttons' own :active transform still works
if (!reduced && matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const PAD = 60, STRENGTH = 3, MAX = 8, K = 170, C = 2 * Math.sqrt(K);
  const items = [...document.querySelectorAll('.site-nav .btn, .nav__ghost, .hero .btn-row .btn')]
    .map(el => ({ el, x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0 }));
  let pointer = null, raf = 0, last = 0;
  const aim = () => {
    let best = null, bestOut = Infinity;
    items.forEach(it => {
      it.tx = it.ty = 0;
      if (!pointer) return;
      const r = it.el.getBoundingClientRect();
      if (!r.width) return;
      const dx = pointer.x - (r.left + r.width / 2), dy = pointer.y - (r.top + r.height / 2);
      const out = Math.hypot(Math.max(0, Math.abs(dx) - r.width / 2), Math.max(0, Math.abs(dy) - r.height / 2));
      if (out <= PAD && out < bestOut) { best = { it, dx, dy, out }; bestOut = out; }
    });
    if (!best) return;
    const t = Math.min(1, Math.max(0, (best.out - PAD / 2) / (PAD / 2))), pull = 1 - t * t * (3 - 2 * t);
    let x = best.dx / STRENGTH * pull, y = best.dy / STRENGTH * pull;
    const len = Math.hypot(x, y);
    if (len > MAX) { x *= MAX / len; y *= MAX / len; }
    best.it.tx = x; best.it.ty = y;
  };
  const frame = now => {
    raf = 0;
    const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
    last = now;
    aim();
    let moving = false;
    items.forEach(it => {
      for (let i = 0; i < 2; i++) {
        const h = dt / 2;
        it.vx += (K * (it.tx - it.x) - C * it.vx) * h; it.x += it.vx * h;
        it.vy += (K * (it.ty - it.y) - C * it.vy) * h; it.y += it.vy * h;
      }
      if (Math.abs(it.tx - it.x) > 0.05 || Math.abs(it.ty - it.y) > 0.05 || Math.abs(it.vx) + Math.abs(it.vy) > 0.05) moving = true;
      else { it.x = it.tx; it.y = it.ty; it.vx = it.vy = 0; }
      it.el.style.translate = it.x || it.y ? `${it.x.toFixed(2)}px ${it.y.toFixed(2)}px` : '';
    });
    if (moving) raf = requestAnimationFrame(frame); else last = 0;
  };
  const wake = () => { raf ||= requestAnimationFrame(frame); };
  addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; pointer = { x: e.clientX, y: e.clientY }; wake(); }, { passive: true });
  addEventListener('scroll', wake, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { pointer = null; wake(); });
}
