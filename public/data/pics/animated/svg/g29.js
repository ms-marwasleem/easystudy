/* ANIMATED PICTURES, group 4 (Sonnet own drawings): paint, teacher, tongue, ant, axe, bag, boat, bones, book, bridge, bucket, bulb. */
window.ANIM_SVG=Object.assign(window.ANIM_SVG||{},(function(){
const W = {};
const f1 = n => Math.round(n * 10) / 10;
const part = (id, px, py, inner) => `<g id="${id}" class="pt" transform="translate(${px} ${py})"><g transform="translate(${-px} ${-py})">${inner}</g></g>`;
// GSAP reads '0 0' as the top-left of the part's bounding box, so the pivot (the local 0,0 of the part) is set from the bbox
const pv = (root, ids) => ids.forEach(id => { const el = root.querySelector('#' + id), bb = el.getBBox(); gsap.set(el, { transformOrigin: (-bb.x) + 'px ' + (-bb.y) + 'px' }); });
const legP = (id, px, py, len, w, c1, c2) => part(id, px, py, `<rect x="${px - w / 2}" y="${py}" width="${w}" height="${len}" rx="${Math.min(w / 2, 6)}" fill="${c1}"/>` + (c2 ? `<rect x="${px - w / 2}" y="${py + len - 9}" width="${w}" height="9" rx="${Math.min(w / 2, 5)}" fill="${c2}"/>` : ''));
const fx2 = s => s.querySelector('.fx') || (() => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'fx'); s.appendChild(g); return g; })();
// sound waves: three arcs leave the mouth
function waves(root, tl, t, x, y, dir = 1, col = '#7f8da3', sz = 1, n = 3) {
  const g = fx2(root.querySelector('svg'));
  for (let i = 0; i < n; i++) { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', 'M0 -10Q8 0 0 10'); p.setAttribute('fill', 'none'); p.setAttribute('stroke', col); p.setAttribute('stroke-width', 3); p.setAttribute('stroke-linecap', 'round'); p.setAttribute('opacity', 0);
    p.setAttribute('transform', `translate(${x + dir * i * 10 * sz} ${y}) scale(${dir * sz} ${sz})`); g.appendChild(p);
    tl.set(p, { opacity: 1 }, t + i * .09).to(p, { x: '+=' + dir * 16 * sz, opacity: 0, duration: .5, ease: 'power1.out' }, t + i * .09); }
}
function bubbles(root, tl, t, x, y, n = 4, col = '#bfe6ff') {
  const g = fx2(root.querySelector('svg'));
  for (let i = 0; i < n; i++) { const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('r', 2.5 + (i % 3) * 1.6); c.setAttribute('cx', x + (i % 2 ? 4 : -3)); c.setAttribute('cy', y); c.setAttribute('fill', '#fff'); c.setAttribute('fill-opacity', .45); c.setAttribute('stroke', col); c.setAttribute('stroke-width', 1.3); c.setAttribute('opacity', 0); g.appendChild(c);
    tl.set(c, { opacity: 1 }, t + i * .14).to(c, { y: -34 - i * 8, x: (i % 2 ? 8 : -6), duration: .8, ease: 'sine.out' }, t + i * .14).to(c, { opacity: 0, duration: .25 }, t + i * .14 + .6); }
}
// leg-swing walk: legs = [[element, phase 0|1]]; whole picture slides to the right and out; tiny body sway (no jumping)
function walk(tl, t0, o) {
  tl.to(o.all, { x: '+=' + o.dist, duration: o.dur, ease: 'power1.in' }, t0); const n = Math.max(1, Math.round(o.dur / o.step));
  o.legs.forEach(([el, ph]) => tl.fromTo(el, { rotation: ph ? o.amp : -o.amp }, { rotation: ph ? -o.amp : o.amp, immediateRender: false, duration: o.step / 2, repeat: n * 2 - 1, yoyo: true, ease: 'sine.inOut' }, t0));
  if (o.rock) tl.to(o.rock, { rotation: o.rockAmp || 3, duration: o.step / 2, repeat: n * 2 - 1, yoyo: true, ease: 'sine.inOut' }, t0);
  if (o.tail) tl.to(o.tail, { rotation: '+=' + (o.tailAmp || 10), duration: o.step / 2, repeat: n * 2 - 1, yoyo: true, ease: 'sine.inOut' }, t0);
}

// small round bits (dust, droplets, sparkles) that fly out and fall
function puffs(root, tl, t, x, y, col = '#d9c7a8', n = 6, spread = 30, up = 14) {
  const g = fx2(root.querySelector('svg'));
  for (let i = 0; i < n; i++) { const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('r', 3 + (i % 3) * 1.6); c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('fill', col); c.setAttribute('opacity', 0); g.appendChild(c);
    const a = Math.PI + (i / (n - 1)) * Math.PI, d = spread * (.7 + (i % 3) * .2);
    tl.set(c, { opacity: .9 }, t).to(c, { x: Math.cos(a) * d, y: Math.sin(a) * up, duration: .35, ease: 'power2.out' }, t).to(c, { opacity: 0, duration: .3 }, t + .25); }
}
function sparkles(root, tl, t, x, y, n = 4, col = '#ffd23f', r = 22) {
  const g = fx2(root.querySelector('svg'));
  for (let i = 0; i < n; i++) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('d', 'M0 -7L2 -2L7 0L2 2L0 7L-2 2L-7 0L-2 -2Z'); s.setAttribute('fill', col); s.setAttribute('opacity', 0); const a = i / n * Math.PI * 2, sx = x + Math.cos(a) * r, sy = y + Math.sin(a) * r * .8; s.setAttribute('transform', `translate(${sx} ${sy})`); g.appendChild(s);
    tl.set(s, { opacity: 1, scale: 0, svgOrigin: sx + ' ' + sy }, t + i * .08).to(s, { scale: 1.3, rotation: 90, duration: .3, ease: 'back.out(2)' }, t + i * .08).to(s, { opacity: 0, scale: 0, duration: .25 }, t + i * .08 + .3); }
}
function hearts(root, tl, t, x, y, n = 3, col = '#ff4f7b') { // little hearts float up (yum)
  const s = root.querySelector('svg'); const g = s.querySelector('.fx') || (() => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'fx'); s.appendChild(g); return g; })();
  for (let i = 0; i < n; i++) { const h = document.createElementNS('http://www.w3.org/2000/svg', 'path'); h.setAttribute('d', 'M0 4C-9 -3 -5 -10 0 -5C5 -10 9 -3 0 4Z'); h.setAttribute('fill', col); h.setAttribute('opacity', 0); h.setAttribute('transform', `translate(${x + (i - (n - 1) / 2) * 16} ${y})`); g.appendChild(h);
    tl.set(h, { opacity: 1, scale: 0, svgOrigin: `${x + (i - (n - 1) / 2) * 16} ${y}` }, t + i * .12).to(h, { scale: 1.1, y: -26 - i * 4, duration: .5, ease: 'back.out(2)' }, t + i * .12).to(h, { opacity: 0, y: -44 - i * 4, duration: .35 }, t + i * .12 + .5); }
}
// =====================================================================================================================
// FAMILY pictures: the REAL pictures cut into layers (heads / persons / baby), each word acts out ITS OWN meaning
const RAS = (item, pw, ph) => { const S = .355, X0 = (230 - pw * S) / 2, Y0 = 5, ast = n => (window.ANIM_DATA && window.ANIM_DATA[n]) || ('data/pics/animated/' + n);
  return { X: x => X0 + x * S, Y: y => Y0 + y * S, pre: ns => ns.forEach(n => { try { new Image().src = ast(item + '/' + n + '.png'); } catch (e) {} }),
    im: (n, bx, by, bw, bh) => `<image href="${ast(item + '/' + n + '.png')}" x="${(X0 + bx * S).toFixed(2)}" y="${(Y0 + by * S).toFixed(2)}" width="${(bw * S).toFixed(2)}" height="${(bh * S).toFixed(2)}"/>`,
    shadow: `<ellipse cx="115" cy="${(Y0 + ph * S + 3).toFixed(1)}" rx="${(pw * S * .42).toFixed(1)}" ry="4.5" fill="#000" opacity=".1"/>` }; };
