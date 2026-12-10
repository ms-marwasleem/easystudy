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
W.parents = (() => { const R = RAS('g-parents', 459, 480);
  return {
    svg: () => { R.pre(['base', 'dad', 'mom', 'baby']);
      return `<svg viewBox="0 0 230 200" overflow="visible">${R.shadow}<g id="parAll">${R.im('base', 0, 0, 459, 480)}${part('parDd', R.X(105), R.Y(250), R.im('dad', 26, 0, 189, 269))}${part('parMm', R.X(320), R.Y(280), R.im('mom', 222, 4, 216, 299))}${part('parBb', R.X(225), R.Y(325), R.im('baby', 168, 218, 113, 118))}</g></svg>`; },
    build(root, A) {
      const tl = gsap.timeline({ paused: true }); pv(root, ['parDd', 'parMm', 'parBb']); const q = s => root.querySelector(s), dd = q('#parDd'), mm = q('#parMm'), bb = q('#parBb'), all = q('#parAll');
      const dx = gsap.getProperty(dd, 'x'), dy = gsap.getProperty(dd, 'y'), mx = gsap.getProperty(mm, 'x'), my = gsap.getProperty(mm, 'y'), by = gsap.getProperty(bb, 'y');
      gsap.set(all, { svgOrigin: '115 175' });
      tl.to(dd, { rotation: 6, x: dx + 4, y: dy + 2, duration: .6, ease: 'power2.inOut' }, .2).to(mm, { rotation: -6, x: mx - 4, y: my + 2, duration: .6, ease: 'power2.inOut' }, .2)
        .to(bb, { rotation: -3, duration: .4 }, .4);
      tl.call(() => A('c-kiss'), null, .85).to(dd, { x: dx + 7, y: dy + 4, duration: .12, yoyo: true, repeat: 1 }, .85).call(() => A('c-kiss'), null, 1.3).to(mm, { x: mx - 7, y: my + 4, duration: .12, yoyo: true, repeat: 1 }, 1.3);
      hearts(root, tl, .9, R.X(185), R.Y(215), 3); hearts(root, tl, 1.35, R.X(262), R.Y(215), 3);
      tl.call(() => A('b-babylaugh'), null, 1.8).to(bb, { rotation: 5, y: by - 3, duration: .15, repeat: 7, yoyo: true, ease: 'sine.inOut' }, 1.8)
        .to(all, { scaleY: 1.012, scaleX: .994, duration: .15, repeat: 7, yoyo: true }, 1.8);
      tl.to(dd, { rotation: 0, x: dx, y: dy, duration: .6, ease: 'power2.inOut' }, 3.1).to(mm, { rotation: 0, x: mx, y: my, duration: .6, ease: 'power2.inOut' }, 3.1).to(bb, { rotation: 0, y: by, duration: .4 }, 3.1);
      sparkles(root, tl, 3.2, R.X(225), R.Y(30), 4, '#ffd23f', 40);
      return tl; } }; })();
// BROTHER / أخ: two brothers hop together, lean in and bump heads (boing, sparkles), then burst out laughing
W.brother = (() => { const R = RAS('g-brother', 449, 480);
  return {
    svg: () => { R.pre(['l', 'r']);
      return `<svg viewBox="0 0 230 200" overflow="visible">${R.shadow}<g id="brAll">${part('brL', R.X(112), R.Y(480), R.im('l', 0, 0, 225, 480))}${part('brR', R.X(336), R.Y(480), R.im('r', 224, 27, 225, 453))}</g></svg>`; },
    build(root, A) {
      const tl = gsap.timeline({ paused: true }); pv(root, ['brL', 'brR']); const q = s => root.querySelector(s), l = q('#brL'), r = q('#brR'), ly = gsap.getProperty(l, 'y'), ry = gsap.getProperty(r, 'y');
      [.2, .7].forEach(t => { tl.call(() => A('c-boing'), null, t).to([l, r], { y: '-=7', duration: .18, ease: 'power2.out' }, t).to([l, r], { y: '+=7', duration: .18, ease: 'power2.in' }, t + .18); });
      tl.to(l, { rotation: -1.5, duration: .2 }, 1.2).to(r, { rotation: 1.5, duration: .2 }, 1.2)
        .to(l, { rotation: 4.5, duration: .22, ease: 'power3.in' }, 1.5).to(r, { rotation: -4.5, duration: .22, ease: 'power3.in' }, 1.5).call(() => A('c-boing'), null, 1.72);
      sparkles(root, tl, 1.72, R.X(222), R.Y(95), 5, '#ffd23f', 24);
      tl.to(l, { rotation: -.6, duration: .2, ease: 'back.out(3)' }, 1.78).to(r, { rotation: .6, duration: .2, ease: 'back.out(3)' }, 1.78);
      tl.to(l, { rotation: 0, duration: .25 }, 2.1).to(r, { rotation: 0, duration: .25 }, 2.1)
        .to([l, r], { y: '-=3', duration: .12, repeat: 9, yoyo: true, ease: 'sine.inOut' }, 2.15)
        .to(l, { rotation: 1.6, duration: .12, repeat: 9, yoyo: true }, 2.15).to(r, { rotation: -1.6, duration: .12, repeat: 9, yoyo: true }, 2.15);
      return tl; } }; })();
