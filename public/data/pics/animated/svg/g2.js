/* ANIMATED PICTURES, group 2 of the other subjects (Sonnet own drawings): eye, tree, foot, nose, pencil, chair, ear, girl. */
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
// EYE / عين: looks left, right and up (iris moves), blinks twice (lid closes, lashes), eyebrow lifts, sparkles in the iris
W.eye = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><radialGradient id="eyS" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dfe6ee"/></radialGradient><radialGradient id="eyI" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#7fd0ff"/><stop offset=".6" stop-color="#2f86d8"/><stop offset="1" stop-color="#1a4f9c"/></radialGradient><linearGradient id="eyL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3c39a"/><stop offset="1" stop-color="#e2a574"/></linearGradient><clipPath id="eyC"><path d="M36 104C62 58 168 58 194 104C168 150 62 150 36 104Z"/></clipPath></defs>
  <ellipse cx="115" cy="170" rx="62" ry="5" fill="#000" opacity=".1"/>
  ${part('eyBrow', 115, 52, '<path d="M48 54C76 28 150 28 182 54C150 40 80 40 48 54Z" fill="#6b4226" stroke="#4a2b14" stroke-width="2" stroke-linejoin="round"/>')}
  <path d="M30 104C60 50 170 50 200 104C170 158 60 158 30 104Z" fill="url(#eyL)"/>
  <path d="M36 104C62 58 168 58 194 104C168 150 62 150 36 104Z" fill="url(#eyS)" stroke="#c98d62" stroke-width="2"/>
  <g clip-path="url(#eyC)">
    ${part('eyIris', 115, 104, '<circle cx="115" cy="104" r="33" fill="url(#eyI)"/><circle cx="115" cy="104" r="33" fill="none" stroke="#143d78" stroke-width="3"/><g stroke="#9fdcff" stroke-width="1.4" opacity=".5"><path d="M115 104L115 74M115 104L138 82M115 104L142 104M115 104L138 126M115 104L115 134M115 104L92 126M115 104L88 104M115 104L92 82"/></g><circle cx="115" cy="104" r="15" fill="#0d1a2b"/><circle cx="104" cy="92" r="8" fill="#fff"/><circle cx="127" cy="116" r="4" fill="#fff" opacity=".85"/>')}
    <g transform="translate(0 -130)">${part('eyLid', 115, 40, '<path d="M20 40H210V158H20Z" fill="url(#eyL)"/><path d="M36 104C62 148 168 148 194 104" stroke="#3a2210" stroke-width="5" fill="none" stroke-linecap="round" opacity="0" id="eyLidLine"/>')}</g>
  </g>
  <path d="M36 104C62 58 168 58 194 104" stroke="#3a2210" stroke-width="5" fill="none" stroke-linecap="round" id="eyTop"/>
  <g stroke="#3a2210" stroke-width="3.4" stroke-linecap="round" id="eyLash"><path d="M62 76L52 62M82 66L76 50M106 62L104 45M130 62L134 45M154 66L162 50M174 76L186 62"/></g>
  <g id="eyTear"/></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['eyBrow', 'eyIris', 'eyLid']);
    const iris = $('#eyIris'), lid = $('#eyLid'), brow = $('#eyBrow'), line = $('#eyLidLine'), lash = $('#eyLash');
    const bi = { x: gsap.getProperty(iris, 'x'), y: gsap.getProperty(iris, 'y') }, bl = gsap.getProperty(lid, 'y'), bb = gsap.getProperty(brow, 'y'); 
    const look = (t, x, y) => tl.to(iris, { x: bi.x + x, y: bi.y + y, duration: .28, ease: 'power2.inOut' }, t);
    look(.1, -26, 0); look(.7, 26, 0); look(1.3, 0, -14); look(1.8, 0, 0);
    tl.to(brow, { y: bb - 6, duration: .2, yoyo: true, repeat: 1 }, 1.3);
    // two blinks: the lid slides down over the eye, then up
    [2.3, 2.85].forEach(t => { tl.call(() => A('pop'), null, t).to(lid, { y: bl + 130, duration: .1, ease: 'power2.in' }, t).set(line, { opacity: 1 }, t + .1).set(line, { opacity: 0 }, t + .2).to(lid, { y: bl, duration: .14, ease: 'power2.out' }, t + .2); });
    tl.to(iris, { scale: 1.12, svgOrigin: '115 104', duration: .2, yoyo: true, repeat: 1 }, 3.5).call(() => A('de-magic'), null, 3.5); sparkles(root, tl, 3.5, 115, 104, 5, '#ffe45e', 56); return tl; }
};
// =====================================================================================================================
// TREE / شجرة: the wind blows (canopy sways, leaves flutter and fall), an apple drops from a branch, thuds on the ground and bounces
W.tree = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="trK" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7a4a26"/><stop offset=".5" stop-color="#a06a3c"/><stop offset="1" stop-color="#6e4224"/></linearGradient><radialGradient id="trG" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#8fe06a"/><stop offset="1" stop-color="#3f9a3a"/></radialGradient><radialGradient id="trA" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ff7a6a"/><stop offset="1" stop-color="#d42a2a"/></radialGradient></defs>
  <ellipse cx="115" cy="178" rx="62" ry="6" fill="#000" opacity=".12"/>
  <path d="M100 178C104 150 104 128 98 100L134 100C128 128 128 150 134 178Z" fill="url(#trK)"/><path d="M110 170L108 136M122 172L124 140" stroke="#5a3418" stroke-width="2.4" stroke-linecap="round" opacity=".6"/>
  <path d="M104 126C88 118 80 108 76 96M128 122C144 114 152 104 158 92" stroke="#7a4a26" stroke-width="9" fill="none" stroke-linecap="round"/>
  ${part('trCan', 116, 120, `<circle cx="68" cy="88" r="32" fill="url(#trG)"/><circle cx="162" cy="86" r="32" fill="url(#trG)"/><circle cx="115" cy="62" r="44" fill="url(#trG)"/><circle cx="90" cy="48" r="28" fill="url(#trG)"/><circle cx="142" cy="46" r="28" fill="url(#trG)"/><circle cx="116" cy="96" r="34" fill="url(#trG)"/>
    <path d="M70 74Q84 60 100 66M126 48Q142 38 156 46M150 90Q160 80 172 84" stroke="#bff09c" stroke-width="3" fill="none" stroke-linecap="round" opacity=".55"/>
    <circle cx="82" cy="92" r="8.5" fill="url(#trA)"/><circle cx="146" cy="74" r="8.5" fill="url(#trA)"/><circle cx="112" cy="46" r="8.5" fill="url(#trA)"/>
    ${part('trApple', 128, 98, '<circle cx="128" cy="102" r="9.5" fill="url(#trA)"/><path d="M128 93Q130 88 134 87" stroke="#5a3a1a" stroke-width="2" fill="none"/><path d="M130 90Q138 86 140 92Q134 94 130 90Z" fill="#4fae3a"/><ellipse cx="125" cy="98" rx="2.6" ry="3.6" fill="#fff" opacity=".6"/>')}`)}
  </svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['trCan']);
    const can = $('#trCan'), ap = $('#trApple'), bx = gsap.getProperty(can, 'x'), by = gsap.getProperty(ap, 'y'), svg = root.querySelector('svg'), g = fx2(svg);
    // wind: the canopy sways more and more, leaves (little ovals) blow off to the right and fall
    tl.call(() => A('b-breeze'), null, .05).call(() => A('b-leaves'), null, .5).to(can, { rotation: 4, duration: .45, yoyo: true, repeat: 7, ease: 'sine.inOut' }, 0).to(can, { x: bx + 3, duration: .22, yoyo: true, repeat: 15, ease: 'sine.inOut' }, 0);
    for (let i = 0; i < 6; i++) { const l = document.createElementNS('http://www.w3.org/2000/svg', 'path'); l.setAttribute('d', 'M0 0C6 -5 14 -2 16 4C8 8 2 6 0 0Z'); l.setAttribute('fill', i % 2 ? '#6fcf52' : '#4fae3a'); l.setAttribute('opacity', 0); const sx = 70 + i * 17, sy = 60 + (i % 3) * 14; l.setAttribute('transform', `translate(${sx} ${sy})`); g.appendChild(l);
      const t = .5 + i * .28; tl.set(l, { opacity: 1 }, t).to(l, { x: 70 + i * 6, y: 112 - (i % 3) * 14, rotation: 300, svgOrigin: sx + ' ' + sy, duration: 1.3, ease: 'sine.inOut' }, t).to(l, { opacity: 0, duration: .3 }, t + 1.1); }
    // the apple drops: falls (accelerating), thuds, bounces twice, lies there
    tl.to(ap, { rotation: -8, transformOrigin: '128px 92px', duration: .12, yoyo: true, repeat: 3 }, 1.6).call(() => A('de-fall'), null, 2.0).to(ap, { y: by + 72, duration: .5, ease: 'power2.in' }, 2.0).call(() => A('thud'), null, 2.5)
      .to(ap, { y: by + 50, duration: .18, ease: 'power2.out' }, 2.5).to(ap, { y: by + 72, duration: .18, ease: 'power2.in' }, 2.68).call(() => A('thud'), null, 2.86).to(ap, { y: by + 64, duration: .1, ease: 'power2.out' }, 2.86).to(ap, { y: by + 72, duration: .1, ease: 'power2.in' }, 2.96);
    puffs(root, tl, 2.5, 128, 172, '#cdbb98', 5, 18, 8); return tl; }
};
// =====================================================================================================================
// FOOT / قدم: the toes wiggle one after another like a wave, then the foot lifts and STOMPS (dust puff, thud); its shadow stays on the ground
W.foot = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="ftB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd7b0"/><stop offset="1" stop-color="#eba978"/></linearGradient></defs>
  <ellipse id="ftSh" cx="118" cy="176" rx="50" ry="8" fill="#000" opacity=".13"/>
  <g id="ftAll">
  <path d="M82 110C72 80 96 62 128 60C160 58 176 80 170 112C166 136 160 160 142 172C122 182 94 176 88 152C84 138 84 124 82 110Z" fill="url(#ftB)"/>
  <ellipse cx="118" cy="150" rx="24" ry="14" fill="#fff" opacity=".18"/>
  ${part('ftT5', 84, 76, '<ellipse cx="80" cy="64" rx="9" ry="11" fill="url(#ftB)"/><ellipse cx="80" cy="60" rx="4.4" ry="4" fill="#fff3e6"/>')}
  ${part('ftT4', 100, 64, '<ellipse cx="102" cy="48" rx="10" ry="12.5" fill="url(#ftB)"/><ellipse cx="102" cy="44" rx="5" ry="4.4" fill="#fff3e6"/>')}
  ${part('ftT3', 120, 58, '<ellipse cx="123" cy="40" rx="11" ry="13.5" fill="url(#ftB)"/><ellipse cx="123" cy="36" rx="5.4" ry="4.8" fill="#fff3e6"/>')}
  ${part('ftT2', 142, 60, '<ellipse cx="146" cy="40" rx="12" ry="14.5" fill="url(#ftB)"/><ellipse cx="146" cy="36" rx="6" ry="5" fill="#fff3e6"/>')}
  ${part('ftT1', 160, 72, '<ellipse cx="166" cy="48" rx="17" ry="20" fill="url(#ftB)"/><ellipse cx="166" cy="42" rx="9" ry="7" fill="#fff3e6"/>')}
  </g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['ftT1', 'ftT2', 'ftT3', 'ftT4', 'ftT5']);
    const all = $('#ftAll'), sh = $('#ftSh'); const toes = ['ftT5', 'ftT4', 'ftT3', 'ftT2', 'ftT1'].map(i => $('#' + i));
    // toe wave, twice (little ticks of sound)
    for (let w = 0; w < 2; w++) toes.forEach((el, i) => { const t = .2 + w * .9 + i * .12; tl.to(el, { rotation: (i < 2 ? -1 : 1) * 16, duration: .12, yoyo: true, repeat: 1, ease: 'sine.inOut' }, t).call(() => A('click'), null, t); });
    // lift up (shadow smaller), stomp down: squash + dust + thud
    tl.to(all, { y: -34, duration: .35, ease: 'power2.out' }, 2.2).to(sh, { scaleX: .7, scaleY: .7, opacity: .07, svgOrigin: '118 176', duration: .35 }, 2.2).to(toes, { rotation: -10, duration: .3 }, 2.2)
      .call(() => A('b-stomp'), null, 2.6).to(all, { y: 0, duration: .13, ease: 'power3.in' }, 2.55).to(sh, { scaleX: 1.12, scaleY: 1, opacity: .16, svgOrigin: '118 176', duration: .13 }, 2.55)
      .to(all, { scaleY: .93, scaleX: 1.04, svgOrigin: '118 176', duration: .08 }, 2.68).to(all, { scaleY: 1, scaleX: 1, duration: .2, ease: 'bounce.out' }, 2.76).to(toes, { rotation: 0, duration: .15 }, 2.68).to(sh, { scaleX: 1, opacity: .13, duration: .2 }, 2.8);
    puffs(root, tl, 2.68, 62, 172, '#d9c7a8', 5, 30, 10); puffs(root, tl, 2.68, 176, 172, '#d9c7a8', 5, 30, 10); return tl; }
};
// =====================================================================================================================
// NOSE / أنف: sniffs three times (air lines flow in, nostrils flare), then the sneeze builds up: AH... AH... ACHOO! (nose jerks, spray)
W.nose = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><radialGradient id="noB" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#ffd2ae"/><stop offset="1" stop-color="#e79a6a"/></radialGradient></defs>
  <ellipse cx="115" cy="176" rx="56" ry="5" fill="#000" opacity=".1"/>
  <g id="noAll">${part('noNose', 115, 140, `<path d="M96 40C100 72 98 100 90 124C74 130 66 146 76 158C88 170 108 164 115 158C122 164 142 170 154 158C164 146 156 130 140 124C132 100 130 72 134 40Z" fill="url(#noB)"/>
    <path d="M104 50C106 76 104 100 98 120" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".28" fill="none"/>
    ${part('noNL', 94, 150, '<ellipse cx="94" cy="150" rx="9" ry="6.4" fill="#7a3c24"/><ellipse cx="94" cy="148" rx="5" ry="3" fill="#4d2214"/>')}${part('noNR', 136, 150, '<ellipse cx="136" cy="150" rx="9" ry="6.4" fill="#7a3c24"/><ellipse cx="136" cy="148" rx="5" ry="3" fill="#4d2214"/>')}
    <path d="M86 128C94 136 108 138 115 134C122 138 136 136 144 128" stroke="#c97a4c" stroke-width="2.4" fill="none" stroke-linecap="round"/><ellipse cx="86" cy="140" rx="9" ry="6" fill="#ff9a8a" opacity=".45"/><ellipse cx="144" cy="140" rx="9" ry="6" fill="#ff9a8a" opacity=".45"/>`)}</g>
  <g id="noAir" stroke="#9fd0ea" stroke-width="3.6" fill="none" stroke-linecap="round" opacity="0"><path d="M16 130C40 128 56 140 74 150"/><path d="M14 156C40 160 58 160 76 158"/><path d="M214 130C190 128 174 140 156 150"/><path d="M216 156C190 160 172 160 154 158"/></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['noNose', 'noNL', 'noNR']);
    const nose = $('#noNose'), nl = $('#noNL'), nr = $('#noNR'), air = $('#noAir'), all = $('#noAll');
    // three sniffs: air lines slide in toward the nose, the nostrils squeeze and flare
    tl.call(() => A('b-sniff'), null, .1);
    [.1, .55, 1.0].forEach(t => { tl.set(air, { opacity: 1 }, t).fromTo(air, { x: 0, scaleX: 1, svgOrigin: '115 150' }, { scaleX: .55, duration: .3, ease: 'power1.in', immediateRender: false }, t).to(air, { opacity: 0, duration: .12 }, t + .3)
      .to([nl, nr], { scale: .7, duration: .12, yoyo: true, repeat: 1 }, t + .05).to(nose, { scale: 1.04, transformOrigin: '50% 85%', duration: .15, yoyo: true, repeat: 1 }, t + .05); });
    // the sneeze: head-back build up (nose rises, nostrils open wide), then ACHOO: jerk forward + spray
    tl.to(nose, { y: '-=8', rotation: -4, duration: .5, ease: 'power1.in' }, 1.6).to([nl, nr], { scale: 1.35, duration: .5 }, 1.6).to(nose, { scale: 1.06, transformOrigin: '50% 85%', duration: .5 }, 1.6)
      .call(() => A('de-sneeze'), null, 2.1).to(nose, { y: '+=14', rotation: 5, scaleY: .88, transformOrigin: '50% 85%', duration: .08, ease: 'power3.in' }, 2.1).to(nose, { y: '-=6', rotation: 0, scale: 1, duration: .35, ease: 'elastic.out(1,.4)' }, 2.2).to([nl, nr], { scale: 1, duration: .25 }, 2.2);
    const g = fx2(root.querySelector('svg')); for (let i = 0; i < 9; i++) { const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('r', 2.4 + (i % 3)); c.setAttribute('cx', 115 + (i % 3 - 1) * 14); c.setAttribute('cy', 164); c.setAttribute('fill', '#bfe6ff'); c.setAttribute('opacity', 0); g.appendChild(c);
      const a = Math.PI * (.2 + i / 8 * .6); tl.set(c, { opacity: .95 }, 2.12).to(c, { x: (i % 2 ? 1 : -1) * (20 + i * 5), y: 30 + (i % 4) * 8, duration: .5, ease: 'power2.out' }, 2.12).to(c, { opacity: 0, duration: .25 }, 2.4); }
    return tl; }
};
// =====================================================================================================================
// PENCIL / قلم: tilts, writes (scratching sound) a bouncy line that turns into a star, lifts off with a twinkle
W.pencil = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="peY" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe46b"/><stop offset=".5" stop-color="#ffc928"/><stop offset="1" stop-color="#e0a000"/></linearGradient><linearGradient id="peM" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f6f8"/><stop offset=".5" stop-color="#bcc4cc"/><stop offset="1" stop-color="#8a949e"/></linearGradient></defs>
  <ellipse id="peSh" cx="110" cy="178" rx="64" ry="5" fill="#000" opacity=".1"/>
  <path id="peLine" d="M30 168C44 150 56 186 70 168C84 150 96 186 110 168" stroke="#4a4a58" stroke-width="3.4" fill="none" stroke-linecap="round" opacity="0"/>
  <g id="pePen"><g transform="rotate(-48 104 170)">
    <path d="M104 170L112 150L96 150Z" fill="#f1d3a4"/><path d="M104 170L108 160L100 160Z" fill="#3a3a44"/>
    <rect x="96" y="40" width="16" height="110" fill="url(#peY)"/><path d="M96 150L112 150L106 156L102 156Z" fill="#f1d3a4" opacity="0"/>
    <path d="M96 150L104 170L112 150Z" fill="#f4d6a8"/><path d="M104 170L109 158L99 158Z" fill="#3b3b46"/>
    <path d="M101 40L101 150M107 40L107 150" stroke="#fff" stroke-width="2" opacity=".35"/>
    <rect x="95" y="26" width="18" height="16" fill="url(#peM)"/><path d="M95 30H113M95 34H113M95 38H113" stroke="#6e7882" stroke-width="1" opacity=".6"/>
    <path d="M96 26C96 12 112 12 112 26Z" fill="#ff8fa3"/><path d="M99 22Q104 14 109 22" stroke="#fff" stroke-width="2" fill="none" opacity=".5" stroke-linecap="round"/>
  </g></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s);
    const pen = $('#pePen'), line = $('#peLine'), sh = $('#peSh');
    // path of the writing: a wavy line (left to right) then a 5-point star; the tip of the pencil is at (104,170) at the start
    const star = []; for (let i = 0; i < 6; i++) { const a = (-90 + i * 144) * Math.PI / 180; star.push([182 + 26 * Math.cos(a), 150 + 26 * Math.sin(a)]); }
    const svg = root.querySelector('svg'), ns = 'http://www.w3.org/2000/svg';
    const wave = document.createElementNS(ns, 'path'); wave.setAttribute('d', 'M70 170C80 152 90 188 100 170C110 152 120 188 130 170'); const sp = document.createElementNS(ns, 'path');
    sp.setAttribute('d', 'M' + star.map(p => p.map(f1).join(' ')).join('L')); [wave, sp].forEach(p => { p.setAttribute('fill', 'none'); p.setAttribute('stroke', '#3d3d4c'); p.setAttribute('stroke-width', 3.6); p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round'); svg.insertBefore(p, pen); });
    const L1 = wave.getTotalLength(), L2 = sp.getTotalLength(); gsap.set([wave, sp], { opacity: 0 }); gsap.set(wave, { strokeDasharray: L1, strokeDashoffset: L1 }); gsap.set(sp, { strokeDasharray: L2, strokeDashoffset: L2 });
    // the pencil first moves to the start of the wave (tip -> (30,170))
    const ox = 104, oy = 170;
    tl.to(pen, { x: 70 - ox, y: 170 - oy, duration: .4, ease: 'power2.inOut' }, 0).to(sh, { x: -34, duration: .4 }, 0);
    tl.call(() => A('b-write'), null, .45).set(wave, { opacity: 1 }, .45).to(wave, { strokeDashoffset: 0, duration: .8, ease: 'none' }, .45);
    for (let i = 1; i <= 8; i++) { const px = 70 + (60 * i / 8), py = 170 + (i % 2 ? -18 : 0) * (i < 8 ? 1 : 0); tl.to(pen, { x: px - ox, y: py - oy, duration: .1, ease: 'none' }, .45 + (i - 1) * .1); }
    // lift, move to the star start, write the star with 5 straight strokes
    tl.to(pen, { x: star[0][0] - ox, y: star[0][1] - oy - 22, duration: .35, ease: 'power2.inOut' }, 1.4).to(pen, { y: star[0][1] - oy, duration: .12 }, 1.75);
    tl.call(() => A('b-write'), null, 1.9).set(sp, { opacity: 1 }, 1.9); let t = 1.9; const segs = []; let tot = 0; for (let i = 0; i < 5; i++) { const d = Math.hypot(star[i + 1][0] - star[i][0], star[i + 1][1] - star[i][1]); segs.push(d); tot += d; }
    const D = 1.0; tl.to(sp, { strokeDashoffset: 0, duration: D, ease: 'none' }, 1.9);
    for (let i = 0; i < 5; i++) { const dt = D * segs[i] / tot; tl.to(pen, { x: star[i + 1][0] - ox, y: star[i + 1][1] - oy, duration: dt, ease: 'none' }, t); t += dt; }
    tl.to(pen, { y: '-=30', x: '+=14', rotation: 8, svgOrigin: '104 170', duration: .35, ease: 'power2.out' }, t + .05).call(() => A('de-magic'), null, t + .1).to(sh, { x: 0, duration: .4 }, t + .05); sparkles(root, tl, t + .1, 182, 150, 6, '#ffd23f', 40); return tl; }
};
// =====================================================================================================================
// CHAIR / كرسي: a little teddy bear hops up and SITS on the chair (the seat squeaks, the chair squashes a little), then waves hello
W.chair = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="chW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d79a55"/><stop offset="1" stop-color="#a8652a"/></linearGradient><linearGradient id="chB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c98b50"/><stop offset="1" stop-color="#8f5a2c"/></linearGradient></defs>
  <ellipse cx="96" cy="179" rx="76" ry="6" fill="#000" opacity=".12"/><ellipse id="chTs" cx="205" cy="179" rx="20" ry="4" fill="#000" opacity="0"/>
  <g id="chChair">
    <rect x="56" y="92" width="10" height="62" rx="3" fill="#7a4a22"/><rect x="134" y="92" width="10" height="62" rx="3" fill="#7a4a22"/>
    <rect x="44" y="14" width="12" height="98" rx="4" fill="url(#chW)"/><rect x="144" y="14" width="12" height="98" rx="4" fill="url(#chW)"/>
    <rect x="44" y="10" width="112" height="16" rx="8" fill="url(#chW)"/><rect x="56" y="30" width="88" height="10" rx="3" fill="url(#chW)"/><rect x="56" y="48" width="88" height="10" rx="3" fill="url(#chW)"/><rect x="56" y="66" width="88" height="10" rx="3" fill="url(#chW)"/>
    <path d="M52 12H148" stroke="#f0c288" stroke-width="3" stroke-linecap="round" opacity=".7"/>
    <g transform="translate(0 -22)">${part('chSeat', 100, 130, '<path d="M34 112H166L184 138H16Z" fill="#e0453a"/><path d="M40 114H160L170 126H30Z" fill="#ff7468" opacity=".7"/><rect x="16" y="138" width="168" height="14" rx="5" fill="url(#chW)"/><rect x="16" y="138" width="168" height="5" rx="2.5" fill="#f0c288" opacity=".55"/>')}</g>
    <rect x="22" y="128" width="14" height="50" rx="4" fill="url(#chW)"/><rect x="164" y="128" width="14" height="50" rx="4" fill="url(#chW)"/><rect x="22" y="170" width="14" height="8" rx="3" fill="#7a4a22"/><rect x="164" y="170" width="14" height="8" rx="3" fill="#7a4a22"/></g>
  ${part('chBear', 206, 176, `<g transform="translate(10 0)"><ellipse cx="196" cy="150" rx="19" ry="23" fill="url(#chB)"/><ellipse cx="196" cy="156" rx="11" ry="14" fill="#e8c196"/>
    <circle cx="196" cy="116" r="19" fill="url(#chB)"/><circle cx="180" cy="102" r="8" fill="url(#chB)"/><circle cx="212" cy="102" r="8" fill="url(#chB)"/><circle cx="180" cy="102" r="4" fill="#e8c196"/><circle cx="212" cy="102" r="4" fill="#e8c196"/>
    <ellipse cx="196" cy="123" rx="9" ry="7" fill="#e8c196"/><ellipse cx="196" cy="120" rx="3.4" ry="2.4" fill="#3a2210"/><circle cx="189" cy="112" r="2.4" fill="#2a1710"/><circle cx="203" cy="112" r="2.4" fill="#2a1710"/><path d="M191 126Q196 130 201 126" stroke="#3a2210" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    <ellipse cx="184" cy="170" rx="9" ry="7" fill="url(#chB)"/><ellipse cx="208" cy="170" rx="9" ry="7" fill="url(#chB)"/>
    ${part('chArm', 222, 140, '<ellipse cx="226" cy="146" rx="6" ry="14" transform="rotate(-18 226 146)" fill="url(#chB)"/>')}</g>`)}
  </svg>`.replace('<g id="chBear" ', '<g id="chBear" opacity="0" '),
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['chSeat', 'chBear', 'chArm']);
    const bear = $('#chBear'), seat = $('#chSeat'), ch = $('#chChair'), arm = $('#chArm'), ts = $('#chTs');
    const bx = gsap.getProperty(bear, 'x'), by = gsap.getProperty(bear, 'y'), sy = gsap.getProperty(seat, 'y');
    // the bear is already standing at the right (small hops toward the chair, own shadow on the ground), then one big jump onto the seat
    gsap.set(bear, { opacity: 0 }); tl.set(bear, { opacity: 1 }, 0.05).set(ts, { opacity: .12 }, .05);
    [0, 1].forEach(i => { const t = .2 + i * .4; tl.call(() => A('boing'), null, t).to(bear, { x: bx - 14 * (i + 1), duration: .38, ease: 'none' }, t).to(bear, { y: by - 14, duration: .19, ease: 'power2.out' }, t).to(bear, { y: by, duration: .19, ease: 'power2.in' }, t + .19)
      .to(ts, { x: -14 * (i + 1), duration: .38, ease: 'none' }, t).to(ts, { scaleX: .7, opacity: .06, svgOrigin: '205 179', duration: .19 }, t).to(ts, { scaleX: 1, opacity: .12, svgOrigin: '205 179', duration: .19 }, t + .19); });
    // the big jump onto the seat (landing at about x=88, seat top y=88)
    const jt = 1.15; tl.to(bear, { x: bx - 106, duration: .55, ease: 'power1.inOut' }, jt).to(bear, { y: by - 104, duration: .3, ease: 'power2.out' }, jt).to(bear, { y: by - 74, duration: .25, ease: 'power2.in' }, jt + .3)
      .to(ts, { opacity: 0, duration: .3 }, jt)
      .call(() => A('b-chair'), null, jt + .55).to(seat, { y: sy + 4, duration: .08 }, jt + .55).to(ch, { scaleY: .985, svgOrigin: '100 176', duration: .08 }, jt + .55).to(seat, { y: sy, duration: .25, ease: 'elastic.out(1,.4)' }, jt + .63).to(ch, { scaleY: 1, duration: .25 }, jt + .63)
      .to(bear, { y: by - 70, duration: .08 }, jt + .55).to(bear, { y: by - 74, duration: .2 }, jt + .63);
    // waves hello
    tl.to(arm, { rotation: -50, duration: .15 }, 2.2).to(arm, { rotation: -20, duration: .15, yoyo: true, repeat: 5 }, 2.35).to(arm, { rotation: 0, duration: .15 }, 3.3); return tl; }
};
// =====================================================================================================================
// EAR / أذن: LISTENS - sound waves and music notes drift in from the left, the ear perks up and wiggles, a bell rings, a twinkle of joy
W.ear = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="erB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd7b0"/><stop offset="1" stop-color="#e79e6c"/></linearGradient></defs>
  <ellipse cx="130" cy="178" rx="48" ry="5" fill="#000" opacity=".1"/>
  ${part('erEar', 130, 160, `<path d="M104 160C88 140 84 100 92 70C102 36 146 26 166 56C182 82 170 104 158 120C150 134 154 154 140 168C128 178 112 172 104 160Z" fill="url(#erB)"/>
    <path d="M118 150C108 132 106 104 112 84C120 62 146 58 156 76C164 92 154 104 146 116" stroke="#c97a4c" stroke-width="7" fill="none" stroke-linecap="round" opacity=".7"/>
    <path d="M122 126C116 112 120 96 130 92C140 90 146 100 140 110" stroke="#c97a4c" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>
    <ellipse cx="130" cy="118" rx="8" ry="10" fill="#8a4a2c"/><ellipse cx="130" cy="116" rx="4.4" ry="6" fill="#4d2214"/>
    <path d="M112 62C118 48 136 42 148 48" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".35"/>`)}
  <g id="erBell" opacity="0" transform="translate(40 40)"><path d="M0 -4C-14 -4 -16 14 -20 20H20C16 14 14 -4 0 -4Z" fill="#ffc933" stroke="#d99a1a" stroke-width="2"/><circle cx="0" cy="24" r="4.4" fill="#c98a10"/><circle cx="0" cy="-8" r="3" fill="#d99a1a"/></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['erEar']);
    const ear = $('#erEar'), bell = $('#erBell'), svg = root.querySelector('svg'), g = fx2(svg), ns = 'http://www.w3.org/2000/svg';
    // sound waves travelling toward the ear (arcs, bigger as they come)
    for (let i = 0; i < 4; i++) { const w = document.createElementNS(ns, 'path'); w.setAttribute('d', 'M0 -22Q-12 0 0 22'); w.setAttribute('fill', 'none'); w.setAttribute('stroke', '#5aa7e8'); w.setAttribute('stroke-width', 4); w.setAttribute('stroke-linecap', 'round'); w.setAttribute('opacity', 0); w.setAttribute('transform', 'translate(36 110)'); g.appendChild(w);
      const t = .2 + i * .32; tl.set(w, { opacity: 1 }, t).to(w, { x: 44, scale: 1.3, svgOrigin: '36 110', duration: .6, ease: 'none' }, t).to(w, { opacity: 0, duration: .2 }, t + .45); }
    // a bell on the left rings (swings), the notes follow the waves
    tl.set(bell, { opacity: 1 }, .1).call(() => A('ring'), null, .15).to(bell, { rotation: 16, svgOrigin: '40 36', duration: .12, yoyo: true, repeat: 9 }, .15).call(() => A('chime'), null, 1.3);
    for (let i = 0; i < 3; i++) { const n = document.createElementNS(ns, 'path'); n.setAttribute('d', 'M0 0L0 -16M0 -16Q8 -14 8 -8M0 0C-6 2 -8 8 -2 8C4 8 4 2 0 0Z'); n.setAttribute('fill', ['#ff8a3d', '#e84a8a', '#4aa0e8'][i]); n.setAttribute('stroke', ['#ff8a3d', '#e84a8a', '#4aa0e8'][i]); n.setAttribute('stroke-width', 2.2); n.setAttribute('opacity', 0); n.setAttribute('transform', `translate(${50 + i * 8} ${90 + i * 14})`); g.appendChild(n);
      const t = .5 + i * .4; tl.set(n, { opacity: 1 }, t).to(n, { x: 56, y: 20 - i * 14, duration: .8, ease: 'sine.inOut' }, t).to(n, { opacity: 0, duration: .2 }, t + .65); }
    // the ear listens: perks up (grows a bit, tilts toward the sound) and wiggles happily
    tl.to(ear, { scale: 1.08, rotation: -6, svgOrigin: '130 170', duration: .5, ease: 'back.out(2)' }, .7).to(ear, { rotation: 4, duration: .12, yoyo: true, repeat: 7 }, 1.3).to(ear, { rotation: 0, scale: 1, svgOrigin: '130 170', duration: .3 }, 2.4);
    tl.call(() => A('de-magic'), null, 2.4); sparkles(root, tl, 2.4, 140, 80, 5, '#ffd23f', 50); return tl; }
};
// =====================================================================================================================
// GIRL / بنت: giggles and waves hello (arm waves, pigtails swing, head tilts), then blows a kiss: hand to the lips and a heart floats away
W.girl = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="giS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffdcb8"/><stop offset="1" stop-color="#f0b78a"/></linearGradient><linearGradient id="giD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7aa8"/><stop offset="1" stop-color="#e0407e"/></linearGradient><linearGradient id="giH" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a4a2a"/><stop offset="1" stop-color="#4a2a14"/></linearGradient></defs>
  <ellipse cx="115" cy="180" rx="50" ry="5" fill="#000" opacity=".12"/>
  <g id="giAll">
  <rect x="96" y="150" width="12" height="28" rx="5" fill="url(#giS)"/><rect x="122" y="150" width="12" height="28" rx="5" fill="url(#giS)"/><ellipse cx="100" cy="178" rx="12" ry="5.4" fill="#6a3a8a"/><ellipse cx="128" cy="178" rx="12" ry="5.4" fill="#6a3a8a"/>
  ${part('giArmL', 84, 104, '<path d="M84 104C74 118 72 134 74 146" stroke="url(#giS)" stroke-width="12" fill="none" stroke-linecap="round"/><circle cx="74" cy="148" r="7.4" fill="url(#giS)"/>')}
  <path d="M86 100H144L158 158H72Z" fill="url(#giD)"/><path d="M78 148Q115 160 152 148" stroke="#ffb3cf" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/><circle cx="115" cy="120" r="3.4" fill="#fff" opacity=".8"/><circle cx="115" cy="134" r="3.4" fill="#fff" opacity=".8"/>
  ${part('giHead', 115, 98, `${part('giPigL', 82, 52, '<ellipse cx="68" cy="82" rx="12" ry="24" transform="rotate(14 68 82)" fill="url(#giH)"/><circle cx="78" cy="58" r="7" fill="#ff4f7b"/><path d="M72 58L64 52M72 58L64 66" stroke="#ff4f7b" stroke-width="5" stroke-linecap="round"/>')}${part('giPigR', 148, 52, '<ellipse cx="162" cy="82" rx="12" ry="24" transform="rotate(-14 162 82)" fill="url(#giH)"/><circle cx="152" cy="58" r="7" fill="#ff4f7b"/><path d="M158 58L166 52M158 58L166 66" stroke="#ff4f7b" stroke-width="5" stroke-linecap="round"/>')}
    <circle cx="115" cy="57" r="37" fill="url(#giH)"/><circle cx="115" cy="62" r="33" fill="url(#giS)"/><path d="M82 62C82 30 148 30 148 62C140 44 124 40 114 44C104 40 90 46 82 62Z" fill="url(#giH)"/><path d="M114 44C112 52 106 58 98 60C108 60 114 54 114 44Z" fill="url(#giH)"/>
    <ellipse cx="102" cy="70" rx="3.8" ry="5" fill="#2a1710"/><ellipse cx="128" cy="70" rx="3.8" ry="5" fill="#2a1710"/><circle cx="103.4" cy="68" r="1.4" fill="#fff"/><circle cx="129.4" cy="68" r="1.4" fill="#fff"/>
    <ellipse cx="94" cy="80" rx="6.4" ry="4" fill="#ff8a9a" opacity=".6"/><ellipse cx="136" cy="80" rx="6.4" ry="4" fill="#ff8a9a" opacity=".6"/>
    <path id="giSm" d="M104 82Q115 92 126 82" stroke="#a03a4a" stroke-width="2.6" fill="none" stroke-linecap="round"/><g id="giMo" opacity="0"><path d="M104 80Q115 78 126 80Q124 96 115 96Q106 96 104 80Z" fill="#7d1f2a"/><ellipse cx="115" cy="92" rx="6" ry="3" fill="#ff8fa0"/></g>
    <path d="M96 60Q102 56 108 60M122 60Q128 56 134 60" stroke="#4a2a14" stroke-width="2" fill="none" stroke-linecap="round"/>`)}
  ${part('giArmR', 146, 104, '<path d="M146 104C158 112 166 108 172 96" stroke="url(#giS)" stroke-width="12" fill="none" stroke-linecap="round"/><circle cx="173" cy="92" r="7.8" fill="url(#giS)"/>')}
  </g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['giArmL', 'giArmR', 'giHead', 'giPigL', 'giPigR']);
    const head = $('#giHead'), pl = $('#giPigL'), pr = $('#giPigR'), aR = $('#giArmR'), mo = $('#giMo'), sm = $('#giSm'), all = $('#giAll');
    // giggle + wave: the right arm swings up and waves 4 times, pigtails swing, head tilts, mouth opens and shuts
    tl.call(() => A('b-giggle'), null, .05).set(sm, { opacity: 0 }, .05).set(mo, { opacity: 1 }, .05).to(aR, { rotation: -35, duration: .25, ease: 'power2.out' }, .05).to(aR, { rotation: -6, duration: .16, yoyo: true, repeat: 7, ease: 'sine.inOut' }, .3)
      .to(head, { rotation: 6, duration: .2, yoyo: true, repeat: 7, ease: 'sine.inOut' }, .05).to(pl, { rotation: -10, duration: .2, yoyo: true, repeat: 7 }, .05).to(pr, { rotation: 10, duration: .2, yoyo: true, repeat: 7 }, .05)
      .to(mo, { scaleY: .5, svgOrigin: '115 86', duration: .12, yoyo: true, repeat: 11 }, .1).to(all, { y: -3, duration: .12, yoyo: true, repeat: 9 }, .1);
    tl.set(mo, { opacity: 0 }, 1.9).set(sm, { opacity: 1 }, 1.9).to(head, { rotation: 0, duration: .15 }, 1.9);
    // blows a kiss: the hand comes to the lips, then opens away and a heart floats off
    tl.to(aR, { rotation: -150, duration: .3, ease: 'power2.inOut' }, 2.0).to(head, { rotation: -5, duration: .3 }, 2.0).call(() => A('c-kiss'), null, 2.35).to(aR, { rotation: -45, duration: .25, ease: 'power2.out' }, 2.45).to(head, { rotation: 0, duration: .3 }, 2.45);
    hearts(root, tl, 2.5, 150, 70, 3, '#ff4f7b'); tl.to(aR, { rotation: 0, duration: .4 }, 3.2); return tl; }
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
W.eyes = PL(W.eye, 2);
W.pencils = PL(W.pencil, 3);
return W;})());
