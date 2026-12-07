// A year at our shelters (programmes.html): a depth carousel. A vanilla port of React Bits' DepthCarousel
// (reactbits.dev, MIT + Commons Clause, read from the live registry 2026-12-06; the site has no React or GSAP, so the
// tween is a small requestAnimationFrame loop). The front photograph stands large; the next three recede into the paper
// behind it, each a step further back, smaller and paler. Drag or swipe the stack, click a card behind, press the
// arrow keys or the round buttons, or pick a bar: the chosen card glides forward and its words change beside it.
// A vertical wheel is never taken, so the page always scrolls. Without script the chapters stand two to a row.
const root = document.querySelector('.dc');
if (root) {
  const cards = [...root.querySelectorAll('.dc__card')];
  const veils = cards.map(c => c.querySelector('.dc__veil'));
  const words = [...root.querySelectorAll('.dc__words')];
  const segs = [...root.querySelectorAll('.dc__seg')];
  const n = cards.length;
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const wrap = i => ((i % n) + n) % n;
  const ease = t => 1 - Math.pow(1 - t, 4);   // stands in for cubic-bezier(.2, 0, 0, 1)
  const DURATION = 560, FALLOFF = .17, PERSPECTIVE = 1400;

  let pos = 0, focus = 0, raf = 0, drag = null, justDragged = false, wheelTimer = 0;
  let w = 0, spread = 0, depth = 0;

  root.classList.add('is-live');

  function measure() {
    w = cards[0].offsetWidth;
    const col = parseFloat(getComputedStyle(root).gridTemplateColumns) || root.clientWidth;
    depth = w * .3;
    // the third card back shrinks by the perspective towards the stack's left edge; spread them so its right edge
    // lands just inside the column, never under the words
    const far = PERSPECTIVE / (PERSPECTIVE + depth * 3);
    spread = clamp(((col - 24) / far - w) / 3, 14, w * .45);
  }

  function layout(p) {
    cards.forEach((card, i) => {
      let d = wrap(i - p);
      if (d > n - 1) d -= n;   // d runs from just under -1 (leaving the front) to n - 1 (furthest back)
      // the card leaving the front lifts a little towards you and fades by half way, so it never sails off the page
      const opacity = d < 0 ? Math.max(0, 1 + d * 2) : 1;
      const tx = d < 0 ? w * .1 * d : spread * d;
      const tz = d < 0 ? -depth * .4 * d : -depth * d;
      card.style.transform = `translate3d(${tx.toFixed(2)}px, 0, ${tz.toFixed(2)}px)`;
      card.style.opacity = opacity.toFixed(3);
      card.style.zIndex = String(Math.round(1000 - d * 20));
      card.style.pointerEvents = opacity > .05 ? 'auto' : 'none';
      veils[i].style.opacity = clamp(Math.max(0, d) * FALLOFF * 1.4, 0, .72).toFixed(3);
    });
  }

  function tweenTo(target) {
    cancelAnimationFrame(raf);
    const from = pos, t0 = performance.now(), dur = reduced() ? 0 : DURATION;
    const step = now => {
      const t = dur ? clamp((now - t0) / dur, 0, 1) : 1;
      pos = from + (target - from) * ease(t);
      layout(pos);
      if (t < 1) raf = requestAnimationFrame(step);
      else { pos = wrap(Math.round(pos)); layout(pos); raf = 0; }
    };
    raf = requestAnimationFrame(step);
  }

  function setFocus(raw) {
    const idx = wrap(raw);
    let delta = wrap(idx - pos);
    if (delta > n / 2) delta -= n;   // the short way round
    tweenTo(pos + delta);
    if (idx === focus) return;
    focus = idx;
    words.forEach((el, i) => el.classList.toggle('is-on', i === idx));
    segs.forEach((el, i) => i === idx ? el.setAttribute('aria-current', 'true') : el.removeAttribute('aria-current'));
    cards.forEach((el, i) => el.setAttribute('aria-hidden', String(i !== idx)));
  }

  // drag or swipe across the stack; a fling carries on by its speed, then settles on the nearest card
  root.addEventListener('pointerdown', e => {
    if (!e.target.closest('.dc__card') || e.button > 0) return;
    cancelAnimationFrame(raf);
    drag = { x: e.clientX, start: pos, lastX: e.clientX, lastT: performance.now(), v: 0, moved: false, id: e.pointerId };
  });
  root.addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) > 4) { drag.moved = true; root.setPointerCapture(drag.id); root.classList.add('is-dragging'); }
    if (!drag.moved) return;
    const now = performance.now();
    drag.v = (e.clientX - drag.lastX) / Math.max(now - drag.lastT, 1);
    drag.lastX = e.clientX; drag.lastT = now;
    pos = drag.start - dx / Math.max(w * .55, 60);
    layout(pos);
  });
  const endDrag = () => {
    if (!drag) return;
    const d = drag; drag = null;
    root.classList.remove('is-dragging');
    if (!d.moved) { if (!raf) setFocus(focus); return; }
    justDragged = true; setTimeout(() => { justDragged = false; }, 0);
    setFocus(Math.round(pos - (d.v * 120) / Math.max(w * .55, 60)));
  };
  root.addEventListener('pointerup', endDrag);
  root.addEventListener('pointercancel', endDrag);

  cards.forEach((card, i) => card.addEventListener('click', () => { if (!justDragged) setFocus(i); }));
  segs.forEach((seg, i) => seg.addEventListener('click', () => setFocus(i)));
  root.querySelectorAll('.dc__arrow').forEach(b => b.addEventListener('click', () => setFocus(focus + Number(b.dataset.step))));

  root.addEventListener('keydown', e => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!step) return;
    e.preventDefault();
    setFocus(focus + step);
  });

  // a sideways wheel or trackpad swipe moves the stack; an up-and-down one is left to the page
  root.addEventListener('wheel', e => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    cancelAnimationFrame(raf); raf = 0;
    pos += clamp((e.deltaMode === 1 ? e.deltaX * 24 : e.deltaX) / (w * .9), -.6, .6);
    layout(pos);
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(() => setFocus(Math.round(pos)), 130);
  }, { passive: false });

  addEventListener('resize', () => { measure(); layout(pos); });
  words[0].classList.add('is-on');
  cards.forEach((el, i) => el.setAttribute('aria-hidden', String(i !== 0)));
  measure();
  layout(pos);
}
