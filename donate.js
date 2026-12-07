// Donate page. Every footer's giving form, and links like ?freq=monthly, arrive here as ?freq=once|monthly&amount=N.
// This preselects that gift, keeps one amount (a chip or the typed one), and on "Continue" writes the chosen gift into
// the ways to pay. Without script the form sends the same query back to #pay and the steps stand as written.
// shortcut: no payment gateway yet; when Razorpay Checkout comes, "Continue" opens it instead of scrolling to #pay.
const form = document.getElementById('give-form');
const chips = [...form.querySelectorAll('input[name="amount"][type="radio"]')];
const other = document.getElementById('d-other');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// the query is untrusted: whole rupees from 100 to 10 lakh only, else ignored
const valid = v => /^\d{3,7}$/.test(v || '') && +v >= 100 && +v <= 1e6 ? +v : 0;
console.assert(valid('500') === 500 && !valid('abc') && !valid('50') && !valid('1e3') && !valid('2000000') && !valid('<b>'), 'donate: amount check');
const rupees = n => '₹' + n.toLocaleString('en-IN');

// one amount at a time: a chip clears the typed one, typing clears the chips
const useOther = on => { chips.forEach(c => { c.required = !on; if (on) c.checked = false; }); other.required = on; };
chips.forEach(c => c.addEventListener('change', () => { other.value = ''; useOther(false); }));
other.addEventListener('input', () => useOther(other.value !== ''));

function pick(params) {
  if (params.get('freq')) form.querySelector(`input[name="freq"][value="${params.get('freq') === 'monthly' ? 'monthly' : 'once'}"]`).checked = true;
  const amt = params.getAll('amount').map(valid).filter(Boolean).pop();
  if (!amt) return 0;
  const chip = chips.find(c => +c.value === amt);
  if (chip) { chip.checked = true; other.value = ''; useOther(false); }
  else { other.value = amt; useOther(true); }
  return amt;
}

function show(said = true) {   // said: the visitor named an amount, so the thank-you line may show
  const amt = valid(other.value) || +(chips.find(c => c.checked)?.value || 0);
  const monthly = form.querySelector('#d-monthly').checked;
  const line = document.querySelector('[data-chosen]');
  line.textContent = `You're giving ${rupees(amt)} ${monthly ? 'every month' : 'once'}. Thank you.`;
  line.hidden = !amt || !said;
  document.querySelector('[data-monthly]').hidden = !monthly;
  const mail = document.querySelector('[data-mail]');
  mail.href = mail.href.replace(/subject=[^&]*/, 'subject=' + encodeURIComponent(`My ${monthly ? 'monthly ' : ''}donation of ${rupees(amt)} to Maya Foundation`));
}

const params = new URLSearchParams(location.search);
if (params.has('amount') || params.has('freq')) show(!!pick(params));

form.addEventListener('submit', e => {
  e.preventDefault();   // the browser has already checked the amount (min, max, one chosen) before this fires
  const q = new URLSearchParams({ freq: form.querySelector('#d-monthly').checked ? 'monthly' : 'once', amount: valid(other.value) || chips.find(c => c.checked).value });
  history.replaceState(null, '', `?${q}#pay`);
  show();
  const h = document.getElementById('pay-h');
  document.getElementById('pay').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  h.focus({ preventScroll: true });
});

// a Copy button beside the account details, only where the clipboard works
if (navigator.clipboard) document.querySelectorAll('[data-copy]').forEach(el => {
  const text = el.textContent.trim();
  const b = Object.assign(document.createElement('button'), { type: 'button', className: 'copy', textContent: 'Copy' });
  b.setAttribute('aria-label', `Copy ${text}`); b.setAttribute('aria-live', 'polite');
  b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(text.replace(/\s/g, ' ').replace(/(\d) (\d)/g, '$1$2')); b.textContent = 'Copied'; }
    catch { b.textContent = 'Select and copy'; }
    setTimeout(() => { b.textContent = 'Copy'; }, 2000);
  });
  el.append(b);
});
