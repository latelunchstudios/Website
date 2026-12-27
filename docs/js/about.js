class Page {
  constructor(root) { this.root = root; }
  start() {
    this.mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    // she only starts singing once all five drawings have loaded, so none of them can blink out
    const sf = Array.from(this.root.querySelectorAll('.sf')), ready = () => { if (sf.length && sf.every((i) => i.complete && i.naturalWidth > 1)) sf.forEach((i) => i.classList.add('sung')); };
    sf.forEach((i) => i.addEventListener('load', ready)); ready();
    this.click = (e) => { const b = e.target.closest('[data-tab]'); if (b && this.root.contains(b)) { this.pick(+b.dataset.tab); return; }
      const h = e.target.closest('[data-hold]'); if (h) { const on = this.root.querySelector('#top').classList.toggle('held'); h.setAttribute('aria-pressed', String(on)); h.setAttribute('aria-label', on ? 'Play the guests' : 'Pause the guests'); this.root.querySelector('[data-cards]').setAttribute('aria-live', on ? 'polite' : 'off'); } };
    this.next = (e) => { if (e.animationName !== 'left') return; const t = Array.from(this.root.querySelectorAll('[data-tab]')).map((x) => +x.dataset.tab); this.pick(t[(t.indexOf(this.at) + 1) % t.length]); };
    this.tick = () => { if (!this.raf) this.raf = requestAnimationFrame(() => { this.raf = 0; this.frame(); }); };
    this.root.addEventListener('click', this.click);
    this.root.addEventListener('animationend', this.next);
    window.addEventListener('scroll', this.tick, { capture: true, passive: true });
    window.addEventListener('resize', this.tick);
    this.tones = [['#F7F4EE', '#4B0D1C'], ['#86BCE6', '#4B0D1C'], ['#26040D', '#86BCE6'], ['#86BCE6', '#4B0D1C'], ['#F6C91E', '#4B0D1C'], ['#4B0D1C', '#F7F4EE']];
    this.at = 0;
    this.tick();
  }
  pick(i) {
    if (i === this.at) return;
    this.at = i;
    const q = (s) => Array.from(this.root.querySelectorAll(s)), top = this.root.querySelector('#top');
    q('[data-tab]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.tab === i)));
    q('[data-scene]').forEach((s) => { const was = s.classList.contains('on'), is = +s.dataset.scene === i; s.classList.toggle('out', was && !is); s.classList.toggle('on', is); });
    q('[data-card]').forEach((c) => { c.hidden = +c.dataset.card !== i; });
    top.style.setProperty('--bg', this.tones[i][0]); top.style.setProperty('--nav', this.tones[i][1]);
    this.tick();
  }
  frame() {
    if (!this.root) return;
    const vh = window.innerHeight, r = this.root.getBoundingClientRect(), live = vh <= 1600 && r.height - vh > 200;
    const bar = this.root.querySelector('[data-bar]'), head = this.root.querySelector('#top').getBoundingClientRect();
    bar.classList.toggle('on', live && r.top < -140);
    this.root.querySelector('#top').classList.toggle('away', !live || head.bottom < 120);
    let bg = '#F7F4EE', fg = '#4B0D1C';
    if (head.bottom > 32) [bg, fg] = this.tones[this.at];
    Array.from(this.root.querySelectorAll('section')).forEach((s, i) => { const b = s.getBoundingClientRect(); if (i && b.top <= 32 && b.bottom > 32) { bg = ['', '#F7F4EE', '#4B0D1C', '#F6C91E'][i]; fg = i === 2 ? '#F7F4EE' : '#4B0D1C'; } });
    bar.style.backgroundColor = bg; bar.style.setProperty('--nav', fg);
    const hi = this.root.querySelector('[data-hi]').getBoundingClientRect(), car = this.root.querySelector('[data-car]');
    let p = 1;
    if (live && !this.mq.matches) p = Math.max(0, Math.min(1, (vh * 0.95 - hi.top) / Math.min(hi.height, vh * 0.95)));
    const k = 1 - Math.pow(1 - p, 2);
    car.style.transform = p < 1 ? 'translateX(' + (-(1 - k) * (car.offsetLeft + car.offsetWidth + 40)).toFixed(1) + 'px)' : 'none';
  }
}

// The desktop site only runs on screens wider than a phone.
const desk = new Page(document.querySelector('.root')), wide = window.matchMedia('(min-width: 821px)'), frame = desk.frame;
desk.frame = function () { if (wide.matches) frame.call(this); };
let open = false;
const show = () => { if (!wide.matches) return; if (open) { desk.nd = null; desk.tick(); } else { open = true; desk.start(); } };
wide.addEventListener('change', show);
show();
