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
const SHW = (rx = 70) => `<ellipse cx="115" cy="188" rx="${rx}" ry="5" fill="#000" opacity=".12"/>`;
// =====================================================================================================================
// STADIUM / ملعب: the floodlit stadium - crowd lights flash, a ball is kicked across the pitch into the goal, the crowd cheers
W.stadium = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="stdG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fc45a"/><stop offset="1" stop-color="#3a9a3a"/></linearGradient></defs>${SHW(96)}
  <ellipse cx="115" cy="130" rx="100" ry="52" fill="#dd5a3a" stroke="#8a2a14" stroke-width="3.5"/><ellipse cx="115" cy="124" rx="100" ry="52" fill="#f08a5a" stroke="#8a2a14" stroke-width="3.5"/><ellipse cx="115" cy="122" rx="84" ry="40" fill="#fff7e8" stroke="#c4cfdb" stroke-width="3"/>
  <ellipse cx="115" cy="122" rx="72" ry="31" fill="url(#stdG)" stroke="#2f7a2f" stroke-width="3"/><g stroke="#fff" stroke-width="2.5" fill="none" opacity=".9"><path d="M115 91V153"/><ellipse cx="115" cy="122" rx="12" ry="7"/><rect x="48" y="110" width="14" height="24"/><rect x="168" y="110" width="14" height="24"/></g>
  <g id="stdC" fill="#ffe14a">${Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2; return `<circle cx="${(115 + 92 * Math.cos(a)).toFixed(1)}" cy="${(122 + 46 * Math.sin(a)).toFixed(1)}" r="3.2"/>`; }).join('')}</g>
  <g id="stdBl"><circle cx="86" cy="122" r="6.5" fill="#fff" stroke="#3b2a1a" stroke-width="2"/><path d="M86 118L90 122L88 127H84L82 122Z" fill="#3b2a1a"/></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s), cs = [...root.querySelectorAll('#stdC circle')], bl = $('#stdBl'); gsap.set(bl, { svgOrigin: '86 122' }); gsap.set(cs, { opacity: .35 });
    cs.forEach((c, i) => { tl.set(c, { opacity: 1 }, .2 + i * .05).set(c, { opacity: .35 }, .5 + i * .05); });
    tl.call(() => A('thud'), null, .5).to(bl, { x: 82, y: -6, rotation: 540, duration: .9, ease: 'power1.out' }, .5).call(() => A('de-bday-cheer'), null, 1.4);
    cs.forEach((c, i) => tl.to(c, { scale: 1.6, svgOrigin: c.getAttribute('cx') + ' ' + c.getAttribute('cy'), opacity: 1, duration: .15, yoyo: true, repeat: 5 }, 1.4 + (i % 4) * .05));
    sparkles(root, tl, 1.5, 172, 122, 4, '#fff3a0', 22); tl.to(bl, { x: 0, y: 0, rotation: 0, duration: .01 }, 3.4).to(cs, { opacity: .35, duration: .2 }, 3.0); return tl; }
};
// =====================================================================================================================
// TRIANGLE RULER / مثلث: a pencil traces the three sides of the triangle ruler one after the other
W['triangle-ruler'] = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="trgG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff9aa8"/><stop offset="1" stop-color="#ff6f86"/></linearGradient></defs>${SHW(80)}
  <path d="M30 170L190 170L30 24Z" fill="url(#trgG)" stroke="#d8465e" stroke-width="4" stroke-linejoin="round"/><path d="M62 150L62 70L130 150Z" fill="#fff7e8" fill-opacity=".85" stroke="#d8465e" stroke-width="3" stroke-linejoin="round"/>
  <g stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".9">${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => `<path d="M${40 + i * 14} 170V${i % 5 ? 162 : 156}"/>`).join('')}</g>
  <path id="trgLn" d="M30 170L190 170L30 24L30 170" fill="none" stroke="#2d4ea8" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" transform="translate(0 6)"/>
  ${part('trgPn', 30, 176, '<path d="M30 176L40 156L54 162L44 182Z" fill="#ffd23f" stroke="#c78d1d" stroke-width="2.5" stroke-linejoin="round"/><path d="M30 176L36 164L40 166Z" fill="#26201a"/><path d="M40 156L54 162L60 152L46 146Z" fill="#ff6f86" stroke="#d8465e" stroke-width="2.5" stroke-linejoin="round"/>')}</svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['trgPn']); const pn = $('#trgPn'), ln = $('#trgLn'), px = gsap.getProperty(pn, 'x'), py = gsap.getProperty(pn, 'y');
    tl.call(() => A('b-write'), null, .3).to(ln, { attr: { 'stroke-dashoffset': 0 }, duration: 2.6, ease: 'none' }, .3).to(pn, { x: px + 160, duration: .9, ease: 'none' }, .3).to(pn, { x: px, y: py - 146, duration: 1.0, ease: 'none' }, 1.2).to(pn, { x: px - 0, y: py, duration: .7, ease: 'none' }, 2.2);
    sparkles(root, tl, 3.0, 110, 110, 4, '#fff3a0', 40); tl.call(() => A('chime'), null, 3.0); return tl; }
};
// =====================================================================================================================
// ROOTS / جذر: the roots grow down into the soil branch by branch while water drops are drunk up to the plant
W.roots = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="rotS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a5a34"/><stop offset="1" stop-color="#5e3a1c"/></linearGradient></defs>
  <path d="M10 70H220V180Q220 192 208 192H22Q10 192 10 180Z" fill="url(#rotS)" stroke="#4a2c12" stroke-width="3.5"/><path d="M10 70H220" stroke="#4a2c12" stroke-width="3.5"/>
  <g id="rotG" fill="none" stroke="#e8c898" stroke-width="5" stroke-linecap="round"><path d="M115 70V104" stroke-width="12"/><path d="M115 104Q110 128 92 150Q82 164 70 176" pathLength="1"/><path d="M115 104Q120 130 138 152Q148 166 160 178" pathLength="1"/><path d="M114 112Q100 120 78 122Q60 124 48 134" pathLength="1" stroke-width="4"/><path d="M116 116Q132 122 152 122Q172 124 184 136" pathLength="1" stroke-width="4"/><path d="M104 132Q98 150 100 176" pathLength="1" stroke-width="3.5"/><path d="M128 136Q134 156 130 178" pathLength="1" stroke-width="3.5"/><path d="M92 150Q80 154 66 150M138 152Q150 156 164 152" pathLength="1" stroke-width="3"/></g>
  <path d="M115 70V40" stroke="#3f9e4a" stroke-width="7" stroke-linecap="round"/><g id="rotL"><path d="M115 48Q92 40 86 22Q106 24 115 40Z" fill="#5fc45a" stroke="#3b8a30" stroke-width="2.5"/><path d="M115 44Q138 36 146 18Q124 20 115 36Z" fill="#5fc45a" stroke="#3b8a30" stroke-width="2.5"/></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s), ps = [...root.querySelectorAll('#rotG path')]; gsap.set(ps.slice(1), { attr: { 'stroke-dasharray': 1, 'stroke-dashoffset': 1 } });
    tl.call(() => A('sprout'), null, .3); ps.slice(1).forEach((p, i) => tl.to(p, { attr: { 'stroke-dashoffset': 0 }, duration: .6, ease: 'power1.out' }, .3 + i * .3));
    const g = fx2(root.querySelector('svg')); for (let i = 0; i < 6; i++) { const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('r', 4); c.setAttribute('fill', '#6fc4ff'); c.setAttribute('opacity', 0); g.appendChild(c); const t = 1.8 + i * .22, x = 78 + i * 14; tl.set(c, { opacity: 1, x, y: 170 }, t).to(c, { x: 115 + (i % 2 ? 4 : -4), y: 80, duration: .9, ease: 'sine.in' }, t).to(c, { opacity: 0, duration: .15 }, t + .85); }
    tl.call(() => A('c-sparkle'), null, 3.4).to($('#rotL'), { scale: 1.12, svgOrigin: '115 44', duration: .4, yoyo: true, repeat: 1 }, 3.2); sparkles(root, tl, 3.4, 115, 34, 3, '#c8f5b8', 30); return tl; }
};
// =====================================================================================================================
// LETTUCE / خس: the crisp leaves open out one by one, droplets sparkle, a crunch
W.lettuce = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="letG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9be36a"/><stop offset="1" stop-color="#4fb03a"/></linearGradient></defs>${SHW(60)}
  ${part('letL1', 115, 176, '<path d="M115 176Q50 168 44 100Q46 56 82 52Q70 90 94 120Z" fill="url(#letG)" stroke="#3b8a30" stroke-width="3.5" stroke-linejoin="round"/><path d="M96 150Q70 110 66 76" stroke="#d6f5b8" stroke-width="3" fill="none"/>')}${part('letL2', 115, 176, '<path d="M115 176Q180 168 186 100Q184 56 148 52Q160 90 136 120Z" fill="url(#letG)" stroke="#3b8a30" stroke-width="3.5" stroke-linejoin="round"/><path d="M134 150Q160 110 164 76" stroke="#d6f5b8" stroke-width="3" fill="none"/>')}
  <path d="M115 180Q74 160 76 98Q80 40 115 30Q150 40 154 98Q156 160 115 180Z" fill="url(#letG)" stroke="#3b8a30" stroke-width="3.5"/><path d="M115 176V50M115 140Q92 120 88 84M115 140Q138 120 142 84M115 110Q100 96 98 72M115 110Q130 96 132 72" stroke="#d6f5b8" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }); pv(root, ['letL1', 'letL2']); const l1 = root.querySelector('#letL1'), l2 = root.querySelector('#letL2');
    tl.call(() => A('de-peel'), null, .3).to(l1, { rotation: -24, duration: .5, ease: 'back.out(2)' }, .3).to(l2, { rotation: 24, duration: .5, ease: 'back.out(2)' }, .3).to(l1, { rotation: -10, duration: .3 }, 1.4).to(l2, { rotation: 10, duration: .3 }, 1.4).call(() => A('de-bite-crunch'), null, 1.8).to([l1, l2], { scale: 1.04, duration: .1, repeat: 3, yoyo: true }, 1.8);
    sparkles(root, tl, 1.0, 76, 70, 3, '#ffffff', 22); sparkles(root, tl, 1.2, 154, 70, 3, '#ffffff', 22); tl.to(l1, { rotation: 0, duration: .5 }, 2.9).to(l2, { rotation: 0, duration: .5 }, 2.9); return tl; }
};
// =====================================================================================================================
// SUGAR / سكر: sugar cubes drop one by one onto the heap with a plop and the crystals sparkle
W.sugar = {
  svg: () => { const cube = (id, x, y) => part(id, x + 18, y + 36, `<path d="M${x} ${y + 10}L${x + 10} ${y}H${x + 36}L${x + 36} ${y + 26}L${x + 26} ${y + 36}H${x}Z" fill="#fff" stroke="#c4cfdb" stroke-width="2.5" stroke-linejoin="round"/><path d="M${x} ${y + 10}H${x + 26}V${y + 36}M${x + 26} ${y + 10}L${x + 36} ${y}" fill="none" stroke="#c4cfdb" stroke-width="2.5"/><path d="M${x + 4} ${y + 14}H${x + 22}" stroke="#eaf1f8" stroke-width="4" stroke-linecap="round"/>`);
    return `<svg viewBox="0 0 230 200" overflow="visible">${SHW(76)}${cube('sugA', 56, 140)}${cube('sugB', 96, 140)}${cube('sugC', 136, 140)}${cube('sugD', 76, 104)}${cube('sugE', 116, 104)}${cube('sugF', 96, 68)}</svg>`; },
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), ids = ['sugA', 'sugB', 'sugC', 'sugD', 'sugE', 'sugF']; pv(root, ids); const els = ids.map(i => root.querySelector('#' + i)), ys = els.map(e => gsap.getProperty(e, 'y'));
    els.forEach((e, i) => { gsap.set(e, { y: ys[i] - 120, opacity: 0 }); const t = .2 + i * .42; tl.set(e, { opacity: 1 }, t).to(e, { y: ys[i], duration: .38, ease: 'power2.in' }, t).call(() => A('plop'), null, t + .38).to(e, { scaleY: .88, scaleX: 1.08, duration: .06, yoyo: true, repeat: 1 }, t + .38); });
    sparkles(root, tl, 2.8, 115, 120, 6, '#ffffff', 56); tl.call(() => A('chime'), null, 2.8); return tl; }
};
// =====================================================================================================================
// TURNIP / لفت: the leaves shake, the turnip is pulled out of the soil with a pop and dirt flies
W.turnip = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><radialGradient id="turG" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#f2e6f4"/><stop offset="1" stop-color="#c8a0d0"/></radialGradient></defs>
  ${part('turAll', 115, 150, '<path d="M92 124Q86 46 112 24Q96 60 112 100Q108 50 128 20Q138 56 130 100Q136 56 160 38Q150 84 140 124Z" fill="#5fc45a" stroke="#3b8a30" stroke-width="3" stroke-linejoin="round"/><path d="M60 136Q62 100 115 96Q168 100 170 136Q168 168 130 182L115 198L100 182Q62 168 60 136Z" fill="url(#turG)" stroke="#8a5a9a" stroke-width="3.5"/><path d="M62 128Q80 104 115 106Q150 104 168 128" fill="none" stroke="#b070c0" stroke-width="7" opacity=".5"/>')}
  <path d="M20 150Q30 130 60 134Q90 138 115 136Q150 138 180 134Q210 130 214 152V190Q214 196 206 196H28Q20 196 20 188Z" fill="#7a4a24" stroke="#4a2c12" stroke-width="3.5"/><g fill="#5e3a1c"><circle cx="50" cy="164" r="4"/><circle cx="168" cy="172" r="5"/><circle cx="90" cy="180" r="4"/></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }); pv(root, ['turAll']); const t = root.querySelector('#turAll'), ty = gsap.getProperty(t, 'y');
    tl.to(t, { rotation: 6, duration: .1, repeat: 5, yoyo: true }, .3).call(() => A('de-peel'), null, .3).to(t, { y: ty - 14, duration: .3, ease: 'power2.out' }, .9).to(t, { rotation: -5, duration: .1, repeat: 3, yoyo: true }, .9).call(() => A('pop'), null, 1.4).to(t, { y: ty - 56, scale: 1.04, duration: .35, ease: 'back.out(2)' }, 1.4);
    puffs(root, tl, 1.45, 115, 140, '#7a4a24', 8, 44, 22); tl.to(t, { rotation: 4, duration: .15, repeat: 5, yoyo: true }, 1.9).to(t, { y: ty, rotation: 0, scale: 1, duration: .5, ease: 'power2.inOut' }, 2.9); return tl; }
};
// =====================================================================================================================
// SADDLE / سرج: the saddle rocks as if riding, the stirrups swing, hooves clop
W.saddle = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="sadG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8844a"/><stop offset="1" stop-color="#8a5226"/></linearGradient></defs>${SHW(78)}
  <rect x="30" y="152" width="170" height="14" rx="6" fill="#8a6a3a" stroke="#5a3a14" stroke-width="3"/><path d="M60 166V188M170 166V188" stroke="#5a3a14" stroke-width="8" stroke-linecap="round"/>
  <g id="sadAll">${part('sadS1', 150, 104, '<path d="M150 104Q164 120 160 140" stroke="#6b4018" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M150 138H176V160H150Z" fill="none" stroke="#c4cfdb" stroke-width="5" stroke-linejoin="round"/>')}${part('sadS2', 84, 104, '<path d="M84 104Q70 120 74 140" stroke="#6b4018" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M54 138H80V160H54Z" fill="none" stroke="#c4cfdb" stroke-width="5" stroke-linejoin="round"/>')}
  <path d="M54 126Q56 108 84 106Q100 78 118 78Q132 84 140 106Q176 108 180 126Q178 144 150 148H84Q56 146 54 126Z" fill="url(#sadG)" stroke="#5a3a14" stroke-width="4" stroke-linejoin="round"/><path d="M96 104Q116 90 136 104" fill="none" stroke="#e8b06a" stroke-width="4" stroke-linecap="round"/><path d="M70 128H166" stroke="#e8b06a" stroke-width="3" stroke-dasharray="4 5"/><circle cx="118" cy="82" r="4" fill="#ffd23f" stroke="#c78d1d" stroke-width="2"/></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }); pv(root, ['sadS1', 'sadS2']); const q = s => root.querySelector(s), all = q('#sadAll'), s1 = q('#sadS1'), s2 = q('#sadS2'); gsap.set(all, { svgOrigin: '115 152' });
    tl.call(() => A('b-hooves'), null, .2).to(all, { rotation: 4, y: '-=3', duration: .24, repeat: 11, yoyo: true, ease: 'sine.inOut' }, .2).to(s1, { rotation: -14, duration: .24, repeat: 11, yoyo: true, ease: 'sine.inOut' }, .3).to(s2, { rotation: 14, duration: .24, repeat: 11, yoyo: true, ease: 'sine.inOut' }, .3).to([all, s1, s2], { rotation: 0, y: 0, duration: .3 }, 3.2); return tl; }
};
// =====================================================================================================================
// NILE / نيل: the wide blue river winds through, the water ripples flow along and a felucca sails down it
W.nile = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="nilG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7cc4ff"/><stop offset="1" stop-color="#3f8fe0"/></linearGradient><clipPath id="nilC"><path d="M10 150Q60 130 100 120Q140 110 130 78Q124 54 160 40L220 30V74Q190 84 190 100Q192 126 150 146Q110 164 70 176L10 190Z"/></clipPath></defs>
  <path d="M10 150Q60 130 100 120Q140 110 130 78Q124 54 160 40L220 30V74Q190 84 190 100Q192 126 150 146Q110 164 70 176L10 190Z" fill="url(#nilG)" stroke="#2a6fb8" stroke-width="3.5"/>
  <g clip-path="url(#nilC)"><g id="nilW" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"><path d="M30 160Q40 154 50 160T70 156"/><path d="M90 140Q100 134 110 140T130 134"/><path d="M146 112Q154 106 162 112T178 106"/><path d="M142 66Q150 60 158 66T174 60"/><path d="M-30 168Q-20 162 -10 168T10 164"/></g></g>
  ${part('nilB', 100, 140, '<path d="M84 140H116L110 150H92Z" fill="#a8683a" stroke="#6b3d1c" stroke-width="2.5" stroke-linejoin="round"/><path d="M100 140V108" stroke="#6b3d1c" stroke-width="3"/><path d="M102 110L124 138H102Z" fill="#fff" stroke="#c4cfdb" stroke-width="2.5" stroke-linejoin="round"/>')}</svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }); pv(root, ['nilB']); const b = root.querySelector('#nilB'), w = root.querySelector('#nilW'), bx = gsap.getProperty(b, 'x'), by = gsap.getProperty(b, 'y');
    tl.call(() => A('de-waves'), null, .1).to(w, { x: '+=40', duration: 3.4, ease: 'none' }, .1).to(b, { x: bx + 52, y: by - 22, rotation: 6, duration: 1.6, ease: 'sine.inOut' }, .2).to(b, { x: bx + 62, y: by - 64, rotation: -4, duration: 1.4, ease: 'sine.inOut' }, 1.8).to(b, { y: '-=3', duration: .35, repeat: 7, yoyo: true, ease: 'sine.inOut' }, .2).to(b, { x: bx, y: by, rotation: 0, duration: .8 }, 3.3); return tl; }
};
// =====================================================================================================================
// COTTON / قطن: the cotton bolls puff up soft and round, a tuft floats off on the breeze
W.cotton = {
  svg: () => { const bl = (id, x, y, r) => part(id, x, y, `<g fill="#fff" stroke="#c4cfdb" stroke-width="3"><circle cx="${x - r * .5}" cy="${y}" r="${r * .62}"/><circle cx="${x + r * .5}" cy="${y}" r="${r * .62}"/><circle cx="${x}" cy="${y - r * .45}" r="${r * .62}"/><circle cx="${x}" cy="${y + r * .35}" r="${r * .6}"/></g><path d="M${x - r * .7} ${y + r * .8}Q${x} ${y + r * .3} ${x + r * .7} ${y + r * .8}L${x + r * .4} ${y + r * 1.05}H${x - r * .4}Z" fill="#8a5a2a" stroke="#5a3410" stroke-width="2.5"/>`);
    return `<svg viewBox="0 0 230 200" overflow="visible">${SHW(66)}<path d="M115 188V120M115 150Q84 138 64 98M115 140Q148 128 168 88" stroke="#5a8a3a" stroke-width="6" fill="none" stroke-linecap="round"/><g fill="#5fb84a" stroke="#3b8a30" stroke-width="2.5"><path d="M115 176Q90 176 80 160Q104 158 115 172Z"/><path d="M115 170Q140 172 152 156Q126 152 115 166Z"/></g>${bl('cotA', 64, 84, 34)}${bl('cotB', 168, 74, 34)}${bl('cotC', 115, 106, 38)}</svg>`; },
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), ids = ['cotA', 'cotB', 'cotC']; pv(root, ids); ids.forEach((id, i) => { const e = root.querySelector('#' + id); gsap.set(e, { scale: .5 }); tl.to(e, { scale: 1.08, duration: .5, ease: 'back.out(2)' }, .2 + i * .35).to(e, { scale: 1, duration: .2 }, .7 + i * .35); });
    tl.call(() => A('sprout'), null, .2).call(() => A('b-breeze'), null, 1.8);
    const g = fx2(root.querySelector('svg')); for (let i = 0; i < 3; i++) { const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('r', 6 - i); c.setAttribute('fill', '#fff'); c.setAttribute('stroke', '#c4cfdb'); c.setAttribute('stroke-width', 2); c.setAttribute('opacity', 0); g.appendChild(c); const t = 1.8 + i * .25; tl.set(c, { opacity: 1, x: 150 + i * 12, y: 70 + i * 10 }, t).to(c, { x: 230 + i * 20, y: 40 - i * 14, duration: 1.4, ease: 'sine.inOut' }, t).to(c, { opacity: 0, duration: .3 }, t + 1.1); }
    ids.forEach(id => tl.to(root.querySelector('#' + id), { rotation: 5, duration: .25, repeat: 5, yoyo: true }, 1.8)); return tl; }
};
// =====================================================================================================================
// MESSAGE / رسالة: the envelope flap opens, the letter slides up and a heart pops out
W.message = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="msgG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8c898"/><stop offset="1" stop-color="#c8a06a"/></linearGradient></defs>${SHW(86)}
  ${part('msgLt', 115, 130, '<rect x="52" y="52" width="126" height="92" rx="5" fill="#fff" stroke="#c4cfdb" stroke-width="3"/><path d="M68 72H162M68 88H150M68 104H158M68 120H130" stroke="#b6c4d4" stroke-width="4" stroke-linecap="round"/>')}
  <path d="M26 82H204V172Q204 180 196 180H34Q26 180 26 172Z" fill="url(#msgG)" stroke="#8a6a3a" stroke-width="3.5" stroke-linejoin="round"/><path d="M26 172L112 118M204 172L118 118" stroke="#8a6a3a" stroke-width="3" fill="none"/>
  ${part('msgFl', 115, 82, '<path d="M26 82H204L115 138Z" fill="#d8b17a" stroke="#8a6a3a" stroke-width="3.5" stroke-linejoin="round"/>')}</svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }); pv(root, ['msgLt', 'msgFl']); const lt = root.querySelector('#msgLt'), fl = root.querySelector('#msgFl'), ly = gsap.getProperty(lt, 'y'); gsap.set(lt, { y: ly + 30 });
    tl.call(() => A('de-unwrap'), null, .2).to(fl, { scaleY: -1, duration: .4, ease: 'power2.inOut' }, .2).set(lt, { y: ly + 30 }, 0).to(lt, { y: ly - 22, duration: .6, ease: 'back.out(1.6)' }, .7).call(() => A('pop'), null, 1.3);
    hearts(root, tl, 1.3, 115, 70, 3); sparkles(root, tl, 1.4, 115, 54, 4, '#fff3a0', 40); tl.to(lt, { y: ly + 30, duration: .5 }, 3.0).to(fl, { scaleY: 1, duration: .4 }, 3.4); return tl; }
};
// =====================================================================================================================
// PENCIL CASE / مقلمة: the zipper slides open and the coloured pencils pop up one after another
W['pencil-case'] = {
  svg: () => { const cols = ['#e5484d', '#ff9a1f', '#ffd23f', '#5fc45a', '#35a8e8', '#8a5ad6']; const pc = (i) => part('pcl' + i, 62 + i * 21, 110, `<path d="M${56 + i * 21} 110V${60 - (i % 3) * 8}L${62 + i * 21} ${48 - (i % 3) * 8}L${68 + i * 21} ${60 - (i % 3) * 8}V110Z" fill="${cols[i]}" stroke="#3b2a1a" stroke-width="2.5" stroke-linejoin="round"/><path d="M${59 + i * 21} ${55 - (i % 3) * 8}L${62 + i * 21} ${48 - (i % 3) * 8}L${65 + i * 21} ${55 - (i % 3) * 8}Z" fill="#f2d6a8"/>`);
    return `<svg viewBox="0 0 230 200" overflow="visible">${SHW(90)}${[0, 1, 2, 3, 4, 5].map(pc).join('')}<path d="M28 116Q28 100 48 100H182Q202 100 202 116V162Q202 176 186 176H44Q28 176 28 162Z" fill="#ff7a5a" stroke="#c4402a" stroke-width="3.5"/><path d="M28 118H202" stroke="#c4402a" stroke-width="3"/><rect x="40" y="132" width="150" height="30" rx="8" fill="#ff9a7a" stroke="#c4402a" stroke-width="2.5"/>${part('pclZp', 44, 116, '<rect x="36" y="106" width="22" height="20" rx="6" fill="#ffd23f" stroke="#c78d1d" stroke-width="2.5"/><circle cx="47" cy="116" r="3.5" fill="#c78d1d"/>')}<path d="M44 116H188" stroke="#3b2a1a" stroke-width="3" stroke-dasharray="4 3"/></svg>`; },
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), ids = [0, 1, 2, 3, 4, 5].map(i => 'pcl' + i); pv(root, ids.concat(['pclZp'])); const zp = root.querySelector('#pclZp'), zx = gsap.getProperty(zp, 'x');
    const els = ids.map(i => root.querySelector('#' + i)), ys = els.map(e => gsap.getProperty(e, 'y')); els.forEach((e, i) => gsap.set(e, { y: ys[i] + 56 }));
    tl.call(() => A('zip'), null, .2).to(zp, { x: zx + 140, duration: .9, ease: 'power1.inOut' }, .2); els.forEach((e, i) => tl.to(e, { y: ys[i], duration: .35, ease: 'back.out(2)' }, .6 + i * .18).call(() => A('pop'), null, .6 + i * .18));
    sparkles(root, tl, 1.9, 115, 52, 5, '#fff3a0', 60); tl.to(els, { y: (i) => ys[i] + 56, duration: .5, stagger: .05 }, 3.0).to(zp, { x: zx, duration: .6 }, 3.2).call(() => A('zip'), null, 3.2); return tl; }
};
// =====================================================================================================================
// OLIVES / زيتون: the olive branch sways, an olive drops into a jar with a plop and a golden oil drop shines
W.olives = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><radialGradient id="olvG" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#b6d46a"/><stop offset="1" stop-color="#6b8a2a"/></radialGradient></defs>${SHW(60)}
  <path d="M30 140Q74 112 110 88Q150 60 196 38" stroke="#7a5a3a" stroke-width="8" fill="none" stroke-linecap="round"/>
  <g id="olvL" fill="#8fb04a" stroke="#4a6a1a" stroke-width="2.5">${[[48, 128, -50], [72, 112, -40], [92, 98, -60], [118, 80, -45], [140, 66, -55], [164, 52, -48], [60, 120, 80], [86, 104, 70], [112, 88, 75], [136, 70, 65], [160, 58, 70]].map(([x, y, a]) => `<ellipse cx="${x}" cy="${y - 12}" rx="5.5" ry="19" transform="rotate(${a} ${x} ${y})"/>`).join('')}</g>
  ${part('olvO', 100, 98, '<path d="M100 98V108" stroke="#7a5a3a" stroke-width="4"/><ellipse cx="100" cy="124" rx="14" ry="17" fill="url(#olvG)" stroke="#4a6a1a" stroke-width="3"/><ellipse cx="95" cy="118" rx="4" ry="6" fill="#fff" opacity=".5"/>')}
  <path d="M70 150H130L124 188H76Z" fill="#dff1ff" fill-opacity=".7" stroke="#8fb6d6" stroke-width="3.5" stroke-linejoin="round"/><rect x="66" y="144" width="68" height="8" rx="4" fill="#c8d2dc" stroke="#8795a5" stroke-width="2.5"/><path d="M78 168H122L120 184H80Z" fill="#e8c23a" opacity=".85"/><g id="olvD" opacity="0"><path d="M0 -8C-5 0 -5 6 0 6C5 6 5 0 0 -8Z" fill="#ffd23f" stroke="#c78d1d" stroke-width="1.5"/></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['olvO']); const o = $('#olvO'), oy = gsap.getProperty(o, 'y'), ox = gsap.getProperty(o, 'x'), d = $('#olvD'); gsap.set($('#olvL'), { svgOrigin: '30 140' });
    tl.to($('#olvL'), { rotation: 2, duration: .4, repeat: 3, yoyo: true, ease: 'sine.inOut' }, .1).to(o, { rotation: 10, duration: .15, repeat: 5, yoyo: true }, .3).to(o, { y: oy + 46, x: ox + 4, duration: .45, ease: 'power2.in' }, 1.2).call(() => A('plop'), null, 1.65).to(o, { opacity: 0, duration: .1 }, 1.7);
    tl.set(d, { opacity: 1, x: 100, y: 156 }, 2.0).to(d, { y: 176, duration: .4, ease: 'power1.in' }, 2.0).call(() => A('de-drip'), null, 2.4).to(d, { opacity: 0, duration: .1 }, 2.45); sparkles(root, tl, 2.5, 100, 172, 3, '#ffe9a0', 28); tl.to(o, { opacity: 1, x: ox, y: oy, rotation: 0, duration: .01 }, 3.4); return tl; }
};
// =====================================================================================================================
// FLOWERS / زهور: the bouquet blooms - every flower grows and opens, petals bounce, sweet sparkles
W.flowers = {
  svg: () => { const fl = (id, x, y, r, c1, c2) => part(id, x, y + r, `<g fill="${c1}" stroke="${c2}" stroke-width="2.5">${Array.from({ length: 8 }, (_, i) => `<ellipse cx="${x}" cy="${y - r * .62}" rx="${r * .3}" ry="${r * .46}" transform="rotate(${i * 45} ${x} ${y})"/>`).join('')}</g><circle cx="${x}" cy="${y}" r="${r * .3}" fill="#ffd23f" stroke="#c78d1d" stroke-width="2.5"/>`);
    return `<svg viewBox="0 0 230 200" overflow="visible">${SHW(70)}<g stroke="#3f9e4a" stroke-width="6" fill="none" stroke-linecap="round"><path d="M115 190V110M115 170Q90 140 70 92M115 168Q144 138 164 98"/></g><path d="M80 170H150L142 192H88Z" fill="#c4783a" stroke="#7a4a1c" stroke-width="3.5" stroke-linejoin="round"/><g fill="#5fc45a" stroke="#3b8a30" stroke-width="2.5"><path d="M115 160Q94 158 86 144Q108 142 115 154Z"/><path d="M115 152Q136 150 144 136Q122 134 115 146Z"/></g>${fl('flwA', 70, 84, 28, '#ff7aa8', '#d8457a')}${fl('flwB', 164, 90, 26, '#ff9a4a', '#c4601a')}${fl('flwC', 115, 100, 32, '#e5484d', '#a83a3e')}</svg>`; },
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), ids = ['flwA', 'flwB', 'flwC']; pv(root, ids); tl.call(() => A('sprout'), null, .15);
    ids.forEach((id, i) => { const e = root.querySelector('#' + id); gsap.set(e, { scale: 0 }); tl.to(e, { scale: 1.15, duration: .5, ease: 'back.out(2.4)' }, .2 + i * .4).to(e, { scale: 1, duration: .25 }, .7 + i * .4).to(e, { rotation: 6, duration: .3, repeat: 5, yoyo: true, ease: 'sine.inOut' }, 1.8); });
    sparkles(root, tl, 1.4, 115, 70, 6, '#fff3a0', 70); tl.call(() => A('c-sparkle'), null, 1.5); return tl; }
};
// =====================================================================================================================
// CROWN / تاج: the golden crown drops down, sparkles and the red gems glow in turn
W.crown = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="crwG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe27a"/><stop offset="1" stop-color="#e8a820"/></linearGradient></defs>${SHW(80)}
  <rect x="40" y="168" width="150" height="14" rx="7" fill="#7a2a6a" stroke="#4a1040" stroke-width="3"/>
  ${part('crwAll', 115, 168, '<path d="M44 160L36 78L80 112L115 56L150 112L194 78L186 160Z" fill="url(#crwG)" stroke="#a87a10" stroke-width="4" stroke-linejoin="round"/><rect x="42" y="146" width="146" height="20" rx="6" fill="#f2bd30" stroke="#a87a10" stroke-width="3.5"/><circle cx="36" cy="76" r="8" fill="#ffd23f" stroke="#a87a10" stroke-width="3"/><circle cx="115" cy="52" r="9" fill="#ffd23f" stroke="#a87a10" stroke-width="3"/><circle cx="194" cy="76" r="8" fill="#ffd23f" stroke="#a87a10" stroke-width="3"/><g id="crwG2" fill="#e5484d" stroke="#8a1a22" stroke-width="2.5"><circle cx="70" cy="156" r="6"/><circle cx="115" cy="156" r="7"/><circle cx="160" cy="156" r="6"/></g>')}</svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }); pv(root, ['crwAll']); const c = root.querySelector('#crwAll'), cy = gsap.getProperty(c, 'y'), gs = [...root.querySelectorAll('#crwG2 circle')];
    gsap.set(c, { y: cy - 90, opacity: 0 }); tl.set(c, { opacity: 1 }, .1).to(c, { y: cy, duration: .5, ease: 'bounce.out' }, .1).call(() => A('thud'), null, .45).to(c, { scaleY: .92, svgOrigin: '115 168', duration: .08, yoyo: true, repeat: 1 }, .55);
    gs.forEach((g, i) => tl.to(g, { scale: 1.8, svgOrigin: g.getAttribute('cx') + ' ' + g.getAttribute('cy'), fill: '#ff9aa0', duration: .2, yoyo: true, repeat: 1 }, 1.0 + i * .35).call(() => A('chime'), null, 1.0 + i * .35));
    sparkles(root, tl, 1.2, 115, 90, 6, '#fff3a0', 70); sparkles(root, tl, 2.2, 115, 90, 6, '#fff3a0', 70); return tl; }
};
// =====================================================================================================================
// MULBERRY / توت: the ripe dark berries bounce on their stem, a drop of purple juice falls
W.mulberry = {
  svg: () => { const b = (id, x, y) => part(id, x, y - 14, `<circle cx="${x}" cy="${y}" r="15" fill="#4a1f6a" stroke="#2a0f3e" stroke-width="3"/><circle cx="${x - 5}" cy="${y - 5}" r="4" fill="#9a6aca" opacity=".7"/><circle cx="${x + 4}" cy="${y + 4}" r="2.5" fill="#7a4aaa" opacity=".6"/>`);
    return `<svg viewBox="0 0 230 200" overflow="visible">${SHW(60)}<path d="M115 20V60" stroke="#5a8a3a" stroke-width="6" stroke-linecap="round"/><g fill="#5fc45a" stroke="#3b8a30" stroke-width="2.5"><path d="M115 36Q84 18 62 34Q86 52 115 46Z"/><path d="M115 36Q146 18 168 34Q144 52 115 46Z"/></g>${b('mulA', 90, 84)}${b('mulB', 124, 80)}${b('mulC', 108, 112)}${b('mulD', 142, 108)}${b('mulE', 92, 140)}${b('mulF', 126, 138)}${b('mulG', 110, 166)}</svg>`; },
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), ids = ['mulA', 'mulB', 'mulC', 'mulD', 'mulE', 'mulF', 'mulG']; pv(root, ids); ids.forEach((id, i) => tl.to(root.querySelector('#' + id), { y: '-=6', scale: 1.1, duration: .18, repeat: 3, yoyo: true, ease: 'sine.inOut' }, .2 + i * .1).call(() => i % 3 === 0 && A('plop'), null, .2 + i * .1));
    const g = fx2(root.querySelector('svg')), d = document.createElementNS('http://www.w3.org/2000/svg', 'path'); d.setAttribute('d', 'M0 -9C-6 0 -6 7 0 7C6 7 6 0 0 -9Z'); d.setAttribute('fill', '#7a2a9a'); d.setAttribute('opacity', 0); g.appendChild(d); tl.set(d, { opacity: 1, x: 110, y: 184 }, 1.6).to(d, { y: 196, duration: .3, ease: 'power1.in' }, 1.6).call(() => A('de-drip'), null, 1.9).to(d, { opacity: 0, duration: .1 }, 1.95);
    sparkles(root, tl, 2.5, 115, 100, 4, '#d8b0ff', 50); return tl; }
};
// =====================================================================================================================
// TUNA / تونة: the ring-pull lifts, the lid peels back and a pink chunk of tuna shows
W.tuna = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="tunG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#35a8e8"/><stop offset=".5" stop-color="#6fcdf5"/><stop offset="1" stop-color="#35a8e8"/></linearGradient></defs>${SHW(78)}
  <path d="M40 76V160Q40 182 115 182Q190 182 190 160V76Z" fill="url(#tunG)" stroke="#1d6aa3" stroke-width="3.5"/><text x="115" y="146" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="34" fill="#1d4a7a">TUNA</text>
  <ellipse cx="115" cy="76" rx="75" ry="22" fill="#e8b09a" stroke="#c4806a" stroke-width="3.5"/><path d="M70 76Q86 66 100 74Q112 64 128 72Q146 66 158 76Q140 90 112 86Q86 90 70 76Z" fill="#f0a08a" stroke="#c4806a" stroke-width="2.5"/>
  ${part('tunLd', 115, 76, '<ellipse id="tunL" cx="115" cy="74" rx="75" ry="22" fill="#cfd6df" stroke="#8795a5" stroke-width="3.5"/><ellipse cx="115" cy="74" rx="62" ry="15" fill="none" stroke="#e8edf2" stroke-width="3"/><circle cx="148" cy="72" r="11" fill="none" stroke="#8795a5" stroke-width="5"/><rect x="140" y="70" width="18" height="6" rx="3" fill="#e8edf2"/>')}</svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }); pv(root, ['tunLd']); const ld = root.querySelector('#tunLd'), ly = gsap.getProperty(ld, 'y'), lx = gsap.getProperty(ld, 'x');
    tl.call(() => A('click'), null, .2).to(ld, { rotation: -8, duration: .12, repeat: 3, yoyo: true }, .2).call(() => A('de-unwrap'), null, .9).to(ld, { rotation: -58, x: lx - 14, y: ly - 14, duration: .7, ease: 'power2.out' }, .9).to(ld, { rotation: -62, duration: .1, repeat: 5, yoyo: true }, 1.7).to(ld, { rotation: 0, x: lx, y: ly, duration: .6 }, 3.0).call(() => A('click'), null, 3.5); sparkles(root, tl, 1.6, 115, 70, 4, '#fff3a0', 40); return tl; }
};
// =====================================================================================================================
// FIG / تين: the ripe fig splits open to show its red seeds, sparkles, then closes
W.fig = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><radialGradient id="figG" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#a06a9a"/><stop offset="1" stop-color="#4a2048"/></radialGradient></defs>${SHW(60)}
  <g id="figIn"><path d="M115 80Q70 84 62 130Q62 170 115 176Q168 170 168 130Q160 84 115 80Z" fill="#ff8a96" stroke="#c4405a" stroke-width="3.5"/><path d="M115 92Q80 98 76 130Q78 160 115 164Q152 160 154 130Q150 98 115 92Z" fill="#e8506a"/><g fill="#ffd9a0">${[[100, 120], [118, 114], [132, 128], [108, 140], [124, 146], [96, 138], [140, 116]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6"/>`).join('')}</g></g>
  ${part('figTp', 115, 84, '<path d="M115 20Q98 22 94 40Q70 66 62 130Q62 84 115 80Z" fill="url(#figG)" stroke="#2a0f28" stroke-width="3.5" stroke-linejoin="round"/>')}
  <path d="M115 20Q130 22 134 40Q160 66 168 130Q160 84 115 80Z" fill="url(#figG)" stroke="#2a0f28" stroke-width="3.5" stroke-linejoin="round"/><path d="M115 22V12" stroke="#5a8a3a" stroke-width="5" stroke-linecap="round"/></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }); pv(root, ['figTp']); const t = root.querySelector('#figTp');
    tl.call(() => A('pop'), null, .5).to(t, { rotation: -30, x: '-=10', duration: .5, ease: 'back.out(2)' }, .5); sparkles(root, tl, 1.0, 115, 120, 6, '#ffd9a0', 40); tl.call(() => A('chime'), null, 1.0).to(t, { rotation: 0, x: '+=10', duration: .5, ease: 'power2.inOut' }, 2.6); return tl; }
};
// =====================================================================================================================
// NET / شباك (the fishing / butterfly net): the net swoops through the air and catches a fluttering butterfly
W.net = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="netW" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d9a066"/><stop offset="1" stop-color="#a8683a"/></linearGradient></defs>${SHW(60)}
  ${part('netAll', 70, 184, '<path d="M70 184L132 90" stroke="url(#netW)" stroke-width="8" stroke-linecap="round"/><ellipse cx="150" cy="62" rx="46" ry="38" transform="rotate(-30 150 62)" fill="#bfe8c8" fill-opacity=".45" stroke="#3f9e4a" stroke-width="5"/><g stroke="#3f9e4a" stroke-width="2" opacity=".7" fill="none"><path d="M112 36L190 84M124 28L196 70M138 24L194 56M120 84L168 28M142 90L182 38"/></g>')}
  <g id="netBw">${part('netBf', 186, 62, '<ellipse cx="186" cy="62" rx="2.5" ry="9" fill="#3b2a1a"/><path d="M186 58Q168 40 174 56Q170 70 186 66Z" fill="#ff9a3a" stroke="#c4601a" stroke-width="2"/><path d="M186 58Q204 40 198 56Q202 70 186 66Z" fill="#ff9a3a" stroke="#c4601a" stroke-width="2"/>')}</g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }); pv(root, ['netAll', 'netBf']); const bw = root.querySelector('#netBw'); gsap.set(bw, { svgOrigin: '70 184' }); const n = root.querySelector('#netAll'), b = root.querySelector('#netBf'), bx = gsap.getProperty(b, 'x'), by = gsap.getProperty(b, 'y');
    tl.call(() => A('flutter'), null, .1).to(b, { x: bx - 26, y: by - 10, duration: .5, ease: 'sine.inOut' }, .1).to(b, { x: bx - 40, y: by + 4, duration: .5, ease: 'sine.inOut' }, .6).to(b, { scaleX: .5, duration: .1, repeat: 29, yoyo: true }, .1);
    tl.to([n, bw], { rotation: -24, duration: .35, ease: 'power2.in' }, 1.4).call(() => A('whoosh'), null, 1.4).to([n, bw], { rotation: 14, duration: .45, ease: 'power2.out' }, 1.75).to(b, { x: bx - 36, y: by + 8, duration: .3 }, 2.0).to([n, bw], { rotation: 0, duration: .6 }, 3.3).to(b, { x: bx, y: by, duration: .6 }, 3.5); return tl; }
};
// =====================================================================================================================
// LIGHT / ضوء: the lamp clicks on, the warm cone of light spreads down and dust sparkles in the beam
W.light = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="lgtB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3a0" stop-opacity=".95"/><stop offset="1" stop-color="#ffe14a" stop-opacity=".35"/></linearGradient></defs>
  <g id="lgtC"><path d="M92 62L30 176H200L138 62Z" fill="url(#lgtB)"/><ellipse cx="115" cy="176" rx="85" ry="12" fill="#ffe14a" opacity=".7"/></g>
  <path d="M115 6V34" stroke="#5a4a3a" stroke-width="4"/><path d="M82 66Q82 36 115 34Q148 36 148 66Z" fill="#d84a3a" stroke="#8a2a1a" stroke-width="3.5" stroke-linejoin="round"/><rect x="88" y="62" width="54" height="8" rx="3" fill="#f2f2f2" stroke="#8795a5" stroke-width="2.5"/><ellipse cx="115" cy="70" rx="14" ry="6" fill="#fff9c0"/></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), c = root.querySelector('#lgtC'); gsap.set(c, { svgOrigin: '115 62', opacity: 0, scaleY: .1 });
    tl.call(() => A('click'), null, .2).to(c, { opacity: .4, scaleY: .3, duration: .08 }, .2).to(c, { opacity: 0, duration: .08 }, .32).to(c, { opacity: .55, scaleY: .5, duration: .08 }, .42).to(c, { opacity: 1, scaleY: 1, duration: .6, ease: 'power2.out' }, .6).call(() => A('de-sparkle'), null, .7);
    sparkles(root, tl, 1.1, 115, 130, 5, '#ffffff', 50); sparkles(root, tl, 1.9, 115, 120, 5, '#ffffff', 50); tl.to(c, { opacity: .8, duration: .2, repeat: 3, yoyo: true }, 2.4).call(() => A('click'), null, 3.4).to(c, { opacity: 0, scaleY: .1, duration: .2 }, 3.4).to(c, { opacity: 1, scaleY: 1, duration: .01 }, 3.9); return tl; }
};
// =====================================================================================================================
// BRANCH / غصن: new green leaves unfurl along the branch one after another, a tiny bird lands
W.branch = {
  svg: () => { const lf = (id, x, y, a) => part(id, x, y, `<path d="M${x} ${y}Q${x + 14} ${y - 30} ${x + 34} ${y - 34}Q${x + 30} ${y - 6} ${x} ${y}Z" fill="#7fd45a" stroke="#3b8a30" stroke-width="2.5" stroke-linejoin="round" transform="rotate(${a} ${x} ${y})"/><path d="M${x} ${y}L${x + 26} ${y - 26}" stroke="#d6f5b8" stroke-width="2.5" transform="rotate(${a} ${x} ${y})"/>`);
    return `<svg viewBox="0 0 230 200" overflow="visible">${SHW(66)}<path d="M40 186Q50 150 80 124Q112 100 150 84Q176 72 200 38M110 108Q126 128 150 132M146 86Q168 100 188 94" stroke="#7a5a3a" stroke-width="9" fill="none" stroke-linecap="round"/>${lf('brnA', 70, 130, -80)}${lf('brnB', 96, 112, -20)}${lf('brnC', 126, 96, 10)}${lf('brnD', 156, 82, -30)}${lf('brnE', 150, 130, 40)}${lf('brnF', 184, 66, -50)}</svg>`; },
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), ids = ['brnA', 'brnB', 'brnC', 'brnD', 'brnE', 'brnF']; pv(root, ids); tl.call(() => A('sprout'), null, .2);
    ids.forEach((id, i) => { const e = root.querySelector('#' + id); gsap.set(e, { scale: 0 }); tl.to(e, { scale: 1.12, duration: .4, ease: 'back.out(2.4)' }, .3 + i * .3).to(e, { scale: 1, duration: .2 }, .7 + i * .3).to(e, { rotation: 4, duration: .3, repeat: 5, yoyo: true, ease: 'sine.inOut' }, 2.4); });
    tl.call(() => A('b-leaves'), null, 2.4); sparkles(root, tl, 2.2, 125, 70, 5, '#d6f5b8', 70); return tl; }
};
return W;})());
