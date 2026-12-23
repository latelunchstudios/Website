class Phone {
  constructor(root) { this.root = root; }
  start() {
    this.calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.at = 0;
    this.tones = [['#F7F4EE', '#4B0D1C'], ['#86BCE6', '#4B0D1C'], ['#26040D', '#86BCE6'], ['#F6C91E', '#4B0D1C'], ['#4B0D1C', '#F7F4EE']];
    const g = this.g = this.q('[data-guests]'), hold = this.q('[data-stop]');
    this.q('[data-prev]').addEventListener('click', () => { if (!this.swiped) this.go(this.at - 1); });
    this.q('[data-next]').addEventListener('click', () => { if (!this.swiped) this.go(this.at + 1); });
    g.addEventListener('animationend', (e) => { if (e.animationName === 'fill') this.go(this.at + 1); });
    g.addEventListener('pointerdown', (e) => { this.x = e.clientX; this.y = e.clientY; this.swiped = false; this.press = setTimeout(() => { this.swiped = true; }, 450); g.classList.add('wait'); });
    const up = (e) => { clearTimeout(this.press); this.wait(); const dx = e.clientX - this.x, dy = e.clientY - this.y; if (e.type === 'pointerup' && Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) { this.swiped = true; this.go(this.at + (dx < 0 ? 1 : -1)); } };
    g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up);
    hold.addEventListener('click', () => { const on = g.classList.toggle('held'); hold.setAttribute('aria-pressed', String(on)); hold.setAttribute('aria-label', on ? 'Play the guests' : 'Pause the guests'); this.q('[data-live-text]').setAttribute('aria-live', on ? 'polite' : 'off'); this.wait(); });
    this.draw = () => { if (!this.raf) this.raf = requestAnimationFrame(() => { this.raf = 0; this.frame(); }); };
    window.addEventListener('scroll', this.draw, { capture: true, passive: true });
    window.addEventListener('resize', this.draw);
    this.calm.addEventListener('change', this.draw);
    this.frame();
  }
  q(s) { return this.root.querySelector(s); }
  all(s) { return Array.from(this.root.querySelectorAll(s)); }
  c(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  wait() { this.g.classList.toggle('wait', this.g.classList.contains('held') || this.g.getBoundingClientRect().bottom < 160); }
  go(i) {
    this.at = (i + 5) % 5;
    this.all('.guest').forEach((e, k) => e.classList.toggle('on', k === this.at));
    this.all('.guests .bars i').forEach((e, k) => { e.className = k < this.at ? 'past' : k === this.at ? 'now' : ''; });
    this.g.style.setProperty('--bg', this.tones[this.at][0]); this.g.style.setProperty('--fg', this.tones[this.at][1]); this.nav(this.tones[this.at]);
  }
  frame() {
    const vh = window.innerHeight, live = !this.calm.matches && vh <= 1400 && this.root.offsetHeight > vh * 2;
    this.root.classList.toggle('live', live);
    this.wait(); this.nav(this.tones[this.at]);
    if (!live || this.q('[data-slot-p]').getBoundingClientRect().top < vh * 0.72) this.q('[data-paper]').classList.add('out');
    const car = this.q('[data-lift]'), b = car.parentElement.getBoundingClientRect(), p = live ? this.c((vh * 0.9 - (b.bottom - car.offsetHeight)) / (vh * 0.5)) : 1, k = 1 - Math.pow(1 - p, 2);
    car.style.transform = 'translateX(' + (-(1 - k) * 112).toFixed(1) + '%)';
  }
  nav(first) {
    const n = this.q('[data-nav]'); let bg = first[0], fg = first[1];
    this.all('[data-tone]').forEach((e) => { const b = e.getBoundingClientRect(); if (b.top <= 56 && b.bottom > 56) { bg = e.getAttribute('data-tone'); fg = bg === '#4B0D1C' || bg === '#26040D' ? '#F7F4EE' : '#4B0D1C'; } });
    n.style.setProperty('--nb', bg); n.style.setProperty('--nf', fg); n.classList.toggle('lit', fg !== '#4B0D1C');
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