// SISTER / أخت: two sisters lean in and cuddle, sway together, hearts float, soft giggle
W.sister = (() => { const R = RAS('g-sister', 429, 480);
  return {
    svg: () => { R.pre(['l', 'r']);
      return `<svg viewBox="0 0 230 200" overflow="visible">${R.shadow}<g id="srAll">${part('srR', R.X(320), R.Y(480), R.im('r', 213, 67, 216, 413))}${part('srL', R.X(107), R.Y(480), R.im('l', 0, 0, 214, 480))}</g></svg>`; },
    build(root, A) {
      const tl = gsap.timeline({ paused: true }); pv(root, ['srL', 'srR']); const q = s => root.querySelector(s), l = q('#srL'), r = q('#srR');
      tl.to(l, { rotation: 3.5, duration: .7, ease: 'sine.inOut' }, .2).to(r, { rotation: -3.5, duration: .7, ease: 'sine.inOut' }, .2);
      tl.call(() => A('chime'), null, .95); hearts(root, tl, .95, R.X(215), R.Y(120), 4, '#ff6f9c');
      tl.to([l, r], { rotation: '+=2.5', duration: .45, ease: 'sine.inOut' }, 1.1).to([l, r], { rotation: '-=5', duration: .9, ease: 'sine.inOut' }, 1.55).to([l, r], { rotation: '+=2.5', duration: .45, ease: 'sine.inOut' }, 2.45);
      tl.call(() => A('c-sparkle2'), null, 2.0).to([l, r], { y: '-=2.5', duration: .13, repeat: 9, yoyo: true, ease: 'sine.inOut' }, 1.3);
      hearts(root, tl, 2.0, R.X(160), R.Y(110), 3, '#ff4f7b'); hearts(root, tl, 2.3, R.X(270), R.Y(110), 3, '#ff4f7b');
      tl.to(l, { rotation: 0, duration: .5 }, 3.0).to(r, { rotation: 0, duration: .5 }, 3.0);
      return tl; } }; })();
// GRANDMOTHER / جدّة: she nods kindly, her glasses glint, she tilts her head and blows a kiss
W.grandmother = (() => { const R = RAS('g-grandmother', 369, 480);
  return {
    svg: () => { R.pre(['base', 'head']);
      return `<svg viewBox="0 0 230 200" overflow="visible">${R.shadow}<g id="gmAll">${R.im('base', 0, 338, 369, 142)}${part('gmHd', R.X(185), R.Y(338), R.im('head', 9, 0, 332, 339))}</g></svg>`; },
    build(root, A) {
      const tl = gsap.timeline({ paused: true }); pv(root, ['gmHd']); const hd = root.querySelector('#gmHd'), hx = gsap.getProperty(hd, 'x'), hy = gsap.getProperty(hd, 'y');
      [.2, .85].forEach(t => tl.to(hd, { y: hy + 3, rotation: 1.5, duration: .3, ease: 'sine.inOut' }, t).to(hd, { y: hy, rotation: 0, duration: .3, ease: 'sine.inOut' }, t + .3));
      tl.call(() => A('c-sparkle'), null, 1.55); sparkles(root, tl, 1.55, R.X(95), R.Y(175), 4, '#ffffff', 16); sparkles(root, tl, 1.7, R.X(262), R.Y(175), 4, '#ffffff', 16);
      tl.to(hd, { rotation: 6, x: hx + 3, y: hy + 2, duration: .5, ease: 'power2.inOut' }, 2.2);
      hearts(root, tl, 2.8, R.X(330), R.Y(270), 3, '#ff4f7b'); hearts(root, tl, 3.05, R.X(345), R.Y(250), 2, '#ff6f9c');
      tl.to(hd, { rotation: 0, x: hx, y: hy, duration: .5, ease: 'power2.inOut' }, 3.6);
      return tl; } }; })();
return W;})());
