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
    tl.set(h, { opacity: 1, scale: 0, svgOrigin: `${x + (i - (n - 1) / 2) * 16} ${y}` }, t + i * .12).to(h, { scale: 1.1, y: '-=' + (26 + i * 4), duration: .5, ease: 'back.out(2)' }, t + i * .12).to(h, { opacity: 0, y: '-=18', duration: .35 }, t + i * .12 + .5); }
}
// =====================================================================================================================
// PALACE / قصر: golden domes, tall doors; the lights come on window by window, the doors swing open with warm light, flag waves
W.castle = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="pclW" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff4e0"/><stop offset="1" stop-color="#f0d6b0"/></linearGradient><linearGradient id="pclD" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe27a"/><stop offset="1" stop-color="#d9a020"/></linearGradient></defs>
  <ellipse cx="115" cy="180" rx="104" ry="5" fill="#000" opacity=".12"/>
  <rect x="42" y="176" width="146" height="6" rx="2" fill="#d8c2a0"/><rect x="52" y="171" width="126" height="6" rx="2" fill="#e5d2b2"/>
  <rect x="24" y="104" width="52" height="68" fill="url(#pclW)" stroke="#c9a56a" stroke-width="2.5"/><rect x="154" y="104" width="52" height="68" fill="url(#pclW)" stroke="#c9a56a" stroke-width="2.5"/>
  <path d="M26 104Q50 64 74 104Z" fill="url(#pclD)" stroke="#b27d10" stroke-width="2.5" stroke-linejoin="round"/><path d="M156 104Q180 64 204 104Z" fill="url(#pclD)" stroke="#b27d10" stroke-width="2.5" stroke-linejoin="round"/><path d="M50 74V62M180 74V62" stroke="#b27d10" stroke-width="3"/><circle cx="50" cy="60" r="3.5" fill="#ffd23f"/><circle cx="180" cy="60" r="3.5" fill="#ffd23f"/>
  <rect x="74" y="88" width="82" height="84" fill="url(#pclW)" stroke="#c9a56a" stroke-width="2.5"/><path d="M70 88H160V80H70Z" fill="#e6cf9e" stroke="#c9a56a" stroke-width="2.5"/>
  <path d="M82 80Q82 30 115 30Q148 30 148 80Z" fill="url(#pclD)" stroke="#b27d10" stroke-width="2.5" stroke-linejoin="round"/><path d="M92 76Q92 44 108 38" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".5"/><path d="M115 30V12" stroke="#6a6a72" stroke-width="3"/>
  ${[0, 1, 2, 3].map(i => `<rect x="${84 + i * 18}" y="92" width="7" height="80" fill="#fff" stroke="#c9a56a" stroke-width="1.8"/>`).join('')}
  <path d="M96 172V128Q115 106 134 128V172Z" fill="#3a2410"/><rect id="pclGl" x="98" y="130" width="34" height="42" fill="#ffd96a" opacity="0"/>
  ${part('pclDl', 96, 150, '<path d="M96 172V128Q106 116 115 114V172Z" fill="#8a5a2c" stroke="#5a3a18" stroke-width="2"/><path d="M104 130V170" stroke="#d9a62a" stroke-width="2"/>')}${part('pclDr', 134, 150, '<path d="M134 172V128Q124 116 115 114V172Z" fill="#8a5a2c" stroke="#5a3a18" stroke-width="2"/><path d="M126 130V170" stroke="#d9a62a" stroke-width="2"/>')}
  ${[[36, 124], [56, 124], [168, 124], [188, 124], [96, 100], [134, 100]].map(([x, y], i) => `<g><path d="M${x - 6} ${y + 28}V${y + 6}Q${x} ${y - 6} ${x + 6} ${y + 6}V${y + 28}Z" fill="#6a5a8a" stroke="#c9a56a" stroke-width="2"/><path id="pclL${i}" d="M${x - 6} ${y + 28}V${y + 6}Q${x} ${y - 6} ${x + 6} ${y + 6}V${y + 28}Z" fill="#ffd96a" opacity="0"/></g>`).join('')}
  <g id="pclFg"><path d="M115 12L138 18L115 26Z" fill="#e5484d" stroke="#a83a3e" stroke-width="2"/></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['pclDl', 'pclDr']); const fg = $('#pclFg'); gsap.set(fg, { svgOrigin: '115 19' });
    tl.to(fg, { scaleX: .6, skewY: 6, duration: .22, repeat: 19, yoyo: true, ease: 'sine.inOut' }, 0).call(() => A('b-breeze'), null, .1);
    [4, 5, 0, 1, 2, 3].forEach((w, i) => tl.set($('#pclL' + w), { opacity: .95 }, .4 + i * .3).call(() => A('click'), null, .4 + i * .3));
    tl.call(() => A('chime'), null, 2.3).to($('#pclDl'), { scaleX: .15, duration: .7, ease: 'power2.inOut' }, 2.4).to($('#pclDr'), { scaleX: .15, duration: .7, ease: 'power2.inOut' }, 2.4).to($('#pclGl'), { opacity: .9, duration: .5 }, 2.5).call(() => A('b-whoosh'), null, 2.4);
    sparkles(root, tl, 3.2, 115, 50, 4, '#fff3a8', 26); sparkles(root, tl, 3.4, 50, 80, 3, '#fff3a8', 16); sparkles(root, tl, 3.5, 180, 80, 3, '#fff3a8', 16); tl.call(() => A('c-sparkle'), null, 3.2);
    return tl; }
};
// =====================================================================================================================
// GRAPES / عنب: a bunch hangs from the vine, garden shears snip the stem, the bunch drops into a basket
W.grapes = (() => {
  const rows = [[[92, 18], [112, 16], [132, 18], [152, 16]], [[102, 36], [122, 36], [142, 36]], [[110, 54], [132, 54], [96, 52]], [[116, 72], [132, 70]], [[124, 88]]];
  const cols = ['#7a3fc0', '#8a4fd0', '#6a30b0', '#9a5fe0'];
  return {
    svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><radialGradient id="grpG" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#c8a0f0"/><stop offset="1" stop-color="#5a2a98"/></radialGradient></defs>
  <ellipse cx="115" cy="180" rx="80" ry="5" fill="#000" opacity=".12"/>
  <path d="M10 14Q60 4 112 16Q168 28 222 12" stroke="#7a5230" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M60 8Q72 -8 92 4Q82 18 62 14Z" fill="#4fae48" stroke="#2f7a2c" stroke-width="2"/><path d="M146 20Q162 4 182 16Q170 30 150 26Z" fill="#4fae48" stroke="#2f7a2c" stroke-width="2"/><path d="M168 12Q176 -4 196 6Q188 20 170 16Z" fill="#3f9a3a" stroke="#2f7a2c" stroke-width="2"/>
  <g id="grpBn"><path d="M114 16Q118 28 122 36" stroke="#7a5230" stroke-width="5" fill="none" stroke-linecap="round"/><g transform="translate(-8 24)">
  ${rows.flatMap((r, ri) => r.map(([x, y], j) => `<g><circle cx="${x - 14 + (ri % 2) * 2}" cy="${y}" r="${15 - ri * 1.2}" fill="url(#grpG)" stroke="#47207a" stroke-width="2"/><ellipse cx="${x - 18 + (ri % 2) * 2}" cy="${y - 5}" rx="4" ry="2.6" fill="#fff" opacity=".6"/></g>`)).join('')}</g></g>
  <g id="grpSh" opacity="0">${part('grpA', 112, 36, '<path d="M112 36L158 22" stroke="#c9d0d8" stroke-width="6" stroke-linecap="round"/><path d="M112 36L140 60Q150 66 154 58" stroke="#e5484d" stroke-width="7" fill="none" stroke-linecap="round"/>')}${part('grpB', 112, 36, '<path d="M112 36L158 50" stroke="#c9d0d8" stroke-width="6" stroke-linecap="round"/><path d="M112 36L140 8Q150 2 154 10" stroke="#e5484d" stroke-width="7" fill="none" stroke-linecap="round"/>')}<circle cx="112" cy="36" r="4" fill="#6a6a72"/></g>
  <path d="M60 138H170L162 176Q115 184 68 176Z" fill="#c68a4a" stroke="#8a5a2c" stroke-width="3" stroke-linejoin="round"/><path d="M64 150H166M66 162H164" stroke="#8a5a2c" stroke-width="3"/><path d="M80 138L84 176M100 138L102 178M120 138V179M140 138L138 178M160 138L156 176" stroke="#a8703a" stroke-width="3"/><path d="M58 138Q115 118 172 138" fill="none" stroke="#8a5a2c" stroke-width="6" stroke-linecap="round"/></svg>`,
    build(root, A) {
      const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['grpA', 'grpB']); const bn = $('#grpBn'), sh = $('#grpSh'), a = $('#grpA'), b = $('#grpB'); gsap.set(bn, { svgOrigin: '115 16' });
      tl.to(bn, { rotation: 3, duration: .5, ease: 'sine.inOut', repeat: 3, yoyo: true }, .1).set(sh, { opacity: 1, x: 120 }, .6).to(sh, { x: 0, duration: .6, ease: 'power2.out' }, .6).call(() => A('b-whoosh'), null, .6);
      tl.to(a, { rotation: 14, duration: .12, ease: 'power2.in' }, 1.5).to(b, { rotation: -14, duration: .12, ease: 'power2.in' }, 1.5).call(() => A('de-snap'), null, 1.55).to(a, { rotation: 0, duration: .2 }, 1.8).to(b, { rotation: 0, duration: .2 }, 1.8)
        .to(bn, { y: 32, duration: .5, ease: 'power2.in' }, 1.7).call(() => A('plop'), null, 2.2).to(bn, { y: 26, duration: .12, ease: 'power2.out' }, 2.2).to(bn, { y: 32, duration: .12, ease: 'power2.in' }, 2.32).to(sh, { x: 120, duration: .5 }, 2.2);
      sparkles(root, tl, 2.3, 115, 130, 4, '#e8d0ff', 30); tl.call(() => A('c-sparkle'), null, 2.3).call(() => A('de-yum'), null, 2.7); hearts(root, tl, 2.7, 115, 112, 2, '#a85fe0');
      return tl; }
  };
})();
// =====================================================================================================================
// NEEDLE / إبرة: a big needle stitches up a torn T-shirt, the rip closes
W.needle = (() => {
  const SX = 36, SY = 56, th = o => `M${SX} ${SY}Q${(SX + o.x) / 2 - 10} ${o.y - 20} ${o.x} ${o.y}`;
  const Y = [116, 128, 140, 152, 164];
  return {
    svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="ndlT" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6ad0f8"/><stop offset="1" stop-color="#2f9bd0"/></linearGradient></defs><ellipse cx="115" cy="180" rx="78" ry="5" fill="#000" opacity=".12"/>
  <path d="M72 70L98 60Q115 74 132 60L158 70L186 98L160 114L152 104V176H78V104L70 114L44 98Z" fill="url(#ndlT)" stroke="#1f78a8" stroke-width="3" stroke-linejoin="round"/><path d="M98 60Q115 74 132 60" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/><path d="M82 84L84 104M148 84L146 104" stroke="#fff" stroke-width="3" opacity=".25"/>
  <g id="ndlGp"><path d="M112 104L120 112L110 118L122 126L108 132L122 140L110 146L122 154L110 160L120 166L116 176H108L112 104Z" fill="#1c4a66"/><path d="M110 104L120 112L110 118L122 126L108 132L122 140L110 146L122 154L110 160L120 166" fill="none" stroke="#9ad8f5" stroke-width="2" stroke-linecap="round" stroke-dasharray="2 5"/></g>
  <g id="ndlSt">${Y.map((y, i) => `<path class="ndlS" d="M104 ${y}L128 ${y + 2}" stroke="#ffd23f" stroke-width="4.5" stroke-linecap="round"/>`).join('')}</g>
  <rect x="14" y="36" width="32" height="42" rx="6" fill="#e5484d" stroke="#a83a3e" stroke-width="2.5"/><rect x="10" y="30" width="40" height="9" rx="4" fill="#d9a62a"/><rect x="10" y="75" width="40" height="9" rx="4" fill="#d9a62a"/><path d="M18 46H42M18 56H42M18 66H42" stroke="#ffd23f" stroke-width="3" opacity=".8"/>
  <path id="ndlTh" d="${th({ x: 150, y: 56 })}" fill="none" stroke="#ffd23f" stroke-width="3.5" stroke-linecap="round"/>
  <g id="ndlN" transform="translate(112 122)"><path d="M0 0L68 -62" stroke="#aab4c0" stroke-width="8" stroke-linecap="round"/><path d="M0 0L68 -62" stroke="#fff" stroke-width="2.4" opacity=".8" transform="translate(-1.5 -1.5)"/><ellipse cx="66" cy="-60" rx="3.6" ry="8" fill="#fff" stroke="#7a8794" stroke-width="2.4" transform="rotate(48 66 -60)"/></g></svg>`,
    build(root, A) {
      const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s), o = { x: 112, y: 100 }, n = $('#ndlN'), t = $('#ndlTh'), S = [...root.querySelectorAll('.ndlS')], gp = $('#ndlGp'), st = $('#ndlSt'); S.forEach(s => gsap.set(s, { opacity: 0 })); gsap.set([gp, st], { svgOrigin: '115 140' });
      const draw = () => { n.setAttribute('transform', `translate(${o.x} ${o.y})`); t.setAttribute('d', th({ x: o.x + 66, y: o.y - 60 })); }; draw(); tl.eventCallback('onUpdate', draw);
      tl.to(o, { x: 112, y: 100, duration: .1 }, 0);
      S.forEach((s, i) => { const tt = .4 + i * .6, y = Y[i]; tl.to(o, { x: 106, y: y - 6, duration: .2, ease: 'power1.inOut' }, tt - .2).to(o, { x: 124, y: y + 2, duration: .16, ease: 'power2.in' }, tt).call(() => A('tiptap'), null, tt + .12).set(s, { opacity: 1 }, tt + .14).to(o, { x: 108, y: y + 4, duration: .16 }, tt + .2); });
      tl.to(o, { x: 118, y: 88, duration: .35 }, 3.5).to([gp, st], { scaleX: .12, duration: .5, ease: 'power2.inOut' }, 3.6).call(() => A('pop'), null, 3.7).call(() => A('c-sparkle'), null, 4.0); sparkles(root, tl, 4.0, 115, 130, 5, '#fff3a8', 40);
      return tl; }
  };
})();
// =====================================================================================================================
// PEAR / كمثرى: bitten four times from the sides (crunch), only the core with seeds is left, yum
W.pear = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="prxG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d8e84a"/><stop offset="1" stop-color="#8fbf2a"/></linearGradient>
  <mask id="prxM" maskUnits="userSpaceOnUse" x="0" y="0" width="230" height="200"><rect x="0" y="0" width="230" height="200" fill="#fff"/><circle id="prxB1" cx="152" cy="108" r="0" fill="#000"/><circle id="prxB2" cx="150" cy="146" r="0" fill="#000"/><circle id="prxB3" cx="80" cy="108" r="0" fill="#000"/><circle id="prxB4" cx="82" cy="146" r="0" fill="#000"/><rect id="prxB5" x="0" y="30" width="0" height="160" fill="#000"/><rect id="prxB6" x="230" y="30" width="0" height="160" fill="#000"/></mask></defs>
  <ellipse cx="115" cy="178" rx="52" ry="5" fill="#000" opacity=".13"/>
  <g id="prxCo"><path d="M104 70Q115 60 126 70L124 150Q115 164 106 150Z" fill="#f6efc8" stroke="#c9b86a" stroke-width="2.5"/><path d="M110 96Q113 100 110 104Q107 100 110 96ZM120 110Q123 114 120 118Q117 114 120 110ZM112 126Q115 130 112 134Q109 130 112 126Z" fill="#4a2c12"/></g>
  <path d="M115 42V28" stroke="#6a4a2a" stroke-width="5" stroke-linecap="round"/><path d="M116 32Q134 20 148 30Q134 42 118 36Z" fill="#4fae48" stroke="#2f7a2c" stroke-width="2"/>
  <g mask="url(#prxM)"><path d="M115 44C100 44 96 66 90 84C70 104 62 132 82 156C100 176 130 176 148 156C168 132 160 104 140 84C134 66 130 44 115 44Z" fill="url(#prxG)" stroke="#6a9a1c" stroke-width="3" stroke-linejoin="round"/><ellipse cx="96" cy="120" rx="8" ry="20" fill="#fff" opacity=".3" transform="rotate(10 96 120)"/><circle cx="120" cy="104" r="1.6" fill="#6a9a1c"/><circle cx="108" cy="136" r="1.6" fill="#6a9a1c"/><circle cx="130" cy="140" r="1.6" fill="#6a9a1c"/></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s), b = n => $('#prxB' + n);
    tl.to(root.querySelector('svg'), { x: 0, duration: .01 }, 0);
    [[1, 152, .4], [2, 150, .9], [3, 80, 1.5], [4, 82, 2.0]].forEach(([n, cx, t], i) => { const r = [26, 24, 26, 24][i]; tl.to(b(n), { attr: { r }, duration: .12 }, t).call(() => A('de-bite-crunch'), null, t); puffs(root, tl, t + .05, cx, 120, '#d8e84a', 4, 18, 10); });
    tl.to(b(5), { attr: { width: 118 }, duration: .3 }, 2.7).to(b(6), { attr: { x: 112, width: 118 }, duration: .3 }, 2.7).call(() => A('de-bite-crunch'), null, 2.72).call(() => A('de-yum'), null, 3.1);
    hearts(root, tl, 3.1, 115, 52, 3); return tl; }
};
// =====================================================================================================================
// EGGPLANT / باذنجان: a knife chops it in two, the halves open showing the pale flesh with seeds
W.eggplant = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="egpG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a4fb8"/><stop offset="1" stop-color="#3f1a68"/></linearGradient><clipPath id="egpL"><rect x="0" y="0" width="115" height="200"/></clipPath><clipPath id="egpR"><rect x="115" y="0" width="115" height="200"/></clipPath>
  <linearGradient id="egpK" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f7fa"/><stop offset="1" stop-color="#aab6c3"/></linearGradient></defs>
  <ellipse cx="115" cy="178" rx="62" ry="5" fill="#000" opacity=".13"/>
  <g id="egpIn"><path d="M115 44C98 46 94 70 88 96C78 130 80 160 102 172C112 178 128 178 138 172C160 160 152 126 142 96C136 70 132 46 115 44Z" fill="#f6efc8" stroke="#4a2070" stroke-width="7" stroke-linejoin="round"/>${[[106, 110], [124, 106], [112, 128], [128, 126], [118, 146], [104, 148]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.6" ry="1.8" fill="#8a7a3a"/>`).join('')}</g>
  ${['egpA', 'egpB'].map((id, k) => part(id, 115, 172, `<g clip-path="url(#${k ? 'egpR' : 'egpL'})"><path d="M115 44C98 46 94 70 88 96C78 130 80 160 102 172C112 178 128 178 138 172C160 160 152 126 142 96C136 70 132 46 115 44Z" fill="url(#egpG)" stroke="#2a1048" stroke-width="3" stroke-linejoin="round"/><ellipse cx="100" cy="116" rx="6" ry="22" fill="#fff" opacity=".28" transform="rotate(8 100 116)"/><path d="M115 48L100 40L108 56L96 58L110 66L102 78L115 70L128 78L120 66L134 58L122 56L130 40Z" fill="#4fae48" stroke="#2f7a2c" stroke-width="2" stroke-linejoin="round"/><rect x="111" y="26" width="8" height="20" rx="3" fill="#3f9a3a"/></g>`)).join('')}
  <g id="egpKn" opacity="0"><rect x="111" y="-20" width="8" height="34" rx="3" fill="#7a4a24"/><path d="M108 14H122V92L108 104Z" fill="url(#egpK)" stroke="#8795a5" stroke-width="2" stroke-linejoin="round"/></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['egpA', 'egpB']); const a = $('#egpA'), b = $('#egpB'), kn = $('#egpKn'), ax = gsap.getProperty(a, 'x'), bx = gsap.getProperty(b, 'x');
    tl.to([a, b], { rotation: i => i ? 2 : -2, duration: .07, repeat: 3, yoyo: true }, .2).set(kn, { opacity: 1, y: -60 }, .5).to(kn, { y: 60, duration: .25, ease: 'power2.in' }, .5).call(() => A('de-chop'), null, .72).to(kn, { y: -80, duration: .3 }, .95).set(kn, { opacity: 0 }, 1.25)
      .to(a, { x: ax - 26, rotation: -12, duration: .5, ease: 'back.out(1.6)' }, .8).to(b, { x: bx + 26, rotation: 12, duration: .5, ease: 'back.out(1.6)' }, .8).call(() => A('pop'), null, .85);
    sparkles(root, tl, 1.3, 115, 110, 4, '#fff6c8', 28); tl.call(() => A('c-sparkle'), null, 1.3).to(a, { x: ax, rotation: 0, duration: .6 }, 3.0).to(b, { x: bx, rotation: 0, duration: .6 }, 3.0);
    return tl; }
};
// =====================================================================================================================
// DRESS / فستان: swings on its hanger, then the skirt twirls with sparkles
W.dress = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="drsG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8cc0"/><stop offset="1" stop-color="#e5488e"/></linearGradient></defs>
  <ellipse cx="115" cy="182" rx="56" ry="5" fill="#000" opacity=".12"/><g id="drsAll"><path d="M115 6Q124 6 124 14Q124 20 115 22V30" stroke="#6a6a72" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M115 30L70 52Q64 56 72 58H158Q166 56 160 52Z" fill="none" stroke="#c9a56a" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>
  <path d="M96 58L100 90L130 90L134 58L128 58L124 80H106L102 58Z" fill="url(#drsG)"/><path d="M100 60Q115 76 130 60" fill="none" stroke="#fff" stroke-width="3" opacity=".6"/>
  <path d="M104 78H126L130 96H100Z" fill="url(#drsG)"/><rect x="98" y="92" width="34" height="8" rx="3" fill="#ffd23f"/><path d="M115 96L104 106L108 92ZM115 96L126 106L122 92Z" fill="#ffb02e" stroke="#c28a08" stroke-width="1.5"/>
  ${part('drsSk', 115, 100, '<path d="M100 100L66 172Q115 190 164 172L130 100Z" fill="url(#drsG)"/><path d="M84 130Q88 148 80 164M115 106V178M146 130Q142 148 150 164" stroke="#c4306e" stroke-width="2" fill="none" opacity=".45"/>' + [[88, 150], [112, 160], [138, 152], [100, 128], [128, 130]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.4" fill="#fff" opacity=".85"/>`).join('') + '<path d="M70 168Q115 184 160 168" fill="none" stroke="#fff" stroke-width="3" opacity=".6"/>')}</g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['drsSk']); const all = $('#drsAll'), sk = $('#drsSk'); gsap.set(all, { svgOrigin: '115 12' });
    tl.to(all, { rotation: 7, duration: .5, ease: 'sine.inOut', repeat: 3, yoyo: true }, .1).call(() => A('de-cloth'), null, .2).to(all, { rotation: 0, duration: .3 }, 2.1)
      .to(sk, { scaleX: .55, duration: .18, repeat: 7, yoyo: true, ease: 'sine.inOut' }, 2.4).call(() => A('chime'), null, 2.4);
    sparkles(root, tl, 2.5, 115, 140, 5, '#fff3a8', 56); sparkles(root, tl, 3.2, 115, 140, 5, '#ffffff', 60); tl.call(() => A('c-sparkle'), null, 3.2);
    return tl; }
};
// =====================================================================================================================
// GLOVES / قفاز: the pair claps twice, then both wave
W.gloves = (() => {
  const glove = (id, x, col, dk, flip) => part(id, x, 150, `<g transform="${flip ? `translate(${2 * x} 0) scale(-1 1)` : ''}"><rect x="${x - 24}" y="116" width="48" height="40" rx="8" fill="#fff" stroke="#dfe6ee" stroke-width="2.5"/><rect x="${x - 22}" y="92" width="44" height="40" rx="16" fill="${col}" stroke="${dk}" stroke-width="3"/>${[-18, -6, 6, 18].map((d, i) => `<rect x="${x + d - 6}" y="${62 + Math.abs(i - 1.5) * 8}" width="12" height="${40 - Math.abs(i - 1.5) * 8}" rx="6" fill="${col}" stroke="${dk}" stroke-width="3"/>`).join('')}<path d="M${x - 22} 118Q${x - 40} 108 ${x - 34} 96Q${x - 28} 90 ${x - 22} 104Z" fill="${col}" stroke="${dk}" stroke-width="3" stroke-linejoin="round"/><path d="M${x - 14} 100V120" stroke="#fff" stroke-width="3" opacity=".35"/></g>`);
  return {
    svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><ellipse cx="115" cy="178" rx="84" ry="5" fill="#000" opacity=".12"/>${glove('glvA', 66, '#ff6a5a', '#b3352a', false)}${glove('glvB', 164, '#4ec1f0', '#1f78a8', true)}</svg>`,
    build(root, A) {
      const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['glvA', 'glvB']); const a = $('#glvA'), b = $('#glvB'), ax = gsap.getProperty(a, 'x'), bx = gsap.getProperty(b, 'x');
      [.4, 1.1].forEach(t => { tl.to(a, { x: ax + 34, rotation: 14, duration: .18, ease: 'power2.in' }, t).to(b, { x: bx - 34, rotation: -14, duration: .18, ease: 'power2.in' }, t).call(() => A('b-clap'), null, t + .18).to(a, { x: ax, rotation: 0, duration: .25 }, t + .22).to(b, { x: bx, rotation: 0, duration: .25 }, t + .22); });
      tl.to(a, { rotation: -16, duration: .2, repeat: 5, yoyo: true }, 2.0).to(b, { rotation: 16, duration: .2, repeat: 5, yoyo: true }, 2.1).to([a, b], { rotation: 0, duration: .2 }, 3.3).call(() => A('de-cloth'), null, 2.0);
      sparkles(root, tl, .6, 115, 100, 3, '#fff3a8', 22); sparkles(root, tl, 1.3, 115, 100, 3, '#fff3a8', 22);
      return tl; }
  };
})();
// =====================================================================================================================
// WINDOW / شباك: the two sashes swing open, sky with sun and a bird appears, curtain breeze
W.window = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="wndS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fd0ff"/><stop offset="1" stop-color="#d8f2ff"/></linearGradient></defs>
  <ellipse cx="115" cy="184" rx="86" ry="5" fill="#000" opacity=".12"/><rect x="34" y="22" width="162" height="150" rx="6" fill="#a8703a" stroke="#6a4524" stroke-width="3"/><rect x="42" y="30" width="146" height="134" fill="url(#wndS)"/>
  <g id="wndSk"><circle cx="150" cy="62" r="16" fill="#ffd23f"/><path d="M150 36V30M150 94V88M124 62H118M182 62H176" stroke="#ffd23f" stroke-width="3" stroke-linecap="round"/><path d="M56 118Q56 104 72 106Q78 92 96 98Q110 90 118 106Q132 106 130 120Z" fill="#fff"/><path id="wndBd" d="M0 0Q8 -8 16 0Q24 -8 32 0" stroke="#3a3a42" stroke-width="3" fill="none" stroke-linecap="round" opacity="0" transform="translate(50 50)"/></g>
  <rect x="34" y="164" width="162" height="12" rx="4" fill="#8a5a2c" stroke="#6a4524" stroke-width="2.5"/>
  ${part('wndL', 42, 97, '<rect x="42" y="30" width="73" height="134" fill="#bfe8ff" fill-opacity=".55" stroke="#fff" stroke-width="6"/><path d="M78 30V164M42 97H115" stroke="#fff" stroke-width="4"/><path d="M50 40L66 40L50 60Z" fill="#fff" opacity=".6"/><circle cx="108" cy="100" r="3.5" fill="#d9a62a"/>')}${part('wndR', 188, 97, '<rect x="115" y="30" width="73" height="134" fill="#bfe8ff" fill-opacity=".55" stroke="#fff" stroke-width="6"/><path d="M151 30V164M115 97H188" stroke="#fff" stroke-width="4"/><circle cx="122" cy="100" r="3.5" fill="#d9a62a"/>')}</svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['wndL', 'wndR']); const l = $('#wndL'), r = $('#wndR'), bd = $('#wndBd');
    tl.call(() => A('b-lock'), null, .3).to(l, { scaleX: .12, duration: .8, ease: 'power2.inOut' }, .5).to(r, { scaleX: .12, duration: .8, ease: 'power2.inOut' }, .5).call(() => A('b-breeze'), null, .6)
      .set(bd, { opacity: 1 }, 1.5).to(bd, { x: 170, y: 40, duration: 1.4, ease: 'sine.inOut' }, 1.5).call(() => A('b-chirp'), null, 1.6).to(bd, { scaleY: -1, duration: .12, repeat: 9, yoyo: true }, 1.5).set(bd, { opacity: 0 }, 2.9)
      .to(l, { scaleX: 1, duration: .6 }, 3.2).to(r, { scaleX: 1, duration: .6 }, 3.2);
    sparkles(root, tl, 1.4, 150, 62, 3, '#fff3a8', 24); return tl; }
};
// =====================================================================================================================
// IRON / مكواة: a big iron glides over a thin wrinkled T-shirt on the board with steam; the wrinkles vanish, the shirt shines
W.iron = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="irnG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fa3b8"/><stop offset="1" stop-color="#55677a"/></linearGradient><linearGradient id="irnT" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fc3f5"/><stop offset="1" stop-color="#3a9ad9"/></linearGradient></defs>
  <ellipse cx="115" cy="186" rx="96" ry="5" fill="#000" opacity=".12"/>
  <path d="M60 150L44 184M170 150L186 184" stroke="#6c7a89" stroke-width="6" stroke-linecap="round"/>
  <path d="M14 140Q14 132 26 132H204Q216 132 216 140Q216 152 204 152H26Q14 152 14 140Z" fill="#9aa8b6" stroke="#6c7a89" stroke-width="3"/>
  <path d="M70 62L100 50Q115 64 130 50L160 62L192 92L168 106L158 98V138H72V98L62 106L38 92Z" fill="url(#irnT)" stroke="#2a78b4" stroke-width="3" stroke-linejoin="round"/>
  <path d="M100 50Q115 64 130 50" fill="none" stroke="#2a78b4" stroke-width="3"/>
  <g id="irnW1" stroke="#1d6aa3" stroke-width="3" fill="none" stroke-linecap="round" opacity=".85"><path d="M80 84L92 92L82 100L94 108L84 118"/><path d="M52 92L64 98"/></g>
  <g id="irnW2" stroke="#1d6aa3" stroke-width="3" fill="none" stroke-linecap="round" opacity=".85"><path d="M108 78L120 88L110 98L122 108L112 120L122 130"/></g>
  <g id="irnW3" stroke="#1d6aa3" stroke-width="3" fill="none" stroke-linecap="round" opacity=".85"><path d="M142 82L152 92L142 102L152 112L144 124"/><path d="M172 94L182 98"/></g>
  <g transform="translate(24 62)"><g id="irnIr"><path d="M4 50L96 50Q108 50 104 40Q96 18 66 12L20 12Q4 14 4 50Z" fill="url(#irnG)" stroke="#2f3a46" stroke-width="3" stroke-linejoin="round"/>
   <path d="M0 50H106Q112 58 104 58H2Q-4 58 0 50Z" fill="#dfe6ee" stroke="#8795a5" stroke-width="2.5" stroke-linejoin="round"/>
   <path d="M26 12Q22 -14 48 -14H62Q74 -12 72 12" fill="#e5484d" stroke="#a83a3e" stroke-width="3.5" stroke-linejoin="round"/><path d="M40 12Q40 -2 52 -2H58Q64 0 62 12" fill="#fff7e8" opacity=".9"/>
   <circle cx="86" cy="30" r="7" fill="#f6c244" stroke="#c78d1d" stroke-width="2.5"/><path d="M86 25V30" stroke="#8a5a0a" stroke-width="2.5" stroke-linecap="round"/><path d="M18 44H92" stroke="#fff" stroke-opacity=".5" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 10"/></g></g>
  </svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s), ir = $('#irnIr'); 
    const fade = (id, t) => tl.to($(id), { opacity: 0, duration: .3 }, t);
    tl.call(() => A('b-hiss'), null, .2).to(ir, { x: 74, duration: 1.1, ease: 'sine.inOut' }, .2); fade('#irnW1', .45); fade('#irnW2', .8); fade('#irnW3', 1.15);
    tl.to(ir, { x: -4, duration: 1.0, ease: 'sine.inOut' }, 1.5).call(() => A('b-hiss'), null, 1.5);
    const g = fx2(root.querySelector('svg')); for (let i = 0; i < 9; i++) { const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('r', 5 + (i % 3) * 2); c.setAttribute('fill', '#fff'); c.setAttribute('stroke', '#cfd8e2'); c.setAttribute('stroke-width', 1); c.setAttribute('opacity', 0); g.appendChild(c);
      const t = .45 + i * .27, fwd = t < 1.5, x = fwd ? 36 + (t - .2) * 66 : 36 + (2.5 - t) * 76; tl.set(c, { opacity: .9, x: x + 40, y: 100 }, t).to(c, { y: 52, x: x + 40 + (i % 2 ? 10 : -10), scale: 1.5, duration: .75, ease: 'power1.out' }, t).to(c, { opacity: 0, duration: .3 }, t + .5); }
    tl.to(ir, { y: -14, rotation: -6, duration: .35, ease: 'power2.out' }, 2.6); sparkles(root, tl, 2.85, 115, 94, 5, '#fff3a8', 38); tl.call(() => A('c-sparkle'), null, 2.85).to(ir, { y: 0, rotation: 0, duration: .3 }, 3.3);
    return tl; }
};
// =====================================================================================================================
// CUP / فنجان: steam curls up, the cup is lifted and tilted for a sip, then put back
W.cup = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="cupG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#dfe6ee"/></linearGradient></defs>
  <ellipse cx="115" cy="182" rx="80" ry="5" fill="#000" opacity=".12"/><ellipse cx="115" cy="170" rx="74" ry="12" fill="url(#cupG)" stroke="#c4cfdb" stroke-width="3"/><ellipse cx="115" cy="168" rx="46" ry="6" fill="#dfe6ee"/>
  <g id="cupAll"><path d="M156 112Q188 104 184 132Q180 152 150 146" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round"/><path d="M156 112Q188 104 184 132Q180 152 150 146" fill="none" stroke="#c4cfdb" stroke-width="3" stroke-linecap="round"/>
  <path d="M60 100H162Q162 170 112 170Q60 170 60 100Z" fill="url(#cupG)" stroke="#c4cfdb" stroke-width="3" stroke-linejoin="round"/><ellipse cx="111" cy="100" rx="51" ry="11" fill="#b0763c" stroke="#c4cfdb" stroke-width="3"/><ellipse cx="111" cy="102" rx="42" ry="7" fill="#8a5528"/><path d="M72 114Q72 150 90 160" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/><path d="M96 134Q111 128 126 134" stroke="#e5484d" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/><circle cx="111" cy="146" r="6" fill="none" stroke="#e5484d" stroke-width="2.5" opacity=".7"/></g>
  <g id="cupSt" fill="none" stroke="#c4cfdb" stroke-width="4" stroke-linecap="round" opacity="0"><path d="M92 90Q82 76 92 62T92 34"/><path d="M114 88Q104 74 114 60T114 30"/><path d="M136 90Q126 76 136 62T136 34"/></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s), all = $('#cupAll'), st = $('#cupSt'); gsap.set(all, { svgOrigin: '111 168' });
    tl.set(st, { opacity: .8 }, .1).to(st, { y: -14, duration: 1.2, repeat: 2, ease: 'sine.out' }, .1).call(() => A('de-sparkle'), null, .1)
      .to(all, { y: -34, x: -6, rotation: -14, duration: .6, ease: 'sine.inOut' }, 1.4).call(() => A('de-sip'), null, 1.9).to(all, { rotation: -22, duration: .3 }, 2.0).to(all, { y: 0, x: 0, rotation: 0, duration: .6, ease: 'sine.inOut' }, 2.7).call(() => A('click'), null, 3.3).to(st, { opacity: 0, duration: .5 }, 3.0);
    hearts(root, tl, 2.3, 111, 60, 2); return tl; }
};
// =====================================================================================================================
// COIN / جنيه: a one-pound coin is tossed up, spins (flips) and lands with a ring
W.coin = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><radialGradient id="coiG" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#fff2a0"/><stop offset="1" stop-color="#d9a020"/></radialGradient></defs>
  <ellipse id="coiSh" cx="115" cy="178" rx="52" ry="6" fill="#000" opacity=".14"/><g id="coiAll"><circle cx="115" cy="118" r="54" fill="url(#coiG)" stroke="#b27d10" stroke-width="5"/><circle cx="115" cy="118" r="43" fill="none" stroke="#b27d10" stroke-width="2.5" stroke-dasharray="3 4"/><circle cx="115" cy="118" r="34" fill="#f2c83a" stroke="#d9a020" stroke-width="2.5"/>
  <text x="115" y="134" text-anchor="middle" font-family="Arial,Tahoma,sans-serif" font-weight="900" font-size="46" fill="#a8680c">1</text><path d="M80 80Q96 66 118 66" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".55"/></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s), all = $('#coiAll'), sh = $('#coiSh'); gsap.set(all, { svgOrigin: '115 118' });
    [.3, 1.9].forEach((t, i) => { tl.call(() => A('b-whoosh'), null, t).to(all, { y: -66, duration: .5, ease: 'power2.out' }, t).to(all, { y: 56, duration: .5, ease: 'power2.in' }, t + .5).to(all, { scaleX: -1, duration: .18, repeat: 5, yoyo: true, ease: 'none' }, t).to(sh, { scaleX: .5, opacity: .06, svgOrigin: '115 178', duration: .5 }, t).to(sh, { scaleX: 1, opacity: .14, duration: .5 }, t + .5).call(() => A('de-clink'), null, t + 1.0).to(all, { y: 0, duration: .001 }, t + 1.0); });
    tl.to(all, { y: 0, scaleX: 1, duration: .1 }, 1.45);
    sparkles(root, tl, 1.4, 115, 118, 4, '#fff3a8', 56); sparkles(root, tl, 3.0, 115, 118, 4, '#fff3a8', 56); tl.call(() => A('chime'), null, 3.0); return tl; }
};
// =====================================================================================================================
// SINK / حوض: the tap handle turns, water runs and the basin fills with bubbles
W.sink = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="snkW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ad4ff"/><stop offset="1" stop-color="#3fa4e8"/></linearGradient><clipPath id="snkC"><path d="M56 124H174L162 168Q115 178 68 168Z"/></clipPath></defs>
  <ellipse cx="115" cy="184" rx="86" ry="5" fill="#000" opacity=".12"/><path d="M52 118H178Q178 124 170 126L160 170Q115 184 70 170L60 126Q52 124 52 118Z" fill="#fff" stroke="#c4cfdb" stroke-width="3" stroke-linejoin="round"/><g clip-path="url(#snkC)"><rect id="snkLv" x="50" y="170" width="130" height="0" fill="url(#snkW)" opacity=".9"/></g><ellipse cx="115" cy="124" rx="58" ry="5" fill="none" stroke="#c4cfdb" stroke-width="3"/>
  <rect x="104" y="40" width="22" height="58" fill="#c8d2dc" stroke="#8795a5" stroke-width="2.5"/><path d="M96 42Q96 22 118 22H150Q168 24 168 44V52H154V44Q154 38 148 38H120Q112 38 112 48V98H96Z" fill="#dfe6ee" stroke="#8795a5" stroke-width="2.5" stroke-linejoin="round"/><rect x="146" y="50" width="26" height="9" rx="3" fill="#c8d2dc" stroke="#8795a5" stroke-width="2.5"/>
  ${part('snkHd', 112, 30, '<rect x="100" y="14" width="24" height="9" rx="4" fill="#e5484d"/><rect x="108" y="22" width="8" height="8" fill="#a83a3e"/>')}<rect id="snkSt" x="154" y="59" width="12" height="0" rx="5" fill="#8ad4ff" opacity=".9"/></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['snkHd']); const hd = $('#snkHd'), st = $('#snkSt'), lv = $('#snkLv');
    tl.to(hd, { rotation: 40, duration: .3 }, .2).call(() => A('b-squeak'), null, .2).call(() => A('c-water'), null, .5).to(st, { attr: { height: 108 }, duration: .25, ease: 'power1.in' }, .5).to(lv, { attr: { y: 134, height: 36 }, duration: 2.2, ease: 'power1.in' }, .8);
    const g = fx2(root.querySelector('svg')); for (let i = 0; i < 7; i++) { const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('r', 3 + (i % 3) * 1.6); c.setAttribute('fill', '#fff'); c.setAttribute('fill-opacity', .6); c.setAttribute('stroke', '#8ad4ff'); c.setAttribute('opacity', 0); g.appendChild(c); const t = 1.6 + i * .25, x = 90 + (i * 13) % 70; tl.set(c, { opacity: 1, x, y: 150 }, t).to(c, { y: 118 - (i % 3) * 8, duration: .7, ease: 'sine.out' }, t).to(c, { opacity: 0, duration: .2 }, t + .6); }
    tl.to(hd, { rotation: 0, duration: .3 }, 3.2).to(st, { attr: { height: 0 }, duration: .2 }, 3.2).call(() => A('c-sparkle'), null, 3.4); sparkles(root, tl, 3.4, 115, 140, 3, '#e8f6ff', 36); return tl; }
};
// =====================================================================================================================
// RULER / مسطرة: a pencil slides along the ruler and draws a straight line
W.ruler = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="rulG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe27a"/><stop offset="1" stop-color="#f2b81a"/></linearGradient></defs>
  <ellipse cx="115" cy="178" rx="92" ry="5" fill="#000" opacity=".12"/><rect x="16" y="104" width="198" height="62" rx="8" fill="#fff" stroke="#dfe6ee" stroke-width="2.5"/>
  <rect id="rulLn" x="26" y="98" width="0" height="4" rx="2" fill="#2a2a32"/>
  <rect x="26" y="112" width="178" height="40" rx="4" fill="url(#rulG)" stroke="#c28a08" stroke-width="3"/>${[...Array(18)].map((_, i) => `<path d="M${36 + i * 9.6} 112V${i % 5 ? 124 : 132}" stroke="#7a5208" stroke-width="2"/>`).join('')}${[0, 1, 2, 3].map(i => `<text x="${36 + i * 48 - 3}" y="148" font-family="Arial,sans-serif" font-weight="700" font-size="11" fill="#7a5208">${i * 5}</text>`).join('')}
  <g id="rulPn" transform="translate(26 98)"><path d="M0 0L12 -34L22 -30L8 2Z" fill="#ffd23f" stroke="#c28a08" stroke-width="2"/><path d="M0 0L5 -2L3.5 -8Z" fill="#f1c9a0"/><path d="M-0.5 0L1.6 -4L3.2 -3Z" fill="#222"/><path d="M12 -34L22 -30L25 -38L16 -42Z" fill="#ff8cc0" stroke="#c4488a" stroke-width="2"/></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s), ln = $('#rulLn'), pn = $('#rulPn'); gsap.set(pn, { x: 26 });
    tl.call(() => A('b-write'), null, .3).to(pn, { x: 190, duration: 1.4, ease: 'sine.inOut' }, .3).to(ln, { attr: { width: 164 }, duration: 1.4, ease: 'sine.inOut' }, .3).to(pn, { x: 190, y: 78, duration: .3 }, 1.8)
      .to(pn, { x: 26, y: 78, duration: .6, ease: 'sine.inOut' }, 2.1).to(pn, { y: 98, duration: .2 }, 2.7).call(() => A('c-sparkle'), null, 2.8); sparkles(root, tl, 2.8, 110, 100, 4, '#fff3a8', 60); return tl; }
};
// =====================================================================================================================
// TOY RINGS / لعبة: the coloured rings drop one after the other onto the pole
W.toyrings = (() => {
  const R = [['tyrA', 62, '#e5484d', 150], ['tyrB', 52, '#ffb02e', 132], ['tyrC', 42, '#4fae48', 114], ['tyrD', 32, '#4ec1f0', 96]];
  return {
    svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><ellipse cx="115" cy="184" rx="70" ry="5" fill="#000" opacity=".12"/><ellipse cx="115" cy="170" rx="66" ry="12" fill="#8a5a2c" stroke="#6a4524" stroke-width="3"/><rect x="108" y="40" width="14" height="128" rx="6" fill="#d9a62a" stroke="#b27d10" stroke-width="2.5"/><circle cx="115" cy="38" r="9" fill="#e5484d" stroke="#a83a3e" stroke-width="2.5"/>
  ${R.map(([id, rx, c, y]) => part(id, 115, y, `<ellipse cx="115" cy="${y}" rx="${rx}" ry="${rx * .3}" fill="none" stroke="${c}" stroke-width="13"/><ellipse cx="115" cy="${y - 2}" rx="${rx}" ry="${rx * .3}" fill="none" stroke="#fff" stroke-width="3" opacity=".4"/>`)).join('')}</svg>`,
    build(root, A) {
      const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, R.map(r => r[0])); const els = R.map(r => $('#' + r[0]));
      els.forEach((e, i) => { const by = gsap.getProperty(e, 'y'), t = .3 + i * .7; tl.set(e, { opacity: 0, y: by - 110, rotation: i % 2 ? 8 : -8 }, 0).set(e, { opacity: 1 }, t).call(() => A('b-whoosh'), null, t).to(e, { y: by, rotation: 0, duration: .45, ease: 'power2.in' }, t).call(() => A('plop'), null, t + .44).to(e, { y: by - 6, duration: .1, yoyo: true, repeat: 1 }, t + .45); });
      sparkles(root, tl, 3.3, 115, 100, 5, '#fff3a8', 56); tl.call(() => A('chime'), null, 3.3); return tl; }
  };
})();
// =====================================================================================================================
// DRAWER / درج: the top drawer slides open with a knock, folded clothes and sparkles show inside, then it closes
W.drawer = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="drwG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c88a4a"/><stop offset="1" stop-color="#a8703a"/></linearGradient></defs>
  <ellipse cx="115" cy="184" rx="80" ry="5" fill="#000" opacity=".12"/><rect x="40" y="46" width="150" height="130" rx="6" fill="url(#drwG)" stroke="#6a4524" stroke-width="3"/><rect x="34" y="40" width="162" height="12" rx="4" fill="#d9a05a" stroke="#6a4524" stroke-width="3"/>
  <g id="drwIn" opacity="0"><rect x="50" y="58" width="130" height="40" rx="3" fill="#3a2410"/><rect x="56" y="70" width="52" height="26" rx="4" fill="#4ec1f0"/><rect x="112" y="66" width="60" height="30" rx="4" fill="#ff7aa8"/><path d="M60 80H104M116 76H168" stroke="#fff" stroke-width="3" opacity=".5"/></g>
  ${part('drwFr', 115, 78, '<rect x="48" y="58" width="134" height="40" rx="4" fill="#b87a3a" stroke="#6a4524" stroke-width="3"/><rect x="58" y="66" width="114" height="24" rx="3" fill="none" stroke="#8a5a2c" stroke-width="2.5"/><circle cx="115" cy="78" r="6" fill="#ffd23f" stroke="#c28a08" stroke-width="2"/>')}
  <rect x="48" y="102" width="134" height="32" rx="4" fill="#b87a3a" stroke="#6a4524" stroke-width="3"/><rect x="58" y="108" width="114" height="20" rx="3" fill="none" stroke="#8a5a2c" stroke-width="2.5"/><circle cx="115" cy="118" r="6" fill="#ffd23f" stroke="#c28a08" stroke-width="2"/>
  <rect x="48" y="138" width="134" height="32" rx="4" fill="#b87a3a" stroke="#6a4524" stroke-width="3"/><rect x="58" y="144" width="114" height="20" rx="3" fill="none" stroke="#8a5a2c" stroke-width="2.5"/><circle cx="115" cy="154" r="6" fill="#ffd23f" stroke="#c28a08" stroke-width="2"/></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['drwFr']); const fr = $('#drwFr'), inn = $('#drwIn');
    tl.call(() => A('b-knock'), null, .2).to(fr, { y: '+=2', duration: .06, repeat: 3, yoyo: true }, .2).set(inn, { opacity: 1 }, .8).to(fr, { y: '+=30', scaleX: 1.08, duration: .5, ease: 'power2.out' }, .8).call(() => A('b-whoosh'), null, .8)
      .call(() => A('c-sparkle'), null, 1.5).to(fr, { y: '-=30', scaleX: 1, duration: .5, ease: 'power2.in' }, 2.8).set(inn, { opacity: 0 }, 3.3).call(() => A('thud'), null, 3.3);
    sparkles(root, tl, 1.5, 115, 80, 4, '#fff3a8', 40); return tl; }
};
// ===== PLURAL wrapper (Ahmed 2026-12-10: plural/dual word => plural figures). PL(base, n): n copies of the base figure (3 = triangle, 2 = side by side), each copy runs the base motion with a small delay; every copy plays the sound at a slightly different pitch. =====
const PL = (base, n) => {
  const lay = n === 2 ? [[2, 26, .68], [112, 26, .68]] : [[60, 0, .56], [0, 52, .56], [118, 52, .56]], dl = [0, .14, .07], rt = [0, 1.07, .94];
  return {
    svg: () => { const s = base.svg().replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, ''); return `<svg viewBox="0 0 230 200" overflow="visible">` + lay.map(([x, y, k], i) => `<g class="plc" transform="translate(${x} ${y}) scale(${k})">${s}</g>`).join('') + `</svg>`; },
    build(root, A) {
      const m = gsap.timeline({ paused: true });
      root.querySelectorAll('.plc').forEach((g, i) => { const px = { querySelector: s => s === 'svg' ? g : g.querySelector(s), querySelectorAll: s => g.querySelectorAll(s) };
        const c = base.build(px, (nm, r) => A(nm, i ? (r || 1) * rt[i] : r)); c.paused(false); m.add(c, dl[i]); });
      return m;
    }
  };
};
W.moneys = PL(W.coin, 3);
return W;})());