// PARENTS / parents: dad and mum lean their heads in to kiss the baby, hearts rise, the baby giggles
// FATHER (the book's picture: dad hugging his boy): dad laughs and rocks the boy, the boy giggles and leans in, hearts
W.father = (() => { const R = RAS('g-father', 376, 480);
  return {
    svg: () => { R.pre(['base', 'boy', 'dad']);
      return `<svg viewBox="0 0 230 200" overflow="visible">${R.shadow}<g id="faAll">${R.im('base', 0, 0, 376, 480)}${part('faBy', R.X(295), R.Y(305), R.im('boy', 216, 131, 160, 178))}${part('faDd', R.X(140), R.Y(285), R.im('dad', 42, 6, 193, 281))}</g></svg>`; },
    build(root, A) {
      const tl = gsap.timeline({ paused: true }); pv(root, ['faBy', 'faDd']);
      const all = root.querySelector('#faAll'), by = root.querySelector('#faBy'), dd = root.querySelector('#faDd');
      tl.call(() => A('c-laugh'), null, .15);
      [.2, .75].forEach((t, i) => { tl.to(all, { y: '-=3', duration: .22, ease: 'power2.out' }, t).to(all, { y: '+=3', duration: .22, ease: 'power2.in' }, t + .22);
        tl.to(dd, { rotation: i ? -2.5 : 2.5, duration: .4, ease: 'sine.inOut' }, t).to(by, { rotation: i ? 3 : -3, duration: .4, ease: 'sine.inOut' }, t); });
      tl.call(() => A('b-giggle'), null, 1.35);
      tl.to(by, { rotation: -5, duration: .35, ease: 'sine.inOut' }, 1.35).to(by, { rotation: 3, duration: .35, ease: 'sine.inOut' }, 1.7).to(by, { rotation: 0, duration: .3, ease: 'sine.inOut' }, 2.05);
      tl.to(dd, { rotation: 3, duration: .4, ease: 'sine.inOut' }, 1.35).to(dd, { rotation: 0, duration: .4 }, 2);
      [1.35, 1.8].forEach(t => tl.to(all, { y: '-=3', duration: .18, ease: 'power2.out' }, t).to(all, { y: '+=3', duration: .18, ease: 'power2.in' }, t + .18));
      hearts(root, tl, 2.5, R.X(190), R.Y(40), 3, '#ff4f7b'); hearts(root, tl, 2.75, R.X(330), R.Y(110), 2, '#ff6f9c');
      return tl; } }; })();
