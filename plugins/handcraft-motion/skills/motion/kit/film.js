/*
 * film.js: a film is a page that can show any moment of itself. No packages.
 *
 * Every picture is worked out from the time alone, never from the picture before it. So a film can
 * be scrubbed in a browser, and film.mjs can take the frames in any order and get the same film.
 *
 *   film({ length: 10, bpm: 120 }, (f) => {
 *     const w = f.words('.title');
 *     f.scene('.one', 0, 3);
 *     f.to(w, 0.2, 0.6, { y: ['110%', 0] }, 'out', 0.06);
 *     f.cue(0.2, 'hit');
 *   });
 *
 * Open the page in a browser to watch it: space plays, arrows step, S shows where the apps put their buttons.
 */
(() => {
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
  const bezier = (x1, y1, x2, y2) => (x) => { if (x <= 0 || x >= 1) return clamp(x); let lo = 0, hi = 1, t = x; for (let i = 0; i < 24; i++) { const v = 3 * (1 - t) ** 2 * t * x1 + 3 * (1 - t) * t * t * x2 + t ** 3; if (v < x) lo = t; else hi = t; t = (lo + hi) / 2; } return 3 * (1 - t) ** 2 * t * y1 + 3 * (1 - t) * t * t * y2 + t ** 3; };
  const ease = {
    linear: (x) => x, in: bezier(0.6, 0, 0.9, 0.4), out: bezier(0.16, 1, 0.3, 1), inOut: bezier(0.76, 0, 0.24, 1), soft: bezier(0.35, 0, 0.25, 1), snap: bezier(0.05, 0.9, 0.1, 1),
    back: (x) => 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2, spring: (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-6.5 * x) * Math.cos(x * 11)),
    bounce: (x) => { const n = 7.5625, d = 2.75; return x < 1 / d ? n * x * x : x < 2 / d ? n * (x -= 1.5 / d) * x + 0.75 : x < 2.5 / d ? n * (x -= 2.25 / d) * x + 0.9375 : n * (x -= 2.625 / d) * x + 0.984375; }, hold: (x) => (x < 1 ? 0 : 1), steps: (n) => (x) => Math.floor(clamp(x) * n) / n,
  };
  const fn = (e) => (typeof e === 'function' ? e : Array.isArray(e) ? bezier(...e) : ease[e] || ease.out);
  /* the same "chance" every time */
  const random = (seed = 1) => { let s = seed >>> 0 || 1; return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const query = new URLSearchParams(location.search), many = (x) => (typeof x === 'string' ? [...document.querySelectorAll(x)] : x instanceof Element ? [x] : [...x]);
  const TRANSFORM = ['x', 'y', 'z', 'scale', 'scaleX', 'scaleY', 'rotate', 'rotateX', 'rotateY', 'skewX', 'skewY'], unit = (v, u) => (typeof v === 'number' ? `${v}${u}` : v);
  const mix = (a, b, k) => { if (typeof a === 'number' && typeof b === 'number') return lerp(a, b, k); const A = String(a), B = String(b), na = A.match(/-?\d*\.?\d+/g) || [], nb = B.match(/-?\d*\.?\d+/g) || []; if (A === B) return a; if (na.length !== nb.length) { if (na.length === 1 && nb.length === 1) return lerp(+na[0], +nb[0], k); return k < 1 ? a : b; } if (/#/.test(B)) return k < 1 ? a : b; let i = 0; const tpl = B.replace(/-?\d*\.?\d+/g, '').length >= A.replace(/-?\d*\.?\d+/g, '').length ? B : A; return tpl.replace(/-?\d*\.?\d+/g, () => { const v = lerp(+na[i], +nb[i], k); i++; return +v.toFixed(4); }); };
  const color = (c) => { const m = c.match(/^#([\da-f]{3,8})$/i); if (!m) return c; const h = m[1].length < 5 ? [...m[1]].map((x) => x + x).join('') : m[1]; return `rgb(${[0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).join(', ')})`; };

  window.film = (opt, build) => {
    const w = +query.get('w') || opt.w || 1080, h = +query.get('h') || opt.h || 1920, r = w / h, root = document.documentElement; opt = { fps: 30, length: 10, ...opt };
    root.style.setProperty('--w', `${w}px`); root.style.setProperty('--h', `${h}px`); root.style.setProperty('--u', `${Math.min(w, h) / 100}px`); root.classList.add(r < 0.7 ? 'tall' : r < 0.95 ? 'post' : r < 1.2 ? 'square' : 'wide'); if (opt.alpha) root.classList.add('alpha');
    const stage = document.querySelector('.film') || document.body, tracks = new Map(), scenes = [], ticks = [], cues = [], clips = [], beats = window.BEATS || null;
    const f = { w, h, u: Math.min(w, h) / 100, tall: r < 0.7, wide: r >= 1.2, length: opt.length, ease, random, clamp, lerp, stage,
      /** what stands on the screen from a to b, and nowhere else */
      scene(el, a, b = opt.length) { many(el).forEach((e) => scenes.push({ e, a, b })); return f; },
      /** move things: { y: [from, to] } or { y: to } from where the last move ended */
      to(el, at, dur, props, e = 'out', stagger = 0) { many(el).forEach((n, i) => { if (!tracks.has(n)) tracks.set(n, new Map()); const T = tracks.get(n), s = typeof stagger === 'function' ? stagger(i, n) : i * stagger; for (let [k, v] of Object.entries(props)) { if (!T.has(k)) T.set(k, []); const list = T.get(k); if (typeof v === 'function') v = v(i, n); if (!Array.isArray(v)) v = [list.at(-1)?.v[1] ?? ({ scale: 1, scaleX: 1, scaleY: 1, opacity: 1 }[k] ?? 0), v]; v = v.map((x) => (typeof x === 'string' && x[0] === '#' ? color(x) : x)); list.push({ at: at + s, dur: Math.max(dur, 1e-6), v, e: fn(e) }); list.sort((p, q) => p.at - q.at); } }); return f; },
      set(el, props) { return f.to(el, -1, 0, Object.fromEntries(Object.entries(props).map(([k, v]) => [k, [v, v]]))); },
      /** cut a text in words, letters or lines. Each comes in a box that hides what sticks out, so it can rise from nowhere */
      words(el) { return split(el, /(\s+)/); }, letters(el) { return split(el, /()/, true); },
      /** draw a line of an SVG as with a pen */
      draw(el, at, dur, e = 'inOut', stagger = 0) { many(el).forEach((p, i) => { const L = p.getTotalLength(); p.style.strokeDasharray = `${L} ${L}`; f.to(p, at + i * stagger, dur, { strokeDashoffset: [L, 0] }, e); }); return f; },
      count(el, at, dur, a, b, say = (v) => Math.round(v).toLocaleString('en'), e = 'out') { const g = fn(e); many(el).forEach((n) => ticks.push((t) => { n.textContent = say(lerp(a, b, g(clamp((t - at) / dur)))); })); return f; },
      type(el, at, perLetter = 0.045) { many(el).forEach((n) => { const s = n.textContent; ticks.push((t) => { n.textContent = s.slice(0, Math.max(0, Math.floor((t - at) / perLetter))) || '\u200b'; }); }); return f; },
      /** anything else: a canvas, a camera, a shader. Gets the time, and has to give the same picture for the same time */
      tick(g) { ticks.push(g); return f; },
      /** a sound at this moment: hit, tick, pop, whoosh, rise, chime, type */
      cue(at, name = 'tick', o = {}) { cues.push({ at, name, ...o }); return f; },
      /** the time of a beat: from the music when there is a beats file, else from bpm */
      beat(n) { if (beats) { const b = beats.beats, i = Math.floor(n), step = 60 / beats.bpm; if (i < b.length - 1 && i >= 0) return lerp(b[i], b[i + 1], n - i); return n < 0 ? b[0] + n * step : b.at(-1) + (n - b.length + 1) * step; } return (n * 60) / (opt.bpm || 120); }, bar(n) { return f.beat(n * 4); },
    };
    const split = (el, by, letters) => many(el).flatMap((n) => { const said = n.textContent.trim(), out = []; const go = (node) => { for (const c of [...node.childNodes]) { if (c.nodeType === 1) { if (c.tagName !== 'BR') go(c); continue; } if (c.nodeType !== 3) continue; const F = document.createDocumentFragment(); for (const word of c.textContent.split(/(\s+)/)) { if (!word.trim()) { if (word) F.append(' '); continue; } const box = document.createElement('span'); box.className = 'f-box'; for (const s of letters ? [...word] : [word]) { const i = document.createElement('span'); i.className = 'f-in'; i.textContent = s; box.append(i); out.push(i); } F.append(box); } c.replaceWith(F); } }; go(n); n.dataset.said = said; return out; });
    if (!document.getElementById('f-css')) { const s = document.createElement('style'); s.id = 'f-css'; s.textContent = `html,body{margin:0}html{background:#1b1b1b}html.render{background:none}.film{position:relative;width:var(--w);height:var(--h);overflow:hidden;contain:strict}.film *{box-sizing:border-box}.f-box{display:inline-block;overflow:clip;overflow-clip-margin:0;padding:.14em .06em .22em;margin:-.14em -.06em -.22em;vertical-align:bottom}.f-in{display:inline-block;will-change:transform}`; document.head.prepend(s); }

    /* clips: in the browser the video itself, in the render the frames that film.mjs took out of it */
    build(f);
    document.querySelectorAll('video[data-at]').forEach((v) => { const c = { v, at: +v.dataset.at || 0, from: +v.dataset.from || 0, to: v.dataset.to ? +v.dataset.to : opt.length, speed: +v.dataset.speed || 1, src: v.getAttribute('src') }; v.muted = true; v.preload = 'auto'; clips.push(c); scenes.push({ e: v, a: c.at, b: c.to }); });

    const at = (list, t) => { let s = list[0]; for (const x of list) if (x.at <= t) s = x; return mix(s.v[0], s.v[1], s.e(clamp((t - s.at) / s.dur))); };
    let pending = [];
    const seek = (t) => {
      t = opt.loop ? ((t % opt.length) + opt.length) % opt.length : clamp(t, 0, opt.length); pending = [];
      const on = new Map(); for (const { e, a, b } of scenes) on.set(e, on.get(e) || (t >= a - 1e-6 && (t < b - 1e-6 || b >= opt.length))); for (const [e, y] of on) e.style.visibility = y ? '' : 'hidden';
      for (const [n, T] of tracks) { let tr = ''; const v = {}; for (const [k, list] of T) v[k] = at(list, t); for (const [k, x] of Object.entries(v)) { if (TRANSFORM.includes(k)) continue; if (k === 'blur') n.style.filter = +x > 0.05 ? `blur(${x}px)` : ''; else if (k === 'clip') n.style.clipPath = x; else if (k.startsWith('--')) n.style.setProperty(k, x); else n.style[k] = k === 'strokeDashoffset' ? `${x}` : x; } if ('x' in v || 'y' in v || 'z' in v) tr += `translate3d(${unit(v.x ?? 0, 'px')}, ${unit(v.y ?? 0, 'px')}, ${unit(v.z ?? 0, 'px')}) `; for (const k of TRANSFORM.slice(3)) if (k in v) tr += `${k}(${unit(v[k], /rotate|skew/.test(k) ? 'deg' : '')}) `; if (tr) n.style.transform = tr; }
      document.getAnimations().forEach((a) => { a.pause(); a.currentTime = t * 1000; });
      ticks.forEach((g) => g(t, f));
      for (const c of clips) { const s = c.from + (t - c.at) * c.speed; if (t < c.at || t >= c.to) continue; if (window.CLIPS) { const k = window.CLIPS[c.src], i = clamp(Math.floor((s - k.start) * k.fps + 1e-4) + 1, 1, k.count), url = `${k.dir}/${String(i).padStart(5, '0')}.jpg`; if (!c.img) { c.img = new Image(); c.img.className = c.v.className; { const g = getComputedStyle(c.v); c.look = ['position', 'left', 'top', 'width', 'height', 'margin', 'objectFit', 'objectPosition', 'zIndex', 'borderRadius', 'mixBlendMode', 'translate', 'scale', 'rotate', 'transformOrigin', 'transform', 'filter', 'opacity', 'clipPath'].map((k) => [k, g[k]]); } c.v.after(c.img); c.v.style.display = 'none'; } c.img.style.transform = c.v.style.transform; c.img.style.clipPath = c.v.style.clipPath; c.img.style.opacity = c.v.style.opacity; c.img.style.filter = c.v.style.filter; if (c.url !== url) { c.url = url; c.img.src = url; pending.push(c.img.decode().catch(() => { throw new Error(`Frame missing: ${url}`); })); } } else if (Math.abs(c.v.currentTime - s) > (playing ? 0.25 : 0.01)) c.v.currentTime = s; }
      /* the picture stands and moves exactly as the video would */
      if (window.CLIPS) for (const c of clips) if (c.img) { for (const [k, x] of c.look) c.img.style[k] = c.v.style[k] || x; c.img.style.visibility = c.v.style.visibility; }
      return Promise.all(pending);
    };
    let playing = false;
    const ready = Promise.all([document.fonts.ready, ...[...document.fonts].map((x) => x.load().catch(() => 0)), ...[...document.images].map((i) => i.decode().catch(() => { throw new Error(`Picture missing: ${i.getAttribute('src')}`); }))]).then(() => { seek(0); return true; });
    window.FILM = { seek, ready, info: { w, h, fps: opt.fps, length: opt.length, loop: !!opt.loop, alpha: !!opt.alpha, cover: opt.cover ?? Math.min(opt.length * 0.6, opt.length - 0.1), bpm: opt.bpm || null, bed: opt.bed || null, sound: opt.sound !== false, for: [].concat(opt.for || (opt.alpha ? 'alpha' : opt.loop ? 'site' : 'reel')), cues, clips: clips.map(({ src, at: a, from, to, speed }) => ({ src, at: a, from, to, speed })), blur: opt.blur || 0 } };
    if (query.has('render')) { root.classList.add('render'); return; }

    /* the little player */
    const bar = document.createElement('div'); bar.innerHTML = '<div style="position:absolute;inset:0;width:0;background:#ffd400"></div><span style="position:absolute;right:8px;top:-22px;font:13px/1.4 ui-monospace,monospace;color:#fff;background:#000;padding:0 6px"></span>'; bar.style.cssText = 'position:fixed;left:0;right:0;bottom:0;height:10px;background:#444;cursor:pointer;z-index:99'; document.body.append(bar);
    const zones = document.createElement('div'); zones.style.cssText = `position:absolute;inset:0;z-index:98;pointer-events:none;display:none;box-shadow:inset 0 ${h * 0.14}px #f008,inset 0 ${-h * 0.2}px #f008,inset 0 ${-h * 0.35}px #f803,inset ${w * 0.06}px 0 #f803,inset ${-w * 0.06}px 0 #f803`; stage.append(zones);
    let t = 0, last = 0; const show = () => { bar.firstChild.style.width = `${(t / opt.length) * 100}%`; bar.lastChild.textContent = `${t.toFixed(2)} / ${opt.length}`; }, fit = () => { const k = Math.min(innerWidth / w, (innerHeight - 10) / h); stage.style.transformOrigin = '0 0'; stage.style.transform = `translate(${(innerWidth - w * k) / 2}px, 0) scale(${k})`; document.body.style.cssText = 'overflow:hidden;height:100vh'; }; addEventListener('resize', fit); fit();
    const run = (now) => { if (!playing) return; t += Math.min(0.1, (now - last) / 1000); last = now; if (t >= opt.length) t = opt.loop ? t % opt.length : 0; seek(t); show(); requestAnimationFrame(run); }, play = (y) => { playing = y; clips.forEach((c) => (y ? c.v.play().catch(() => 0) : c.v.pause())); last = performance.now(); if (y) requestAnimationFrame(run); };
    addEventListener('keydown', (e) => { if (e.key === ' ') { e.preventDefault(); play(!playing); } if (e.key.startsWith('Arrow')) { play(false); t = clamp(t + (e.key === 'ArrowRight' ? 1 : -1) * (e.shiftKey ? 0.5 : 1 / opt.fps), 0, opt.length); seek(t); show(); } if (e.key === 's') zones.style.display = zones.style.display ? '' : 'none'; });
    bar.onpointerdown = (e) => { play(false); const go = (q) => { t = clamp(q.clientX / innerWidth) * opt.length; seek(t); show(); }; go(e); bar.setPointerCapture(e.pointerId); bar.onpointermove = go; bar.onpointerup = () => { bar.onpointermove = null; }; };
    ready.then(() => play(true));
  };
})();
