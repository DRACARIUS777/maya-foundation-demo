// Story deck: previous and next buttons step through the stories through the kit's peek swap
// (a click on a name chip). Without script the buttons stay hidden; the chips and photos still work.
const root = document.querySelector('#stories');
const picks = root ? [...root.querySelectorAll('.deck__pick')] : [];
const steps = root ? [...root.querySelectorAll('[data-deck-step]')] : [];
if (picks.length && steps.length) {
  const current = () => Math.max(0, picks.findIndex(p => !root.querySelector(`[data-peek-for="${p.dataset.peekTo}"]`).hidden));
  steps.forEach(b => {
    b.hidden = false;
    b.addEventListener('click', () => picks[(current() + Number(b.dataset.deckStep) + picks.length) % picks.length].click());
  });
}
