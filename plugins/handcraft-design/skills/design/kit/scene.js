/* scene.js: held scroll, the phone menu and one entrance. No packages. Everything is readable before this runs. */
export const calm = matchMedia('(prefers-reduced-motion: reduce)');
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** 0 before a, 1 after b, eased in between. */
export const ramp = (v, a, b) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
document.documentElement.classList.add('js');

/** Calls on(p) with the progress through a tall .hold, smoothed. Returns { to(p), held() }. */
export function hold(el, on, { smooth = 0.16 } = {}) {
  let goal = 0, now = -1, raf = 0;
  const span = () => el.offsetHeight - innerHeight;
  const paint = () => {
    raf = 0;
    now = now < 0 || calm.matches ? goal : now + (goal - now) * smooth;
    if (Math.abs(goal - now) < 0.0003) now = goal;
    el.style.setProperty('--p', now.toFixed(4)); on(now);
    if (now !== goal) raf = requestAnimationFrame(paint);
  };
  const read = () => { const s = span(); goal = s > 8 ? clamp(-el.getBoundingClientRect().top / s) : 0; raf ||= requestAnimationFrame(paint); };
  addEventListener('scroll', read, { passive: true }); addEventListener('resize', read); read();
  return {
    to: (p, jump) => scrollTo({ top: el.getBoundingClientRect().top + scrollY + span() * p, behavior: jump || calm.matches ? 'instant' : 'smooth' }),
    held: () => !calm.matches && span() > 8,
  };
}

/** Shows one of a list and hides the rest from everybody. The one with the h1 stays for screen readers: a page keeps its title. */
export const only = (list, i) => list.forEach((e, k) => { e.classList.toggle('is-on', k === i); e.classList.toggle('is-past', k < i); e.inert = k !== i && !e.querySelector('h1'); });

/** The phone menu: a button, Escape, and it closes after a choice. */
export function menu(top = $('.top')) {
  const b = $('.top__menu', top), nav = $('nav', top); if (!b) return;
  const small = matchMedia('(max-width: 759px)');
  const set = (open) => {
    top.classList.toggle('is-open', open); b.setAttribute('aria-expanded', open); b.textContent = open ? 'Close' : 'Menu';
    document.documentElement.style.overflowY = open ? 'hidden' : '';
    for (const e of $$('main, footer')) e.inert = open;
  };
  const fit = () => { b.hidden = !small.matches; if (!small.matches) set(false); };
  fit(); small.addEventListener('change', fit);
  b.addEventListener('click', () => set(!top.classList.contains('is-open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && top.classList.contains('is-open')) { set(false); b.focus(); } });
}

/** Adds .is-seen once, when an element comes into view. Only what starts below the first screen may wait for it. */
export function seen(list = $$('[data-seen]')) {
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting || e.boundingClientRect.top < 0) { e.target.classList.add('is-seen'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -12% 0px' });
  list.forEach((e) => io.observe(e));
}
