/*
 * motion.js: the small amount of script that motion.css needs.
 * No dependencies. Every function returns quietly when its elements are absent,
 * and nothing is hidden unless this file is running.
 */
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const $$ = (s, root = document) => (typeof s === 'string' ? [...root.querySelectorAll(s)] : [s].flat().filter(Boolean));
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/** Call first. Starts each .enter when it comes into view, once. */
export function enter({ margin = '0px 0px -12% 0px' } = {}) {
  document.documentElement.classList.add('js');
  const io = new IntersectionObserver((list) => list.forEach((e) => {
    if (e.isIntersecting || e.boundingClientRect.top < 0) { e.target.classList.add('seen'); io.unobserve(e.target); }
  }), { rootMargin: margin });
  // A masked element starts outside its box, so watch the box instead.
  const groups = new Map();
  for (const el of $$('.enter')) {
    const box = el.closest('.mask')?.parentElement || el;
    if (box === el) io.observe(el);
    else groups.set(box, [...(groups.get(box) || []), el]);
  }
  const masks = new IntersectionObserver((list) => list.forEach((e) => {
    if (e.isIntersecting || e.boundingClientRect.top < 0) { groups.get(e.target).forEach((el) => el.classList.add('seen')); masks.unobserve(e.target); }
  }), { rootMargin: margin });
  groups.forEach((_, box) => masks.observe(box));
}

/** Splits a heading into lines or words that rise out of a mask. Screen readers still get the sentence. */
export function split(target, { by = 'line' } = {}) {
  for (const el of $$(target)) {
    if (el.dataset.split || calm.matches) continue;
    const text = el.textContent.trim().replace(/\s+/g, ' ');
    const words = text.split(' ').map((w) => Object.assign(document.createElement('span'), { textContent: w, style: 'display:inline-block' }));
    el.replaceChildren(...words.flatMap((w, i) => (i ? [' ', w] : [w])));
    let groups = words.map((w) => [w.textContent]);
    if (by === 'line') {
      groups = []; let top = null;
      for (const w of words) { const t = Math.round(w.offsetTop); if (top === null || Math.abs(t - top) > 4) { groups.push([]); top = t; } groups.at(-1).push(w.textContent); }
    }
    const real = Object.assign(document.createElement('span'), { textContent: text, className: 'sr-only' });
    const show = document.createElement('span'); show.setAttribute('aria-hidden', 'true'); show.style.display = 'block';
    groups.forEach((g, i) => {
      const mask = document.createElement('span'); mask.className = by === 'line' ? 'mask line' : 'mask';
      const inner = document.createElement('span'); inner.className = 'enter rise'; inner.style.setProperty('--i', i); inner.textContent = g.join(' ');
      mask.append(inner); show.append(mask); if (by !== 'line') show.append(' ');
    });
    el.replaceChildren(real, show); el.dataset.split = by;
    if (by === 'line') { // a new width means new lines, so put the plain text back
      const w = el.clientWidth;
      const ro = new ResizeObserver(() => { if (Math.abs(el.clientWidth - w) > 2) { el.textContent = text; ro.disconnect(); } });
      ro.observe(el);
    }
  }
}

/**
 * Scroll progress of a tall section as --p (0 to 1), smoothed, plus data-step.
 *   track('.chapters', { steps: 3, on: (p, step) => stage.seek(p) })
 */
