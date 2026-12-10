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
// PAINT / دهان أخضر: the brush dips into the can, carries paint to the card and paints a green swoosh
W.paint = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="paG" x1="0" x2="1"><stop offset="0" stop-color="#9aa3ad"/><stop offset=".45" stop-color="#e7ecf1"/><stop offset="1" stop-color="#8a939d"/></linearGradient><radialGradient id="paP" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#6ee06a"/><stop offset="1" stop-color="#2a9a35"/></radialGradient><linearGradient id="paB" x1="0" x2="1"><stop offset="0" stop-color="#b9783a"/><stop offset="1" stop-color="#8a5320"/></linearGradient></defs>
  <ellipse cx="75" cy="176" rx="46" ry="5" fill="#000" opacity=".12"/><ellipse cx="170" cy="176" rx="44" ry="5" fill="#000" opacity=".1"/>
  <rect x="128" y="72" width="84" height="96" rx="6" fill="#fff" stroke="#d9d3c6" stroke-width="3"/><rect x="134" y="168" width="6" height="8" fill="#b9783a"/><rect x="200" y="168" width="6" height="8" fill="#b9783a"/>
  <path id="paStroke" d="M142 112Q168 90 196 128" fill="none" stroke="#35b645" stroke-width="13" stroke-linecap="round" opacity="0"/>
  <path d="M40 102H110V168Q75 178 40 168Z" fill="url(#paG)"/><ellipse cx="75" cy="102" rx="35" ry="9" fill="#c8d0d8"/><ellipse cx="75" cy="103" rx="30" ry="7" fill="url(#paP)"/><path d="M40 118H110M40 150H110" stroke="#fff" stroke-opacity=".5" stroke-width="3"/><rect x="52" y="124" width="46" height="20" rx="4" fill="#35b645"/><circle cx="75" cy="134" r="6" fill="#fff"/>
  ${part('paBrush', 78, 106, '<rect x="73" y="46" width="10" height="46" rx="5" fill="url(#paB)"/><rect x="72" y="88" width="12" height="12" fill="#c9ced4"/><path d="M72 100H84L82 110Q78 114 74 110Z" fill="#35b645"/>')}
  <circle id="paDrip" cx="96" cy="70" r="4" fill="#35b645" opacity="0"/></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['paBrush']); const b = $('#paBrush'), st = $('#paStroke'), L = st.getTotalLength();
    gsap.set(b, { rotation: 18 }); gsap.set(st, { strokeDasharray: L, strokeDashoffset: L });
    tl.to(b, { y: '+=8', duration: .18, ease: 'sine.inOut' }, .2).to(b, { y: '+=0', duration: .01 }, .38).call(() => A('de-splat'), null, .2)
      .to(b, { y: '-=36', x: '+=14', rotation: 8, duration: .35, ease: 'power2.out' }, .45)
      .to(b, { x: '+=54', y: '+=30', duration: .45, ease: 'power1.inOut' }, .85)
      .set(st, { opacity: 1 }, 1.35).call(() => A('draw'), null, 1.35)
      .to(b, { x: '+=26', y: '-=6', duration: .45, ease: 'sine.inOut' }, 1.35).to(b, { x: '+=26', y: '+=26', duration: .45, ease: 'sine.inOut' }, 1.8)
      .to(st, { strokeDashoffset: 0, duration: .9, ease: 'none' }, 1.35)
      .to(b, { y: '-=36', x: '-=6', rotation: 20, duration: .4, ease: 'power2.out' }, 2.35)
      .to(b, { x: '-=100', y: '+=22', duration: .7, ease: 'power1.inOut' }, 2.8).to(b, { rotation: 18, y: '+=20', duration: .3 }, 3.5);
    tl.set($('#paDrip'), { opacity: 1 }, .6).to($('#paDrip'), { y: 30, duration: .3, ease: 'power2.in' }, .6).to($('#paDrip'), { opacity: 0, duration: .05 }, .9).call(() => A('de-drip'), null, .85);
    return tl; }
};
// =====================================================================================================================
// TEACHER (woman) / معلمة: points at the board with her pointer (taps twice), then waves hello and smiles
W.teacher = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="teD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a5fd0"/><stop offset="1" stop-color="#5a3fb0"/></linearGradient><linearGradient id="teH" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7b4a2a"/><stop offset="1" stop-color="#4f2c15"/></linearGradient></defs>
  <ellipse cx="115" cy="178" rx="48" ry="5" fill="#000" opacity=".12"/>
  <rect x="8" y="48" width="64" height="62" rx="4" fill="#2f7d4f" stroke="#a8743a" stroke-width="5"/><text x="26" y="94" font-family="Arial" font-weight="700" font-size="34" fill="#fff" opacity=".92">A B</text><rect x="14" y="108" width="52" height="4" fill="#a8743a"/>
  <rect x="104" y="156" width="10" height="20" rx="4" fill="#f0c9a0"/><rect x="118" y="156" width="10" height="20" rx="4" fill="#f0c9a0"/><rect x="100" y="172" width="16" height="6" rx="3" fill="#333"/><rect x="116" y="172" width="16" height="6" rx="3" fill="#333"/>
  ${part('teArmL', 96, 102, '<rect x="91" y="98" width="10" height="38" rx="5" fill="#7a5fd0"/><circle cx="96" cy="138" r="6" fill="#f0c9a0"/><rect id="teStick" x="94.5" y="138" width="3" height="32" rx="1.5" fill="#d9a441" opacity="0"/>')}
  <path d="M90 100Q115 92 140 100L146 160H84Z" fill="url(#teD)"/><path d="M104 100L115 116L126 100" fill="#f0c9a0"/><path d="M100 118H130" stroke="#fff" stroke-opacity=".25" stroke-width="3"/>
  ${part('teArmR', 134, 102, '<rect x="129" y="98" width="10" height="38" rx="5" fill="#7a5fd0"/><circle cx="134" cy="138" r="6.5" fill="#f0c9a0"/>')}
  ${part('teHead', 115, 92, '<circle cx="115" cy="48" r="17" fill="url(#teH)"/><rect x="108" y="82" width="14" height="14" fill="#f0c9a0"/><circle cx="115" cy="68" r="22" fill="#f6d2ad"/><path d="M93 66Q96 42 115 42Q134 42 137 66Q132 52 115 52Q98 52 93 66Z" fill="url(#teH)"/><g id="teEyes"><circle cx="107" cy="70" r="2.6" fill="#2a1a10"/><circle cx="123" cy="70" r="2.6" fill="#2a1a10"/></g><g fill="none" stroke="#3b2a1a" stroke-width="1.8"><circle cx="107" cy="70" r="6"/><circle cx="123" cy="70" r="6"/><path d="M113 70H117"/></g><path d="M106 80Q115 88 124 80" fill="none" stroke="#c0504d" stroke-width="2.6" stroke-linecap="round"/><circle cx="101" cy="78" r="3.5" fill="#f08a8a" opacity=".5"/><circle cx="129" cy="78" r="3.5" fill="#f08a8a" opacity=".5"/>')}</svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['teArmL', 'teArmR', 'teHead']); const aL = $('#teArmL'), aR = $('#teArmR'), hd = $('#teHead');
    tl.set($('#teStick'), { opacity: 1 }, .2).to(aL, { rotation: 100, duration: .5, ease: 'power2.out' }, .2).to(hd, { rotation: -5, duration: .4 }, .2);
    for (let i = 0; i < 2; i++) { tl.to(aL, { rotation: 92, duration: .09 }, .8 + i * .35).to(aL, { rotation: 100, duration: .09 }, .89 + i * .35).call(() => A('click'), null, .8 + i * .35); }
    tl.to(aL, { rotation: 0, duration: .5, ease: 'power2.inOut' }, 1.7).set($('#teStick'), { opacity: 0 }, 2.2).to(hd, { rotation: 0, duration: .3 }, 1.7)
      .to(aR, { rotation: -150, duration: .45, ease: 'power2.out' }, 2.2).call(() => A('chime'), null, 2.5);
    for (let i = 0; i < 3; i++) tl.to(aR, { rotation: -122, duration: .18, ease: 'sine.inOut' }, 2.65 + i * .36).to(aR, { rotation: -150, duration: .18, ease: 'sine.inOut' }, 2.83 + i * .36);
    tl.to(hd, { rotation: 4, duration: .25, yoyo: true, repeat: 3 }, 2.6).to(aR, { rotation: 0, duration: .5, ease: 'power2.inOut' }, 3.9); return tl; }
};
// =====================================================================================================================
// TONGUE / لسان: the tongue slides out over the lip, licks to the right and left, then goes back
W.tongue = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><radialGradient id="toT" cx=".5" cy=".3" r=".9"><stop offset="0" stop-color="#ff8fa3"/><stop offset="1" stop-color="#e0506e"/></radialGradient><linearGradient id="toL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f08a8a"/><stop offset="1" stop-color="#d95b6a"/></linearGradient></defs>
  <ellipse cx="115" cy="178" rx="58" ry="5" fill="#000" opacity=".1"/>
  <ellipse cx="115" cy="106" rx="66" ry="40" fill="url(#toL)"/><ellipse cx="115" cy="104" rx="54" ry="29" fill="#5a1220"/><path d="M71 92Q115 76 159 92L156 102Q115 90 74 102Z" fill="#fff"/>
  ${part('toTongue', 115, 106, '<path d="M92 112Q92 100 115 100Q138 100 138 112Q138 134 115 138Q92 134 92 112Z" fill="url(#toT)"/><path d="M115 104V126" stroke="#c63d5b" stroke-width="3" stroke-linecap="round"/>')}
  <path d="M62 112Q115 150 168 112" fill="none" stroke="#c9404f" stroke-width="3" opacity=".6"/></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['toTongue']); const t = $('#toTongue'), bx = gsap.getProperty(t, 'x'), by = gsap.getProperty(t, 'y');
    tl.call(() => A('de-slurp'), null, .2).to(t, { y: by + 36, scaleY: 1.2, scaleX: .92, duration: .45, ease: 'power2.out' }, .2)
      .to(t, { rotation: 22, x: bx + 14, duration: .3, ease: 'sine.inOut' }, .8).to(t, { rotation: -22, x: bx - 14, duration: .5, ease: 'sine.inOut' }, 1.1).to(t, { rotation: 20, x: bx + 12, duration: .5, ease: 'sine.inOut' }, 1.6)
      .call(() => A('de-yum'), null, 1.2).to(t, { rotation: 0, x: bx, duration: .25 }, 2.1).to(t, { y: by, scaleY: 1, scaleX: 1, duration: .45, ease: 'power2.inOut' }, 2.4); return tl; }
};
// =====================================================================================================================
// ANT / نملة: walks on six little legs with wiggling feelers, carrying a crumb
W.ant = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><radialGradient id="anB" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#7a4a3a"/><stop offset="1" stop-color="#2b1510"/></radialGradient></defs>
  <ellipse id="anSh" cx="115" cy="178" rx="56" ry="5" fill="#000" opacity=".12"/>
  <g id="anAll"><g transform="translate(0 6)">
  ${legP('anL1', 96, 148, 26, 4.5, '#2b1510')}${legP('anL2', 114, 150, 26, 4.5, '#2b1510')}${legP('anL3', 130, 148, 26, 4.5, '#2b1510')}
  ${part('anAnt1', 156, 128, '<path d="M156 128Q166 108 182 104" fill="none" stroke="#2b1510" stroke-width="3" stroke-linecap="round"/>')}${part('anAnt2', 152, 126, '<path d="M152 126Q156 106 170 98" fill="none" stroke="#2b1510" stroke-width="3" stroke-linecap="round"/>')}
  <ellipse cx="70" cy="140" rx="34" ry="24" fill="url(#anB)"/><ellipse cx="116" cy="138" rx="18" ry="14" fill="url(#anB)"/><circle cx="150" cy="138" r="17" fill="url(#anB)"/>
  <circle cx="157" cy="134" r="4.5" fill="#fff"/><circle cx="158.5" cy="134" r="2.2" fill="#111"/><path d="M155 148Q161 152 167 147" fill="none" stroke="#e9b8a8" stroke-width="2" stroke-linecap="round"/>
  <ellipse cx="60" cy="130" rx="14" ry="6" fill="#fff" opacity=".18"/>
  <path d="M170 146L186 136L196 144L190 156L176 156Z" fill="#e7c98a" stroke="#c9a45a" stroke-width="2"/>
  ${legP('anL4', 104, 148, 26, 4.5, '#2b1510')}${legP('anL5', 122, 150, 26, 4.5, '#2b1510')}${legP('anL6', 138, 148, 26, 4.5, '#2b1510')}</g></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['anL1', 'anL2', 'anL3', 'anL4', 'anL5', 'anL6', 'anAnt1', 'anAnt2']);
    tl.to([$('#anAnt1')], { rotation: 14, duration: .16, repeat: 15, yoyo: true, ease: 'sine.inOut' }, 0).to([$('#anAnt2')], { rotation: -14, duration: .16, repeat: 15, yoyo: true, ease: 'sine.inOut' }, 0);
    walk(tl, .2, { all: $('#anAll'), dist: 0, dur: 2.4, step: .3, amp: 22, legs: [[$('#anL1'), 0], [$('#anL2'), 1], [$('#anL3'), 0], [$('#anL4'), 1], [$('#anL5'), 0], [$('#anL6'), 1]] });
    for (let i = 0; i < 8; i++) tl.call(() => A('tiptap'), null, .25 + i * .3);
    return tl; }
};
// =====================================================================================================================
// AXE / فأس: swings back, chops the log in two, wood chips fly
W.axe = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="axS" x1="0" x2="1"><stop offset="0" stop-color="#cfd6de"/><stop offset=".5" stop-color="#f4f7fa"/><stop offset="1" stop-color="#8f99a5"/></linearGradient><linearGradient id="axW" x1="0" x2="1"><stop offset="0" stop-color="#c58a4d"/><stop offset=".5" stop-color="#a86d34"/><stop offset="1" stop-color="#7d4d22"/></linearGradient><linearGradient id="axH" x1="0" x2="1"><stop offset="0" stop-color="#d9a066"/><stop offset="1" stop-color="#9b6530"/></linearGradient></defs>
  <ellipse cx="120" cy="176" rx="82" ry="5" fill="#000" opacity=".12"/>
  ${part('axLogL', 100, 172, '<path d="M80 118V172H100V125A20 7 0 0 1 80 118Z" fill="url(#axW)"/><path d="M80 118A20 7 0 0 1 100 111V125A20 7 0 0 1 80 118Z" fill="#e8c28a"/><path d="M86 135V160M93 130V165" stroke="#7d4d22" stroke-width="2" opacity=".5"/>')}
  ${part('axLogR', 100, 172, '<path d="M120 118V172H100V125A20 7 0 0 0 120 118Z" fill="url(#axW)"/><path d="M120 118A20 7 0 0 0 100 111V125A20 7 0 0 0 120 118Z" fill="#ddb479"/><path d="M114 138V162M107 132V166" stroke="#7d4d22" stroke-width="2" opacity=".5"/>')}
  ${part('axAxe', 190, 170, '<rect x="186" y="80" width="9" height="92" rx="4" fill="url(#axH)"/><path d="M186 78L150 66Q140 88 152 110L186 102Z" fill="url(#axS)"/><path d="M150 66Q140 88 152 110" fill="none" stroke="#6b7580" stroke-width="3"/>')}</svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['axAxe', 'axLogL', 'axLogR']); const ax = $('#axAxe'), l = $('#axLogL'), r = $('#axLogR'), lx = gsap.getProperty(l, 'x'), rx = gsap.getProperty(r, 'x');
    tl.to(ax, { rotation: 24, duration: .45, ease: 'power2.out' }, .2).to(ax, { rotation: -35, duration: .16, ease: 'power3.in' }, .8).call(() => A('de-chop2'), null, .94);
    puffs(root, tl, .96, 106, 126, '#c58a4d', 8, 40, 26);
    tl.to(l, { rotation: -16, x: lx - 12, duration: .25, ease: 'power2.out' }, .96).to(r, { rotation: 16, x: rx + 12, duration: .25, ease: 'power2.out' }, .96)
      .to(ax, { rotation: -22, duration: .3 }, 1.1).to(l, { rotation: 0, x: lx, duration: .5, ease: 'power2.inOut' }, 2.2).to(r, { rotation: 0, x: rx, duration: .5, ease: 'power2.inOut' }, 2.2).to(ax, { rotation: 0, duration: .5, ease: 'power2.inOut' }, 2.2); return tl; }
};
// =====================================================================================================================
// BAG (brown school bag) / حقيبة: the flap opens, a pencil, a ruler and a notebook peek out, flap closes, the bag hops happily
W.bag = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="bgB" x1="0" x2="1"><stop offset="0" stop-color="#b9783a"/><stop offset=".5" stop-color="#a0612a"/><stop offset="1" stop-color="#7d4a1e"/></linearGradient></defs>
  <ellipse id="bgSh" cx="115" cy="176" rx="46" ry="5" fill="#000" opacity=".14"/>
  <g id="bgAll">
  ${part('bgPen', 100, 90, '<rect x="95" y="52" width="9" height="46" rx="2" fill="#f7c948"/><path d="M95 52L99.5 40L104 52Z" fill="#f2d7a8"/><path d="M98 43L99.5 40L101 43Z" fill="#333"/>')}
  ${part('bgRul', 118, 90, '<rect x="114" y="46" width="10" height="52" rx="2" fill="#5fb7e8"/><path d="M114 54H118M114 62H118M114 70H118M114 78H118" stroke="#fff" stroke-width="1.5"/>')}
  ${part('bgNote', 134, 90, '<rect x="126" y="56" width="18" height="42" rx="2" fill="#7bd36b"/><rect x="126" y="56" width="4" height="42" fill="#4aa83e"/>')}
  <path d="M96 52Q115 38 134 52" fill="none" stroke="#7d4a1e" stroke-width="7" stroke-linecap="round"/>
  <rect x="76" y="64" width="78" height="108" rx="20" fill="url(#bgB)"/><rect x="88" y="124" width="54" height="40" rx="10" fill="#8a5222"/><path d="M92 134H138" stroke="#e8b77a" stroke-width="3" stroke-dasharray="5 4"/><rect x="108" y="140" width="14" height="10" rx="3" fill="#d9a441"/>
  <rect x="70" y="100" width="9" height="50" rx="4" fill="#6a3d17"/><rect x="151" y="100" width="9" height="50" rx="4" fill="#6a3d17"/>
  ${part('bgFlap', 115, 88, '<path d="M76 82Q76 62 96 62H134Q154 62 154 82V92Q115 104 76 92Z" fill="#a8672e"/><path d="M80 90Q115 100 150 90" fill="none" stroke="#e8b77a" stroke-width="3" stroke-dasharray="5 4"/><circle cx="115" cy="96" r="6" fill="#d9a441"/>')}
  </g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['bgFlap', 'bgPen', 'bgRul', 'bgNote']); const P1 = $('#bgPen'), P2 = $('#bgRul'), P3 = $('#bgNote'), y1 = gsap.getProperty(P1, 'y'), y2 = gsap.getProperty(P2, 'y'), y3 = gsap.getProperty(P3, 'y'), fl = $('#bgFlap'), all = $('#bgAll'), sh = $('#bgSh');
    tl.call(() => A('de-unwrap'), null, .2).to(fl, { scaleY: -.5, duration: .35, ease: 'power2.out' }, .2)
      .to(P1, { y: y1 - 28, rotation: -8, duration: .3, ease: 'back.out(2)' }, .5).to(P2, { y: y2 - 34, rotation: 6, duration: .3, ease: 'back.out(2)' }, .62).to(P3, { y: y3 - 22, rotation: 9, duration: .3, ease: 'back.out(2)' }, .74)
      .to(P1, { y: y1, rotation: 0, duration: .35, ease: 'power2.in' }, 1.6).to(P2, { y: y2, rotation: 0, duration: .35, ease: 'power2.in' }, 1.6).to(P3, { y: y3, rotation: 0, duration: .35, ease: 'power2.in' }, 1.6).to(fl, { scaleY: 1, duration: .3 }, 1.85).call(() => A('de-snap'), null, 2.1);
    for (let i = 0; i < 2; i++) { const t = 2.5 + i * .5; tl.to(all, { y: -22, duration: .22, ease: 'power2.out' }, t).to(sh, { scaleX: .7, opacity: .07, duration: .22 }, t).to(all, { y: 0, duration: .22, ease: 'power2.in' }, t + .22).to(sh, { scaleX: 1, opacity: .14, duration: .22 }, t + .22).call(() => A('thud'), null, t + .44); }
    return tl; }
};
// =====================================================================================================================
// BOAT / قارب: rocks on the waves, the sail puffs in the wind, little foam, the horn toots
W.boat = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="boH" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e5503f"/><stop offset="1" stop-color="#a62a22"/></linearGradient><linearGradient id="boW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4fb3ee"/><stop offset="1" stop-color="#2b7fc4"/></linearGradient></defs>
  ${part('boBoat', 115, 150, '<rect x="113" y="40" width="4" height="110" fill="#7d4a1e"/><g id="boSail"><path d="M118 44Q160 84 164 134H118Z" fill="#fff"/><path d="M118 44Q142 90 164 134" fill="none" stroke="#dfe6ee" stroke-width="3"/></g><path d="M110 56Q80 96 66 130H110Z" fill="#ffe08a"/><path d="M117 40L136 46L117 52Z" fill="#e5503f"/><path d="M52 140H178L162 170Q115 178 68 170Z" fill="url(#boH)"/><rect x="52" y="140" width="126" height="7" rx="3" fill="#fff"/><circle cx="84" cy="156" r="6" fill="#fff"/><circle cx="84" cy="156" r="3.5" fill="#5fb7e8"/><circle cx="116" cy="156" r="6" fill="#fff"/><circle cx="116" cy="156" r="3.5" fill="#5fb7e8"/>')}
  <g id="boWaves"><path d="M-10 168Q10 158 30 168T70 168T110 168T150 168T190 168T230 168T270 168V200H-10Z" fill="url(#boW)" opacity=".92"/><path d="M-10 176Q10 168 30 176T70 176T110 176T150 176T190 176T230 176T270 176" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3"/></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['boBoat']); const b = $('#boBoat'), by = gsap.getProperty(b, 'y'), w = $('#boWaves'), sl = $('#boSail');
    gsap.set(sl, { transformOrigin: '118px 90px' });
    tl.call(() => A('de-waves'), null, .1).to(b, { rotation: 5, y: by + 3, duration: .5, repeat: 5, yoyo: true, ease: 'sine.inOut' }, .1).to(w, { x: -40, duration: 3.2, ease: 'none' }, .1)
      .to(sl, { scaleX: 1.12, duration: .25, repeat: 7, yoyo: true, ease: 'sine.inOut' }, .3).call(() => A('de-ship'), null, 1.6)
      .to(b, { rotation: 0, y: by, duration: .4 }, 3.2).to(w, { x: 0, duration: .01 }, 3.3); return tl; }
};
// =====================================================================================================================
// BONES / عظام: two bones rattle, clack together, then do a little dance hop
W.bones = {
  svg: () => { const bone = (id, c1, c2, rot) => part(id, 115, 140, `<g transform="rotate(${rot} 115 140)"><rect x="70" y="133" width="90" height="14" rx="6" fill="${c1}"/><circle cx="68" cy="132" r="10" fill="${c1}"/><circle cx="68" cy="148" r="10" fill="${c1}"/><circle cx="162" cy="132" r="10" fill="${c1}"/><circle cx="162" cy="148" r="10" fill="${c1}"/><rect x="82" y="135" width="66" height="4" rx="2" fill="#fff" opacity=".55"/><circle cx="64" cy="128" r="3.5" fill="#fff" opacity=".5"/></g>`);
    return `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="boN" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#e3d2b0"/></linearGradient></defs>
  <ellipse id="bnSh" cx="115" cy="174" rx="68" ry="6" fill="#000" opacity=".13"/>${bone('bnA', 'url(#boN)', '', -28)}${bone('bnB', 'url(#boN)', '', 28)}</svg>`; },
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['bnA', 'bnB']); const a = $('#bnA'), b = $('#bnB'), ya = gsap.getProperty(a, 'y'), yb = gsap.getProperty(b, 'y'), sh = $('#bnSh');
    tl.to(a, { rotation: -34, duration: .06, repeat: 7, yoyo: true }, .2).to(b, { rotation: 34, duration: .06, repeat: 7, yoyo: true }, .2).call(() => A('click'), null, .2).call(() => A('click'), null, .45);
    tl.to(a, { rotation: -16, duration: .2, ease: 'power2.out' }, 1).to(b, { rotation: 16, duration: .2, ease: 'power2.out' }, 1).to(a, { rotation: -28, duration: .1 }, 1.2).to(b, { rotation: 28, duration: .1 }, 1.2).call(() => A('click'), null, 1.2)
      .to(a, { rotation: -16, duration: .2 }, 1.45).to(b, { rotation: 16, duration: .2 }, 1.45).to(a, { rotation: -28, duration: .1 }, 1.65).to(b, { rotation: 28, duration: .1 }, 1.65).call(() => A('click'), null, 1.65);
    [[a, 0, ya], [b, .28, yb]].forEach(([el, d, y0]) => { for (let i = 0; i < 2; i++) { const t = 2.2 + d + i * .56; tl.to(el, { y: y0 - 26, duration: .26, ease: 'power2.out' }, t).to(el, { y: y0, duration: .26, ease: 'power2.in' }, t + .26).call(() => A('thud'), null, t + .52); } });
    tl.to(sh, { scaleX: .85, opacity: .08, duration: .26, repeat: 3, yoyo: true }, 2.2); return tl; }
};
// =====================================================================================================================
// BOOK / كتاب: the cover opens, the pages show a picture, a page turns, sparkles of knowledge, then it closes
W.book = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="bkC" x1="0" x2="1"><stop offset="0" stop-color="#3b82d6"/><stop offset="1" stop-color="#2358a8"/></linearGradient></defs>
  <ellipse id="bkSh" cx="115" cy="176" rx="66" ry="5" fill="#000" opacity=".13"/>
  <rect x="80" y="54" width="70" height="112" rx="4" fill="#1d4a8c"/><rect x="82" y="58" width="64" height="104" rx="3" fill="#fffdf4"/><g id="bkR"><circle cx="114" cy="92" r="13" fill="#ffd23f"/><path d="M92 140Q104 112 118 134Q126 124 138 140Z" fill="#5fcf74"/><path d="M92 120H110M92 128H104" stroke="#9aa6b5" stroke-width="3" stroke-linecap="round"/></g>
  ${part('bkP', 80, 100, '<rect x="80" y="58" width="64" height="104" rx="3" fill="#fffdf4" stroke="#e6dfc8" stroke-width="2"/><path d="M92 82H132M92 94H132M92 106H124M92 118H132M92 130H116" stroke="#b7c0cc" stroke-width="3" stroke-linecap="round"/>')}
  ${part('bkF', 80, 100, '<rect x="80" y="54" width="70" height="112" rx="5" fill="url(#bkC)"/><rect x="80" y="54" width="9" height="112" fill="#1d4a8c"/><circle cx="118" cy="96" r="17" fill="#ffd23f"/><path d="M118 82L122 92L132 93L124 100L126 110L118 104L110 110L112 100L104 93L114 92Z" fill="#fff6c8"/><rect x="98" y="126" width="40" height="5" rx="2.5" fill="#fff" opacity=".85"/><rect x="104" y="138" width="28" height="5" rx="2.5" fill="#fff" opacity=".6"/>')}
  ${part('bkB', 80, 100, '<rect x="10" y="54" width="70" height="112" rx="5" fill="#fffdf4" stroke="#1d4a8c" stroke-width="4"/><path d="M22 84H66M22 96H66M22 108H58M22 120H66" stroke="#b7c0cc" stroke-width="3" stroke-linecap="round"/><path d="M22 138H44" stroke="#e5503f" stroke-width="4" stroke-linecap="round"/>')}</svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['bkP', 'bkF', 'bkB']); const F = $('#bkF'), B = $('#bkB'), P = $('#bkP'), all = root.querySelector('svg');
    gsap.set(B, { opacity: 0, scaleX: 0 }); gsap.set(all, { transformOrigin: '115px 110px' });
    tl.call(() => A('de-cloth'), null, .2).to(F, { scaleX: 0, duration: .22, ease: 'power1.in' }, .2).set(F, { opacity: 0 }, .42).set(B, { opacity: 1 }, .42).to(B, { scaleX: 1, duration: .22, ease: 'power1.out' }, .42)
      .to(all, { x: 34, duration: .4, ease: 'power2.inOut' }, .2);
    tl.call(() => A('flutter'), null, 1.3).to(P, { scaleX: -1, duration: .4, ease: 'power1.inOut' }, 1.3).call(() => A('de-sparkle'), null, 1.75);
    sparkles(root, tl, 1.75, 80, 90, 6, '#ffd23f', 40);
    tl.to(P, { scaleX: 1, duration: .3 }, 3.0).to(B, { scaleX: 0, duration: .22 }, 3.1).set(B, { opacity: 0 }, 3.32).set(F, { opacity: 1 }, 3.32).to(F, { scaleX: 1, duration: .22 }, 3.32).to(all, { x: 0, duration: .4, ease: 'power2.inOut' }, 3.2); return tl; }
};
// =====================================================================================================================
// BRIDGE / جسر: a little car drives over the bridge while the river flows underneath
W.bridge = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="brW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5cbcf2"/><stop offset="1" stop-color="#2b86c9"/></linearGradient><linearGradient id="brS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d7b98d"/><stop offset="1" stop-color="#a98557"/></linearGradient></defs>
  <rect x="0" y="146" width="230" height="38" fill="url(#brW)" opacity=".9"/><path d="M0 120H40V152H0Z M190 120H230V152H190Z" fill="#7dc46a"/>
  <path d="M30 122H200V134H178Q172 168 115 168Q58 168 52 134H30Z" fill="url(#brS)"/><path d="M58 134Q64 160 115 160Q166 160 172 134" fill="none" stroke="#7d5c36" stroke-width="3" opacity=".5"/><rect x="26" y="116" width="178" height="8" rx="3" fill="#8b6a40"/>
  <g stroke="#8b6a40" stroke-width="4"><path d="M36 116V94M64 116V94M92 116V94M120 116V94M148 116V94M176 116V94M198 116V94"/></g><rect x="30" y="90" width="172" height="6" rx="3" fill="#a07a48"/>
  <g id="brWv"><path d="M-10 164Q0 158 10 164T30 164T50 164T70 164T90 164T110 164T130 164T150 164T170 164T190 164T210 164T230 164T250 164" fill="none" stroke="#fff" stroke-opacity=".65" stroke-width="3"/></g>
  <g id="brCar" opacity="0"><ellipse cx="115" cy="119" rx="24" ry="3" fill="#000" opacity=".15"/><path d="M92 112Q92 100 104 98L114 88H132L140 98Q150 100 150 112Z" fill="#e5503f"/><path d="M112 98L118 91H129L134 98Z" fill="#cfeaf8"/><circle cx="104" cy="114" r="7" fill="#333"/><circle cx="104" cy="114" r="3" fill="#bbb"/><circle cx="138" cy="114" r="7" fill="#333"/><circle cx="138" cy="114" r="3" fill="#bbb"/></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); const c = $('#brCar'), w = $('#brWv');
    tl.set(c, { opacity: 1, x: -100 }, .1).call(() => A('vroom'), null, .1).to(c, { x: 80, duration: 1.8, ease: 'power1.inOut' }, .1).to(c, { y: -2, duration: .12, repeat: 11, yoyo: true }, .1)
      .to(w, { x: -40, duration: 3, ease: 'none' }, 0).to(c, { opacity: 0, duration: .01 }, 1.95).call(() => A('de-car-horn'), null, 1.0).to(w, { x: 0, duration: .01 }, 3.0).set(c, { x: -100 }, 2.0); return tl; }
};
// =====================================================================================================================
// BUCKET / دلو: the handle swings, the bucket tips and pours water that splashes into a puddle, then stands up again
W.bucket = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="buG" x1="0" x2="1"><stop offset="0" stop-color="#ffb23f"/><stop offset=".5" stop-color="#f58a1f"/><stop offset="1" stop-color="#c8620f"/></linearGradient></defs>
  <ellipse id="buSh" cx="95" cy="176" rx="40" ry="5" fill="#000" opacity=".13"/><ellipse id="buPd" cx="190" cy="175" rx="4" ry="2" fill="#5cbcf2" opacity="0"/>
  ${part('buB', 130, 172, '<path d="M60 100H130L122 172H68Z" fill="url(#buG)"/><ellipse cx="95" cy="100" rx="35" ry="9" fill="#e07a1a"/><ellipse cx="95" cy="102" rx="31" ry="7" fill="#4fb3ee"/><path d="M64 122H126M66 146H124" stroke="#fff" stroke-opacity=".35" stroke-width="3"/><path d="M62 98Q95 40 128 98" fill="none" stroke="#7d8793" stroke-width="5" stroke-linecap="round"/>')}</svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['buB']); const b = $('#buB'), pd = $('#buPd'), sh = $('#buSh'), g = fx2(root.querySelector('svg')), ns = 'http://www.w3.org/2000/svg';
    tl.to(b, { rotation: 55, duration: .6, ease: 'power2.inOut' }, .3).to(sh, { x: 12, duration: .6 }, .3).call(() => A('de-splash'), null, .8);
    for (let i = 0; i < 12; i++) { const c = document.createElementNS(ns, 'circle'); c.setAttribute('r', 3 + (i % 3)); c.setAttribute('cx', 188); c.setAttribute('cy', 130); c.setAttribute('fill', '#5cbcf2'); c.setAttribute('opacity', 0); g.appendChild(c); const t = .85 + i * .1;
      tl.set(c, { opacity: 1 }, t).to(c, { x: 4 + (i % 4) * 3, y: 44, duration: .3, ease: 'power2.in' }, t).to(c, { opacity: 0, duration: .05 }, t + .3); }
    tl.set(pd, { opacity: .85 }, 1.1).to(pd, { attr: { rx: 26, ry: 5 }, duration: 1, ease: 'power1.out' }, 1.1).call(() => A('de-drip'), null, 1.6)
      .to(b, { rotation: 0, duration: .6, ease: 'power2.inOut' }, 2.4).to(sh, { x: 0, duration: .6 }, 2.4).to(pd, { opacity: 0, duration: .6 }, 3.1).set(pd, { attr: { rx: 4, ry: 2 } }, 3.8); return tl; }
};
// =====================================================================================================================
// BULB / مصباح: flickers off, clicks on bright with warm rays, glows, calms down
W.bulb = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><radialGradient id="blG" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#fffbe0"/><stop offset="1" stop-color="#ffe27a"/></radialGradient><radialGradient id="blH" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff3a8" stop-opacity=".95"/><stop offset="1" stop-color="#fff3a8" stop-opacity="0"/></radialGradient></defs>
  <ellipse cx="115" cy="178" rx="40" ry="5" fill="#000" opacity=".12"/>
  <circle id="blHalo" cx="115" cy="86" r="86" fill="url(#blH)" opacity="0"/><g id="blRays" opacity="0" stroke="#ffc928" stroke-width="6" stroke-linecap="round"><path d="M115 -2V14M52 22L63 34M178 22L167 34M24 86H40M190 86H206M30 140L44 130M200 140L186 130"/></g>
  <path d="M88 130Q64 108 64 80Q64 38 115 38Q166 38 166 80Q166 108 142 130V142H88Z" fill="url(#blG)" stroke="#e8c84a" stroke-width="3"/><path d="M80 66Q84 52 98 48" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/>
  <path d="M100 130V102L108 94L115 106L122 94L130 102V130" fill="none" stroke="#c98a1a" stroke-width="3" stroke-linejoin="round"/>
  <path id="blDark" d="M88 130Q64 108 64 80Q64 38 115 38Q166 38 166 80Q166 108 142 130V142H88Z" fill="#5b6572" opacity="0"/>
  <rect x="88" y="140" width="54" height="8" rx="3" fill="#9aa4b0"/><rect x="90" y="148" width="50" height="8" rx="3" fill="#7d8793"/><rect x="92" y="156" width="46" height="8" rx="3" fill="#9aa4b0"/><path d="M100 164H130L124 174H106Z" fill="#505a66"/></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); const d = $('#blDark'), h = $('#blHalo'), r = $('#blRays');
    tl.call(() => A('click'), null, .25).to(d, { opacity: .7, duration: .05 }, .25).to(d, { opacity: 0, duration: .05 }, .4).to(d, { opacity: .7, duration: .05 }, .55).to(d, { opacity: 0, duration: .05 }, .65).to(d, { opacity: .8, duration: .05 }, .85)
      .call(() => A('click'), null, 1.4).to(d, { opacity: 0, duration: .08 }, 1.4).to(h, { opacity: 1, duration: .3 }, 1.4).to(r, { opacity: 1, duration: .3 }, 1.4).call(() => A('chime'), null, 1.45)
      .to(r, { scale: 1.12, svgOrigin: '115 86', duration: .4, repeat: 3, yoyo: true, ease: 'sine.inOut' }, 1.8).to(h, { scale: 1.08, svgOrigin: '115 86', duration: .4, repeat: 3, yoyo: true }, 1.8)
      .to([h, r], { opacity: 0, duration: .5 }, 3.6); return tl; }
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
W.books = PL(W.book, 3);
return W;})());
