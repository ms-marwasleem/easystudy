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
// BUTTERFLY / فراشة: flaps its wings on the spot, then flutters up and away in a wavy line (shadow shrinks and fades)
W.butterfly = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="bflU" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb23f"/><stop offset="1" stop-color="#f0504f"/></linearGradient><linearGradient id="bflL" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a770e8"/><stop offset="1" stop-color="#5a3cb8"/></linearGradient></defs>
  <ellipse id="bflSh" cx="115" cy="176" rx="34" ry="5" fill="#000" opacity=".13"/>
  <g id="bflAll"><g transform="translate(0 20)">
  ${part('bflLU', 115, 100, '<path d="M115 98C100 38 40 26 33 68C31 92 70 110 115 102Z" fill="url(#bflU)" stroke="#3a2250" stroke-width="3" stroke-linejoin="round"/><ellipse cx="68" cy="68" rx="15" ry="10" fill="#ffe27a" transform="rotate(-20 68 68)"/><path d="M60 52Q80 44 98 70" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/>')}
  ${part('bflLL', 115, 104, '<path d="M115 104C80 106 44 118 56 150C66 172 104 152 115 110Z" fill="url(#bflL)" stroke="#3a2250" stroke-width="3" stroke-linejoin="round"/><circle cx="72" cy="140" r="7" fill="#ffe27a"/><circle cx="92" cy="128" r="4.5" fill="#ffe27a"/>')}
  ${part('bflRU', 115, 100, '<g transform="translate(230 0) scale(-1 1)"><path d="M115 98C100 38 40 26 33 68C31 92 70 110 115 102Z" fill="url(#bflU)" stroke="#3a2250" stroke-width="3" stroke-linejoin="round"/><ellipse cx="68" cy="68" rx="15" ry="10" fill="#ffe27a" transform="rotate(-20 68 68)"/><path d="M60 52Q80 44 98 70" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/></g>')}
  ${part('bflRL', 115, 104, '<g transform="translate(230 0) scale(-1 1)"><path d="M115 104C80 106 44 118 56 150C66 172 104 152 115 110Z" fill="url(#bflL)" stroke="#3a2250" stroke-width="3" stroke-linejoin="round"/><circle cx="72" cy="140" r="7" fill="#ffe27a"/><circle cx="92" cy="128" r="4.5" fill="#ffe27a"/></g>')}
  ${part('bflA1', 112, 72, '<path d="M112 72C104 52 96 46 90 36" fill="none" stroke="#3a2250" stroke-width="3" stroke-linecap="round"/><circle cx="89" cy="34" r="4.5" fill="#3a2250"/>')}
  ${part('bflA2', 118, 72, '<path d="M118 72C126 52 134 46 140 36" fill="none" stroke="#3a2250" stroke-width="3" stroke-linecap="round"/><circle cx="141" cy="34" r="4.5" fill="#3a2250"/>')}
  <ellipse cx="115" cy="106" rx="7" ry="30" fill="#4a2e66"/><circle cx="115" cy="74" r="11" fill="#4a2e66"/><circle cx="111" cy="72" r="4.5" fill="#fff"/><circle cx="119" cy="72" r="4.5" fill="#fff"/><circle cx="112" cy="72.5" r="2.2" fill="#111"/><circle cx="118" cy="72.5" r="2.2" fill="#111"/><path d="M111 80Q115 84 119 80" fill="none" stroke="#ffb3c8" stroke-width="2" stroke-linecap="round"/>
  </g></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['bflLU', 'bflLL', 'bflRU', 'bflRL', 'bflA1', 'bflA2']);
    const all = $('#bflAll'), sh = $('#bflSh'), wings = ['#bflLU', '#bflLL', '#bflRU', '#bflRL'].map($);
    tl.call(() => A('b-wings'), null, .15).to(wings, { scaleX: .2, duration: .14, repeat: 21, yoyo: true, ease: 'sine.inOut' }, .15);
    tl.to($('#bflA1'), { rotation: 10, duration: .2, repeat: 12, yoyo: true }, 0).to($('#bflA2'), { rotation: -10, duration: .2, repeat: 12, yoyo: true }, 0);
    tl.to(all, { y: '-=10', duration: .12, repeat: 3, yoyo: true, ease: 'sine.inOut' }, .15);
    sparkles(root, tl, 1.25, 115, 100, 4, '#ffd23f', 36); tl.call(() => A('c-sparkle'), null, 1.25);
    tl.to(all, { x: 60, y: -54, duration: .6, ease: 'sine.inOut' }, 1.3).to(all, { x: 120, y: -22, duration: .6, ease: 'sine.inOut' }, 1.9).to(all, { x: 190, y: -78, duration: .6, ease: 'sine.inOut' }, 2.5)
      .to(sh, { scaleX: .4, scaleY: .4, opacity: .04, duration: .6, svgOrigin: '115 176' }, 1.3).to(sh, { opacity: 0, duration: .4 }, 1.9);
    return tl; }
};
// =====================================================================================================================
// CARROT / جزر: pops up from the soil, its leaves unfold and sway, then it gets three crunchy bites
W.carrot = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="crtG" x1="0" x2="1"><stop offset="0" stop-color="#ffa13c"/><stop offset=".55" stop-color="#f4731a"/><stop offset="1" stop-color="#cf5410"/></linearGradient><linearGradient id="crtL" x1="0" x2="1"><stop offset="0" stop-color="#7ed957"/><stop offset="1" stop-color="#2f9e3a"/></linearGradient><linearGradient id="crtS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a6a45"/><stop offset="1" stop-color="#6b4429"/></linearGradient>
  <clipPath id="crtC"><rect x="0" y="-60" width="230" height="232"/></clipPath>
  <mask id="crtM"><rect x="0" y="0" width="230" height="200" fill="#fff"/><circle id="crtB1" cx="140" cy="84" r="0" fill="#000"/><circle id="crtB2" cx="134" cy="112" r="0" fill="#000"/><circle id="crtB3" cx="128" cy="140" r="0" fill="#000"/></mask></defs>
  <ellipse cx="115" cy="177" rx="64" ry="5" fill="#000" opacity=".12"/>
  <g clip-path="url(#crtC)"><g id="crtAll"><g transform="translate(0 6)">
  ${part('crtL1', 112, 66, '<path d="M112 66C96 50 84 30 90 8C106 20 114 44 112 66Z" fill="url(#crtL)"/><path d="M112 64Q100 36 90 10" fill="none" stroke="#1f7a2c" stroke-width="2"/>')}
  ${part('crtL2', 118, 66, '<path d="M118 66C134 50 146 30 140 8C124 20 116 44 118 66Z" fill="url(#crtL)"/><path d="M118 64Q130 36 140 10" fill="none" stroke="#1f7a2c" stroke-width="2"/>')}
  ${part('crtL3', 115, 66, '<path d="M115 66C106 44 108 20 115 -4C122 20 124 44 115 66Z" fill="#46b94a"/><path d="M115 64V0" fill="none" stroke="#1f7a2c" stroke-width="2"/>')}
  ${part('crtL4', 108, 68, '<path d="M108 68C88 62 70 48 66 28C88 30 104 46 108 68Z" fill="#5bc653"/>')}
  ${part('crtL5', 122, 68, '<path d="M122 68C142 62 160 48 164 28C142 30 126 46 122 68Z" fill="#5bc653"/>')}
  <g mask="url(#crtM)"><path d="M92 72C91 62 100 58 115 58C130 58 139 62 138 72C137 104 127 142 115 172C103 142 93 104 92 72Z" fill="url(#crtG)"/><path d="M100 70C98 96 104 130 112 156" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="4" stroke-linecap="round"/><path d="M96 88Q106 92 116 88M99 108Q108 112 118 108M104 130Q111 133 118 130M120 98Q128 100 134 96" fill="none" stroke="#b6460c" stroke-opacity=".55" stroke-width="2.5" stroke-linecap="round"/></g>
  </g></g></g>
  <path d="M40 178Q52 148 115 146Q178 148 190 178Z" fill="url(#crtS)"/><ellipse cx="80" cy="160" rx="5" ry="3" fill="#4a2e1a" opacity=".5"/><ellipse cx="146" cy="156" rx="6" ry="3" fill="#4a2e1a" opacity=".5"/><ellipse cx="112" cy="166" rx="4" ry="2.5" fill="#4a2e1a" opacity=".5"/><path d="M60 162Q80 150 100 152" fill="none" stroke="#b58360" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['crtL1', 'crtL2', 'crtL3', 'crtL4', 'crtL5']);
    const all = $('#crtAll'), ls = ['#crtL1', '#crtL2', '#crtL3', '#crtL4', '#crtL5'].map($);
    gsap.set(all, { y: 70 }); gsap.set(ls, { scale: .2 });
    tl.call(() => A('b-leaves'), null, .15).to(all, { y: 0, duration: .7, ease: 'back.out(1.6)' }, .2).to(ls, { scale: 1, duration: .5, ease: 'back.out(2)', stagger: .06 }, .6)
      .to(ls, { rotation: 6, duration: .25, repeat: 3, yoyo: true, ease: 'sine.inOut', stagger: .03 }, 1.2).to(all, { rotation: 2.5, svgOrigin: '115 160', duration: .2, repeat: 3, yoyo: true }, 1.2);
    [['#crtB1', 14, 1.9, 140, 84], ['#crtB2', 15, 2.45, 134, 112], ['#crtB3', 15, 3.0, 128, 140]].forEach(([id, r, t, bx, by]) => {
      tl.to(all, { scaleY: .96, svgOrigin: '115 170', duration: .08 }, t - .08).call(() => A('de-bite-crunch'), null, t).to($(id), { attr: { r }, duration: .1 }, t).to(all, { scaleY: 1, svgOrigin: '115 170', duration: .1 }, t);
      puffs(root, tl, t, bx + 4, by + 6, '#f4731a', 5, 22, 12); });
    hearts(root, tl, 3.5, 115, 70, 3); tl.call(() => A('de-yum'), null, 3.5); tl.set(all, {}, 4.4);
    return tl; }
};
// =====================================================================================================================
// DESK / مكتب: the drawer slides open, a notebook rises out and lands on the desk top, the drawer closes
W.desk = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="dskW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#efb882"/><stop offset="1" stop-color="#cf9156"/></linearGradient></defs>
  <ellipse cx="115" cy="178" rx="84" ry="5" fill="#000" opacity=".12"/>
  <g id="dskAll">
  <rect x="48" y="106" width="9" height="68" rx="3" fill="#6b7480"/><rect x="173" y="106" width="9" height="68" rx="3" fill="#6b7480"/><rect x="44" y="170" width="17" height="6" rx="3" fill="#4d5560"/><rect x="169" y="170" width="17" height="6" rx="3" fill="#4d5560"/><rect x="54" y="150" width="122" height="5" fill="#8a94a1"/>
  <rect x="116" y="106" width="62" height="40" rx="3" fill="#b9793f"/><rect x="120" y="111" width="54" height="30" rx="2" fill="#4a2c16"/>
  ${part('dskDr', 147, 112, '<rect x="120" y="111" width="54" height="30" rx="3" fill="#e2a468" stroke="#a8693a" stroke-width="2"/><rect x="136" y="122" width="22" height="5" rx="2.5" fill="#7a4a24"/>')}
  <path d="M52 80L178 80L192 94L38 94Z" fill="#f6cf9f"/><rect x="38" y="92" width="154" height="14" rx="3" fill="url(#dskW)"/><path d="M38 93H192" stroke="#fff" stroke-opacity=".4" stroke-width="2"/>
  ${part('dskCup', 70, 80, '<path d="M60 52H80L77 80H63Z" fill="#f2733a"/><rect x="60" y="52" width="20" height="4" fill="#d95c25"/><path d="M65 52L63 36M71 52L71 32M76 52L80 38" stroke="#4aa3df" stroke-width="3.5" stroke-linecap="round"/><path d="M71 32L71 28" stroke="#e5484d" stroke-width="3.5" stroke-linecap="round"/>')}
  ${part('dskBk', 150, 80, '<rect x="130" y="70" width="40" height="9" rx="2" fill="#3fa66b"/><rect x="134" y="62" width="34" height="9" rx="2" fill="#e5484d"/><rect x="132" y="54" width="36" height="8" rx="2" fill="#4a7fd9"/>')}
  ${part('dskNb', 100, 100, '<rect x="84" y="62" width="34" height="40" rx="3" fill="#ffd23f" stroke="#c99a10" stroke-width="2"/><rect x="84" y="62" width="7" height="40" rx="2" fill="#e0a812"/><circle cx="104" cy="76" r="7" fill="#fff"/><path d="M99 76L103 80L110 72" fill="none" stroke="#2e9e4f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><rect x="95" y="90" width="18" height="3" rx="1.5" fill="#c99a10"/>')}
  </g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['dskDr', 'dskCup', 'dskBk', 'dskNb']);
    const dr = $('#dskDr'), nb = $('#dskNb'), cup = $('#dskCup'), bk = $('#dskBk'), all = $('#dskAll');
    const Y = el => gsap.getProperty(el, 'y'), X = el => gsap.getProperty(el, 'x'); const dy0 = Y(dr), ny = Y(nb), nx = X(nb); gsap.set(nb, { opacity: 0, x: nx + 46, y: ny + 28, scale: .5 });
    // knock knock on the top: the pencil cup and books hop a little
    [.25, .6].forEach(t => { tl.call(() => A('b-knock'), null, t).to([cup, bk], { y: '-=5', duration: .08, yoyo: true, repeat: 1 }, t).to(all, { x: 2, duration: .05, yoyo: true, repeat: 3 }, t); });
    tl.call(() => A('de-cloth'), null, 1.1).to(dr, { y: dy0 + 14, scale: 1.12, duration: .45, ease: 'power2.out' }, 1.1)
      .set(nb, { opacity: 1 }, 1.55).to(nb, { x: nx + 30, y: ny - 34, scale: 1, rotation: 8, duration: .5, ease: 'back.out(1.6)' }, 1.55)
      .to(nb, { x: nx, y: ny - 16, rotation: 0, duration: .4, ease: 'bounce.out' }, 2.1).call(() => A('thud'), null, 2.3)
      .to(dr, { y: dy0, scale: 1, duration: .45, ease: 'power2.inOut' }, 2.4);
    sparkles(root, tl, 2.45, 101, 60, 4, '#ffd23f', 24);
    return tl; }
};
// =====================================================================================================================
// DUCK / بطة: quacks twice (sound waves), then waddles along flapping its little wing
W.duck = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><radialGradient id="dckB" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#ffe27a"/><stop offset="1" stop-color="#f5b83a"/></radialGradient></defs>
  <ellipse id="dckSh" cx="112" cy="177" rx="54" ry="5" fill="#000" opacity=".13"/>
  <g id="dckAll">
  ${part('dckF1', 100, 150, '<rect x="97" y="150" width="6" height="22" fill="#f28c1e"/><path d="M95 168L122 172Q124 177 116 178L92 177Z" fill="#f5a01f" stroke="#d9780f" stroke-width="1.5"/>')}
  ${part('dckF2', 124, 150, '<rect x="121" y="150" width="6" height="22" fill="#f28c1e"/><path d="M119 168L146 172Q148 177 140 178L116 177Z" fill="#f5a01f" stroke="#d9780f" stroke-width="1.5"/>')}
  <path d="M64 118L36 100Q34 96 42 98L70 108Z" fill="#f5b83a"/>
  <ellipse cx="108" cy="124" rx="52" ry="35" fill="url(#dckB)"/><ellipse cx="144" cy="96" rx="19" ry="30" fill="url(#dckB)" transform="rotate(-8 144 96)"/>
  ${part('dckH', 142, 100, '<circle cx="152" cy="72" r="25" fill="url(#dckB)"/><ellipse cx="143" cy="82" rx="7" ry="4.5" fill="#ff9d6a" opacity=".5"/><circle cx="160" cy="66" r="4.2" fill="#2a1a10"/><circle cx="161.5" cy="64.5" r="1.4" fill="#fff"/><path d="M168 56Q164 50 158 52" fill="none" stroke="#e8a21f" stroke-width="2" stroke-linecap="round"/>')}
  ${part('dckBu', 172, 77, '<path d="M170 71C184 68 198 72 200 78C190 80 178 80 170 79Z" fill="#f5821f" stroke="#d9690f" stroke-width="1.5" stroke-linejoin="round"/>')}
  ${part('dckBl', 172, 80, '<path d="M170 80C182 80 194 80 192 85C186 90 176 88 170 85Z" fill="#f5951f" stroke="#d9690f" stroke-width="1.5" stroke-linejoin="round"/>')}
  ${part('dckW', 100, 112, '<path d="M98 110C78 108 68 128 82 142C98 150 124 140 130 120C120 112 108 108 98 110Z" fill="#fff" stroke="#e8c870" stroke-width="2.5"/><path d="M84 134Q104 142 124 126M88 124Q104 130 120 120" fill="none" stroke="#f0d890" stroke-width="2.5" stroke-linecap="round"/>')}
  </g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['dckF1', 'dckF2', 'dckH', 'dckBu', 'dckBl', 'dckW']);
    const all = $('#dckAll'), sh = $('#dckSh'), bu = $('#dckBu'), bl = $('#dckBl'), hd = $('#dckH'), w = $('#dckW');
    gsap.set(all, { svgOrigin: '112 176' });
    [.3, .95].forEach(t => { tl.call(() => A('b-quack'), null, t).to(bu, { rotation: -14, duration: .09, repeat: 3, yoyo: true }, t).to(bl, { rotation: 14, duration: .09, repeat: 3, yoyo: true }, t).to(hd, { rotation: -6, duration: .1, repeat: 1, yoyo: true }, t); waves(root, tl, t + .05, 206, 80, 1, '#e8a21f', 1); });
    tl.to(w, { rotation: -18, duration: .12, repeat: 5, yoyo: true }, 1.7);
    walk(tl, 1.8, { all, dist: 40, dur: 1.5, step: .38, amp: 24, legs: [[$('#dckF1'), 0], [$('#dckF2'), 1]], rock: all, rockAmp: 3 });
    tl.to(sh, { x: 40, duration: 1.5, ease: 'power1.in' }, 1.8); for (let i = 0; i < 4; i++) tl.call(() => A('tiptap'), null, 1.85 + i * .38);
    return tl; }
};
// =====================================================================================================================
// EGGS / بيض: the middle egg shakes and cracks, the top pops off and a fluffy chick peeps out and hops
W.eggs = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><radialGradient id="egsA" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#f3cfa6"/><stop offset="1" stop-color="#c98a5a"/></radialGradient><radialGradient id="egsB" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#f6dcb8"/><stop offset="1" stop-color="#d6a070"/></radialGradient><radialGradient id="egsM" gradientUnits="userSpaceOnUse" cx="100" cy="104" r="86"><stop offset="0" stop-color="#f6dcb8"/><stop offset="1" stop-color="#d6a070"/></radialGradient><radialGradient id="egsC" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#fff2a0"/><stop offset="1" stop-color="#ffc928"/></radialGradient></defs>
  <ellipse cx="115" cy="177" rx="92" ry="5" fill="#000" opacity=".12"/>
  ${part('egsE1', 52, 176, '<ellipse cx="52" cy="146" rx="25" ry="31" fill="url(#egsA)"/><ellipse cx="44" cy="132" rx="6" ry="10" fill="#fff" opacity=".4" transform="rotate(20 44 132)"/>')}
  ${part('egsE3', 180, 176, '<ellipse cx="180" cy="146" rx="25" ry="31" fill="url(#egsB)"/><ellipse cx="172" cy="132" rx="6" ry="10" fill="#fff" opacity=".4" transform="rotate(20 172 132)"/>')}
  <g id="egsMid">
  <g id="egsChick" opacity="0"><ellipse cx="115" cy="138" rx="28" ry="24" fill="url(#egsC)"/><ellipse id="egsW1" cx="90" cy="132" rx="9" ry="14" fill="#ffd23f" transform="rotate(20 90 132)"/><ellipse id="egsW2" cx="140" cy="132" rx="9" ry="14" fill="#ffd23f" transform="rotate(-20 140 132)"/><circle cx="115" cy="104" r="21" fill="url(#egsC)"/><path d="M110 84Q112 76 108 74M116 83Q118 74 122 73" fill="none" stroke="#ffc928" stroke-width="3" stroke-linecap="round"/><circle cx="107" cy="102" r="4" fill="#2a1a10"/><circle cx="123" cy="102" r="4" fill="#2a1a10"/><circle cx="108" cy="100.8" r="1.3" fill="#fff"/><circle cx="124" cy="100.8" r="1.3" fill="#fff"/><ellipse cx="98" cy="110" rx="5" ry="3" fill="#ff9d6a" opacity=".6"/><ellipse cx="132" cy="110" rx="5" ry="3" fill="#ff9d6a" opacity=".6"/>
  ${part('egsBk', 115, 108, '<path d="M108 108L122 108L115 118Z" fill="#f5821f"/>')}</g>
  <path d="M80 128L90 120L100 132L110 120L120 132L130 120L140 132L150 128C150 152 135 168 115 168C95 168 80 152 80 128Z" fill="url(#egsM)"/>
  ${part('egsTop', 115, 128, '<path d="M80 128C80 108 90 76 115 76C140 76 150 108 150 128L140 132L130 120L120 132L110 120L100 132L90 120Z" fill="url(#egsM)"/><ellipse cx="102" cy="98" rx="7" ry="13" fill="#fff" opacity=".4" transform="rotate(15 102 98)"/>')}
  <path id="egsCr" d="M81 128L90 120L100 132L110 120L120 132L130 120L140 132L149 128" fill="none" stroke="#6b3d1c" stroke-width="2.6" stroke-linejoin="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/>
  </g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['egsE1', 'egsE3', 'egsTop', 'egsBk']);
    const mid = $('#egsMid'), top = $('#egsTop'), tx = gsap.getProperty(top, 'x'), ty = gsap.getProperty(top, 'y'), ch = $('#egsChick'), cr = $('#egsCr'), bk = $('#egsBk');
    gsap.set(mid, { svgOrigin: '115 170' }); gsap.set(ch, { y: 36 });
    tl.to(mid, { rotation: 7, duration: .09, repeat: 7, yoyo: true, ease: 'sine.inOut' }, .2).to([$('#egsE1'), $('#egsE3')], { rotation: 3, duration: .12, repeat: 5, yoyo: true }, .3)
      .call(() => A('de-snap'), null, .55).to(cr, { attr: { 'stroke-dashoffset': 0 }, duration: .35, ease: 'none' }, .55)
      .call(() => A('de-snap'), null, 1.0).to(top, { y: ty - 60, x: tx + 20, rotation: 34, opacity: 0, duration: .45, ease: 'power2.out' }, 1.0).to(cr, { opacity: 0, duration: .1 }, 1.0)
      .set(ch, { opacity: 1 }, 1.0).to(ch, { y: 0, duration: .5, ease: 'back.out(2)' }, 1.05);
    puffs(root, tl, 1.0, 115, 124, '#f0d3ac', 7, 40, 18);
    [1.7, 2.2].forEach(t => { tl.call(() => A('de-chirp'), null, t).to(bk, { rotation: 12, duration: .08, repeat: 3, yoyo: true }, t).to(ch, { y: -8, duration: .1, repeat: 1, yoyo: true }, t); });
    tl.to([$('#egsW1'), $('#egsW2')], { rotation: '+=22', transformOrigin: '50% 30%', duration: .1, repeat: 7, yoyo: true }, 2.7);
    sparkles(root, tl, 1.5, 115, 90, 4, '#ffd23f', 34); tl.to(ch, { y: -10, duration: .14, repeat: 3, yoyo: true, ease: 'sine.out' }, 2.7);
    return tl; }
};
// =====================================================================================================================
// CAMEL / جمل: walks steadily on its long legs, head and neck sway, the tassels on its blanket swing
W.camel = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="cmlG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8b46c"/><stop offset="1" stop-color="#c58d46"/></linearGradient></defs>
  <ellipse id="cmlSh" cx="108" cy="177" rx="64" ry="5" fill="#000" opacity=".13"/>
  <g id="cmlAll">
  ${legP('cmlL1', 72, 124, 52, 9, '#b9803c', '#5a3a1e')}${legP('cmlL3', 128, 124, 52, 9, '#b9803c', '#5a3a1e')}
  ${part('cmlT', 54, 98, '<path d="M54 98Q38 106 42 134" fill="none" stroke="#b9803c" stroke-width="5" stroke-linecap="round"/><ellipse cx="42" cy="138" rx="5" ry="9" fill="#6b4524"/>')}
  <ellipse cx="104" cy="106" rx="55" ry="28" fill="url(#cmlG)"/><ellipse cx="100" cy="78" rx="22" ry="26" fill="url(#cmlG)"/>
  ${part('cmlN', 136, 104, '<path d="M120 100C138 96 148 76 148 48L168 44C168 78 160 104 150 118Z" fill="url(#cmlG)"/><ellipse cx="170" cy="42" rx="19" ry="12.5" fill="url(#cmlG)" transform="rotate(8 170 42)"/><ellipse cx="187" cy="49" rx="11" ry="8" fill="#e0a85c" transform="rotate(14 187 49)"/><circle cx="170" cy="36" r="3.2" fill="#2a1a10"/><circle cx="171" cy="35" r="1" fill="#fff"/><ellipse cx="158" cy="30" rx="4" ry="7" fill="#c58d46" transform="rotate(-20 158 30)"/><circle cx="193" cy="46" r="1.6" fill="#6b4524"/><path d="M182 54Q190 56 196 52" fill="none" stroke="#7a4a24" stroke-width="2" stroke-linecap="round"/>')}
  <path d="M72 100C74 66 94 52 100 52C108 52 126 66 130 100L134 128L68 128Z" fill="#c8352f"/><path d="M70 112H132M71 120H133" stroke="#ffd23f" stroke-width="3"/><path d="M82 96L92 84L102 96L112 84L122 96" fill="none" stroke="#ffd23f" stroke-width="2.5" stroke-linejoin="round"/>
  ${[72, 84, 96, 108, 120, 130].map(x => `<circle cx="${x}" cy="132" r="3.4" fill="#2bb7a9"/>`).join('')}<circle cx="100" cy="50" r="4" fill="#ffd23f"/>
  ${legP('cmlL2', 86, 124, 52, 9, '#c58d46', '#5a3a1e')}${legP('cmlL4', 142, 124, 52, 9, '#c58d46', '#5a3a1e')}
  </g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['cmlL1', 'cmlL2', 'cmlL3', 'cmlL4', 'cmlN', 'cmlT']);
    const all = $('#cmlAll'), sh = $('#cmlSh');
    walk(tl, .3, { all, dist: 30, dur: 3.0, step: .75, amp: 14, legs: [[$('#cmlL1'), 0], [$('#cmlL4'), 0], [$('#cmlL2'), 1], [$('#cmlL3'), 1]], tail: $('#cmlT'), tailAmp: 10 });
    tl.to($('#cmlN'), { rotation: 5, duration: .75, repeat: 3, yoyo: true, ease: 'sine.inOut' }, .3).to(all, { y: -3, duration: .375, repeat: 7, yoyo: true, ease: 'sine.inOut' }, .3)
      .to(sh, { x: 30, duration: 3.0, ease: 'power1.in' }, .3); for (let i = 0; i < 4; i++) tl.call(() => A('de-heavystep'), null, .45 + i * .75);
    return tl; }
};
// =====================================================================================================================
// FLAG / علم: rises up the pole and then waves in the wind (cloth drawn as a travelling wave)
const flgGeo = o => { const Wd = 100, H = 60, N = 22, edge = f => { const a = []; for (let i = 0; i <= N; i++) { const u = i / N; a.push([65 + u * Wd, o.y + f * H + o.amp * u * Math.sin(u * 8 - o.ph) + u * 3]); } return a; };
  const band = (f0, f1) => { const t = edge(f0), b = edge(f1); return 'M' + t.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'L' + b.reverse().map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'Z'; };
  const u = .5, sl = o.amp * Math.cos(u * 8 - o.ph) * 8 * u / Wd * 100;
  return { R: band(0, 1 / 3), W: band(1 / 3, 2 / 3), K: band(2 / 3, 1), S: band(0, 1), E: `translate(${65 + u * Wd} ${o.y + .5 * H + o.amp * u * Math.sin(u * 8 - o.ph) + u * 3}) rotate(${Math.max(-25, Math.min(25, sl)) * .5}) scale(1.35)` }; };