export function track(target, { steps = 0, smooth = 0.14, on } = {}) {
  for (const el of $$(target)) {
    let goal = 0, now = 0, raf = 0, step = -1, near = false;
    const paint = () => {
      raf = 0; now += (goal - now) * (calm.matches ? 1 : smooth);
      if (Math.abs(goal - now) < 0.0004) now = goal;
      el.style.setProperty('--p', now.toFixed(4));
      const s = steps ? Math.min(steps - 1, Math.floor(now * steps)) : 0;
      if (steps && s !== step) { step = s; el.dataset.step = s; $$('[data-step-item]', el).forEach((c, i) => c.classList.toggle('on', i === s)); }
      on?.(now, s);
      if (now !== goal && near) raf = requestAnimationFrame(paint);
    };
    const read = () => { if (!near) return; const r = el.getBoundingClientRect(), span = r.height - innerHeight; goal = span > 0 ? clamp(-r.top / span) : clamp((innerHeight - r.top) / (innerHeight + r.height)); raf ||= requestAnimationFrame(paint); };
    new IntersectionObserver(([e]) => { near = e.isIntersecting; if (near) read(); }, { rootMargin: '20%' }).observe(el);
    addEventListener('scroll', read, { passive: true }); addEventListener('resize', read);
    paint();
  }
}

/**
 * The page changes colour world per section: <section data-world="plum">.
 * CSS: :root { transition: --paper .6s } with @property, and [data-world="plum"] { --paper: ... } on <html>.
 */
export function worlds({ selector = '[data-world]', line = 0.5 } = {}) {
  const list = $$(selector).filter((e) => e !== document.documentElement);
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) document.documentElement.dataset.world = e.target.dataset.world; }), { rootMargin: `-${line * 100 - 0.5}% 0px -${(1 - line) * 100 - 0.5}% 0px` });
  list.forEach((e) => io.observe(e));
}

/** Pointer tilt for .tilt, mouse only. */
export function tilt(target = '.tilt', { max = 9 } = {}) {
  const may = matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)');
  for (const el of $$(target)) {
    el.addEventListener('pointermove', (e) => {
      if (!may.matches) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--ry', `${(((e.clientX - r.left) / r.width - 0.5) * 2 * max).toFixed(2)}deg`);
      el.style.setProperty('--rx', `${(-((e.clientY - r.top) / r.height - 0.5) * 2 * max).toFixed(2)}deg`);
    });
    el.addEventListener('pointerleave', () => { el.style.removeProperty('--rx'); el.style.removeProperty('--ry'); });
  }
}

/** Doubles the row for a seamless loop, hides the copy from readers, wires [data-marquee-pause]. */
export function marquee(target = '.marquee') {
  for (const el of $$(target)) {
    const row = el.querySelector('.marquee__row');
    if (!row || row.dataset.ready) continue;
    const copies = [...row.children].map((c) => { const k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true'); k.querySelectorAll('a,button').forEach((x) => { x.tabIndex = -1; }); return k; });
    row.append(...copies); row.dataset.ready = '1';
    const btn = el.querySelector('[data-marquee-pause]') || (el.id && document.querySelector(`[data-marquee-pause="#${el.id}"]`));
    btn?.addEventListener('click', () => { const off = el.classList.toggle('paused'); btn.setAttribute('aria-pressed', String(off)); });
    new IntersectionObserver(([e]) => { row.style.animationPlayState = e.isIntersecting ? '' : 'paused'; }).observe(el);
  }
}

/** Previous and next buttons for a swipe row: <button data-rail="#row" data-by="1">. */
export function rail() {
  for (const b of $$('[data-rail]')) {
    const row = document.querySelector(b.dataset.rail), by = Number(b.dataset.by || 1);
    if (!row) continue;
    const sync = () => { b.disabled = by < 0 ? row.scrollLeft < 4 : row.scrollLeft > row.scrollWidth - row.clientWidth - 4; };
    b.addEventListener('click', () => row.scrollBy({ left: by * ((row.firstElementChild?.getBoundingClientRect().width || 300) + (parseFloat(getComputedStyle(row).columnGap) || 0)), behavior: calm.matches ? 'auto' : 'smooth' }));
    row.addEventListener('scroll', sync, { passive: true }); new ResizeObserver(sync).observe(row); sync();
  }
}

/** Runs a DOM change as a view transition. Give the moving thing a view-transition-name. */
export function morph(change) {
  if (!document.startViewTransition || calm.matches) { change(); return Promise.resolve(); }
  return document.startViewTransition(change).finished;
}
