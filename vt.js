// Page-to-page transition (the look is in site.css, "page transitions"): the next page opens out from where you clicked.
// A classic script in <head>, so its 'pagereveal' listener is in place before the new page's first paint.
// Browsers without cross-page view transitions ignore all of it.
(() => {
  const html = document.documentElement;
  // the leaving page: remember where the link was clicked, as a share of the screen
  addEventListener('click', e => {
    const a = e.target.closest?.('a[href]');
    if (!a) return;
    let x = e.clientX, y = e.clientY;
    if (e.detail === 0) {   // Enter on a focused link: no pointer, so use the link's middle
      const r = a.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top + r.height / 2;
    }
    sessionStorage.vtAt = Math.round(x / innerWidth * 100) + ',' + Math.round(y / innerHeight * 100);
  }, true);
  // the next page: open from that point, once; back, forward or a typed address open from the middle
  addEventListener('pagereveal', e => {
    const at = sessionStorage.vtAt;
    sessionStorage.removeItem('vtAt');
    if (!e.viewTransition || !at) return;
    const [x, y] = at.split(',').map(Number);
    if (!(x >= 0 && x <= 100 && y >= 0 && y <= 100)) return;   // only a sane point from our own click
    const far = Math.hypot(Math.max(x, 100 - x) * innerWidth, Math.max(y, 100 - y) * innerHeight) / 100;   // px to the farthest corner
    html.style.setProperty('--vt-x', x + '%');
    html.style.setProperty('--vt-y', y + '%');
    html.style.setProperty('--vt-end', Math.ceil(far) + 'px');
    e.viewTransition.finished.finally(() => ['--vt-x', '--vt-y', '--vt-end'].forEach(p => html.style.removeProperty(p)));
  });
})();
