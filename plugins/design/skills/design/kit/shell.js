/*
 * shell.js: behaviour for shell.css. Import it once; it listens on the document,
 * so sidebars, groups and menus drawn later work too.
 *
 *   <div class="shell" data-shell="tasks">           remembers its rail under this name
 *   <button class="shell-fold" data-shell-fold aria-controls="side">     sidebar to rail and back
 *   <button class="shell-menu" data-shell-open aria-controls="side">     phones: open the drawer
 *   <button data-shell-group aria-controls="list" aria-expanded="true">  a group that folds
 *   <button data-shell-menu aria-controls="pop">  +  <div class="shell-pop" id="pop" hidden>
 *
 * Menus: arrow keys move, Escape closes and returns focus, a click outside closes.
 * Items with [data-keep] leave their menu open. Events: "shell:fold" and "shell:menu" on the shell.
 * On phones, links in the sidebar and buttons with [data-shell-go] close the drawer; filters stay.
 * The shell sets data-open and data-collapsed on itself: give your own hooks other names.
 */
const phone = () => matchMedia('(max-width: 900px)').matches;
const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } } };
const focusables = (el) => [...el.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex="0"]')].filter((x) => !x.closest('[hidden]') && x.getClientRects().length);
let tip, openPop, opener;

function setFold(shell, folded, save = true) {
  shell.toggleAttribute('data-collapsed', folded);
  shell.querySelectorAll('[data-shell-fold]').forEach((b) => {
    b.setAttribute('aria-expanded', String(!folded));
    const l = b.querySelector('.sr-only'); if (l) l.textContent = folded ? 'Show the sidebar labels' : 'Fold the sidebar to icons';
  });
  if (save && shell.dataset.shell) store.set(`shell:${shell.dataset.shell}`, folded ? '1' : '0');
  hideTip(); shell.dispatchEvent(new CustomEvent('shell:fold', { detail: { folded } }));
}
function setOpen(shell, open) {
  const work = shell.querySelector('.shell-work'), scrim = shell.querySelector('.shell-scrim'), side = shell.querySelector('.shell-side');
  shell.toggleAttribute('data-open', open);
  if (scrim) scrim.hidden = !open;
  if (work) work.inert = open;
  shell.querySelectorAll('[data-shell-open]').forEach((b) => b.setAttribute('aria-expanded', String(open)));
  if (open) focusables(side)[0]?.focus(); else shell.querySelector('[data-shell-open]')?.focus();
}
function showTip(item) {
  const shell = item.closest('.shell');
  if (!shell?.hasAttribute('data-collapsed') || phone() || !item.closest('.shell-side')) return;
  const label = item.querySelector('.shell-lbl')?.textContent.trim(); if (!label) return;
  const count = item.querySelector('.shell-count')?.textContent.trim();
  tip ||= Object.assign(document.createElement('div'), { className: 'shell-tip' });
  tip.setAttribute('aria-hidden', 'true'); tip.textContent = count ? `${label} · ${count}` : label;
  document.body.append(tip);
  const r = item.getBoundingClientRect();
  tip.style.left = `${r.right + 10}px`; tip.style.top = `${r.top + r.height / 2 - tip.offsetHeight / 2}px`;
}
function hideTip() { tip?.remove(); }

function place(pop, btn) {
  const r = btn.getBoundingClientRect(), rail = btn.closest('.shell[data-collapsed] .shell-side') && !phone();
  pop.style.visibility = 'hidden'; pop.hidden = false;
  const w = pop.offsetWidth, h = pop.offsetHeight;
  let x = rail ? btn.closest('.shell-side').getBoundingClientRect().right + 8 : r.left, y = rail ? r.top : r.bottom + 6;
  x = Math.max(12, Math.min(x, innerWidth - w - 12)); y = Math.max(12, Math.min(y, innerHeight - h - 12));
  Object.assign(pop.style, { left: `${x}px`, top: `${y}px`, visibility: '' });
}
function openMenu(btn) {
  closeMenu(false);
  const pop = document.getElementById(btn.getAttribute('aria-controls')); if (!pop) return;
  openPop = pop; opener = btn; btn.setAttribute('aria-expanded', 'true'); hideTip(); place(pop, btn);
  (pop.querySelector('[aria-current="true"], [aria-checked="true"], [aria-selected="true"]') || focusables(pop)[0])?.focus();
  btn.closest('.shell')?.dispatchEvent(new CustomEvent('shell:menu', { detail: { open: true, id: pop.id } }));
}
export function closeMenu(refocus = true) {
  if (!openPop) return;
  openPop.hidden = true; opener?.setAttribute('aria-expanded', 'false');
  if (refocus) opener?.focus();
  openPop = opener = null;
}