// GRANDFATHER (the book's grandfather with the hat, cut from the English OL PDF): kind nods, glasses glint, hat-tip tilt, chuckle, hearts
W.grandfather = (() => { const R = RAS('g-grandfather', 301, 480);
  return {
    svg: () => { R.pre(['base', 'head']);
      return `<svg viewBox="0 0 230 200" overflow="visible">${R.shadow}<g id="gfAll">${R.im('base', 0, 0, 301, 480)}${part('gfHd', R.X(150), R.Y(300), R.im('head', 0, 0, 301, 300))}</g></svg>`; },
    build(root, A) {
      const tl = gsap.timeline({ paused: true }); pv(root, ['gfHd']);
      const all = root.querySelector('#gfAll'), hd = root.querySelector('#gfHd'), hx = gsap.getProperty(hd, 'x'), hy = gsap.getProperty(hd, 'y');
      [.2, .85].forEach(t => tl.to(hd, { y: hy + 3, rotation: 1.5, duration: .3, ease: 'sine.inOut' }, t).to(hd, { y: hy, rotation: 0, duration: .3, ease: 'sine.inOut' }, t + .3));
      tl.call(() => A('c-sparkle2'), null, 1.55); sparkles(root, tl, 1.55, R.X(30), R.Y(150), 3, '#ffffff', 12); sparkles(root, tl, 1.7, R.X(275), R.Y(150), 3, '#ffffff', 12);
      tl.to(hd, { rotation: -6, x: hx - 3, y: hy + 2, duration: .5, ease: 'power2.inOut' }, 2.2);
      [2.3, 2.6, 2.9].forEach(t => tl.to(all, { y: '-=2', duration: .13, ease: 'sine.out' }, t).to(all, { y: '+=2', duration: .13, ease: 'sine.in' }, t + .13));
      hearts(root, tl, 3.0, R.X(260), R.Y(130), 3, '#ff4f7b'); hearts(root, tl, 3.25, R.X(40), R.Y(150), 2, '#ff6f9c');
      tl.to(hd, { rotation: 0, x: hx, y: hy, duration: .5, ease: 'power2.inOut' }, 3.6);
      return tl; } }; })();
