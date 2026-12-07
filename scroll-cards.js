// Scroll-driven card track: a [data-scroll-cards] section holds on screen while its cards slide past;
// each card turns, shrinks and dims its photograph by its distance from the centre. Without script, or under reduced
// motion, the section stays a plain grid of cards (no .is-live), so nothing is hidden.
const sec = document.querySelector('[data-scroll-cards]');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

if (sec && !reduced.matches) {
  const track = sec.querySelector('.sc__track');
  const cards = [...track.children];
  const count = sec.querySelector('.sc__count');
  const ring = sec.querySelector('.sc__ring');
  const pad = (n) => String(n).padStart(2, '0');
  sec.style.setProperty('--n', cards.length);
  sec.classList.add('is-live');

  let raf = 0;
  const update = () => {
    raf = 0;
    const r = sec.getBoundingClientRect();
    const run = r.height - innerHeight;                        // the scroll the section holds for
    const p = run > 0 ? Math.min(1, Math.max(0, -r.top / run)) : 0;
    const step = cards[1] ? cards[1].offsetLeft - cards[0].offsetLeft : 0;
    const pos = p * (cards.length - 1);                        // which card is centred, fractional
    track.style.transform = `translate3d(${-pos * step}px, 0, 0)`;
    cards.forEach((c, i) => {
      const d = i - pos, a = Math.min(Math.abs(d), 1.5);
      c.style.transform = `rotateY(${Math.max(-38, Math.min(38, -d * 26))}deg) scale(${1 - a * 0.12})`;
      c.style.setProperty('--away', (a / 1.5).toFixed(3));
      c.classList.toggle('is-on', Math.abs(d) < 0.5);
    });
    if (count) count.textContent = `${pad(Math.round(pos) + 1)} / ${pad(cards.length)}`;
    if (ring) ring.style.transform = `rotate(${p * 120}deg)`;
  };
  const ask = () => { raf ||= requestAnimationFrame(update); };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  // a visitor who turns reduced motion on mid-visit gets the plain grid back
  reduced.addEventListener('change', () => { if (reduced.matches) location.reload(); });
  update();
}