export function shell(root = document) {
  root.querySelectorAll('.shell[data-shell]').forEach((s) => { if (!phone()) setFold(s, store.get(`shell:${s.dataset.shell}`) === '1' || (store.get(`shell:${s.dataset.shell}`) == null && s.hasAttribute('data-collapsed')), false); });
}

document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-shell-fold], [data-shell-open], [data-shell-close], [data-shell-group], [data-shell-menu]');
  const s = e.target.closest('.shell');
  if (openPop && !e.target.closest('.shell-pop') && t !== opener) closeMenu(false);
  if (openPop && e.target.closest('.shell-pop') && e.target.closest('a, button') && !e.target.closest('[data-keep]')) { const keep = opener; closeMenu(false); keep?.focus(); }
  if (!t) { if (s?.hasAttribute('data-open') && e.target.closest('.shell-side a[href], .shell-side [data-shell-go]')) setOpen(s, false); return; }
  if (t.hasAttribute('data-shell-fold')) setFold(s, !s.hasAttribute('data-collapsed'));
  else if (t.hasAttribute('data-shell-open')) setOpen(s, true);
  else if (t.hasAttribute('data-shell-close')) setOpen(s, false);
  else if (t.hasAttribute('data-shell-group')) { const open = t.getAttribute('aria-expanded') !== 'true', list = document.getElementById(t.getAttribute('aria-controls')); t.setAttribute('aria-expanded', String(open)); if (list) list.hidden = !open; }
  else if (t.hasAttribute('data-shell-menu')) { if (opener === t) closeMenu(); else openMenu(t); }
});
document.addEventListener('keydown', (e) => {
  if (openPop) {
    const list = focusables(openPop), i = list.indexOf(document.activeElement);
    if (e.key === 'Escape') { e.preventDefault(); closeMenu(); return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); list[(i + (e.key === 'ArrowDown' ? 1 : -1) + list.length) % list.length]?.focus(); return; }
    if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); list[e.key === 'Home' ? 0 : list.length - 1]?.focus(); return; }
    if (e.key === 'Tab') { closeMenu(false); return; }
  }
  const s = document.querySelector('.shell[data-open]');
  if (s && e.key === 'Escape') { setOpen(s, false); return; }
  if (s && e.key === 'Tab') { const l = focusables(s.querySelector('.shell-side')); if (!l.length) return; if (e.shiftKey && document.activeElement === l[0]) { e.preventDefault(); l[l.length - 1].focus(); } else if (!e.shiftKey && document.activeElement === l[l.length - 1]) { e.preventDefault(); l[0].focus(); } }
});
document.addEventListener('pointerover', (e) => { const it = e.target.closest('.shell-item'); if (it) showTip(it); });
document.addEventListener('pointerout', (e) => { if (e.target.closest('.shell-item') && !e.relatedTarget?.closest?.('.shell-item')) hideTip(); });
document.addEventListener('focusin', (e) => { const it = e.target.closest('.shell-item'); if (it && it.matches(':focus-visible')) showTip(it); else hideTip(); });
document.addEventListener('scroll', hideTip, true);
addEventListener('resize', () => { hideTip(); closeMenu(false); document.querySelectorAll('.shell[data-open]').forEach((s) => { if (!phone()) setOpen(s, false); }); });

shell();