// MY FAMILY (family.jpg scene, thin white frame, picture never moves): stars and a few hearts around it with the star sound
W.family = (() => { const R = RAS('g-family', 600, 400), x0 = R.X(0), y0 = R.Y(0), w = 600 * .355, h = 400 * .355;
  return {
    svg: () => { R.pre(['pic']);
      return `<svg viewBox="0 0 230 200" overflow="visible">${R.shadow}<rect x="${(x0 - 3).toFixed(1)}" y="${(y0 - 3).toFixed(1)}" width="${(w + 6).toFixed(1)}" height="${(h + 6).toFixed(1)}" rx="5" fill="#fff"/>${R.im('pic', 0, 0, 600, 400)}</svg>`; },
    build(root, A) {
      const tl = gsap.timeline({ paused: true }); const xr = x0 + w, yb = y0 + h;
      tl.call(() => A('c-sparkle'), null, .2); sparkles(root, tl, .2, x0 + 4, y0 + 4, 3, '#ffd23f', 16); sparkles(root, tl, .35, xr - 4, y0 + 4, 3, '#ffd23f', 16);
      tl.call(() => A('c-sparkle'), null, 1.0); sparkles(root, tl, 1.0, x0 + 4, yb - 4, 3, '#ffd23f', 16); sparkles(root, tl, 1.15, xr - 4, yb - 4, 3, '#ffd23f', 16);
      hearts(root, tl, 1.9, x0 + w * .3, y0 + 4, 3, '#ff4f7b'); hearts(root, tl, 2.1, x0 + w * .7, y0 + 4, 2, '#ff6f9c');
      tl.call(() => A('c-sparkle'), null, 2.5); sparkles(root, tl, 2.5, x0 + w / 2, y0 - 2, 4, '#ffd23f', 24);
      return tl; } }; })();
// ME (girl cut out, transparent): stars around her with the star sound
W.ana = (() => { const R = RAS('g-ana', 442, 480);
  return {
    svg: () => { R.pre(['pic']);
      return `<svg viewBox="0 0 230 200" overflow="visible">${R.shadow}${R.im('pic', 0, 0, 442, 480)}</svg>`; },
    build(root, A) {
      const tl = gsap.timeline({ paused: true });
      [[.2, 20, 40], [.7, 205, 45], [1.2, 18, 120], [1.7, 210, 120], [2.2, 115, 8]].forEach(([t, x, y]) => { tl.call(() => A('c-sparkle'), null, t); sparkles(root, tl, t, x, y, 3, '#ffd23f', 14); });
      return tl; } }; })();
