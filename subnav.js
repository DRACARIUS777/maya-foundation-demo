// "On this page" bar (about, programmes): marks the section being read (aria-current) and slides one marigold
// highlight to its link like a drop of liquid: the leading edge runs ahead, the trailing edge catches up and the drop
// squashes as it lands. A click glides the page to its section and the highlight goes straight there, skipping the
// sections passed on the way. Without script the bar is a row of anchor links and the current one has its own pill.
const bar = document.querySelector('.subnav ul');
if (bar) {
  const links = [...bar.querySelectorAll('a')];
  const byId = new Map(links.map(a => [a.hash.slice(1), a]));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const ink = document.createElement('li');
  ink.className = 'subnav__ink';
  ink.setAttribute('aria-hidden', 'true');
  bar.prepend(ink);
  bar.classList.add('has-ink');

  let current = null, pinned = null, goal = null, pinTimer = 0;

  function place(a, animate = true) {
    const l = a.offsetLeft, r = l + a.offsetWidth;
    const was = parseFloat(ink.style.getPropertyValue('--l'));
    ink.dataset.dir = !animate || isNaN(was) || reduced.matches ? '' : l > was ? 'right' : 'left';
    ink.style.top = a.offsetTop + 'px';
    ink.style.height = a.offsetHeight + 'px';
    ink.style.setProperty('--l', l + 'px');
    ink.style.setProperty('--r', r + 'px');
    ink.classList.add('is-on');
    if (ink.dataset.dir) {   // restart the squash on every move
      ink.classList.remove('is-moving'); void ink.offsetWidth; ink.classList.add('is-moving');
    }
  }

  function setCurrent(a) {
    if (a === current) return;
    current = a;
    links.forEach(x => x.removeAttribute('aria-current'));
    if (!a) { ink.classList.remove('is-on'); return; }
    a.setAttribute('aria-current', 'true');
    place(a);
    bar.scrollTo({ left: a.offsetLeft - (bar.clientWidth - a.offsetWidth) / 2, behavior: reduced.matches ? 'auto' : 'smooth' });
  }

  const seen = new Map();
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => seen.set(e.target.id, e.isIntersecting));
    if (pinned) return;   // a click is gliding the page: keep the highlight on its target
    const id = [...byId.keys()].find(k => seen.get(k));
    setCurrent((id && byId.get(id)) || null);
  }, { rootMargin: '-45% 0px -50% 0px' });   // a thin line just above the middle of the screen
  byId.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });

  const unpin = () => { pinned = null; clearTimeout(pinTimer); };
  bar.addEventListener('click', e => {
    const a = e.target.closest('a');
    const target = a && document.getElementById(a.hash.slice(1));
    if (!target) return;
    e.preventDefault();
    pinned = a; goal = target;
    setCurrent(a);
    target.scrollIntoView({ behavior: reduced.matches ? 'auto' : 'smooth' });
    history.pushState(null, '', a.hash);
    clearTimeout(pinTimer);
    pinTimer = setTimeout(release, 4000);   // fallback where scrollend is missing
  });
  // the glide ends, or the reader takes over: the highlight follows the scroll again, from where the page now is
  // arrived: the section sits at its scroll margin under the bars, or the page cannot scroll further
  const arrived = () => Math.abs(goal.getBoundingClientRect().top - (parseFloat(getComputedStyle(goal).scrollMarginTop) || 0)) < 8
    || scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const release = () => { if (!pinned) return; unpin(); const id = [...byId.keys()].find(k => seen.get(k)); setCurrent((id && byId.get(id)) || null); };
  addEventListener('scrollend', () => { if (pinned && arrived()) release(); });
  ['wheel', 'touchstart', 'keydown'].forEach(t => addEventListener(t, release, { passive: true }));
  addEventListener('resize', () => { if (current) place(current, false); });
}
