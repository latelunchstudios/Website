class Phone {
  constructor(root) { this.root = root; }
  start() {
    this.calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.words();
    this.draw = () => { if (!this.raf) this.raf = requestAnimationFrame(() => { this.raf = 0; this.frame(); }); };
    window.addEventListener('scroll', this.draw, { capture: true, passive: true });
    window.addEventListener('resize', this.draw);
    this.calm.addEventListener('change', this.draw);
    const plates = this.q('[data-plates]'), lemon = this.q('[data-track] img');
    this.slide = () => { const p = this.c(plates.scrollLeft / Math.max(1, plates.scrollWidth - plates.clientWidth)); lemon.style.transform = 'translateX(' + (p * (lemon.parentElement.clientWidth - 30)).toFixed(1) + 'px) rotate(' + (p * 540).toFixed(0) + 'deg)'; this.q('[data-pie]').style.transform = 'rotate(' + (-110 + p * 110).toFixed(1) + 'deg)'; };
    plates.addEventListener('scroll', this.slide, { passive: true });
    this.scratch();
    this.frame(); this.slide();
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
    const hero = this.q('[data-hero]').getBoundingClientRect();
    if (hero.bottom > -50) {
      const p = live ? this.c(-hero.top / Math.max(1, hero.height - vh)) : 0, n = this.c((p - 0.06) / 0.74), o = n.toFixed(3);
      this.q('[data-dark]').style.opacity = o; this.q('[data-night]').style.opacity = o; this.q('[data-lit]').style.opacity = o;
      this.q('[data-glow]').style.opacity = this.c((p - 0.35) / 0.4).toFixed(3); this.q('[data-stars]').style.opacity = this.c((p - 0.45) / 0.4).toFixed(3);
      const mix = (a, b) => Math.round(a + (b - a) * this.c((n - 0.2) / 0.5));
      this.q('[data-title]').style.color = 'rgb(' + mix(75, 247) + ',' + mix(13, 244) + ',' + mix(28, 238) + ')';
    }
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
      if (seen && !this.calm.matches) { if (!held) { v += (0.35 - v) * 0.03; a += v; } d.style.transform = 'rotate(' + a.toFixed(2) + 'deg)'; }
      this.turn = requestAnimationFrame(run);
    };
    d.addEventListener('pointerdown', (e) => { held = true; x = e.clientX; d.setPointerCapture(e.pointerId); });
    d.addEventListener('pointermove', (e) => { if (!held) return; v = (e.clientX - x) * 0.8; a += v; x = e.clientX; });
    ['pointerup', 'pointercancel'].forEach((k) => d.addEventListener(k, () => { held = false; }));
    run();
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