W.flag = {
  svg: () => { const g = flgGeo({ y: 22, amp: 5, ph: 1.2 }); return `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="flgS" x1="0" x2="1" spreadMethod="repeat" gradientTransform="scale(.22 1)"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".5" stop-color="#000" stop-opacity=".18"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient><radialGradient id="flgP" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#fff3a8"/><stop offset="1" stop-color="#e0a812"/></radialGradient></defs>
  <ellipse cx="62" cy="177" rx="18" ry="4" fill="#000" opacity=".14"/><rect x="58" y="14" width="7" height="162" rx="3" fill="#aab4c0"/><rect x="58" y="14" width="3" height="162" fill="#fff" opacity=".4"/><circle cx="61.5" cy="12" r="6" fill="url(#flgP)"/><ellipse cx="61.5" cy="176" rx="12" ry="4.5" fill="#6b7480"/>
  <path id="flgR" fill="#ce1126" d="${g.R}"/><path id="flgW" fill="#fff" d="${g.W}"/><path id="flgK" fill="#1a1a1a" d="${g.K}"/><path id="flgSh" fill="url(#flgS)" d="${g.S}"/>
  <g id="flgE" transform="${g.E}"><path d="M-9 4L-5 -6L0 -3L5 -6L9 4L3 8L0 4L-3 8Z" fill="#c8961e"/><circle cx="0" cy="-8" r="3" fill="#c8961e"/></g></svg>`; },
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s), o = { y: 118, amp: 2, ph: 0 };
    const R = $('#flgR'), Wh = $('#flgW'), K = $('#flgK'), S = $('#flgSh'), E = $('#flgE');
    const draw = () => { const g = flgGeo(o); R.setAttribute('d', g.R); Wh.setAttribute('d', g.W); K.setAttribute('d', g.K); S.setAttribute('d', g.S); E.setAttribute('transform', g.E); };
    draw(); tl.eventCallback('onUpdate', draw);
    tl.call(() => A('b-breeze'), null, .15).to(o, { y: 22, duration: 1.3, ease: 'power2.inOut' }, .2).to(o, { amp: 9, duration: 1.2, ease: 'sine.inOut' }, 1.0).to(o, { ph: 24, duration: 3.6, ease: 'none' }, 0).call(() => A('c-sparkle2'), null, 1.5);
    sparkles(root, tl, 1.5, 62, 12, 4, '#ffd23f', 18);
    return tl; }
};
// =====================================================================================================================
// FLOWER / وردة - زهرة: a stem grows from the soil, leaves pop out, the petals open one after another, it sways
W.flower = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><radialGradient id="flwP" cx=".5" cy=".85" r=".9"><stop offset="0" stop-color="#ff5c8a"/><stop offset="1" stop-color="#ff9fb8"/></radialGradient><radialGradient id="flwC" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#fff08a"/><stop offset="1" stop-color="#f5a81c"/></radialGradient><linearGradient id="flwL" x1="0" x2="1"><stop offset="0" stop-color="#7ed957"/><stop offset="1" stop-color="#2f9e3a"/></linearGradient><linearGradient id="flwS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a6a45"/><stop offset="1" stop-color="#6b4429"/></linearGradient></defs>
  <ellipse cx="115" cy="178" rx="52" ry="5" fill="#000" opacity=".12"/>
  <g id="flwPl">
  ${part('flwSt', 115, 168, '<path d="M115 168C113 140 118 116 115 88" fill="none" stroke="#3aa745" stroke-width="7" stroke-linecap="round"/>')}
  ${part('flwL1', 114, 146, '<path d="M114 146C94 148 76 136 70 114C92 112 110 124 114 146Z" fill="url(#flwL)"/><path d="M112 144Q92 130 74 116" fill="none" stroke="#1f7a2c" stroke-width="2"/>')}
  ${part('flwL2', 116, 130, '<path d="M116 130C136 132 154 120 160 98C138 96 120 108 116 130Z" fill="url(#flwL)"/><path d="M118 128Q138 114 156 100" fill="none" stroke="#1f7a2c" stroke-width="2"/>')}
  <g id="flwHd">
  ${[0, 1, 2, 3, 4, 5, 6, 7].map(i => part('flwP' + i, 115, 88, `<ellipse cx="115" cy="62" rx="13" ry="24" fill="url(#flwP)" stroke="#e0436f" stroke-width="1.5" transform="rotate(${i * 45} 115 88)"/>`)).join('')}
  ${part('flwCt', 115, 88, '<circle cx="115" cy="88" r="15" fill="url(#flwC)"/><circle cx="110" cy="84" r="2.2" fill="#c47a0a"/><circle cx="120" cy="86" r="2.2" fill="#c47a0a"/><circle cx="114" cy="94" r="2.2" fill="#c47a0a"/><circle cx="109" cy="92" r="1.6" fill="#c47a0a"/>')}
  </g></g>
  <path d="M50 178Q62 160 115 158Q168 160 180 178Z" fill="url(#flwS)"/><ellipse cx="86" cy="168" rx="5" ry="3" fill="#4a2e1a" opacity=".5"/><ellipse cx="146" cy="166" rx="6" ry="3" fill="#4a2e1a" opacity=".5"/><path d="M70 170Q90 162 108 164" fill="none" stroke="#b58360" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); const ids = ['flwSt', 'flwL1', 'flwL2', 'flwCt', ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => 'flwP' + i)]; pv(root, ids);
    const st = $('#flwSt'), hd = $('#flwHd'), pl = $('#flwPl'), pe = [0, 1, 2, 3, 4, 5, 6, 7].map(i => $('#flwP' + i)), ct = $('#flwCt');
    gsap.set(st, { scaleY: .04 }); gsap.set(hd, { y: 80 }); gsap.set([$('#flwL1'), $('#flwL2')], { scale: 0 }); gsap.set(pe, { scale: .05 }); gsap.set(ct, { scale: .3 });
    tl.call(() => A('b-leaves'), null, .15).to(st, { scaleY: 1, duration: .9, ease: 'power2.out' }, .2).to(hd, { y: 0, duration: .9, ease: 'power2.out' }, .2)
      .to([$('#flwL1'), $('#flwL2')], { scale: 1, duration: .45, ease: 'back.out(2.2)', stagger: .12 }, 1.0)
      .call(() => A('s-pop'), null, 1.5).to(ct, { scale: 1, duration: .4, ease: 'back.out(2)' }, 1.5).to(pe, { scale: 1, duration: .4, ease: 'back.out(2.2)', stagger: .07 }, 1.5)
      .call(() => A('c-sparkle2'), null, 2.15);
    sparkles(root, tl, 2.15, 115, 78, 5, '#ffd23f', 52);
    tl.to(pl, { rotation: 4, svgOrigin: '115 168', duration: .5, repeat: 3, yoyo: true, ease: 'sine.inOut' }, 2.4);
    return tl; }
};
// =====================================================================================================================
// FROG / ضفدع: croaks twice (throat bubble swells), then hops twice with a real crouch, jump and landing
W.frog = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><radialGradient id="frgG" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#8fe05a"/><stop offset="1" stop-color="#2f9e2a"/></radialGradient></defs>
  <ellipse id="frgSh" cx="115" cy="177" rx="62" ry="5" fill="#000" opacity=".14"/>
  <g id="frgAll">
  ${part('frgBL', 80, 128, '<ellipse cx="66" cy="136" rx="24" ry="30" fill="url(#frgG)" transform="rotate(20 66 136)"/><path d="M34 172Q40 162 58 168L80 172Q84 178 70 178L40 178Z" fill="#43b83a"/><circle cx="38" cy="176" r="4" fill="#43b83a"/><circle cx="50" cy="177" r="4" fill="#43b83a"/>')}
  ${part('frgBR', 150, 128, '<ellipse cx="164" cy="136" rx="24" ry="30" fill="url(#frgG)" transform="rotate(-20 164 136)"/><path d="M196 172Q190 162 172 168L150 172Q146 178 160 178L190 178Z" fill="#43b83a"/><circle cx="192" cy="176" r="4" fill="#43b83a"/><circle cx="180" cy="177" r="4" fill="#43b83a"/>')}
  <ellipse cx="115" cy="130" rx="46" ry="42" fill="url(#frgG)"/><ellipse cx="115" cy="146" rx="28" ry="26" fill="#e6f58a"/><ellipse cx="115" cy="104" rx="44" ry="30" fill="url(#frgG)"/>
  <circle cx="92" cy="118" r="5" fill="#2a8a24" opacity=".6"/><circle cx="140" cy="122" r="6" fill="#2a8a24" opacity=".6"/><circle cx="82" cy="138" r="4" fill="#2a8a24" opacity=".6"/><circle cx="150" cy="142" r="4" fill="#2a8a24" opacity=".6"/>
  <path d="M96 168Q92 176 100 177L108 177L106 168Z" fill="#43b83a"/><path d="M134 168Q138 176 130 177L122 177L124 168Z" fill="#43b83a"/>
  ${part('frgSc', 115, 114, '<ellipse cx="115" cy="122" rx="22" ry="15" fill="#f4f08a" stroke="#d9d45a" stroke-width="2"/>')}
  <path d="M84 110Q115 128 146 110" fill="none" stroke="#1f6a1c" stroke-width="3" stroke-linecap="round"/>
  <circle cx="93" cy="78" r="18" fill="url(#frgG)"/><circle cx="137" cy="78" r="18" fill="url(#frgG)"/><circle cx="93" cy="78" r="13.5" fill="#fff"/><circle cx="137" cy="78" r="13.5" fill="#fff"/><circle cx="95" cy="80" r="8" fill="#2a1a10"/><circle cx="135" cy="80" r="8" fill="#2a1a10"/><circle cx="97.5" cy="77" r="2.6" fill="#fff"/><circle cx="137.5" cy="77" r="2.6" fill="#fff"/>
  <circle cx="110" cy="100" r="1.6" fill="#1f6a1c"/><circle cx="120" cy="100" r="1.6" fill="#1f6a1c"/>
  </g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['frgBL', 'frgBR', 'frgSc']);
    const all = $('#frgAll'), sh = $('#frgSh'), sc = $('#frgSc'); gsap.set(all, { svgOrigin: '115 176' }); gsap.set(sc, { scale: 0 });
    [.3, .95].forEach(t => { tl.call(() => A('b-croak'), null, t).to(sc, { scale: 1, duration: .18, ease: 'power2.out' }, t).to(all, { scaleY: 1.03, duration: .18 }, t).to(sc, { scale: 0, duration: .3, ease: 'power1.in' }, t + .5).to(all, { scaleY: 1, duration: .25 }, t + .5); });
    const hop = (t, dx) => {
      tl.call(() => A('c-boing'), null, t + .17).to(all, { scaleY: .82, scaleX: 1.08, duration: .17, ease: 'power1.in' }, t)
        .to(all, { scaleY: 1.12, scaleX: .94, y: -48, x: '+=' + dx / 2, duration: .3, ease: 'power2.out' }, t + .17).to([$('#frgBL'), $('#frgBR')], { rotation: (i) => i ? -22 : 22, duration: .3 }, t + .17)
        .to(sh, { scaleX: .6, scaleY: .6, opacity: .06, x: '+=' + dx / 2, svgOrigin: '115 177', duration: .3, ease: 'power2.out' }, t + .17)
        .to(all, { y: 0, x: '+=' + dx / 2, scaleY: .88, scaleX: 1.06, duration: .27, ease: 'power2.in' }, t + .47).to([$('#frgBL'), $('#frgBR')], { rotation: 0, duration: .3 }, t + .47)
        .to(sh, { scaleX: 1, scaleY: 1, opacity: .14, x: '+=' + dx / 2, duration: .27, ease: 'power2.in' }, t + .47).call(() => A('thud'), null, t + .74)
        .to(all, { scaleY: 1, scaleX: 1, duration: .18, ease: 'back.out(2)' }, t + .74); };
    hop(1.75, 22); hop(2.85, 22);
    return tl; }
};
// =====================================================================================================================
// GRANDFATHER / جدّ: hums happily, waves hello, tips his hat and nods
W.grandfather = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><radialGradient id="gpaS" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#f8d2b3"/><stop offset="1" stop-color="#e0a47c"/></radialGradient></defs>
  <ellipse cx="115" cy="177" rx="52" ry="5" fill="#000" opacity=".13"/>
  <g id="gpaAll">
  <rect x="96" y="132" width="17" height="40" rx="4" fill="#5b6575"/><rect x="117" y="132" width="17" height="40" rx="4" fill="#5b6575"/><ellipse cx="103" cy="173" rx="14" ry="6" fill="#3a2f2a"/><ellipse cx="127" cy="173" rx="14" ry="6" fill="#3a2f2a"/>
  <path d="M80 136L80 96C80 82 92 76 115 76C138 76 150 82 150 96L150 136Z" fill="#8d949c"/><path d="M115 80V136" stroke="#6f767e" stroke-width="2"/><circle cx="115" cy="96" r="2" fill="#5b626a"/><circle cx="115" cy="112" r="2" fill="#5b626a"/><circle cx="115" cy="128" r="2" fill="#5b626a"/><rect x="88" y="104" width="16" height="14" rx="2" fill="none" stroke="#6f767e" stroke-width="2"/><path d="M100 76L115 92L130 76Z" fill="#e9edf1"/>
  <path d="M82 90L74 124" stroke="#8d949c" stroke-width="15" stroke-linecap="round"/><circle cx="73" cy="127" r="8" fill="#f1c19e"/><path d="M73 176L73 116Q73 104 62 106" fill="none" stroke="#7a4a2a" stroke-width="5" stroke-linecap="round"/><ellipse cx="73" cy="177" rx="5" ry="2" fill="#2a1a10" opacity=".4"/>
  ${part('gpaAr', 146, 88, '<path d="M146 88L168 118" stroke="#8d949c" stroke-width="15" stroke-linecap="round"/><circle cx="170" cy="122" r="8.5" fill="#f1c19e"/><path d="M165 116L162 110M170 115L170 108M175 117L178 111" stroke="#f1c19e" stroke-width="3.5" stroke-linecap="round"/>')}
  ${part('gpaHd', 115, 76, '<ellipse cx="89" cy="52" rx="5" ry="7" fill="#e8b08a"/><ellipse cx="141" cy="52" rx="5" ry="7" fill="#e8b08a"/><circle cx="115" cy="50" r="26" fill="url(#gpaS)"/><path d="M90 46Q86 56 92 64M140 46Q144 56 138 64" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><ellipse cx="96" cy="60" rx="6" ry="4" fill="#ff9d8a" opacity=".5"/><ellipse cx="134" cy="60" rx="6" ry="4" fill="#ff9d8a" opacity=".5"/>' +
    '<path d="M98 40Q104 36 110 40M120 40Q126 36 132 40" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/><circle cx="104" cy="49" r="9" fill="#fff" fill-opacity=".5" stroke="#3a2f2a" stroke-width="2.4"/><circle cx="126" cy="49" r="9" fill="#fff" fill-opacity=".5" stroke="#3a2f2a" stroke-width="2.4"/><path d="M113 49H117" stroke="#3a2f2a" stroke-width="2.4"/><circle cx="104" cy="50" r="3.2" fill="#2a1a10"/><circle cx="126" cy="50" r="3.2" fill="#2a1a10"/><ellipse cx="115" cy="58" rx="4.5" ry="3.5" fill="#e3a07a"/>' +
    '<path d="M94 64Q105 56 115 63Q125 56 136 64Q128 74 115 68Q102 74 94 64Z" fill="#fff" stroke="#d9dde2" stroke-width="1.5"/><path d="M107 72Q115 78 123 72" fill="none" stroke="#b5654a" stroke-width="2.6" stroke-linecap="round"/>')}
  ${part('gpaHt', 115, 32, '<ellipse cx="115" cy="32" rx="38" ry="8" fill="#6f4b32"/><path d="M92 30C92 12 98 6 115 6C132 6 138 12 138 30Z" fill="#8a5d3d"/><path d="M92 28Q115 34 138 28" fill="none" stroke="#4a2e1a" stroke-width="5"/>')}
  </g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['gpaAr', 'gpaHd', 'gpaHt']);
    const ar = $('#gpaAr'), hd = $('#gpaHd'), ht = $('#gpaHt'), all = $('#gpaAll');
    gsap.set(all, { svgOrigin: '115 176' });
    tl.call(() => A('de-yum'), null, .2).to(ar, { rotation: -105, duration: .35, ease: 'power2.out' }, .2).to(ar, { rotation: -75, duration: .2, repeat: 5, yoyo: true, ease: 'sine.inOut' }, .55)
      .to(hd, { rotation: 5, duration: .35, repeat: 3, yoyo: true, ease: 'sine.inOut' }, .3).to(all, { rotation: 1.5, duration: .35, repeat: 3, yoyo: true, ease: 'sine.inOut' }, .3)
      .to(ar, { rotation: 0, duration: .35, ease: 'power2.inOut' }, 1.9)
      .call(() => A('b-whoosh'), null, 2.3).to(ht, { y: '-=16', rotation: -14, x: '-=4', duration: .3, ease: 'power2.out' }, 2.3).to(hd, { rotation: 8, duration: .3 }, 2.3)
      .to(ht, { y: '+=16', rotation: 0, x: '+=4', duration: .3, ease: 'power2.in' }, 3.0).to(hd, { rotation: 0, duration: .3 }, 3.0);
    sparkles(root, tl, 2.5, 115, 14, 4, '#ffd23f', 30); tl.call(() => A('c-sparkle'), null, 2.5);
    return tl; }
};
// =====================================================================================================================
// KEY / مفتاح: slides into the lock, turns with a click, the padlock springs open and sparkles
W.key = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="keyG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe27a"/><stop offset=".5" stop-color="#f5b82a"/><stop offset="1" stop-color="#c88a10"/></linearGradient><linearGradient id="keyL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7f95b8"/><stop offset="1" stop-color="#43587e"/></linearGradient></defs>
  <ellipse cx="150" cy="178" rx="50" ry="5" fill="#000" opacity=".13"/>
  ${part('keySh', 186, 104, '<path d="M134 104V80C134 50 186 50 186 80V104" fill="none" stroke="#d3dae3" stroke-width="10" stroke-linecap="round"/><path d="M134 104V80C134 56 160 50 172 56" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/>')}
  <rect x="118" y="100" width="84" height="68" rx="12" fill="url(#keyL)"/><rect x="124" y="106" width="72" height="10" rx="5" fill="#fff" opacity=".18"/><circle cx="127" cy="134" r="8" fill="#2a3550"/><rect x="123" y="134" width="8" height="14" rx="3" fill="#2a3550"/>
  ${part('keyK', 128, 134, '<circle cx="34" cy="134" r="21" fill="url(#keyG)" stroke="#b07a0c" stroke-width="2.5"/><circle cx="34" cy="134" r="8.5" fill="#fff7e8" stroke="#b07a0c" stroke-width="2"/><rect x="52" y="129" width="72" height="10" rx="3" fill="url(#keyG)" stroke="#b07a0c" stroke-width="2"/><path d="M96 139V150H104V139M110 139V147H118V139" fill="url(#keyG)" stroke="#b07a0c" stroke-width="2" stroke-linejoin="round"/><path d="M20 124Q28 116 38 118" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>')}
  </svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['keySh', 'keyK']);
    const k = $('#keyK'), sh = $('#keySh'); const kx = gsap.getProperty(k, 'x'), sy = gsap.getProperty(sh, 'y'); gsap.set(k, { x: kx - 34 });
    tl.call(() => A('de-clink'), null, .35).to(k, { x: kx, duration: .5, ease: 'power2.out' }, .3)
      .to(k, { rotation: 38, duration: .3, ease: 'power2.inOut' }, 1.0).call(() => A('b-lock'), null, 1.3).to(k, { rotation: -6, duration: .15 }, 1.3)
      .to(sh, { y: sy - 14, rotation: -28, duration: .3, ease: 'back.out(2.5)' }, 1.32);
    sparkles(root, tl, 1.5, 160, 70, 5, '#ffd23f', 40); tl.call(() => A('c-sparkle'), null, 1.5)
      .to(k, { rotation: 0, duration: .3 }, 2.1).to(k, { x: kx - 34, duration: .45, ease: 'power2.in' }, 2.4)
      .to(sh, { y: sy, rotation: 0, duration: .25, ease: 'power2.in' }, 2.95).call(() => A('de-clink'), null, 3.15);
    return tl; }
};
// =====================================================================================================================
// MILK / لبن: the bottle lifts and tilts, pours a white stream into the glass which fills up, bottle returns, cheers
W.milk = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="mlkB" x1="0" x2="1"><stop offset="0" stop-color="#e7f1fb"/><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#cfe1f3"/></linearGradient>
  <clipPath id="mlkGc"><path d="M136 112H182L178 172H140Z"/></clipPath></defs>
  <ellipse cx="160" cy="178" rx="30" ry="4.5" fill="#000" opacity=".13"/><ellipse id="mlkSh" cx="63" cy="178" rx="30" ry="4.5" fill="#000" opacity=".13"/>
  <g clip-path="url(#mlkGc)"><rect id="mlkMl" x="130" y="126" width="60" height="50" fill="#fffef8" stroke="#bcd3ea" stroke-width="2"/></g>
  <path d="M136 112H182L178 172H140Z" fill="#cfe9ff" fill-opacity=".35" stroke="#9cc3e8" stroke-width="3" stroke-linejoin="round"/><path d="M142 118L146 164" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/><ellipse cx="159" cy="173" rx="19" ry="3" fill="#9cc3e8" opacity=".5"/>
  <rect id="mlkSt" x="150" y="106" width="6" height="62" rx="3" fill="#fff" stroke="#bcd3ea" stroke-width="1.5" opacity="0" transform="translate(0 0)"/>
  ${part('mlkBt', 63, 64, '<path d="M43 172V112C43 98 52 94 55 84V66H71V84C74 94 83 98 83 112V172Z" fill="url(#mlkB)" stroke="#bcd3ea" stroke-width="2.5" stroke-linejoin="round"/><rect x="53" y="58" width="20" height="9" rx="3" fill="#2f7fd9"/><rect x="43" y="118" width="40" height="32" fill="#2f7fd9" fill-opacity=".9"/><path d="M52 134Q58 124 66 130Q74 126 76 138Q66 146 52 140Z" fill="#fff"/><path d="M48 100V160" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>')}
  </svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['mlkBt']);
    const bt = $('#mlkBt'), ml = $('#mlkMl'), st = $('#mlkSt'), g = $('#mlkSh'); const bx = gsap.getProperty(bt, 'x'), by = gsap.getProperty(bt, 'y'); gsap.set(st, { svgOrigin: '153 106', scaleY: 0 }); gsap.set(ml, { y: 44 });
    tl.call(() => A('c-sparkle2'), null, .2).to(bt, { y: by - 10, duration: .25 }, .2)
      .to(bt, { x: bx + 82, y: by + 30, rotation: 96, duration: .6, ease: 'power2.inOut' }, .45).to(g, { x: 8, duration: .6 }, .45)
      .set(st, { opacity: 1 }, 1.05).call(() => A('s-pour'), null, 1.05).to(st, { scaleY: 1, duration: .15, ease: 'none' }, 1.05).to(ml, { y: 0, duration: 1.2, ease: 'power1.out' }, 1.15)
      .to(bt, { rotation: 100, duration: .15 }, 1.05)
      .to(st, { scaleY: 0, svgOrigin: '153 168', duration: .2 }, 2.3)
      .to(bt, { x: bx, y: by, rotation: 0, duration: .6, ease: 'power2.inOut' }, 2.35).to(g, { x: 0, duration: .6 }, 2.35)
      .call(() => A('de-clink'), null, 3.0);
    sparkles(root, tl, 3.0, 159, 100, 4, '#7fc4ff', 26);
    return tl; }
};
// =====================================================================================================================
// ANT / نملة: walks on six little legs with wiggling feelers, carrying a crumb
W.ant = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><radialGradient id="anB" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#7a4a3a"/><stop offset="1" stop-color="#2b1510"/></radialGradient></defs>
  <ellipse id="anSh" cx="115" cy="178" rx="56" ry="5" fill="#000" opacity=".12"/>
  <g id="anAll"><g transform="translate(0 6)">
  ${legP('anL1', 96, 148, 26, 4.5, '#2b1510')}${legP('anL2', 114, 150, 26, 4.5, '#2b1510')}${legP('anL3', 130, 148, 26, 4.5, '#2b1510')}
  ${part('anAnt1', 156, 128, '<path d="M156 128Q166 108 182 104" fill="none" stroke="#2b1510" stroke-width="3" stroke-linecap="round"/>')}${part('anAnt2', 152, 126, '<path d="M152 126Q156 106 170 98" fill="none" stroke="#2b1510" stroke-width="3" stroke-linecap="round"/>')}
  <ellipse cx="70" cy="140" rx="34" ry="24" fill="url(#anB)"/><ellipse cx="116" cy="138" rx="18" ry="14" fill="url(#anB)"/>
  <ellipse cx="60" cy="130" rx="14" ry="6" fill="#fff" opacity=".18"/>
  ${part('anHead', 140, 146, '<circle cx="150" cy="138" r="17" fill="url(#anB)"/><circle cx="157" cy="134" r="4.5" fill="#fff"/><circle cx="158.5" cy="134" r="2.2" fill="#111"/><path d="M155 148Q161 152 167 147" fill="none" stroke="#e9b8a8" stroke-width="2" stroke-linecap="round"/>')}
  <g id="anCrumb" transform="translate(-8 20)"><path id="anC1" d="M183 146L170 146L174 136L186 136Z" fill="#e7c98a" stroke="#c9a45a" stroke-width="2"/><path id="anC2" d="M183 146L186 136L196 144Z" fill="#ddb972" stroke="#c9a45a" stroke-width="2"/><path id="anC3" d="M183 146L196 144L190 156L176 156L170 146Z" fill="#e7c98a" stroke="#c9a45a" stroke-width="2"/></g>
  ${legP('anL4', 104, 148, 26, 4.5, '#2b1510')}${legP('anL5', 122, 150, 26, 4.5, '#2b1510')}${legP('anL6', 138, 148, 26, 4.5, '#2b1510')}</g></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['anL1', 'anL2', 'anL3', 'anL4', 'anL5', 'anL6', 'anAnt1', 'anAnt2', 'anHead']);
    const hd = $('#anHead'), all = $('#anAll'), sh = $('#anSh');
    tl.to($('#anAnt1'), { rotation: 14, duration: .16, repeat: 21, yoyo: true, ease: 'sine.inOut' }, 0).to($('#anAnt2'), { rotation: -14, duration: .16, repeat: 21, yoyo: true, ease: 'sine.inOut' }, 0);
    // 1) eat first: three bites, each piece vanishes into the mouth, head chomps
    ['#anC1', '#anC2', '#anC3'].forEach((id, b) => { const t = .35 + b * .6, c = $(id);
      tl.to(hd, { rotation: 28, duration: .14, ease: 'power1.in' }, t).call(() => A('de-bite-crunch'), null, t + .1).to(c, { scale: 0, transformOrigin: '176px 150px', duration: .14, ease: 'power2.in' }, t + .1)
        .to(hd, { rotation: 0, duration: .12 }, t + .14).to(hd, { rotation: 6, duration: .1, repeat: 3, yoyo: true }, t + .3); });
    sparkles(root, tl, 2.15, 170, 140, 4, '#ffd23f', 16); tl.call(() => A('de-yum'), null, 2.15);
    // 2) then walk on six legs
    walk(tl, 2.5, { all: all, dist: 36, dur: 1.4, step: .28, amp: 24, legs: [[$('#anL1'), 0], [$('#anL2'), 1], [$('#anL3'), 0], [$('#anL4'), 1], [$('#anL5'), 0], [$('#anL6'), 1]] });
    tl.to(sh, { x: 36, duration: 1.4, ease: 'power1.in' }, 2.5); for (let i = 0; i < 5; i++) tl.call(() => A('tiptap'), null, 2.55 + i * .28);
    return tl; }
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
W.camels = PL(W.camel, 3);
W.ants = PL(W.ant, 3);
return W;})());
