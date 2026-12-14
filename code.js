// DG SEO page builder - run from Figma desktop: Plugins > Development > Import plugin from manifest
// Works only in the "Admin Delivery Guru" file; builds the SEO & Tracking (Page SEO) screen on the Add On page.
if (!figma.createAutoLayout) {
  figma.createAutoLayout = (dir = 'HORIZONTAL', props) => {
    if (typeof dir === 'object') { props = dir; dir = 'HORIZONTAL'; }
    const f = figma.createFrame(); f.layoutMode = dir; f.primaryAxisSizingMode = 'AUTO'; f.counterAxisSizingMode = 'AUTO';
    if (props) Object.assign(f, props); return f;
  };
}
(async () => {
  try {
    const res = await (async () => {
// Builds the "SEO & Tracking – Page SEO" screen on the Add On page of Admin Delivery Guru,
// reusing the file's own components (sidebar, body header, T - Button, Data Head/Body, Switch).
const R = { errors: [], notes: [] };
const page = await figma.getNodeByIdAsync("14318:27431");
await figma.setCurrentPageAsync(page);

const hex = h => { h = h.replace('#', ''); return { r: parseInt(h.slice(0, 2), 16) / 255, g: parseInt(h.slice(2, 4), 16) / 255, b: parseInt(h.slice(4, 6), 16) / 255 }; };
const S = (h, o) => { const p = { type: 'SOLID', color: hex(h) }; if (o != null) p.opacity = o; return p; };
const clone = x => JSON.parse(JSON.stringify(x));
const VID = { orange: 'VariableID:10270:17232', white: 'VariableID:10270:17246', border: 'VariableID:10270:17264', black: 'VariableID:10270:17247' };
const VV = {};
for (const [k, id] of Object.entries(VID)) { try { VV[k] = await figma.variables.getVariableByIdAsync(id); } catch (e) { R.errors.push('var ' + k); } }
const P = (k, h) => { const base = { type: 'SOLID', color: hex(h) }; return VV[k] ? figma.variables.setBoundVariableForPaint(base, 'color', VV[k]) : base; };

// fonts and text styles
const BASEF = [{ family: 'SF Pro Text', style: 'Regular' }, { family: 'SF Pro Text', style: 'Medium' }, { family: 'SF Pro Text', style: 'Semibold' }, { family: 'Inter', style: 'Regular' }];
for (const f of BASEF) { try { await figma.loadFontAsync(f); } catch (e) { R.errors.push('font ' + f.family + ' ' + f.style); } }
const TSID = { strong: 'S:eb80b6da43e67f79fd2584fb8c60ba0cecda8b57,', lgMed: 'S:3685f1955fa657a9258879cb5e4878f80022c45b,', base: 'S:c9f3ddb59c18cf993e6c2a9f660ec138f82296cc,', sm: 'S:49bb948a7751569b29452d83f37ebd766cf91a62,26438:1402', baseMed: 'S:a451754bbe3154fc4bee265f5ffb553fa90112f9,' };
const TS = {};
for (const [k, id] of Object.entries(TSID)) { try { const s = await figma.getStyleByIdAsync(id); if (s && s.type === 'TEXT') { await figma.loadFontAsync(s.fontName); TS[k] = s; } } catch (e) { R.errors.push('style ' + k); } }
const FS = { strong: [14, 'Semibold'], lgMed: [16, 'Medium'], base: [14, 'Regular'], sm: [12, 'Regular'], baseMed: [14, 'Medium'] };
let MONO = null;
try { const av = await figma.listAvailableFontsAsync(); for (const fam of ['SF Mono', 'Roboto Mono', 'Menlo', 'JetBrains Mono', 'Courier New']) { const f = av.find(a => a.fontName.family === fam && a.fontName.style === 'Regular'); if (f) { MONO = f.fontName; break; } } if (MONO) await figma.loadFontAsync(MONO); } catch (e) { R.errors.push('mono'); }

async function tx(s, st, color, o = {}) {
  const t = figma.createText();
  t.fontName = { family: 'SF Pro Text', style: (FS[st] || [14, 'Regular'])[1] };
  if (st && TS[st]) await t.setTextStyleIdAsync(TS[st].id); else t.fontSize = (FS[st] || [14])[0];
  t.characters = s;
  if (o.fs) t.fontSize = o.fs;
  if (o.mono && MONO) { t.fontName = MONO; t.fontSize = 12; t.lineHeight = { unit: 'PIXELS', value: 19 }; }
  t.fills = [typeof color === 'string' ? S(color) : color];
  if (o.name) t.name = o.name;
  return t;
}
function AL(dir, o = {}) {
  const f = figma.createAutoLayout(dir); f.fills = [];
  const { p, gap, ...rest } = o;
  if (p != null) { const a = Array.isArray(p) ? (p.length === 2 ? [p[0], p[1], p[0], p[1]] : p) : [p, p, p, p]; f.paddingTop = a[0]; f.paddingRight = a[1]; f.paddingBottom = a[2]; f.paddingLeft = a[3]; }
  if (gap != null) f.itemSpacing = gap;
  Object.assign(f, rest);
  return f;
}
const add = (par, ch, fill) => { par.appendChild(ch); if (fill) ch.layoutSizingHorizontal = 'FILL'; return ch; };
const addT = (par, t) => { par.appendChild(t); t.textAutoResize = 'HEIGHT'; t.layoutSizingHorizontal = 'FILL'; return t; };
function spacer(par) { const s = figma.createFrame(); s.name = 'Spacer'; s.fills = []; par.appendChild(s); s.resize(1, 1); s.layoutSizingHorizontal = 'FILL'; return s; }
function bottomLine(f, h = 'F0F0F0', w = 1) { f.strokes = [S(h)]; f.strokeTopWeight = 0; f.strokeLeftWeight = 0; f.strokeRightWeight = 0; f.strokeBottomWeight = w; }
async function setOf(i) { try { const mc = await i.getMainComponentAsync(); return mc ? (mc.parent && mc.parent.type === 'COMPONENT_SET' ? mc.parent.name : mc.name) : ''; } catch (e) { return ''; } }
async function insts(node, name) { const out = []; for (const i of node.findAllWithCriteria({ types: ['INSTANCE'] })) if ((await setOf(i)) === name) out.push(i); return out; }
async function setTxt(t, s) { if (t.fontName !== figma.mixed) await figma.loadFontAsync(t.fontName); else for (const seg of t.getStyledTextSegments(['fontName'])) await figma.loadFontAsync(seg.fontName); t.characters = s; }
function svg(path, color, size) { const n = figma.createNodeFromSvg(`<svg width="24" height="24" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="${path}" fill="${color}"/></svg>`); n.resize(size, size); n.fills = []; return n; }

// ---------- place a section to the right of everything ----------
let maxX = -Infinity; for (const c of page.children) maxX = Math.max(maxX, c.x + c.width);
const section = figma.createSection(); section.name = 'SEO & Tracking'; section.x = Math.round(maxX + 400); section.y = 314;
const created = [section.id];
try {
  const src = await figma.getNodeByIdAsync('14580:33243');
  const fr = src.clone(); section.appendChild(fr); fr.x = 100; fr.y = 100; fr.name = '1 - SEO & Tracking (Page SEO)';
  created.push(fr.id);

  // ---------- sidebar: collapse Add On, expand Marketing with its three pages ----------
  try {
    const subs = await insts(fr, 'Sub Menu Item');
    let exp = subs[0] && subs[0].parent; while (exp && !(exp.type === 'FRAME' && exp.name === 'Menu')) exp = exp.parent;
    let mk = null;
    for (const row of await insts(fr, 'Menu')) { const sd = (await insts(row, 'T - Side Menu List'))[0]; if (sd && sd.componentProperties['Text#14065:5'] && sd.componentProperties['Text#14065:5'].value === 'Marketing') { mk = row; break; } }
    const head = exp && exp.findAllWithCriteria({ types: ['INSTANCE'] }).find(i => 'Text#14065:5' in i.componentProperties);
    const camp = mk && (await insts(mk, 'campaign'))[0], play = head && (await insts(head, 'playlist_add'))[0];
    const campC = camp && await camp.getMainComponentAsync(), playC = play && await play.getMainComponentAsync();
    if (exp && mk && head) {
      const core = exp.parent, sys = mk.parent;
      if (core.layoutMode !== 'NONE' && sys.layoutMode !== 'NONE') {
        const ad = mk.clone(); core.insertChild(core.children.indexOf(exp), ad);
        const adSide = (await insts(ad, 'T - Side Menu List'))[0];
        adSide.setProperties(Object.assign({ 'Text#14065:5': 'Add On' }, playC ? { 'Instance#14065:16': playC.id } : {}));
        sys.insertChild(sys.children.indexOf(mk), exp); mk.remove();
      } else { R.notes.push('sidebar lists are not auto-layout; renamed in place'); }
      head.setProperties(Object.assign({ 'Text#14065:5': 'Marketing' }, campC ? { 'Instance#14065:16': campC.id } : {}));
      const labels = ['Customer Report', 'Email Templates', 'SEO & Tracking'];
      subs.forEach((s, i) => { if (i >= labels.length) { s.remove(); return; } s.setProperties({ Type: i === 2 ? 'Selected' : 'Default' }); s.setProperties({ 'Text#14065:10': labels[i], 'Text2#14065:13': labels[i] }); });
      if (exp.layoutMode !== 'NONE') exp.layoutSizingVertical = 'HUG';
    } else R.errors.push('sidebar parts not found ' + !!exp + !!mk + !!head);
  } catch (e) { R.errors.push('sidebar: ' + e.message); }

  // ---------- body header ----------
  try {
    const hdr = (await insts(fr, 'Title/T - Body Header'))[0];
    const ttl = (await insts(fr, 'Title'))[0];
    ttl.setProperties({ 'Title - 1#9613:0': 'Marketing', 'Title - 2#9613:8': 'SEO & Tracking' });
    const hb = await insts(hdr, 'T - Button');
    if (hb[0]) hb[0].setProperties({ 'Name#14040:109': 'Discard changes' });
    if (hb[1]) hb[1].setProperties({ 'Name#14040:109': 'Save changes' });
  } catch (e) { R.errors.push('header: ' + e.message); }

  // ---------- replace the content ----------
  const cc = fr.findOne(n => n.type === 'FRAME' && n.name === 'Content Container');
  const tables = cc.children.filter(n => n.name === 'Common Table');
  const tpl = tables[0].findOne(n => n.type === 'FRAME' && n.name === 'Frame 1618875370') || tables[0].children[0];
  const CARD = { fills: clone(tpl.fills), strokes: clone(tpl.strokes), sw: typeof tpl.strokeWeight === 'number' ? tpl.strokeWeight : 1, r: typeof tpl.cornerRadius === 'number' ? tpl.cornerRadius : 8 };
  tables.forEach(t => t.remove());
  const card = (name, dir = 'VERTICAL', o = {}) => { const c = AL(dir, Object.assign({ name }, o)); c.fills = clone(CARD.fills); c.strokes = clone(CARD.strokes); c.strokeWeight = CARD.sw; c.cornerRadius = CARD.r; c.clipsContent = true; return c; };

  const body = AL('VERTICAL', { name: 'SEO content', p: [22, 24, 24, 24], gap: 16 });
  if (cc.layoutMode !== 'NONE') add(cc, body, true);
  else { cc.appendChild(body); body.x = 0; body.y = 148; body.resize(cc.width, 100); body.layoutSizingVertical = 'HUG'; }

  const btnSet = await figma.getNodeByIdAsync('14040:11393');
  const bv = n => btnSet.children.find(c => c.name === n) || btnSet.defaultVariant;
  const btn = (label, variant) => { const b = bv(variant).createInstance(); try { b.setProperties({ 'Name#14040:109': label, 'Left Icon#14040:91': false, 'Right Icon#14040:97': false }); } catch (e) { R.errors.push('btn ' + label + ': ' + e.message); } return b; };
  const headSet = await figma.getNodeByIdAsync('14056:11224');
  const bodySet = await figma.getNodeByIdAsync('14056:11257');
  async function headLbl(text, type) {
    const h = (headSet.children.find(c => c.name === 'Head Type=' + type) || headSet.defaultVariant).createInstance();
    const tt = h.findAll(n => n.type === 'TEXT').filter(t => !/^\s*\*\s*$/.test(t.characters) && !/optional/i.test(t.characters));
    if (tt[0]) await setTxt(tt[0], text);
    return h;
  }
  function inp(val, dropdown) {
    const b = (bodySet.children.find(c => c.name === 'Property 1=Filled') || bodySet.defaultVariant).createInstance();
    try { b.setProperties({ 'Text#14056:59': val, 'Dropdown#14056:55': !!dropdown, 'Count#14056:47': false, 'Suffix#14056:51': false, 'Prefix#14056:63': false, 'Left Icon#14056:67': false, 'Tag#14056:71': false }); } catch (e) { R.errors.push('input: ' + e.message); }
    return b;
  }

  // card 1: restaurant bar
  const pick = card('Restaurant bar', 'HORIZONTAL', { p: 20, gap: 16, counterAxisAlignItems: 'MAX' }); add(body, pick, true);
  pick.appendChild(btn('All restaurants', 'Primary=Secondary'));
  const rf = AL('VERTICAL', { name: 'Restaurant', gap: 8 }); pick.appendChild(rf);
  rf.appendChild(await headLbl('Restaurant', 'Default'));
  const rIn = add(rf, inp('Chilli Cottage', true)); rIn.layoutSizingHorizontal = 'FIXED'; rIn.resize(340, rIn.height);
  spacer(pick);
  const kp = AL('HORIZONTAL', { name: 'KPIs', gap: 28 }); pick.appendChild(kp);
  for (const [l, v, w] of [['Pages ready', '2 of 5'], ['Active tracking', '3'], ['To check', '2', 1]]) { const k = AL('VERTICAL', { gap: 2 }); kp.appendChild(k); k.appendChild(await tx(l, 'sm', '8C8C8C')); k.appendChild(await tx(v, 'lgMed', w ? 'B98A0B' : '262626', { fs: 20 })); }

  // card 2: tabs + page SEO panel
  const main = card('Page SEO', 'VERTICAL', { gap: 0 }); add(body, main, true);
  const tabs = AL('HORIZONTAL', { name: 'Tabs', p: [0, 20, 0, 20], gap: 8 }); add(main, tabs, true); bottomLine(tabs);
  for (const [l, n, on] of [['Page SEO', '2/5', 1], ['Tracking scripts', '3', 0]]) {
    const t = AL('HORIZONTAL', { name: 'Tab / ' + l, p: [14, 12, 12, 12], gap: 8, counterAxisAlignItems: 'CENTER' }); tabs.appendChild(t);
    t.appendChild(await tx(l, on ? 'baseMed' : 'base', on ? P('orange', 'F47822') : S('595959')));
    const pill = AL('HORIZONTAL', { p: [1, 7, 1, 7], cornerRadius: 10 }); pill.fills = [S(on ? 'FEF1E7' : 'F0F0F0')]; t.appendChild(pill);
    pill.appendChild(await tx(n, 'sm', on ? P('orange', 'F47822') : S('595959')));
    if (on) { t.strokes = [P('orange', 'F47822')]; t.strokeTopWeight = 0; t.strokeLeftWeight = 0; t.strokeRightWeight = 0; t.strokeBottomWeight = 2; }
  }
  const panel = AL('VERTICAL', { name: 'Panel', p: 20, gap: 16 }); add(main, panel, true);

  // page card component (built once, placed five times)
  const pc = figma.createComponent(); pc.name = 'SEO / Page card';
  pc.layoutMode = 'VERTICAL'; pc.primaryAxisSizingMode = 'AUTO'; pc.counterAxisSizingMode = 'FIXED'; pc.resize(200, 70);
  pc.paddingTop = 10; pc.paddingBottom = 10; pc.paddingLeft = 12; pc.paddingRight = 12; pc.itemSpacing = 4;
  pc.fills = [P('white', 'FFFFFF')]; pc.strokes = [P('border', 'E5E5E5')]; pc.strokeWeight = 1; pc.cornerRadius = 8;
  const pN = await tx('Home page', 'strong', '262626', { name: 'Page' }); const pP = await tx('/', 'sm', '8C8C8C', { name: 'Path' });
  const pS = AL('HORIZONTAL', { name: 'Status', gap: 6, counterAxisAlignItems: 'CENTER' });
  const dot = figma.createEllipse(); dot.name = 'Dot'; dot.resize(8, 8); dot.fills = [S('0B8A24')];
  const pSt = await tx('Ready', 'sm', '0B8A24', { name: 'Status text' }); pS.appendChild(dot); pS.appendChild(pSt);
  pc.appendChild(pN); pc.appendChild(pP); pc.appendChild(pS);
  const kN = pc.addComponentProperty('Page', 'TEXT', 'Home page'), kP = pc.addComponentProperty('Path', 'TEXT', '/'), kS = pc.addComponentProperty('Status', 'TEXT', 'Ready');
  pN.componentPropertyReferences = { characters: kN }; pP.componentPropertyReferences = { characters: kP }; pSt.componentPropertyReferences = { characters: kS };
  section.appendChild(pc); pc.x = fr.x + 1540; pc.y = fr.y; created.push(pc.id);
  const SC = { ok: '0B8A24', warn: 'A7790A', err: 'D92D20', none: '8C8C8C' };
  const cards = AL('HORIZONTAL', { name: 'Pages', gap: 10 }); add(panel, cards, true);
  [['Home page', '/', 'Ready', 'ok'], ['Menu', '/menu', 'Ready', 'ok'], ['Deals', '/deals', 'Check', 'warn'], ['Contact', '/contact', 'Needs work', 'err'], ['Login', '/login', 'Not set up', 'none']].forEach(([n, p, s, k], i) => {
    const c = pc.createInstance(); add(cards, c, true); c.setProperties({ [kN]: n, [kP]: p, [kS]: s });
    const d = c.findOne(x => x.name === 'Dot'); if (k === 'none') { d.fills = []; d.strokes = [S(SC.none)]; d.strokeWeight = 1.5; } else d.fills = [S(SC[k])];
    c.findOne(x => x.name === 'Status text').fills = [S(SC[k])];
    if (i === 0) { c.fills = [S('FFF7F0')]; c.strokes = [P('orange', 'F47822')]; c.strokeWeight = 2; }
  });

  // two columns
  const cols = AL('HORIZONTAL', { name: 'Columns', gap: 24 }); add(panel, cols, true);
  const left = AL('VERTICAL', { name: 'Form', gap: 16 }); add(cols, left, true);
  const right = AL('VERTICAL', { name: 'Preview', gap: 16 }); cols.appendChild(right); right.resize(420, 100); right.layoutSizingVertical = 'HUG';
  const ICON = { doc: 'M8 16h8v2H8zm0-4h8v2H8zm6-10H6c-1.1 0-2 .9-2 2v16c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm4 18H6V4h7v5h5v11z', check: 'M19 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.11 0 2-.9 2-2V5c0-1.1-.89-2-2-2zm0 16H5V5h14v14zM17.99 9l-1.41-1.42-6.59 6.59-2.58-2.57-1.42 1.41 4 3.99z' };
  async function cardHead(par, icon, title, sub, extra) {
    const h = AL('HORIZONTAL', { name: 'Header', p: [12, 16, 12, 16], gap: 10, counterAxisAlignItems: 'CENTER' }); add(par, h, true);
    h.fills = [S('FAFAFA')]; bottomLine(h);
    if (icon) { const c = AL('HORIZONTAL', { name: 'Icon', primaryAxisAlignItems: 'CENTER', counterAxisAlignItems: 'CENTER' }); h.appendChild(c); c.resize(28, 28); c.cornerRadius = 14; c.fills = [S('FEF1E7')]; c.appendChild(svg(ICON[icon], '#F47822', 18)); }
    const tv = AL('VERTICAL', { gap: 1 }); add(h, tv, true); tv.appendChild(await tx(title, 'strong', '262626'));
    if (sub) tv.appendChild(await tx(sub, 'sm', '8C8C8C'));
    if (extra) h.appendChild(extra);
    return h;
  }
  const FW = 641 - 32;
  async function field(par, { label, type = 'Required', count, input, meter, hint }) {
    const f = AL('VERTICAL', { name: label, gap: 6 }); add(par, f, true);
    const row = AL('HORIZONTAL', { gap: 8, counterAxisAlignItems: 'CENTER' }); add(f, row, true);
    row.appendChild(await headLbl(label, type));
    if (count) { spacer(row); row.appendChild(await tx(count, 'sm', '8C8C8C')); }
    add(f, input, true);
    if (meter != null) { const m = AL('HORIZONTAL', { name: 'Meter' }); f.appendChild(m); m.resize(100, 4); m.layoutSizingHorizontal = 'FILL'; m.fills = [S('F0F0F0')]; m.cornerRadius = 2; const bar = figma.createRectangle(); m.appendChild(bar); bar.resize(Math.max(2, Math.round(FW * meter)), 4); bar.cornerRadius = 2; bar.fills = [S('34C759')]; }
    if (hint) addT(f, await tx(hint, 'sm', '8C8C8C'));
    return f;
  }
  // form card
  const fc = card('Page form', 'VERTICAL', { gap: 0 }); add(left, fc, true);
  await cardHead(fc, 'doc', 'Home page', 'https://www.chillicottage.com/');
  const fb = AL('VERTICAL', { name: 'Fields', p: 16, gap: 16 }); add(fc, fb, true);
  // paste existing tags (always open)
  const pf = AL('VERTICAL', { name: 'Paste existing tags', gap: 6 }); add(fb, pf, true);
  pf.appendChild(await headLbl('Paste existing tags', 'Optional'));
  const cb = AL('VERTICAL', { name: 'Code box', p: [12, 14, 12, 14] }); pf.appendChild(cb); cb.resize(100, 110); cb.layoutSizingHorizontal = 'FILL'; cb.fills = [S('10161F')]; cb.cornerRadius = 6;
  addT(cb, await tx('<title>…</title>\n<meta name="description" content="…">\n<meta name="keywords" content="…">', 'base', '6B7684', { mono: 1 }));
  const pr = AL('HORIZONTAL', { gap: 12 }); add(pf, pr, true);
  addT(pr, await tx("Have the old meta tags for this page? Paste them here to fill in the title, description, canonical URL, keywords and robots setting. Add the H1 yourself, it's on the page itself.", 'sm', '8C8C8C'));
  pr.appendChild(btn('Fill in fields', 'Primary=Secondary'));
  await field(fb, { label: 'Page title', count: '60 / 60', input: inp('Chilli Cottage Glasgow | Online Food Delivery | 15% Discount'), meter: 1, hint: 'The blue link in Google and the name on the browser tab. 30 to 60 characters works best.' });
  const ta = AL('VERTICAL', { name: 'Textarea', p: [8, 12, 8, 12] }); ta.fills = [S('FFFFFF')]; ta.strokes = [S('D9D9D9')]; ta.strokeWeight = 1; ta.cornerRadius = 6;
  await field(fb, { label: 'Description', count: '130 / 160', input: ta, meter: 130 / 160, hint: 'The grey text under the link in Google. 70 to 160 characters works best.' });
  addT(ta, await tx('Order Indian takeaway from Chilli Cottage in Glasgow. View the menu, reviews and photos, then relax while we deliver to your door.', 'base', '262626')); ta.minHeight = 76;
  await field(fb, { label: 'H1 heading', count: '44 / 70', input: inp('Chilli Cottage Glasgow: online food delivery'), hint: 'The main heading shown at the top of the page itself.' });
  const r2 = AL('HORIZONTAL', { name: 'Canonical and keywords', gap: 16 }); add(fb, r2, true);
  await field(r2, { label: 'Canonical URL', type: 'Default', input: inp('https://www.chillicottage.com/'), hint: "Leave empty to use the page's own address." });
  await field(r2, { label: 'Keywords', type: 'Optional', input: inp('indian takeaway glasgow, chilli cottage glasgow, chicken pakora'), hint: "Separate with commas. Google doesn't use these for ranking." });
  const sw = AL('HORIZONTAL', { name: 'Show in search results', p: [12, 14, 12, 14], gap: 12, counterAxisAlignItems: 'CENTER' }); add(fb, sw, true); sw.strokes = [S('E5E5E5')]; sw.strokeWeight = 1; sw.cornerRadius = 8;
  const swt = AL('VERTICAL', { gap: 2 }); add(sw, swt, true); swt.appendChild(await tx('Show in search results', 'baseMed', '262626')); addT(swt, await tx('Turn off to stop Google listing this page (adds “noindex”).', 'sm', '8C8C8C'));
  try { const ss = await figma.getNodeByIdAsync('11008:60957'); const on = ss.children.find(c => /on|true|active|checked|enable/i.test(c.name) && !/off|false|inactive|disable/i.test(c.name)) || ss.children[0]; sw.appendChild(on.createInstance()); R.notes.push('switch variant ' + on.name); } catch (e) { R.errors.push('switch: ' + e.message); }
  // checks card
  const ck = card('Checks', 'VERTICAL', { gap: 0 }); add(left, ck, true);
  await cardHead(ck, 'check', 'Checks');
  const ckb = AL('VERTICAL', { p: 16, gap: 8 }); add(ck, ckb, true);
  const ci = AL('HORIZONTAL', { gap: 8, counterAxisAlignItems: 'CENTER' }); add(ckb, ci, true);
  const cd = figma.createEllipse(); cd.resize(8, 8); cd.fills = [S('0B8A24')]; ci.appendChild(cd); ci.appendChild(await tx('Looks good.', 'base', '262626'));

  // right column: Google preview
  const pv = card('Google preview', 'VERTICAL', { gap: 0 }); add(right, pv, true);
  const seg = AL('HORIZONTAL', { name: 'Desktop / Mobile', gap: 0 }); seg.appendChild(btn('Desktop', 'Primary=Default')); seg.appendChild(btn('Mobile', 'Primary=Secondary'));
  await cardHead(pv, null, 'Google preview', null, seg);
  const gb = AL('VERTICAL', { name: 'Result', p: 16, gap: 4 }); add(pv, gb, true);
  const site = AL('HORIZONTAL', { gap: 10, counterAxisAlignItems: 'CENTER' }); add(gb, site, true);
  const fav = AL('HORIZONTAL', { primaryAxisAlignItems: 'CENTER', counterAxisAlignItems: 'CENTER' }); site.appendChild(fav); fav.resize(26, 26); fav.cornerRadius = 13; fav.fills = [S('F1F3F4')]; fav.appendChild(await tx('C', 'sm', P('orange', 'F47822')));
  const sv = AL('VERTICAL', { gap: 0 }); site.appendChild(sv); sv.appendChild(await tx('Chilli Cottage', null, '202124', { fs: 14 })); sv.appendChild(await tx('https://www.chillicottage.com', null, '4D5156', { fs: 12 }));
  addT(gb, await tx('Chilli Cottage Glasgow | Online Food Delivery | 15% Discount', null, '1A0DAB', { fs: 18 }));
  addT(gb, await tx('Order Indian takeaway from Chilli Cottage in Glasgow. View the menu, reviews and photos, then relax while we deliver to your door.', null, '4D5156', { fs: 13 }));
  // HTML card
  const hc = card('HTML for this page', 'VERTICAL', { gap: 0 }); add(right, hc, true);
  await cardHead(hc, null, 'HTML for this page', null, btn('Copy', 'Primary=Secondary'));
  const code = AL('VERTICAL', { name: 'Code', p: [14, 16, 14, 16] }); add(hc, code, true); code.fills = [S('10161F')];
  const html = '<title>Chilli Cottage Glasgow | Online Food Delivery | 15% Discount</title>\n<meta name="description" content="Order Indian takeaway from Chilli Cottage in Glasgow. View the menu, reviews and photos, then relax while we deliver to your door.">\n<link rel="canonical" href="https://www.chillicottage.com/">\n<meta name="robots" content="index, follow">\n<meta name="keywords" content="indian takeaway glasgow, chilli cottage glasgow, chicken pakora">\n<meta property="og:title" content="Chilli Cottage Glasgow | Online Food Delivery | 15% Discount">\n<meta property="og:url" content="https://www.chillicottage.com/">\n\n<!-- On the page -->\n<h1>Chilli Cottage Glasgow: online food delivery</h1>';
  const ct = await tx(html, 'base', 'D7DDE8', { mono: 1 }); addT(code, ct);
  let m; const re1 = /<\/?([a-z0-9]+)/gi; while ((m = re1.exec(html))) { const s = m.index + m[0].length - m[1].length; ct.setRangeFills(s, s + m[1].length, [S('7CC4FF')]); }
  const re2 = /\s([a-z:-]+)=/gi; while ((m = re2.exec(html))) { ct.setRangeFills(m.index + 1, m.index + 1 + m[1].length, [S('F9B98A')]); }
  const cm = html.indexOf('<!--'); ct.setRangeFills(cm, html.indexOf('-->') + 3, [S('7D8794')]);

  // ---------- heights ----------
  const need = Math.ceil(cc.y + body.y + body.height + 24);
  const H = Math.max(1188, need);
  try { fr.resize(1440, H); if (cc.layoutMode === 'NONE' || cc.primaryAxisSizingMode === 'FIXED') cc.resize(cc.width, H - cc.y); const sn = fr.findOne(n => n.name === 'Side Nav / Extended'); if (sn) sn.resize(sn.width, H); } catch (e) { R.errors.push('resize: ' + e.message); }
  section.resizeWithoutConstraints(1440 + 200 + 300, H + 200);

  if (typeof fr.screenshot === 'function' && typeof figma.closePlugin !== 'function') await fr.screenshot({ scale: 0.55 });
  try { figma.currentPage.selection = [fr]; figma.viewport.scrollAndZoomIntoView([fr]); } catch (e) {}
  return { ok: true, sectionId: section.id, frameId: fr.id, pageCardComponentId: pc.id, frameH: H, need, ccLayout: cc.layoutMode, mono: MONO && MONO.family, styles: Object.keys(TS), errors: R.errors, notes: R.notes };
} catch (e) {
  section.remove();
  throw e;
}

    })();
    const msg = res.errors && res.errors.length ? 'SEO page built, with notes: ' + res.errors.join('; ') : 'SEO page built';
    figma.closePlugin(msg);
  } catch (e) {
    figma.closePlugin('Could not build the SEO page: ' + (e && e.message ? e.message : e));
  }
})();
