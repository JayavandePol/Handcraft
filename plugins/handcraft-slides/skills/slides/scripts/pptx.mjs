/*
 * pptx.mjs: writes a PowerPoint file that stays editable. Node 22, no packages.
 *
 * Colours are theme colours and fonts are theme fonts, so the whole deck changes in one place
 * (Design > Variants). Every kind of slide becomes a layout with placeholders, so "New slide"
 * gives the same look. Charts and tables are real ones, with their numbers inside.
 *
 * Measures are CSS pixels on a slide of 1280 × 720. deck.mjs makes the boxes, this file writes them.
 */
import { crc32, deflateRawSync } from 'node:zlib';

const E = (px) => Math.round(px * 9525), P = (px) => Math.round(px * 75); // pixels to EMU, and to hundredths of a point
export const xml = (s) => String(s ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* ---- zip ---- */
export function zip(files) {
  const parts = [], dir = []; let at = 0;
  for (const [name, body] of files) {
    const raw = Buffer.isBuffer(body) ? body : Buffer.from(body, 'utf8'), n = Buffer.from(name, 'utf8'), small = /\.(jpe?g|png|xlsx)$/.test(name) ? raw : deflateRawSync(raw), how = small === raw ? 0 : 8, c = crc32(raw);
    const h = Buffer.alloc(30); h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(0x0800, 6); h.writeUInt16LE(how, 8); h.writeUInt16LE(0x21, 12); h.writeUInt32LE(c, 14); h.writeUInt32LE(small.length, 18); h.writeUInt32LE(raw.length, 22); h.writeUInt16LE(n.length, 26);
    const d = Buffer.alloc(46); d.writeUInt32LE(0x02014b50, 0); d.writeUInt16LE(20, 4); d.writeUInt16LE(20, 6); d.writeUInt16LE(0x0800, 8); d.writeUInt16LE(how, 10); d.writeUInt16LE(0x21, 14); d.writeUInt32LE(c, 16); d.writeUInt32LE(small.length, 20); d.writeUInt32LE(raw.length, 24); d.writeUInt16LE(n.length, 28); d.writeUInt32LE(at, 42);
    parts.push(h, n, small); dir.push(d, n); at += 30 + n.length + small.length;
  }
  const D = Buffer.concat(dir), e = Buffer.alloc(22); e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(files.length, 8); e.writeUInt16LE(files.length, 10); e.writeUInt32LE(D.length, 12); e.writeUInt32LE(at, 16);
  return Buffer.concat([...parts, D, e]);
}
const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', NS = 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"';
const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', rels = (list) => `${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${list.map(([id, type, to]) => `<Relationship Id="${id}" Type="${/^http/.test(type) ? type : `${REL}/${type}`}" Target="${xml(to)}"${type === 'hyperlink' ? ' TargetMode="External"' : ''}/>`).join('')}</Relationships>`;

/* ---- colour: a name from the style is a theme colour, anything else a fixed one ---- */
const SLOT = { ink: 'tx1', paper: 'bg1', ink2: 'tx2', paper2: 'bg2', accent: 'accent1', accent2: 'accent2', accent3: 'accent3', rule: 'accent4', mute: 'accent5', on: 'accent6' };
const hex = (c) => c.replace('#', '').toUpperCase(), col = (c, alpha) => { const a = alpha != null && alpha < 1 ? `<a:alpha val="${Math.round(alpha * 100000)}"/>` : ''; return SLOT[c] ? `<a:schemeClr val="${SLOT[c]}">${a}</a:schemeClr>` : `<a:srgbClr val="${hex(c)}">${a}</a:srgbClr>`; };
const fill = (c, alpha) => (c ? `<a:solidFill>${col(c, alpha)}</a:solidFill>` : '<a:noFill/>');
const line = (c, w = 1, dash, cap) => (c ? `<a:ln w="${E(w)}"${cap ? ` cap="${cap}"` : ''}>${fill(c)}${dash ? '<a:prstDash val="dash"/>' : ''}${cap === 'rnd' ? '<a:round/>' : ''}</a:ln>` : '<a:ln><a:noFill/></a:ln>');

/* ---- text ---- */
const run = (t, o, lang) => {
  const face = o.font === 'head' ? '+mj-lt' : o.font === 'body' || !o.font ? '+mn-lt' : o.font;
  const props = (b) => `lang="${lang}" sz="${P(o.size)}" b="${b ? 1 : 0}"${o.italic ? ' i="1"' : ''}${o.strike ? ' strike="sngStrike"' : ''}${o.ls ? ` spc="${Math.round(o.ls * o.size * 75)}"` : ''} dirty="0"`;
  const inner = (c) => `${fill(c || o.color || 'ink')}<a:latin typeface="${xml(face)}"/><a:cs typeface="${xml(face)}"/>${o.link ? `<a:hlinkClick r:id="${o.link}"/>` : ''}`;
  return String(t).split(/(\*\*[^*]+\*\*|\n)/).filter(Boolean).map((s) => (s === '\n' ? `<a:br><a:rPr ${props(o.bold)}/></a:br>` : s.startsWith('**') ? `<a:r><a:rPr ${props(true)}>${inner(o.strong)}</a:rPr><a:t>${xml(s.slice(2, -2))}</a:t></a:r>` : `<a:r><a:rPr ${props(o.bold)}>${inner()}</a:rPr><a:t>${xml(s)}</a:t></a:r>`)).join('');
};
const para = (t, o, lang, first) => {
  const ind = o.bullet ? Math.round(o.size * (o.bullet === 'num' ? 1.5 : 1.05)) : 0;
  return `<a:p><a:pPr${ind ? ` marL="${E(ind)}" indent="${-E(ind)}"` : ' marL="0" indent="0"'} algn="${{ center: 'ctr', right: 'r' }[o.align] || 'l'}"><a:lnSpc><a:spcPts val="${P(o.size * (o.lh || 1.2))}"/></a:lnSpc><a:spcBef><a:spcPts val="${first ? 0 : P(o.gap || 0)}"/></a:spcBef>${o.bullet ? `<a:buClr>${col(o.bulletColor || 'accent')}</a:buClr>${o.bullet === 'num' ? '<a:buFont typeface="+mj-lt"/><a:buAutoNum type="arabicPeriod"/>' : `<a:buFont typeface="Arial"/><a:buChar char="${o.bullet === true ? '–' : xml(o.bullet)}"/>`}` : '<a:buNone/>'}</a:pPr>${run(t, o, lang)}</a:p>`;
};
const bodyPr = (o) => `<a:bodyPr wrap="${o.nowrap ? 'none' : 'square'}" lIns="0" tIns="0" rIns="0" bIns="0" anchor="${{ middle: 'ctr', bottom: 'b' }[o.anchor] || 't'}"${o.vert ? ` vert="${o.vert}"` : ''}><a:normAutofit/></a:bodyPr>`;
const xfrm = (b, tag = 'a') => `<${tag}:xfrm${b.rotate ? ` rot="${Math.round(b.rotate * 60000)}"` : ''}><a:off x="${E(b.x)}" y="${E(b.y)}"/><a:ext cx="${E(b.w)}" cy="${E(b.h)}"/></${tag}:xfrm>`;

/* ---- a drawn shape, from an absolute path with M L C Z in its own w × h ---- */
const geom = (b) => {
  const out = [], n = (v) => Math.round(v * 100); const t = b.d.match(/[MLCZ]|-?\d*\.?\d+/gi); let i = 0, cmd;
  const pt = () => `<a:pt x="${n(+t[i++])}" y="${n(+t[i++])}"/>`;
  while (i < t.length) { if (/[MLCZ]/i.test(t[i])) cmd = t[i++].toUpperCase(); if (cmd === 'Z') { out.push('<a:close/>'); continue; } if (cmd === 'M') { out.push(`<a:moveTo>${pt()}</a:moveTo>`); cmd = 'L'; } else if (cmd === 'L') out.push(`<a:lnTo>${pt()}</a:lnTo>`); else out.push(`<a:cubicBezTo>${pt()}${pt()}${pt()}</a:cubicBezTo>`); }
  return `<a:custGeom><a:avLst/><a:gdLst/><a:ahLst/><a:cxnLst/><a:rect l="0" t="0" r="r" b="b"/><a:pathLst><a:path w="${n(b.vw || b.w)}" h="${n(b.vh || b.h)}"${b.fill ? '' : ' fill="none"'}>${out.join('')}</a:path></a:pathLst></a:custGeom>`;
};
const preset = (k, r, w, h) => (k === 'rect' && r ? `<a:prstGeom prst="roundRect"><a:avLst><a:gd name="adj" fmla="val ${Math.min(50000, Math.round((r / Math.min(w, h)) * 100000))}"/></a:avLst></a:prstGeom>` : `<a:prstGeom prst="${k === 'oval' ? 'ellipse' : k}"><a:avLst/></a:prstGeom>`);

/* ---- a small workbook, so that a chart can be edited ---- */
function xlsx(head, rows) {
  const A = (i) => String.fromCharCode(65 + i), cell = (v, r, c) => (typeof v === 'number' ? `<c r="${A(c)}${r}"><v>${v}</v></c>` : v == null ? '' : `<c r="${A(c)}${r}" t="inlineStr"><is><t>${xml(v)}</t></is></c>`), all = [head, ...rows];
  return zip([
    ['[Content_Types].xml', `${HEAD}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`],
    ['_rels/.rels', rels([['rId1', 'officeDocument', 'xl/workbook.xml']])],
    ['xl/workbook.xml', `${HEAD}<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${REL}"><sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', rels([['rId1', 'worksheet', 'worksheets/sheet1.xml']])],
    ['xl/worksheets/sheet1.xml', `${HEAD}<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${all.map((r, i) => `<row r="${i + 1}">${r.map((v, c) => cell(v, i + 1, c)).join('')}</row>`).join('')}</sheetData></worksheet>`],
  ]);
}

/* ---- charts ---- */
function chart(c, lang) {
  const n = c.labels.length, S = c.series, flat = c.type === 'bar' || c.type === 'share', A = (i) => String.fromCharCode(66 + i), kind = c.type === 'line' ? 'lineChart' : 'barChart', fmt = c.format || 'General';
  const txt = (size, color, bold) => `<c:txPr><a:bodyPr/><a:lstStyle/><a:p><a:pPr><a:defRPr sz="${P(size)}" b="${bold ? 1 : 0}">${fill(color)}<a:latin typeface="+mn-lt"/></a:defRPr></a:pPr><a:endParaRPr lang="${lang}"/></a:p></c:txPr>`;
  const show = (v) => `<c:showLegendKey val="0"/><c:showVal val="${v ? 1 : 0}"/><c:showCatName val="0"/><c:showSerName val="0"/><c:showPercent val="0"/><c:showBubbleSize val="0"/>`;
  const ser = S.map((s, i) => {
    const main = S.length > 1 ? (c.highlight == null || c.highlight === i ? [c.hot || 'accent', 'ink', 'accent2', 'accent3', 'mute'][c.highlight === i ? 0 : i % 5] : 'mute') : c.highlight == null ? c.hot || 'accent' : 'mute', tone = c.type === 'share' ? [c.hot || 'accent', 'ink', 'accent2', 'accent3', 'mute'][i % 5] : main;
    const cat = `<c:cat><c:strRef><c:f>Sheet1!$A$2:$A$${n + 1}</c:f><c:strCache><c:ptCount val="${n}"/>${c.labels.map((l, k) => `<c:pt idx="${k}"><c:v>${xml(l)}</c:v></c:pt>`).join('')}</c:strCache></c:strRef></c:cat>`;
    const val = `<c:val><c:numRef><c:f>Sheet1!$${A(i)}$2:$${A(i)}$${n + 1}</c:f><c:numCache><c:formatCode>${xml(fmt)}</c:formatCode><c:ptCount val="${n}"/>${s.values.map((v, k) => (v == null ? '' : `<c:pt idx="${k}"><c:v>${v}</c:v></c:pt>`)).join('')}</c:numCache></c:numRef></c:val>`;
    const head = `<c:idx val="${i}"/><c:order val="${i}"/><c:tx><c:strRef><c:f>Sheet1!$${A(i)}$1</c:f><c:strCache><c:ptCount val="1"/><c:pt idx="0"><c:v>${xml(s.name || '')}</c:v></c:pt></c:strCache></c:strRef></c:tx>`;
    if (c.type === 'line') {
      const strong = c.highlight == null || c.highlight === i, last = s.values.length - 1;
      return `<c:ser>${head}<c:spPr>${line(main, strong ? 4.5 : 2.5, false, 'rnd')}</c:spPr><c:marker><c:symbol val="none"/></c:marker><c:dLbls><c:dLbl><c:idx val="${last}"/><c:numFmt formatCode="${xml(fmt)}" sourceLinked="0"/><c:spPr><a:noFill/><a:ln><a:noFill/></a:ln></c:spPr>${txt(c.size, main === 'mute' ? 'ink2' : main, true)}<c:dLblPos val="t"/>${show(true)}</c:dLbl>${show(false)}</c:dLbls>${cat}${val}<c:smooth val="0"/></c:ser>`;
    }
    const dpt = S.length === 1 && c.highlight != null ? [].concat(c.highlight).map((k) => `<c:dPt><c:idx val="${k}"/><c:invertIfNegative val="0"/><c:bubble3D val="0"/><c:spPr>${fill(c.hot || 'accent')}</c:spPr></c:dPt>`).join('') : '';
    return `<c:ser>${head}<c:spPr>${fill(tone)}</c:spPr><c:invertIfNegative val="0"/>${dpt}<c:dLbls><c:numFmt formatCode="${xml(fmt)}" sourceLinked="0"/><c:spPr><a:noFill/><a:ln><a:noFill/></a:ln></c:spPr>${txt(c.size, c.type === 'share' ? (tone === 'mute' || tone === 'accent3' ? 'ink' : tone === 'ink' ? 'paper' : 'on') : 'ink', true)}<c:dLblPos val="${c.type === 'share' ? 'ctr' : 'outEnd'}"/>${show(true)}</c:dLbls>${cat}${val}</c:ser>`;
  }).join('');
  const axes = '<c:axId val="111"/><c:axId val="222"/>', max = Math.max(...S.flatMap((s) => s.values).filter((v) => v != null)), min = Math.min(0, ...S.flatMap((s) => s.values).filter((v) => v != null));
  const body = c.type === 'line' ? `<c:lineChart><c:grouping val="standard"/><c:varyColors val="0"/>${ser}<c:marker val="1"/>${axes}</c:lineChart>` : `<c:barChart><c:barDir val="${flat ? 'bar' : 'col'}"/><c:grouping val="${c.type === 'share' ? 'percentStacked' : 'clustered'}"/><c:varyColors val="0"/>${ser}<c:gapWidth val="${S.length > 1 && c.type !== 'share' ? 60 : 45}"/>${c.type === 'share' ? '<c:overlap val="100"/>' : ''}${axes}</c:barChart>`;
  const scale = c.type === 'share' ? '' : `<c:max val="${(c.top ?? max * 1.12).toPrecision(4) * 1}"/><c:min val="${(c.floor ?? min * 1.25).toPrecision(4) * 1}"/>`;
  return `${HEAD}<c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="${REL}"><c:roundedCorners val="0"/><c:chart><c:autoTitleDeleted val="1"/><c:plotArea><c:layout/>${body}<c:catAx><c:axId val="111"/><c:scaling><c:orientation val="${flat ? 'maxMin' : 'minMax'}"/></c:scaling><c:delete val="${c.type === 'share' && n === 1 ? 1 : 0}"/><c:axPos val="${flat ? 'l' : 'b'}"/><c:numFmt formatCode="General" sourceLinked="0"/><c:majorTickMark val="none"/><c:minorTickMark val="none"/><c:tickLblPos val="low"/><c:spPr>${flat ? '<a:ln><a:noFill/></a:ln>' : line('rule', 1.5)}</c:spPr>${txt(c.size, 'ink')}<c:crossAx val="222"/><c:crosses val="autoZero"/><c:auto val="1"/><c:lblAlgn val="ctr"/><c:lblOffset val="100"/><c:noMultiLvlLbl val="0"/></c:catAx><c:valAx><c:axId val="222"/><c:scaling><c:orientation val="minMax"/>${scale}</c:scaling><c:delete val="1"/><c:axPos val="${flat ? 't' : 'l'}"/><c:numFmt formatCode="${xml(fmt)}" sourceLinked="0"/><c:majorTickMark val="none"/><c:minorTickMark val="none"/><c:tickLblPos val="nextTo"/><c:crossAx val="111"/><c:crosses val="autoZero"/><c:crossBetween val="${c.type === 'line' ? 'midCat' : 'between'}"/></c:valAx><c:spPr><a:noFill/></c:spPr></c:plotArea>${c.legend ? `<c:legend><c:legendPos val="t"/><c:overlay val="0"/>${txt(c.size, 'ink')}</c:legend>` : ''}<c:plotVisOnly val="1"/><c:dispBlanksAs val="gap"/></c:chart><c:spPr><a:noFill/><a:ln><a:noFill/></a:ln></c:spPr><c:txPr><a:bodyPr/><a:lstStyle/><a:p><a:pPr><a:defRPr/></a:pPr><a:endParaRPr lang="${lang}"/></a:p></c:txPr><c:externalData r:id="rId1"><c:autoUpdate val="0"/></c:externalData></c:chartSpace>`;
}

/* ---- the whole file ----
 * deck: { title, author, lang, colors, fonts:{head,body}, slides:[{ kind, bg, notes, boxes }] }
 * box:  { t:'text'|'rect'|'oval'|'path'|'line'|'pic'|'chart'|'table', x,y,w,h, … , ph:'title'|'body', deco:true, name }
 */
export function write(deck) {
  const lang = deck.lang || 'en-GB', files = [], media = new Map(), charts = [], types = [], C = deck.colors;
  const put = (name, body, type) => { files.push([name, body]); if (type) types.push([`/${name}`, type]); }, ctype = (t) => `application/vnd.openxmlformats-officedocument.presentationml.${t}+xml`;
  const image = (buf) => { const k = crc32(buf) + buf.length; if (!media.has(k)) { const ext = buf[0] === 0x89 ? 'png' : 'jpg'; media.set(k, `image${media.size + 1}.${ext}`); files.push([`ppt/media/${media.get(k)}`, buf]); } return `../media/${media.get(k)}`; };

  /* one slide or layout: its shapes, and what they point to */
  const tree = (boxes, layout) => {
    const R = [], ref = (type, to) => { const had = R.find((r) => r[1] === type && r[2] === to); if (had) return had[0]; const id = `rId${R.length + 2}`; R.push([id, type, to]); return id; }; let id = 1; const bodies = { n: 0 };
    const nv = (b, extra = '', ph = '') => { id++; return `<p:cNvPr id="${id}" name="${xml(b.name || `${b.t} ${id}`)}"${b.alt != null ? ` descr="${xml(b.alt)}"` : ''}/>${extra}<p:nvPr>${ph}</p:nvPr>`; };
    const draw = (b) => {
      if (b.t === 'text') {
        const kind = b.ph === 'title' ? '<p:ph type="title"/>' : b.ph === 'body' ? `<p:ph type="body" idx="${10 + bodies.n++}"/>` : '', list = [].concat(b.text), over = (t) => (typeof t === 'object' ? { ...b, ...t } : b), word = (t) => (typeof t === 'object' ? t.text : t);
        const ps = list.map((t, i) => { const o = over(t); return para(word(t), { ...o, link: o.href ? ref('hyperlink', o.href) : null }, lang, !i); }).join('');
        const hint = layout && b.ph ? `<a:lstStyle><a:lvl1pPr marL="0" indent="0" algn="${{ center: 'ctr', right: 'r' }[b.align] || 'l'}"><a:lnSpc><a:spcPts val="${P(b.size * (b.lh || 1.2))}"/></a:lnSpc><a:spcBef><a:spcPts val="${P(b.gap || 0)}"/></a:spcBef><a:buNone/><a:defRPr sz="${P(b.size)}" b="${b.bold ? 1 : 0}"${b.ls ? ` spc="${Math.round(b.ls * b.size * 75)}"` : ''}>${fill(b.color || 'ink')}<a:latin typeface="${b.font === 'head' ? '+mj-lt' : '+mn-lt'}"/></a:defRPr></a:lvl1pPr></a:lstStyle>` : '<a:lstStyle/>';
        const said = layout && b.ph ? `<a:p><a:r><a:rPr lang="${lang}"/><a:t>${b.ph === 'title' ? 'Title' : 'Text'}</a:t></a:r></a:p>` : ps;
        return `<p:sp><p:nvSpPr>${nv(b, `<p:cNvSpPr${kind ? '><a:spLocks noGrp="1"/></p:cNvSpPr>' : ' txBox="1"/>'}`, kind)}</p:nvSpPr><p:spPr>${xfrm(b)}<a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/></p:spPr><p:txBody>${bodyPr(b)}${hint}${said}</p:txBody></p:sp>`;
      }
      if (['rect', 'oval', 'path'].includes(b.t)) return `<p:sp><p:nvSpPr>${nv(b, '<p:cNvSpPr/>')}</p:nvSpPr><p:spPr>${xfrm(b)}${b.t === 'path' ? geom(b) : preset(b.t, b.r, b.w, b.h)}${fill(b.fill, b.alpha)}${line(b.stroke, b.sw, b.dash, b.t === 'path' ? 'rnd' : undefined)}</p:spPr><p:txBody><a:bodyPr rtlCol="0" anchor="ctr"/><a:lstStyle/><a:p><a:endParaRPr lang="${lang}"/></a:p></p:txBody></p:sp>`;
      if (b.t === 'line') { const x = Math.min(b.x, b.x2), y = Math.min(b.y, b.y2), flip = (b.x2 < b.x) !== (b.y2 < b.y) ? ' flipV="1"' : ''; return `<p:cxnSp><p:nvCxnSpPr>${nv(b, '<p:cNvCxnSpPr/>')}</p:nvCxnSpPr><p:spPr><a:xfrm${flip}><a:off x="${E(x)}" y="${E(y)}"/><a:ext cx="${E(Math.abs(b.x2 - b.x))}" cy="${E(Math.abs(b.y2 - b.y))}"/></a:xfrm><a:prstGeom prst="line"><a:avLst/></a:prstGeom>${line(b.stroke || 'rule', b.sw || 1, b.dash)}</p:spPr></p:cxnSp>`; }
      if (b.t === 'pic') { const c = b.crop || [0, 0, 0, 0]; return `<p:pic><p:nvPicPr>${nv({ ...b, alt: b.alt || '' }, '<p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr>')}</p:nvPicPr><p:blipFill><a:blip r:embed="${ref('image', image(b.data))}"/><a:srcRect ${['l', 't', 'r', 'b'].map((k, i) => `${k}="${Math.round(c[i] * 100000)}"`).join(' ')}/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr>${xfrm(b)}${b.d ? geom({ ...b, fill: 1 }) : preset(b.shape || 'rect', b.r, b.w, b.h)}</p:spPr></p:pic>`; }
      if (b.t === 'chart') { charts.push(b); const n = charts.length; return `<p:graphicFrame><p:nvGraphicFramePr>${nv(b, '<p:cNvGraphicFramePr><a:graphicFrameLocks noGrp="1"/></p:cNvGraphicFramePr>')}</p:nvGraphicFramePr>${xfrm(b, 'p')}<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/chart"><c:chart xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" r:id="${ref('chart', `../charts/chart${n}.xml`)}"/></a:graphicData></a:graphic></p:graphicFrame>`; }
      if (b.t === 'table') {
        const cw = b.cols.map((c) => (c / b.cols.reduce((a, c2) => a + c2, 0)) * b.w), rows = b.rows, none = (k) => `<a:${k} w="0"><a:noFill/></a:${k}>`, edge = (c, w) => `<a:lnB w="${E(w)}">${fill(c)}</a:lnB>`;
        return `<p:graphicFrame><p:nvGraphicFramePr>${nv(b, '<p:cNvGraphicFramePr><a:graphicFrameLocks noGrp="1"/></p:cNvGraphicFramePr>')}</p:nvGraphicFramePr>${xfrm(b, 'p')}<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/table"><a:tbl><a:tblPr${b.head ? ' firstRow="1"' : ''}/><a:tblGrid>${cw.map((c) => `<a:gridCol w="${E(c)}"/>`).join('')}</a:tblGrid>${rows.map((r, i) => `<a:tr h="${E(b.h / rows.length)}">${r.map((v, k) => { const head = b.head && !i, hot = b.highlight != null && (b.highlight === i - (b.head ? 1 : 0)), o = { size: head ? b.headSize || b.size : b.size, bold: head || hot || (b.boldFirst && !k), color: head ? b.headColor || 'ink' : 'ink', align: k && b.right !== false ? 'right' : 'left', lh: 1.25 }; return `<a:tc><a:txBody><a:bodyPr/><a:lstStyle/>${para(v, o, lang, true)}</a:txBody><a:tcPr marL="${E(k ? 8 : hot ? 10 : 0)}" marR="${E(hot && k === r.length - 1 ? 10 : 0)}" marT="${E(4)}" marB="${E(4)}" anchor="ctr">${none('lnL')}${none('lnR')}${none('lnT')}${edge(head ? 'ink' : 'rule', head ? 2 : 1)}${hot ? fill(b.hot || 'paper2') : '<a:noFill/>'}</a:tcPr></a:tc>`; }).join('')}</a:tr>`).join('')}</a:tbl></a:graphicData></a:graphic></p:graphicFrame>`;
      }
      throw new Error(`pptx: unknown box "${b.t}"`);
    };
    return { xml: `<p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>${boxes.map(draw).join('')}</p:spTree>`, R };
  };
  const bg = (c) => `<p:bg><p:bgPr>${fill(c || 'paper')}<a:effectLst/></p:bgPr></p:bg>`, W = E(1280), H = E(720);

  /* layouts: one for every kind of slide in the deck, with its fixed drawing and its placeholders */
  const layouts = []; for (const s of deck.slides) { const key = `${s.kind}|${s.bg || 'paper'}|${s.boxes.filter((b) => b.deco).length}|${s.boxes.filter((b) => b.ph).map((b) => b.ph).join()}`; let i = layouts.findIndex((l) => l.key === key); if (i < 0) { i = layouts.length; const same = layouts.filter((l) => l.kind === s.kind).length; layouts.push({ key, kind: s.kind, name: `${s.kind[0].toUpperCase()}${s.kind.slice(1)}${same ? ` ${same + 1}` : ''}`, bg: s.bg, boxes: [...s.boxes.filter((b) => b.deco), ...s.boxes.filter((b) => b.ph)] }); } s.layout = i; }
  layouts.forEach((l, i) => { const t = tree(l.boxes, true); put(`ppt/slideLayouts/slideLayout${i + 1}.xml`, `${HEAD}<p:sldLayout ${NS} preserve="1" userDrawn="1"><p:cSld name="${xml(l.name)}">${bg(l.bg)}${t.xml}</p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>`, ctype('slideLayout')); put(`ppt/slideLayouts/_rels/slideLayout${i + 1}.xml.rels`, rels([['rId1', 'slideMaster', '../slideMasters/slideMaster1.xml'], ...t.R])); });
  deck.slides.forEach((s, i) => {
    const t = tree(s.boxes.filter((b) => !b.deco)), n = i + 1;
    put(`ppt/slides/slide${n}.xml`, `${HEAD}<p:sld ${NS}><p:cSld>${bg(s.bg)}${t.xml}</p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>`, ctype('slide'));
    put(`ppt/slides/_rels/slide${n}.xml.rels`, rels([['rId1', 'slideLayout', `../slideLayouts/slideLayout${s.layout + 1}.xml`], ...t.R, ...(s.notes ? [['rIdN', 'notesSlide', `../notesSlides/notesSlide${n}.xml`]] : [])]));
    if (s.notes) {
      const ps = String(s.notes).split('\n').map((x) => `<a:p><a:r><a:rPr lang="${lang}" dirty="0"/><a:t>${xml(x)}</a:t></a:r></a:p>`).join('');
      put(`ppt/notesSlides/notesSlide${n}.xml`, `${HEAD}<p:notes ${NS}><p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/><p:sp><p:nvSpPr><p:cNvPr id="2" name="Slide"/><p:cNvSpPr><a:spLocks noGrp="1" noRot="1" noChangeAspect="1"/></p:cNvSpPr><p:nvPr><p:ph type="sldImg"/></p:nvPr></p:nvSpPr><p:spPr/></p:sp><p:sp><p:nvSpPr><p:cNvPr id="3" name="Notes"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph type="body" idx="1"/></p:nvPr></p:nvSpPr><p:spPr/><p:txBody><a:bodyPr/><a:lstStyle/>${ps}</p:txBody></p:sp></p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:notes>`, ctype('notesSlide'));
      put(`ppt/notesSlides/_rels/notesSlide${n}.xml.rels`, rels([['rId1', 'notesMaster', '../notesMasters/notesMaster1.xml'], ['rId2', 'slide', `../slides/slide${n}.xml`]]));
    }
  });
  charts.forEach((c, i) => {
    put(`ppt/charts/chart${i + 1}.xml`, chart(c, lang), 'application/vnd.openxmlformats-officedocument.drawingml.chart+xml'); put(`ppt/charts/_rels/chart${i + 1}.xml.rels`, rels([['rId1', 'package', `../embeddings/data${i + 1}.xlsx`]]));
    files.push([`ppt/embeddings/data${i + 1}.xlsx`, xlsx(['', ...c.series.map((s) => s.name || '')], c.labels.map((l, k) => [l, ...c.series.map((s) => s.values[k])]))]);
  });

  /* theme, master, notes master */
  const clr = (tag, c) => `<a:${tag}><a:srgbClr val="${hex(c)}"/></a:${tag}>`, theme = (name) => `${HEAD}<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="${xml(name)}"><a:themeElements><a:clrScheme name="${xml(name)}">${clr('dk1', C.ink)}${clr('lt1', C.paper)}${clr('dk2', C.ink2)}${clr('lt2', C.paper2)}${clr('accent1', C.accent)}${clr('accent2', C.accent2 || C.accent)}${clr('accent3', C.accent3 || C.mute || C.rule)}${clr('accent4', C.rule)}${clr('accent5', C.mute || C.rule)}${clr('accent6', C.on || C.paper)}${clr('hlink', C.link || C.accent)}${clr('folHlink', C.ink2)}</a:clrScheme><a:fontScheme name="${xml(name)}"><a:majorFont><a:latin typeface="${xml(deck.fonts.head)}"/><a:ea typeface=""/><a:cs typeface=""/></a:majorFont><a:minorFont><a:latin typeface="${xml(deck.fonts.body)}"/><a:ea typeface=""/><a:cs typeface=""/></a:minorFont></a:fontScheme><a:fmtScheme name="Office"><a:fillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:fillStyleLst><a:lnStyleLst>${[6350, 12700, 19050].map((w) => `<a:ln w="${w}"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln>`).join('')}</a:lnStyleLst><a:effectStyleLst>${'<a:effectStyle><a:effectLst/></a:effectStyle>'.repeat(3)}</a:effectStyleLst><a:bgFillStyleLst>${'<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>'.repeat(3)}</a:bgFillStyleLst></a:fmtScheme></a:themeElements></a:theme>`;
  const map = '<p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/>', lvl = (size, face) => Array.from({ length: 9 }, (_, i) => `<a:lvl${i + 1}pPr marL="${i * 228600}" indent="0" algn="l"><a:buNone/><a:defRPr sz="${size}">${fill('ink')}<a:latin typeface="${face}"/></a:defRPr></a:lvl${i + 1}pPr>`).join('');
  const hold = (id, type, name, idx, box) => `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="${name}"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph type="${type}"${idx ? ` idx="${idx}"` : ''}/></p:nvPr></p:nvSpPr><p:spPr>${xfrm(box)}<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>${type === 'sldImg' ? '' : `<p:txBody><a:bodyPr lIns="0" tIns="0" rIns="0" bIns="0"><a:normAutofit/></a:bodyPr><a:lstStyle/><a:p><a:r><a:rPr lang="${lang}"/><a:t>${name}</a:t></a:r></a:p></p:txBody>`}</p:sp>`;
  const group = '<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/>';
  put('ppt/slideMasters/slideMaster1.xml', `${HEAD}<p:sldMaster ${NS}><p:cSld>${bg('paper')}<p:spTree>${group}${hold(2, 'title', 'Title', 0, { x: 64, y: 56, w: 1152, h: 120 })}${hold(3, 'body', 'Text', 1, { x: 64, y: 200, w: 1152, h: 440 })}</p:spTree></p:cSld>${map}<p:sldLayoutIdLst>${layouts.map((_, i) => `<p:sldLayoutId id="${2147483649 + i}" r:id="rId${i + 1}"/>`).join('')}</p:sldLayoutIdLst><p:txStyles><p:titleStyle>${lvl(3600, '+mj-lt')}</p:titleStyle><p:bodyStyle>${lvl(2000, '+mn-lt')}</p:bodyStyle><p:otherStyle>${lvl(1800, '+mn-lt')}</p:otherStyle></p:txStyles></p:sldMaster>`, ctype('slideMaster'));
  put('ppt/slideMasters/_rels/slideMaster1.xml.rels', rels([...layouts.map((_, i) => [`rId${i + 1}`, 'slideLayout', `../slideLayouts/slideLayout${i + 1}.xml`]), [`rId${layouts.length + 1}`, 'theme', '../theme/theme1.xml']]));
  const T = 'application/vnd.openxmlformats-officedocument.theme+xml'; put('ppt/theme/theme1.xml', theme(deck.style || 'Handcraft'), T); put('ppt/theme/theme2.xml', theme('Notes'), T);
  put('ppt/notesMasters/notesMaster1.xml', `${HEAD}<p:notesMaster ${NS}><p:cSld><p:bg><p:bgPr><a:solidFill><a:srgbClr val="FFFFFF"/></a:solidFill><a:effectLst/></p:bgPr></p:bg><p:spTree>${group}${hold(2, 'sldImg', 'Slide', 0, { x: 72, y: 90, w: 576, h: 324 })}${hold(3, 'body', 'Notes', 1, { x: 72, y: 450, w: 576, h: 420 })}</p:spTree></p:cSld>${map}<p:notesStyle><a:lvl1pPr marL="0" algn="l"><a:spcBef><a:spcPts val="600"/></a:spcBef><a:defRPr sz="1400"><a:solidFill><a:srgbClr val="000000"/></a:solidFill><a:latin typeface="Arial"/></a:defRPr></a:lvl1pPr></p:notesStyle></p:notesMaster>`, ctype('notesMaster'));
  put('ppt/notesMasters/_rels/notesMaster1.xml.rels', rels([['rId1', 'theme', '../theme/theme2.xml']]));
  const n = deck.slides.length;
  put('ppt/presentation.xml', `${HEAD}<p:presentation ${NS} saveSubsetFonts="1"><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:notesMasterIdLst><p:notesMasterId r:id="rId2"/></p:notesMasterIdLst><p:sldIdLst>${deck.slides.map((_, i) => `<p:sldId id="${256 + i}" r:id="rId${i + 10}"/>`).join('')}</p:sldIdLst><p:sldSz cx="${W}" cy="${H}"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>`, ctype('presentation.main'));
  put('ppt/_rels/presentation.xml.rels', rels([['rId1', 'slideMaster', 'slideMasters/slideMaster1.xml'], ['rId2', 'notesMaster', 'notesMasters/notesMaster1.xml'], ['rId3', 'presProps', 'presProps.xml'], ['rId4', 'viewProps', 'viewProps.xml'], ['rId5', 'theme', 'theme/theme1.xml'], ['rId6', 'tableStyles', 'tableStyles.xml'], ...deck.slides.map((_, i) => [`rId${i + 10}`, 'slide', `slides/slide${i + 1}.xml`])]));
  put('ppt/presProps.xml', `${HEAD}<p:presentationPr ${NS}/>`, ctype('presProps')); put('ppt/viewProps.xml', `${HEAD}<p:viewPr ${NS}/>`, ctype('viewProps')); put('ppt/tableStyles.xml', `${HEAD}<a:tblStyleLst xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" def="{5C22544A-7EE6-4342-B048-85BDC9FD1C3A}"/>`, ctype('tableStyles'));
  const now = new Date().toISOString().slice(0, 19) + 'Z';
  put('docProps/core.xml', `${HEAD}<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${xml(deck.title)}</dc:title><dc:creator>${xml(deck.author || '')}</dc:creator><dc:language>${lang}</dc:language><dcterms:created xsi:type="dcterms:W3CDTF">${now}</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">${now}</dcterms:modified></cp:coreProperties>`, 'application/vnd.openxmlformats-package.core-properties+xml');
  put('docProps/app.xml', `${HEAD}<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"><Slides>${n}</Slides></Properties>`, 'application/vnd.openxmlformats-officedocument.extended-properties+xml');
  files.unshift(['_rels/.rels', rels([['rId1', 'officeDocument', 'ppt/presentation.xml'], ['rId2', 'http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties', 'docProps/core.xml'], ['rId3', 'extended-properties', 'docProps/app.xml']])]);
  files.unshift(['[Content_Types].xml', `${HEAD}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpg" ContentType="image/jpeg"/><Default Extension="png" ContentType="image/png"/><Default Extension="xlsx" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"/>${types.map(([p, t]) => `<Override PartName="${p}" ContentType="${t}"/>`).join('')}</Types>`]);
  return zip(files);
}
