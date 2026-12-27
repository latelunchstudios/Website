class Page {
  constructor(root) { this.root = root; }
  start() {
    this.mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    // she only starts singing once all five drawings have loaded, so none of them can blink out
    const sf = Array.from(this.root.querySelectorAll('.sf')), ready = () => { if (sf.length && sf.every((i) => i.complete && i.naturalWidth > 1)) sf.forEach((i) => i.classList.add('sung')); };
    sf.forEach((i) => i.addEventListener('load', ready)); ready();
    this.tick = () => { if (!this.raf) this.raf = requestAnimationFrame(() => { this.raf = 0; this.frame(); }); };
    this.resize = () => { this.nd = null; this.tick(); };
    window.addEventListener('scroll', this.tick, { capture: true, passive: true });
    window.addEventListener('resize', this.resize);
    this.mq.addEventListener('change', this.resize);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(this.resize);
    this.tick();
    this.warm = setTimeout(() => { this.all('#how img, #hi img').forEach((i) => { if (i.decode) i.decode().catch(() => {}); }); }, 600);
  }
  q(s) { return this.root.querySelector(s); }
  all(s) { return Array.from(this.root.querySelectorAll(s)); }
  c(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  span(p, a, b) { return this.c((p - a) / (b - a)); }
  io(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  out(t) { return 1 - Math.pow(1 - t, 3); }
  frame() {
    const root = this.root; if (!root) return;
    const vh = window.innerHeight, tall = root.getBoundingClientRect().height - vh;
    const live = !this.mq.matches && vh <= 1600 && tall > 200;
    if (root.classList.contains('live') !== live) { root.classList.toggle('live', live); this.nd = null; }
    const r = root.getBoundingClientRect(), goal = -r.top;
    if (this.s === undefined || !live) this.s = goal;
    this.s += (goal - this.s) * 0.16;
    if (Math.abs(goal - this.s) < 0.4) this.s = goal; else this.tick();
    const s = this.s, m = { hero: 0, relax: 0.62, how: 1, hi: 1 };
    this.all('[data-scene]').forEach((el) => {
      const k = el.getAttribute('data-scene'), b = el.getBoundingClientRect();
      if (live && k !== 'how' && k !== 'hi') m[k] = this.c((s - (b.top - r.top)) / (b.height - el.firstElementChild.offsetHeight));
      if (!live || (b.bottom > -vh && b.top < vh * 2) || !this.nd) this[k](m[k], live && k !== 'how' && k !== 'hi', r.width);
    });
    this.menu(s, vh, r, live);
    this.words(s, vh, r, live);
    this.slots(s, vh, r, live);
    this.walk(goal, r, vh, live);
    this.bar(m.hero, live);
    this.nd = this.nd || 1;
  }
  hero(p) {
    const set = this.span(p, 0, 0.62), n = this.io(this.span(p, 0.12, 0.66));
    this.all('[data-stage]').forEach((e, i) => { e.style.transform = 'translateX(-50%) scale(' + (1 + p * (i ? 0.13 : 0.05)).toFixed(4) + ')'; });
    this.q('[data-sun]').style.transform = 'translateY(' + (set * 235).toFixed(1) + '%) scale(' + (1 + set * 0.5).toFixed(3) + ')';
    this.q('[data-sun]').style.backgroundColor = set > 0.45 ? '#EE5230' : '#FFE2A0';
    this.q('[data-night]').style.opacity = n.toFixed(3);
    this.q('[data-starbox]').style.opacity = this.span(p, 0.38, 0.66).toFixed(3);
    this.q('[data-dusk]').style.opacity = (n * 1).toFixed(3);
    this.q('[data-candles]').style.opacity = this.span(p, 0.3, 0.62).toFixed(3);
    this.q('[data-sink]').style.transform = 'translateY(' + (this.io(this.span(p, 0.04, 0.6)) * 62).toFixed(2) + 'cqh)';
    this.q('header.pin').style.setProperty('--nav', n > 0.45 ? '#F7F4EE' : '#4B0D1C');
    this.all('[data-col]').forEach((e, i) => { e.style.transform = 'scaleY(' + this.out(this.span(p, 0.66 + (i * 7 % 10) * 0.009, 0.8 + (i * 7 % 10) * 0.009)).toFixed(4) + ')'; });
    this.all('[data-col2]').forEach((e, i) => { e.style.transform = 'scaleY(' + this.out(this.span(p, 0.75 + (i * 3 % 10) * 0.007, 0.85 + (i * 3 % 10) * 0.007)).toFixed(4) + ')'; });
  }
  relax(p, live, w) {
    const go = this.out(this.span(p, 0, 0.55)), sway = p * 26;
    const boat = this.q('[data-boat]'), rock = this.q('[data-rock]');
    boat.style.transform = live ? 'translate(' + ((1 - go) * w * (w < 820 ? 1 : 0.62)).toFixed(1) + 'px,' + (window.innerHeight * (w < 820 ? 0.1 : 0.17) + Math.sin(sway) * 9).toFixed(1) + 'px)' : 'none';
    rock.style.transform = live ? 'rotate(' + (Math.sin(sway * 0.8 + 1) * 3.4 - (1 - go) * 5).toFixed(2) + 'deg)' : 'none';
    this.all('[data-wave]').forEach((e, i) => { e.style.transform = 'translate(' + (i ? p * 190 : -p * 230).toFixed(1) + 'px,' + (Math.sin(sway + i * 2) * 7).toFixed(1) + 'px)'; });
  }
  how() {}
  hi() {}
  menu(s, vh, r, live) {
    const lemon = this.q('[data-lemon]'), arm = this.q('[data-arm]'), bodyEl = this.q('[data-body]'), hop = this.q('[data-hop]');
    if (!this.nd || !this.mm) {
      const sec = this.q('[data-menu]').getBoundingClientRect(), f = this.q('[data-server]').getBoundingClientRect(), ul = this.q('[data-menu] ul').getBoundingClientRect();
      const li = this.all('[data-menu] li').map((e) => e.getBoundingClientRect().top - sec.top).concat(ul.bottom - sec.top);
      this.mm = { top: sec.top - r.top, w: sec.width, li: li, fx: f.left - sec.left, fy: f.top - sec.top, fw: f.width, fh: f.height, d: lemon.offsetWidth, h: lemon.offsetHeight || lemon.offsetWidth * 1.14 };
    }
    const g = this.mm, dish = this.all('[data-dish]');
    const hand = { x: g.fx + g.fw * 0.88, y: g.fy + g.fh * 0.055 };
    const hit0 = g.top + g.fy + g.fh * 0.72 - vh * 0.72, toss0 = hit0 - vh * 0.3;
    lemon.style.visibility = 'visible';
    let x = hand.x, y = hand.y, rot = 0, sq = 0;
    const lands = g.li.slice(1).map((v, i) => ({ s: Math.max(hit0 + vh * 0.16 * (i + 1), g.top + v - vh * 0.7), x: g.w * [0.6, 0.3, 0.66][i], y: v - g.h / 2 }));
    const t = live ? this.span(s, toss0, hit0) : 0;
    const top = Math.min(g.fh * 0.16, 130);
    const strings = (A, Bd) => {
      const k = g.fw / 363, r = (a) => a * Math.PI / 180, dx = 87 - 112, dy = 208 - 512;
      const ax = 112 + dx * Math.cos(r(A)) - dy * Math.sin(r(A)) - 217.8, ay = 512 + dx * Math.sin(r(A)) + dy * Math.cos(r(A)) - 1015.6;
      return { x: g.fx + (217.8 + ax * Math.cos(r(Bd)) - ay * Math.sin(r(Bd))) * k, y: g.fy + (1015.6 + ax * Math.sin(r(Bd)) + ay * Math.cos(r(Bd))) * k };
    }, face = strings(24, 4);
    if (s <= hit0 || !live) { const q = this.span(t, 0.3, 1); x = hand.x + (face.x - hand.x) * q * q; y = hand.y + (face.y - hand.y) * q * q - Math.sin(t * Math.PI) * top; rot = t * 300; }
    else {
      let a = { s: hit0, x: face.x, y: face.y }, hgt = vh * 0.1, k = 0;
      while (k < lands.length && s > lands[k].s) { a = lands[k]; k++; hgt = vh * 0.13; }
      const b = k < lands.length ? lands[k] : { s: a.s + vh * 0.5, x: g.w * 1.15, y: a.y + 40 };
      const q = this.c((s - a.s) / (b.s - a.s));
      x = a.x + (b.x - a.x) * q; y = a.y + (b.y - a.y) * q - hgt * 4 * q * (1 - q);
      rot = 300 + (s - hit0) * 0.9; sq = k ? Math.max(0, 1 - Math.min(q, k < lands.length ? 1 - q : 1) * 14) : 0;
    }
    lemon.style.transform = 'translate(' + (x - g.d / 2).toFixed(1) + 'px,' + (y - g.h / 2 + sq * g.h * 0.12).toFixed(1) + 'px) scale(' + (1 + sq * 0.18).toFixed(3) + ',' + (1 - sq * 0.24).toFixed(3) + ') rotate(' + rot.toFixed(1) + 'deg)';
    const wind = this.io(this.span(t, 0.1, 0.7)), swing = this.io(this.span(t, 0.76, 1)), back = live ? this.io(this.span(s, hit0 + vh * 0.12, hit0 + vh * 0.5)) : 0;
    arm.style.transform = 'rotate(' + ((-7 * wind + 31 * swing) * (1 - back)).toFixed(2) + 'deg)';
    bodyEl.style.transform = 'rotate(' + ((-3 * wind + 7 * swing) * (1 - back)).toFixed(2) + 'deg)';
    let jump = 0;
    lands.forEach((l, i) => {
      const n = live ? Math.max(0, 1 - Math.abs(s - l.s) / (vh * 0.07)) : 0;
      jump = Math.max(jump, n);
      if (dish[i + 1]) dish[i + 1].style.transform = 'translateY(' + (n * 12).toFixed(1) + 'px)';
    });
    hop.style.transform = 'translateY(' + (-Math.max(jump * 16, swing * (1 - back) * 22)).toFixed(1) + 'px)';
  }
  words(s, vh, r, live) {
    this.all('[data-w]').forEach((e) => {
      let o = 1;
      if (live) { const b = e.getBoundingClientRect(); o = 0.16 + 0.84 * this.c((vh * 0.88 - (b.top - r.top - s) - b.left * 0.12) / (vh * 0.2)); }
      e.style.opacity = o.toFixed(3);
    });
  }
  slots(s, vh, r, live) {
    this.all('[data-slot]').forEach((e, i) => {
      if (!live) { e.style.transform = 'none'; return; }
      const top = e.offsetTop + this.q('#how').offsetTop * (e.offsetParent === this.root ? 0 : 1) - s;
      const q = this.out(this.c((vh - top) / (vh * 0.6)));
      e.style.transform = 'translateY(' + ((1 - q) * (i % 2 ? 190 : 90)).toFixed(1) + 'px) rotate(' + ((1 - q) * (i % 2 ? 5 : -5)).toFixed(2) + 'deg)';
    });
  }
  bar(p, live) {
    this.q('[data-intro]').style.opacity = live ? this.span(p, 0.83, 0.9).toFixed(3) : 1;
    const bar = this.q('[data-bar]'), on = live && p > 0.9;
    bar.classList.toggle('on', on);
    if (!on) return;
    let k = '';
    this.all('[data-scene]').forEach((el) => { const b = el.getBoundingClientRect(); if (b.top <= 32 && b.bottom > 32) k = el.getAttribute('data-scene'); });
    bar.style.backgroundColor = { relax: '#F6C91E', how: '#86BCE6', hi: '#4B0D1C' }[k] || '#F7F4EE';
    bar.style.setProperty('--nav', k === 'hi' ? '#F7F4EE' : '#4B0D1C');
  }
  walk(goal, r, vh, live) {
    const walker = this.q('[data-walker]'), max = r.height - vh, p = max > 0 ? this.c(goal / max) : 0, w = walker.firstElementChild;
    walker.style.visibility = max < 200 ? 'hidden' : 'visible';
    walker.style.transform = 'translateX(' + (12 + p * (r.width - 84)).toFixed(1) + 'px)';
    if (live && this.last !== undefined && this.last !== p) { w.classList.add('walking'); clearTimeout(this.rest); this.rest = setTimeout(() => w.classList.remove('walking'), 180); }
    this.last = p;
  }
}

// The desktop site only runs on screens wider than a phone.
const desk = new Page(document.querySelector('.root')), wide = window.matchMedia('(min-width: 821px)'), frame = desk.frame;
desk.frame = function () { if (wide.matches) frame.call(this); };
let open = false;
const show = () => { if (!wide.matches) return; if (open) { desk.nd = null; desk.tick(); } else { open = true; desk.start(); } };
wide.addEventListener('change', show);
show();

// "Enquire" opens the order form with that dish already picked.
document.querySelectorAll('.root [data-order-for]').forEach((a) => a.addEventListener('click', () => {
  try { sessionStorage.setItem('late-lunch-dish', a.dataset.orderFor); } catch (e) { /* the form opens with nothing picked */ }
}));
