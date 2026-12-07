// The hero's news ticker. Script starts the loop (.is-live) only together with a working pause button
// (WCAG 2.2.2); without script, or under reduced motion, it is a still row that scrolls sideways by hand.
// Pointer and keyboard focus also pause it (CSS).
const ticker = document.querySelector('.ticker');
const btn = ticker?.querySelector('.ticker__pause');
if (btn && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const PAUSE = btn.innerHTML;
  const PLAY = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5.25 3.7v8.6c0 .62.68 1 1.2.66l6.5-4.3c.47-.31.47-1 0-1.32l-6.5-4.3c-.52-.34-1.2.04-1.2.66Z"/></svg>';
  ticker.classList.add('is-live');
  btn.hidden = false;
  btn.addEventListener('click', () => {
    const paused = ticker.classList.toggle('is-paused');
    btn.innerHTML = paused ? PLAY : PAUSE;
    btn.setAttribute('aria-label', paused ? 'Play the news ticker' : 'Pause the news ticker');
  });
}