// ===== drawn kids (hello / goodbye / friends): flat style like girl/boy, own parts so each can move =====
const KID = (p, o) => { const gr = (id, a, b) => `<linearGradient id="${p}${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const defs = gr('S', o.skin, o.skin2) + gr('H', o.hair, o.hair2) + gr('D', o.shirt, o.shirt2) + gr('P', o.pants, o.pants2);
  const arm = (id, px, py, dx, dy) => part(id, px, py, `<path d="M${px} ${py}L${px + dx * .35} ${py + dy * .35}" stroke="url(#${p}D)" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M${px + dx * .3} ${py + dy * .3}L${px + dx} ${py + dy}" stroke="${o.skin}" stroke-width="11" fill="none" stroke-linecap="round"/><circle cx="${px + dx}" cy="${py + dy + 2}" r="7.4" fill="${o.skin}"/>`);
  const hairBack = o.style === 'short' ? `<path d="M82 58C79 8 151 8 148 58Z" fill="url(#${p}H)"/>` : o.style === 'curly' ? [-170, -150, -130, -110, -90, -70, -50, -30, -10, 170].map(a => `<circle cx="${(115 + 37 * Math.cos(a * Math.PI / 180)).toFixed(1)}" cy="${(60 + 35 * Math.sin(a * Math.PI / 180)).toFixed(1)}" r="13" fill="url(#${p}H)"/>`).join('') + `<ellipse cx="78" cy="78" rx="10" ry="14" fill="url(#${p}H)"/><ellipse cx="152" cy="78" rx="10" ry="14" fill="url(#${p}H)"/>` : '';
  const hairFront = o.style === 'curly' ? `<path d="M83 58C84 36 146 36 147 58C140 46 126 42 114 46C104 42 92 46 83 58Z" fill="url(#${p}H)"/>` : `<path d="M82 62C82 30 148 30 148 62C140 46 124 42 114 46C104 42 90 48 82 62Z" fill="url(#${p}H)"/><path d="M118 40Q128 36 136 42" stroke="${o.hair2}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".5"/>`;
  return { defs,
    low: `${o.noShadow ? '' : '<ellipse cx="115" cy="180" rx="48" ry="5" fill="#000" opacity=".12"/>'}${o.bag ? `<rect x="70" y="96" width="90" height="60" rx="14" fill="${o.bag}"/><rect x="100" y="88" width="30" height="12" rx="6" fill="${o.bag}"/>` : ''}<rect x="97" y="146" width="13" height="30" rx="5" fill="url(#${p}P)"/><rect x="120" y="146" width="13" height="30" rx="5" fill="url(#${p}P)"/><ellipse cx="102" cy="177" rx="12" ry="5.4" fill="${o.shoe}"/><ellipse cx="128" cy="177" rx="12" ry="5.4" fill="${o.shoe}"/><path d="M84 102Q115 96 146 102L150 152Q115 160 80 152Z" fill="url(#${p}D)"/><path d="M80 148Q115 158 150 148L151 156Q115 164 79 156Z" fill="url(#${p}P)"/>${o.detail || ''}${o.bag ? `<path d="M96 100L92 150M134 100L138 150" stroke="${o.strap}" stroke-width="5" fill="none" stroke-linecap="round"/>` : ''}`,
    armL: arm(p + 'AL', 84, 104, -9, 40), armR: o.armLong ? arm(p + 'AR', 146, 104, 62, 3) : o.upR ? arm(p + 'AR', 146, 104, 15, -42) : arm(p + 'AR', 146, 104, 9, 40),
    head: part(p + 'Hd', 115, 98, `${hairBack}<circle cx="82" cy="66" r="6" fill="${o.skin}"/><circle cx="148" cy="66" r="6" fill="${o.skin}"/><circle cx="115" cy="62" r="33" fill="url(#${p}S)"/>${hairFront}<ellipse cx="102" cy="70" rx="3.8" ry="5" fill="#2a1710"/><ellipse cx="128" cy="70" rx="3.8" ry="5" fill="#2a1710"/><circle cx="103.4" cy="68" r="1.4" fill="#fff"/><circle cx="129.4" cy="68" r="1.4" fill="#fff"/><ellipse cx="94" cy="80" rx="6.4" ry="4" fill="#ff8a9a" opacity=".6"/><ellipse cx="136" cy="80" rx="6.4" ry="4" fill="#ff8a9a" opacity=".6"/><path d="M96 60Q102 56 108 60M122 60Q128 56 134 60" stroke="#4a2a14" stroke-width="2" fill="none" stroke-linecap="round"/><path id="${p}Sm" d="M104 82Q115 92 126 82" stroke="#a03a4a" stroke-width="2.6" fill="none" stroke-linecap="round"/><g id="${p}Mo" opacity="0"><path d="M104 80Q115 78 126 80Q124 96 115 96Q106 96 104 80Z" fill="#7d1f2a"/><ellipse cx="115" cy="92" rx="6" ry="3" fill="#e0606e"/></g>`) };
};
const KA = { upR: 1, skin: '#ffdcb8', skin2: '#f0b78a', hair: '#5a3a24', hair2: '#3a2414', shirt: '#ffd23f', shirt2: '#f0a81e', pants: '#4a78c8', pants2: '#34589a', shoe: '#e0524a', style: 'curly', detail: '<circle cx="115" cy="124" r="3.2" fill="#fff" opacity=".8"/><circle cx="115" cy="138" r="3.2" fill="#fff" opacity=".8"/>' };
const KB = { upR: 1, skin: '#f4c79c', skin2: '#e0a574', hair: '#2a1d1d', hair2: '#15100f', shirt: '#3d86d6', shirt2: '#2a64ab', pants: '#6b4a32', pants2: '#4e3322', shoe: '#f2f2f2', style: 'short', bag: '#e0524a', strap: '#b83a34', detail: '' };
const KC = { noShadow: 1, armLong: 1, skin: '#ffdcb8', skin2: '#f0b78a', hair: '#7a4a2a', hair2: '#573119', shirt: '#4cc17a', shirt2: '#2f9a5a', pants: '#c8a46a', pants2: '#a08040', shoe: '#2f6fb5', style: 'short', detail: '' };
const talk = (tl, p, root, t0, t1) => { const $ = s => root.querySelector(s); tl.set($('#' + p + 'Sm'), { opacity: 0 }, t0).set($('#' + p + 'Mo'), { opacity: 1 }, t0).to($('#' + p + 'Mo'), { scaleY: .55, svgOrigin: '115 86', duration: .14, yoyo: true, repeat: Math.round((t1 - t0) / .14) - 1 }, t0).set($('#' + p + 'Mo'), { opacity: 0 }, t1).set($('#' + p + 'Sm'), { opacity: 1 }, t1); };
// HELLO: a child waves a big wave, head tilts, mouth opens, a chime and sparkles
W.hello = (() => { const k = KID('he', KA);
  return { svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs>${k.defs}</defs><g id="heAll">${k.low}${k.armL}${k.head}${k.armR}</g></svg>`,
    build(root, A) { const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['heAL', 'heAR', 'heHd']);
      const ar = $('#heAR'), hd = $('#heHd'), al = $('#heAL');
      tl.call(() => A('c-sparkle2'), null, .1).to(hd, { rotation: 5, duration: .35 }, .1);
      tl.fromTo(ar, { rotation: -14 }, { rotation: 14, duration: .2, yoyo: true, repeat: 8, ease: 'sine.inOut' }, .2).to(hd, { rotation: -3, duration: .4, yoyo: true, repeat: 3, ease: 'sine.inOut' }, .5);
      talk(tl, 'he', root, .3, 2.0); sparkles(root, tl, .5, 178, 40, 3, '#ffd23f', 14); sparkles(root, tl, 1.3, 185, 60, 3, '#ffd23f', 14);
      tl.to(ar, { rotation: 0, duration: .3, ease: 'power2.inOut' }, 2.1).to(hd, { rotation: 0, duration: .3 }, 2.2);
      return tl; } }; })();
// GOODBYE: a child with a school bag waves, then turns away and walks off with a little bounce
W.goodbye = (() => { const k = KID('gb', KB), ln = `<g id="gbLn" opacity=".75" fill="none" stroke="#8a97ab" stroke-width="3.2" stroke-linecap="round"><path d="M64 112q-7 -5 -14 0t-14 0t-14 0"/><path d="M62 134q-7 -5 -14 0t-14 0t-14 0"/><path d="M64 156q-7 -5 -14 0t-14 0t-14 0"/></g>`;
  return { svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs>${k.defs}</defs><g id="gbAll">${ln}${k.low}${k.armL}${k.head}${k.armR}</g></svg>`,
    build(root, A) { const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['gbAL', 'gbAR', 'gbHd']);
      const ar = $('#gbAR'), hd = $('#gbHd'), all = $('#gbAll'), lines = $('#gbLn');
      tl.call(() => A('c-sparkle2'), null, .1).fromTo(ar, { rotation: -14 }, { rotation: 14, duration: .2, yoyo: true, repeat: 7, ease: 'sine.inOut' }, .2).to(hd, { rotation: 4, duration: .4, yoyo: true, repeat: 2, ease: 'sine.inOut' }, .3);
      tl.to(hd, { rotation: 0, duration: .2 }, 1.9);
      tl.call(() => A('b-stomp'), null, 2.1).to(all, { x: '+=70', opacity: 0, duration: 1.4, ease: 'power1.in' }, 2.1).to(lines, { x: '-=10', duration: .15, yoyo: true, repeat: 7, ease: 'sine.inOut' }, 2.1);
      [2.1, 2.45, 2.8, 3.15].forEach(t => tl.to(all, { y: '-=3', duration: .17, ease: 'sine.out' }, t).to(all, { y: '+=3', duration: .17, ease: 'sine.in' }, t + .17));
      return tl; } }; })();
