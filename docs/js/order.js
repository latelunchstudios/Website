const root = document.querySelector('.page'), $ = (s) => root.querySelector(s), form = $('#order'), steps = [...root.querySelectorAll('.step')], KEY = 'late-lunch-order';
// SEND is the studio's own Google Apps Script link: it saves the order in a sheet and emails it to INBOX.
const INBOX = 'latelunchstudios@gmail.com';
const SEND = 'https://script.google.com/macros/s/AKfycby74pfcTx-qiM68-hg26_hfd6UVRvij7YVjRcIEdloliTSct1vTWN4BKqX0eFvz_psW/exec';
form.noValidate = true; form.querySelector('[name=way]').checked = true;
let at = 0, busy = false;
const id = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10); // so pressing send twice counts once

const all = () => { const d = new FormData(form), v = Object.fromEntries([...d.entries()].map(([k, x]) => [k, String(x).trim()])); v.ready = d.getAll('ready').join(', '); return v; };
const egp = (b) => (b && /^[\d\s.,-]+$/.test(b) ? b + ' EGP' : b);

function ticket() {
  const v = all(), rows = [['Brand', v.brand], ['Name', v.name], ['Answer on', v.reach && v.way + ', ' + v.reach], ['Sells', v.sell], ['Having', v.main], ['Language', v.lang], ['Ready', v.ready], ['When', [v.when, v.date].filter(Boolean).join(', ')], ['Budget', egp(v.budget)]];
  root.querySelectorAll('#lines dd').forEach((d, i) => { d.textContent = rows[i][1] || ''; });
  $('#reach-label b').textContent = { WhatsApp: 'Your WhatsApp number', Instagram: 'Your Instagram name', Email: 'Your email' }[v.way];
}
function show(n, focus) {
  at = n;
  steps.forEach((s, i) => { s.classList.toggle('off', i !== n); });
  root.querySelectorAll('.bars i').forEach((b, i) => b.classList.toggle('on', i <= n));
  $('#count').textContent = $('#count2').textContent = n + 1 + ' of 5';
  $('#back').hidden = n === 0; $('#failed').hidden = true;
  $('#next').textContent = n === 4 ? 'Send the order' : 'Next';
  $('#wall').classList.toggle('early', n < 4);
  if (focus) { root.scrollIntoView(); steps[n].querySelector('h1').focus({ preventScroll: true }); }
}
function oops(id, text) {
  $('#' + id + '-oops').textContent = text; $('#' + id + '-oops').hidden = !text;
  const box = id === 'main' ? null : $('#' + id);
  if (box) { box.setAttribute('aria-invalid', String(!!text)); if (text) box.setAttribute('aria-describedby', id + '-oops'); else box.removeAttribute('aria-describedby'); }
}
function missing() {
  const v = all(), need = [
    [['name', 'We need a name to put on the order.'], ['brand', 'What is the brand called?'], ['reach', 'We need somewhere to send the quotation.']],
    [['sell', 'One line about what you sell is enough.']], [['main', 'Pick one. “Not sure yet” counts.']], [], []][at];
  const bad = need.filter(([k, t]) => { const no = !v[k]; oops(k, no ? t : ''); return no; });
  if (!bad.length && at === 0 && v.way === 'Email' && !/^\S+@\S+\.\S+$/.test(v.reach)) { oops('reach', 'That email looks incomplete.'); bad.push(['reach']); }
  if (bad.length) (bad[0][0] === 'main' ? $('#mains input') : $('#' + bad[0][0])).focus();
  return bad.length > 0;
}
function letter() {
  const v = all(), o = { 'Name': v.name, 'Brand': v.brand, 'Answer on': v.way + ', ' + v.reach, 'See it at': v.link, 'Sells': v.sell, 'Who buys': v.who, 'Not working': v.wrong, 'Having': v.main, 'Language': v.lang, 'Likes': v.like, 'Doesn’t want': v.avoid, 'Ready': v.ready, 'When': v.when, 'Date': v.date, 'Budget': egp(v.budget), 'Anything else': v.more };
  return Object.fromEntries(Object.entries(o).filter(([, x]) => x));
}
async function send() {
  const v = all(), order = letter(), subject = `New order: ${v.brand}, ${v.main}`;
  $('#by-mail').href = `mailto:${INBOX}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(Object.entries(order).map(([k, x]) => k + ': ' + x).join('\n'))}`;
  busy = true; $('#next').disabled = true; $('#next').textContent = 'Sending'; $('#failed').hidden = true;
  let ok = false;
  try {
    if (v._honey) ok = true; // a robot filled the hidden box
    else if (SEND) {
      // sent as plain text because Google's script links don't accept the browser's extra check for JSON
      const r = await fetch(SEND, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ ...v, budget: egp(v.budget), id }), signal: AbortSignal.timeout(30000) });
      const j = await r.json(); ok = r.ok && j.success === true;
    }
  } catch { /* shown below */ }
  busy = false; $('#next').disabled = false; $('#next').textContent = 'Send the order';
  if (!ok) { $('#failed').hidden = false; $('#failed').scrollIntoView({ block: 'nearest' }); return; }
  try { sessionStorage.removeItem(KEY); } catch { /* fine */ }
  form.hidden = true; $('.progress').hidden = true; $('#done').hidden = false; $('#wall').className = 'wall served'; $('#wall').setAttribute('aria-label', 'Order sent');
  root.scrollIntoView(); $('#done h1').focus({ preventScroll: true });
}

form.addEventListener('submit', (e) => { e.preventDefault(); if (busy || missing()) return; if (at < 4) show(at + 1, true); else send(); });
$('#back').addEventListener('click', () => show(at - 1, true));
form.addEventListener('input', (e) => {
  const n = e.target.name;
  if (n === 'ready' && e.target.checked) form.querySelectorAll('[name=ready]').forEach((c) => { if (c !== e.target && (c.value === 'Nothing yet' || e.target.value === 'Nothing yet')) c.checked = false; });
  if (e.target.value && $('#' + n + '-oops')) oops(n, '');
  ticket();
  // a refresh by mistake doesn't lose the answers; they stay in this tab only
  try { sessionStorage.setItem(KEY, JSON.stringify([...new FormData(form).entries()])); } catch { /* fine */ }
});
try {
  for (const [k, x] of JSON.parse(sessionStorage.getItem(KEY) || '[]')) form.querySelectorAll(`[name="${k}"]`).forEach((i) => { if (i.type === 'radio' || i.type === 'checkbox') { if (i.value === x) i.checked = true; } else i.value = x; });
} catch { /* starts empty */ }
// "Enquire" on the home page opens the form with that dish already picked
try {
  const want = sessionStorage.getItem('late-lunch-dish'), dish = [...form.querySelectorAll('[name=main]')].find((i) => i.value === want);
  if (dish) dish.checked = true; sessionStorage.removeItem('late-lunch-dish');
} catch { /* nothing picked */ }
ticket(); show(0);
