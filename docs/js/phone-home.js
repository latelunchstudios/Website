class Phone {
  constructor(root) { this.root = root; }
  start() {
    this.calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    // she only starts singing once all five drawings have loaded, so none of them can blink out
    const sf = Array.from(this.root.querySelectorAll('.sf')), ready = () => { if (sf.length && sf.every((i) => i.complete && i.naturalWidth > 1)) sf.forEach((i) => i.classList.add('sung')); };
    sf.forEach((i) => i.addEventListener('load', ready)); ready();
    this.words();
    this.draw = () => { if (!this.raf) this.raf = requestAnimationFrame(() => { this.raf = 0; this.frame(); }); };
    window.addEventListener('scroll', this.draw, { capture: true, passive: true });
    this.calm.addEventListener('change', this.draw);
    this.menu();
    this.size = () => { this.mm = null; this.draw(); };
    window.addEventListener('resize', this.size);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(this.size);
    this.scratch();
    this.frame();
  }
  q(s) { return this.root.querySelector(s); }
  all(s) { return Array.from(this.root.querySelectorAll(s)); }
  c(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  words() {
    const p = this.q('[data-words]'); if (p.firstElementChild) return;
    const t = p.textContent.split(' '); p.textContent = '';
    t.forEach((w, i) => { const s = document.createElement('span'); s.setAttribute('data-w', ''); s.textContent = w; p.append(i ? ' ' : '', s); });
  }
  frame() {
    const vh = window.innerHeight, live = !this.calm.matches && vh <= 1400 && this.root.offsetHeight > vh * 2;
    this.root.classList.toggle('live', live);
    const goal = -this.root.getBoundingClientRect().top;
    if (this.s === undefined || !live) this.s = goal;
    this.s += (goal - this.s) * 0.18;
    if (Math.abs(goal - this.s) < 0.4) this.s = goal; else this.draw();
    this.hero(live, vh);
    this.serve(this.s, vh, live);
    this.all('[data-w]').forEach((e) => { e.style.opacity = live && e.getBoundingClientRect().top > vh * 0.74 ? 0.18 : 1; });
    const rb = this.q('[data-relax]').getBoundingClientRect(), tin = this.q('[data-tin]');
    if (rb.top < vh * 1.3 && rb.bottom > -vh) {
      const p = live ? this.c((vh - rb.top) / (rb.height + vh)) : 0.5, k = live ? 1 - Math.pow(1 - this.c((p - 0.22) / 0.34), 3) : 1;
      tin.style.transform = 'translateX(' + ((1 - k) * 110).toFixed(1) + '%)';
      this.all('[data-sea]').forEach((e, i) => { e.style.transform = 'translateX(' + ((p - 0.5) * (i ? 70 : -70)).toFixed(1) + 'px)'; });
    }
    const song = this.q('[data-song]'), sb = song.getBoundingClientRect(), li = this.all('[data-steps] li'), pin = song.firstElementChild.offsetHeight;
    const p = live ? this.c(-sb.top / Math.max(1, sb.height - pin)) * 4 : 0, at = Math.min(3, Math.floor(p));
    li.forEach((e, i) => { e.classList.toggle('on', i === at); e.classList.toggle('past', i < at); });
    this.all('.song .bars b').forEach((e, i) => { e.style.transform = 'scaleX(' + this.c(p - i).toFixed(3) + ')'; });
  }
  scratch() {
    const d = this.q('[data-disc]'); let a = 0, v = 0.35, held = false, x = 0;
    const run = () => {
      const b = d.getBoundingClientRect(), seen = b.top < window.innerHeight && b.bottom > 0;
      if (seen && !this.calm.matches) { if (!held) { v += ((window.lateLunchLoud ? 2 : 0.35) - v) * 0.03; a += v; } d.style.transform = 'rotate(' + a.toFixed(2) + 'deg)'; }
      this.turn = requestAnimationFrame(run);
    };
    d.addEventListener('pointerdown', (e) => { held = true; x = e.clientX; d.setPointerCapture(e.pointerId); });
    d.addEventListener('pointermove', (e) => { if (!held) return; v = (e.clientX - x) * 0.8; a += v; x = e.clientX; });
    ['pointerup', 'pointercancel'].forEach((k) => d.addEventListener(k, () => { held = false; }));
    run();
  }
  menu() {
    const b = this.q('[data-burger]'), sheet = this.q('[data-sheet]'), head = this.q('[data-nav]');
    this.toggle = (on) => {
      if (this.open === on) return;
      this.open = on; this.root.classList.toggle('menu-open', on); sheet.inert = !on;
      Array.from(this.root.children).forEach((e) => { if (e !== sheet && e !== head) e.inert = on; });
      document.documentElement.style.overflow = on ? 'hidden' : '';
      b.setAttribute('aria-expanded', String(on)); b.setAttribute('aria-label', on ? 'Close the menu' : 'Open the menu');
      this.draw();
    };
    b.addEventListener('click', () => this.toggle(!this.open));
    this.root.addEventListener('click', (e) => { if (this.open && e.target.closest('[data-sheet] a,.me')) this.toggle(false); });
    this.esc = (e) => { if (e.key === 'Escape' && this.open) { this.toggle(false); b.focus(); } };
    document.addEventListener('keydown', this.esc);
  }
  nav(first) {
    const n = this.q('[data-nav]');
    if (this.open) { n.style.setProperty('--nb', 'transparent'); n.style.setProperty('--nf', '#F7F4EE'); n.classList.add('lit'); return; } let bg = first[0], fg = first[1];
    this.all('[data-tone]').forEach((e) => { const b = e.getBoundingClientRect(); if (b.top <= 56 && b.bottom > 56) { bg = e.getAttribute('data-tone'); fg = bg === '#4B0D1C' || bg === '#26040D' ? '#F7F4EE' : '#4B0D1C'; } });
    n.style.setProperty('--nb', bg); n.style.setProperty('--nf', fg); n.classList.toggle('lit', fg !== '#4B0D1C');
  }
  span(p, a, b) { return this.c((p - a) / (b - a)); }
  io(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  out(t) { return 1 - Math.pow(1 - t, 3); }
  hero(live, vh) {
    const sec = this.q('[data-hero]'), run = Math.max(1, sec.offsetHeight - vh), p = live ? this.c(this.s / run) : 0;
    const set = this.span(p, 0, 0.5), n = this.io(this.span(p, 0.08, 0.52)), lit = n > 0.45;
    if (p < 1 || this.hp !== p) {
      this.all('[data-stage]').forEach((e, i) => { e.style.transform = 'scale(' + (1 + p * [0.03, 0.03, 0.09][i]).toFixed(4) + ')'; });
      const sun = this.q('[data-sun]');
      sun.style.transform = 'translateY(' + (set * 205).toFixed(1) + '%) scale(' + (1 + set * 0.4).toFixed(3) + ')'; sun.style.backgroundColor = set > 0.45 ? '#EE5230' : '#FFE2A0';
      this.q('[data-title]').style.transform = 'translateY(' + (this.io(this.span(p, 0.03, 0.5)) * 100).toFixed(2) + 'cqw)';
      this.q('[data-dark]').style.opacity = n.toFixed(3); this.q('[data-night]').style.opacity = n.toFixed(3);
      this.q('[data-stars]').style.opacity = this.span(p, 0.3, 0.52).toFixed(3); this.q('[data-glow]').style.opacity = this.span(p, 0.24, 0.5).toFixed(3);
      this.all('[data-col]').forEach((e, i) => { e.style.transform = 'scaleY(' + this.out(this.span(p, 0.58 + (i * 5 % 6) * 0.016, 0.72 + (i * 5 % 6) * 0.016)).toFixed(4) + ')'; });
      this.all('[data-col2]').forEach((e, i) => { e.style.transform = 'scaleY(' + this.out(this.span(p, 0.68 + (i * 5 % 6) * 0.012, 0.78 + (i * 5 % 6) * 0.012)).toFixed(4) + ')'; });
    }
    this.hp = p;
    this.q('[data-who]').style.opacity = live ? this.span(p, 0.77, 0.84).toFixed(3) : 1;
    this.nav(p > 0.8 ? ['#F7F4EE', '#4B0D1C'] : ['transparent', lit ? '#F7F4EE' : '#4B0D1C']);
    this.q('[data-nav]').classList.toggle('off', !this.open && p > 0.6 && p < 0.8);
  }
  serve(s, vh, live) {
    const lemon = this.q('[data-lemon]'), body = this.q('[data-body]'), arm = this.q('[data-arm]'), hop = this.q('[data-hop]');
    if (!this.mm) {
      const r = this.root.getBoundingClientRect(), sec = this.q('[data-menu]').getBoundingClientRect(), f = this.q('[data-server]').getBoundingClientRect(), ul = this.q('.list').getBoundingClientRect();
      if (!f.width) return;
      this.mm = { top: sec.top - r.top, w: sec.width, li: this.all('.list li').map((e) => e.getBoundingClientRect().top - sec.top).concat(ul.bottom - sec.top), x0: ul.left - sec.left, lw: ul.width, fx: f.left - sec.left, fy: f.top - sec.top, fw: f.width, fh: f.height, d: lemon.offsetWidth, h: lemon.offsetWidth * 1.14 };
    }
    const g = this.mm; if (s < g.top - vh * 1.5 || s > g.top + g.li[3] + vh) return;
    const dish = this.all('[data-dish]'), hand = { x: g.fx + g.fw * 0.88, y: g.fy + g.fh * 0.055 };
    const hit0 = g.top + g.fy + g.fh * 0.5 - vh * 0.5, toss0 = hit0 - vh * 0.3;
    const lands = g.li.map((v, i) => ({ s: Math.max(hit0 + vh * (0.16 + 0.17 * i), g.top + v - vh * 0.72), x: g.x0 + g.lw * [0.3, 0.86, 0.5, 0.9][i], y: v - g.h / 2 }));
    const t = live ? this.span(s, toss0, hit0) : 0, top = g.fh * 0.13;
    const spin = (A, B) => { const k = g.fw / 363, r = (a) => a * Math.PI / 180, dx = 87 - 112, dy = 208 - 512; const ax = 112 + dx * Math.cos(r(A)) - dy * Math.sin(r(A)) - 217.8, ay = 512 + dx * Math.sin(r(A)) + dy * Math.cos(r(A)) - 1015.6; return { x: g.fx + (217.8 + ax * Math.cos(r(B)) - ay * Math.sin(r(B))) * k, y: g.fy + (1015.6 + ax * Math.sin(r(B)) + ay * Math.cos(r(B))) * k }; }, face = spin(24, 4);
    let x = hand.x, y = hand.y, rot = 0, sq = 0;
    if (s <= hit0 || !live) { const q = this.span(t, 0.3, 1); x = hand.x + (face.x - hand.x) * q * q; y = hand.y + (face.y - hand.y) * q * q - Math.sin(t * Math.PI) * top; rot = t * 300; }
    else {
      let a = { s: hit0, x: face.x, y: face.y }, hgt = vh * 0.04, k = 0;
      while (k < lands.length && s > lands[k].s) { a = lands[k]; k++; hgt = vh * 0.13; }
      const last = k >= lands.length, b = last ? { s: a.s + vh * 0.5, x: g.w * 1.2, y: a.y + 30 } : lands[k], q = this.c((s - a.s) / (b.s - a.s));
      x = a.x + (b.x - a.x) * q; y = a.y + (b.y - a.y) * q - hgt * 4 * q * (1 - q); rot = 300 + (s - hit0) * 0.9; sq = k ? Math.max(0, 1 - Math.min(q, last ? 1 : 1 - q) * 14) : 0;
    }
    lemon.style.visibility = 'visible';
    lemon.style.transform = 'translate(' + (x - g.d / 2).toFixed(1) + 'px,' + (y - g.h / 2 + sq * g.h * 0.12).toFixed(1) + 'px) scale(' + (1 + sq * 0.18).toFixed(3) + ',' + (1 - sq * 0.24).toFixed(3) + ') rotate(' + rot.toFixed(1) + 'deg)';
    const wind = this.io(this.span(t, 0.1, 0.7)), swing = this.io(this.span(t, 0.76, 1)), back = live ? this.io(this.span(s, hit0 + vh * 0.12, hit0 + vh * 0.5)) : 0;
    arm.style.transform = 'rotate(' + ((-7 * wind + 31 * swing) * (1 - back)).toFixed(2) + 'deg)';
    body.style.transform = 'rotate(' + ((-3 * wind + 7 * swing) * (1 - back)).toFixed(2) + 'deg)';
    let jump = 0;
    lands.forEach((l, i) => { const n = live ? Math.max(0, 1 - Math.abs(s - l.s) / (vh * 0.07)) : 0; jump = Math.max(jump, n); if (dish[i]) dish[i].style.transform = 'translateY(' + (n * 12).toFixed(1) + 'px)'; });
    hop.style.transform = 'translateY(' + (-Math.max(jump * 16, swing * (1 - back) * 22)).toFixed(1) + 'px)';
  }
}

// Runs once, the first time the screen is phone sized.
const small = window.matchMedia('(max-width: 820px)');
let up = false;
const begin = () => {
  if (up || !small.matches) return;
  up = true;
  new Phone(document.querySelector('.phone')).start();
  const spot = { '#menu': '#p-menu', '#how': '#p-how', '#hi': '#p-hi' }[location.hash], el = spot && document.querySelector(spot);
  if (el) el.scrollIntoView();
};
small.addEventListener('change', begin);
begin();

// "Enquire" opens the order form with that dish already picked.
document.querySelectorAll('.phone [data-order-for]').forEach((a) => a.addEventListener('click', () => {
  try { sessionStorage.setItem('late-lunch-dish', a.dataset.orderFor); } catch (e) { /* the form opens with nothing picked */ }
}));