// FRIENDS: two kids with an arm over each other's shoulder sway together, laugh, hearts
W.friends = (() => { const a = KID('fa', KC), b = KID('fb', Object.assign({}, KA, { noShadow: 1 }));
  return { svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs>${a.defs}${b.defs}</defs><ellipse cx="115" cy="180" rx="78" ry="5" fill="#000" opacity=".1"/><g id="frAll"><g id="frB" transform="translate(40 14) scale(.8)">${b.low}${b.armL}${b.head}${b.armR}</g><g id="frA" transform="translate(-12 14) scale(.8)">${a.low}${a.armL}${a.head}${a.armR}</g></g></svg>`,
    build(root, A) { const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['faAL', 'faAR', 'faHd', 'fbAL', 'fbAR', 'fbHd']);
      const all = $('#frAll'), ha = $('#faHd'), hb = $('#fbHd');
            tl.call(() => A('c-laugh'), null, .15); talk(tl, 'fa', root, .15, 1.6); talk(tl, 'fb', root, .3, 1.6);
      [.2, .8, 1.4, 2.0].forEach((t, i) => tl.to(all, { rotation: i % 2 ? -3 : 3, svgOrigin: '115 178', duration: .3, ease: 'sine.inOut' }, t));
      tl.to(ha, { rotation: 6, duration: .3, yoyo: true, repeat: 5, ease: 'sine.inOut' }, .2).to(hb, { rotation: -6, duration: .3, yoyo: true, repeat: 5, ease: 'sine.inOut' }, .2);
      tl.to(all, { rotation: 0, svgOrigin: '115 178', duration: .3 }, 2.6);
      hearts(root, tl, 2.1, 100, 30, 3, '#ff4f7b'); hearts(root, tl, 2.35, 140, 40, 2, '#ff6f9c');
      return tl; } }; })();
return W;})());
