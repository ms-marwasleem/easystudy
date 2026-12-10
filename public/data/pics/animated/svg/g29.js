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
// FATHER (father-daughter.png): dad laughs and bounces his daughter on his shoulders, she giggles, hearts
W.father = (() => { const R = RAS('g-father', 397, 480);
  return {
    svg: () => { R.pre(['base', 'girl', 'dad']);
      return `<svg viewBox="0 0 230 200" overflow="visible">${R.shadow}<g id="faAll">${R.im('base', 0, 0, 397, 480)}${part('faGl', R.X(110), R.Y(330), R.im('girl', 0, 150, 206, 237))}${part('faDd', R.X(250), R.Y(305), R.im('dad', 160, 0, 237, 309))}</g></svg>`; },
    build(root, A) {
      const tl = gsap.timeline({ paused: true }); pv(root, ['faGl', 'faDd']);
      const all = root.querySelector('#faAll'), gl = root.querySelector('#faGl'), dd = root.querySelector('#faDd');
      // dad bounces (knees bend, up, down) twice, laughing; the girl bounces with him and tilts her head
      tl.call(() => A('c-laugh'), null, .15);
      [.2, .75].forEach(t => { tl.to(all, { y: '-=4', duration: .22, ease: 'power2.out' }, t).to(all, { y: '+=4', duration: .22, ease: 'power2.in' }, t + .22);
        tl.to(dd, { rotation: t < .5 ? -2.5 : 2.5, duration: .4, ease: 'sine.inOut' }, t).to(gl, { rotation: t < .5 ? 3.5 : -3.5, duration: .4, ease: 'sine.inOut' }, t); });
      tl.call(() => A('b-giggle'), null, 1.35);
      tl.to(gl, { rotation: 5, duration: .35, ease: 'sine.inOut' }, 1.35).to(gl, { rotation: -3, duration: .35, ease: 'sine.inOut' }, 1.7).to(gl, { rotation: 0, duration: .3, ease: 'sine.inOut' }, 2.05);
      tl.to(dd, { rotation: 0, duration: .3 }, 1.35);
      [1.35, 1.8].forEach(t => tl.to(all, { y: '-=3', duration: .18, ease: 'power2.out' }, t).to(all, { y: '+=3', duration: .18, ease: 'power2.in' }, t + .18));
      hearts(root, tl, 2.5, R.X(300), R.Y(30), 3, '#ff4f7b'); hearts(root, tl, 2.75, R.X(90), R.Y(130), 2, '#ff6f9c');
      return tl; } }; })();
// GRANDFATHER (cut from the lesson's grandparents scene): kind slow nods, glasses glint, a warm chuckle, hearts
W.grandfather = (() => { const R = RAS('g-grandfather', 302, 480);
  return {
    svg: () => { R.pre(['base', 'head']);
      return `<svg viewBox="0 0 230 200" overflow="visible">${R.shadow}<g id="gfAll">${R.im('base', 0, 0, 302, 480)}${part('gfHd', R.X(185), R.Y(268), R.im('head', 100, 0, 202, 283))}</g></svg>`; },
    build(root, A) {
      const tl = gsap.timeline({ paused: true }); pv(root, ['gfHd']);
      const all = root.querySelector('#gfAll'), hd = root.querySelector('#gfHd');
      [.2, .9].forEach(t => tl.to(hd, { rotation: 3, y: '+=2', duration: .35, ease: 'sine.inOut' }, t).to(hd, { rotation: 0, y: '-=2', duration: .35, ease: 'sine.inOut' }, t + .35));
      tl.call(() => A('c-sparkle2'), null, 1.7); sparkles(root, tl, 1.7, R.X(150), R.Y(122), 2, '#ffffff', 7);
      tl.call(() => A('c-laugh'), null, 2.3);
      [2.3, 2.6, 2.9].forEach(t => tl.to(all, { y: '-=2', duration: .13, ease: 'sine.out' }, t).to(all, { y: '+=2', duration: .13, ease: 'sine.in' }, t + .13));
      tl.to(hd, { rotation: -3, duration: .5, ease: 'sine.inOut' }, 2.3).to(hd, { rotation: 0, duration: .4, ease: 'sine.inOut' }, 3);
      hearts(root, tl, 3.2, R.X(230), R.Y(50), 3, '#ff4f7b');
      return tl; } }; })();
return W;})());
