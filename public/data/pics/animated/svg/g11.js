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
// CANDLE / شمعة: the flame lights up and flickers, wax drips down the side, a puff of wind bends the flame and it recovers
W.candle = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="canW" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffd86a"/><stop offset=".6" stop-color="#ffbe2e"/><stop offset="1" stop-color="#e59a12"/></linearGradient><radialGradient id="canG"><stop offset="0" stop-color="#fff3a0" stop-opacity=".95"/><stop offset="1" stop-color="#ffd35a" stop-opacity="0"/></radialGradient></defs>
  <ellipse cx="115" cy="186" rx="64" ry="5" fill="#000" opacity=".12"/><circle id="canGl" cx="115" cy="56" r="58" fill="url(#canG)" opacity=".7"/>
  <path d="M58 178Q115 192 172 178Q172 162 115 166Q58 162 58 178Z" fill="#c78d1d" stroke="#8a5a0a" stroke-width="3"/>
  <path d="M90 170V88Q90 80 98 80H132Q140 80 140 88V170Z" fill="url(#canW)" stroke="#b27d10" stroke-width="3"/>
  <path d="M90 88Q98 98 106 88Q114 100 122 88Q131 96 140 88" fill="#ffe9a8" stroke="#b27d10" stroke-width="2.5" stroke-linejoin="round"/>
  ${part('canDr', 104, 96, '<path d="M99 94Q99 122 104 124Q109 122 109 94Z" fill="#ffefb8" stroke="#b27d10" stroke-width="2"/>')}
  <path d="M115 80V70" stroke="#3b2a1a" stroke-width="3.5" stroke-linecap="round"/>
  ${part('canFl', 115, 70, '<path d="M115 70C97 54 104 32 115 14C126 32 133 54 115 70Z" fill="#ff9a1f"/><path d="M115 68C106 57 110 44 115 28C120 44 124 57 115 68Z" fill="#ffe14a"/>')}</svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['canFl', 'canDr']); const fl = $('#canFl'), gl = $('#canGl'), dr = $('#canDr'), dy = gsap.getProperty(dr, 'y');
    gsap.set(gl, { svgOrigin: '115 56' }); gsap.set(fl, { scale: 0 }); gsap.set(gl, { opacity: 0 });
    tl.call(() => A('de-sparkle'), null, .15).to(fl, { scale: 1, duration: .4, ease: 'back.out(2.2)' }, .15).to(gl, { opacity: .8, duration: .4 }, .15);
    tl.to(fl, { rotation: 5, scaleY: 1.08, duration: .17, repeat: 9, yoyo: true, ease: 'sine.inOut' }, .6).to(gl, { scale: 1.08, duration: .17, repeat: 9, yoyo: true }, .6);
    tl.to(dr, { y: dy + 52, scaleY: 1.5, duration: 1.4, ease: 'power1.in' }, .9).to(dr, { opacity: .0, duration: .2 }, 2.2);
    tl.call(() => A('de-blow'), null, 2.5).to(fl, { rotation: 24, scaleY: .8, duration: .35, ease: 'power2.out' }, 2.5).to(gl, { opacity: .45, duration: .35 }, 2.5).to(fl, { rotation: 0, scaleY: 1, duration: .5, ease: 'elastic.out(1,.4)' }, 3.0).to(gl, { opacity: .8, duration: .4 }, 3.0);
    return tl; }
};
// =====================================================================================================================
// BED / سرير: a teddy bear bounces on the springy mattress, then curls up on the pillow and sleeps (Zzz)
W.bed = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="bedF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9743a"/><stop offset="1" stop-color="#8a5226"/></linearGradient><linearGradient id="bedB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd3ff"/><stop offset="1" stop-color="#4aa6e6"/></linearGradient></defs>
  <ellipse cx="115" cy="186" rx="100" ry="5" fill="#000" opacity=".12"/>
  <rect x="14" y="70" width="18" height="114" rx="7" fill="url(#bedF)" stroke="#6b3d18" stroke-width="3"/><rect x="198" y="96" width="18" height="88" rx="7" fill="url(#bedF)" stroke="#6b3d18" stroke-width="3"/>
  <g id="bedMt"><rect x="28" y="130" width="176" height="20" rx="8" fill="#fff" stroke="#c4cfdb" stroke-width="3"/><path d="M28 138H204V152Q204 160 196 160H36Q28 160 28 152Z" fill="url(#bedB)" stroke="#2f86c4" stroke-width="3"/><path d="M80 138Q110 120 148 138V148H80Z" fill="url(#bedB)" stroke="#2f86c4" stroke-width="3"/>
  <rect x="34" y="112" width="52" height="24" rx="12" fill="#fff" stroke="#c4cfdb" stroke-width="3"/></g>
  ${part('bedTy', 150, 130, '<g><ellipse cx="150" cy="106" rx="20" ry="22" fill="#c98a4b" stroke="#7a4a1c" stroke-width="3"/><ellipse cx="150" cy="112" rx="11" ry="13" fill="#f0c590"/><circle cx="138" cy="126" r="8" fill="#c98a4b" stroke="#7a4a1c" stroke-width="3"/><circle cx="162" cy="126" r="8" fill="#c98a4b" stroke="#7a4a1c" stroke-width="3"/><circle cx="150" cy="72" r="19" fill="#c98a4b" stroke="#7a4a1c" stroke-width="3"/><circle cx="136" cy="56" r="7" fill="#c98a4b" stroke="#7a4a1c" stroke-width="3"/><circle cx="164" cy="56" r="7" fill="#c98a4b" stroke="#7a4a1c" stroke-width="3"/><ellipse cx="150" cy="79" rx="9" ry="7" fill="#f0c590"/><circle cx="150" cy="76" r="3" fill="#3b2a1a"/><circle cx="143" cy="68" r="2.6" fill="#3b2a1a"/><circle cx="157" cy="68" r="2.6" fill="#3b2a1a"/><path d="M130 100Q122 92 128 86M170 100Q178 92 172 86" stroke="#7a4a1c" stroke-width="7" fill="none" stroke-linecap="round"/></g>')}</svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['bedTy']); const ty = $('#bedTy'), mt = $('#bedMt'), tx = gsap.getProperty(ty, 'x'), tyy = gsap.getProperty(ty, 'y'); gsap.set(mt, { svgOrigin: '115 160' });
    [.2, .95].forEach(t => { tl.to(ty, { y: tyy - 42, duration: .3, ease: 'power2.out' }, t).to(ty, { y: tyy, duration: .3, ease: 'power2.in' }, t + .3).call(() => A('de-spring'), null, t + .6).to(mt, { scaleY: .86, duration: .1 }, t + .6).to(mt, { scaleY: 1, duration: .35, ease: 'elastic.out(1,.35)' }, t + .7); });
    tl.to(ty, { rotation: -82, x: tx - 50, y: tyy + 12, duration: .6, ease: 'power2.inOut' }, 1.9);
    const g = fx2(root.querySelector('svg')); ['Z', 'z', 'Z'].forEach((z, i) => { const t = 2.7 + i * .5, e = document.createElementNS('http://www.w3.org/2000/svg', 'text'); e.setAttribute('x', 64); e.setAttribute('y', 100); e.setAttribute('font-size', 24 - i * 4); e.setAttribute('font-weight', 900); e.setAttribute('font-family', 'Arial,sans-serif'); e.setAttribute('fill', '#6b8fd6'); e.setAttribute('opacity', 0); e.textContent = z; g.appendChild(e); tl.set(e, { opacity: 1, x: 0, y: 0 }, t).to(e, { x: 18 + i * 8, y: -30 - i * 10, duration: .9, ease: 'sine.out' }, t).to(e, { opacity: 0, duration: .3 }, t + .6); });
    tl.call(() => A('b-breeze'), null, 2.7).to(mt, { scaleY: 1.02, duration: .5, repeat: 3, yoyo: true }, 2.7); return tl; }
};
// =====================================================================================================================
// TOWER / برج: the tower's lights twinkle on from the bottom to the top, then the beacon sweeps its beam
W.tower = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="towG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5b8fb8"/><stop offset=".5" stop-color="#3f6f98"/><stop offset="1" stop-color="#5b8fb8"/></linearGradient></defs>
  <ellipse cx="115" cy="188" rx="74" ry="5" fill="#000" opacity=".12"/>
  <path d="M115 10L121 50L127 86L138 124L154 164L170 186H148L134 164Q115 150 96 164L82 186H60L76 164L92 124L103 86L109 50Z" fill="url(#towG)" stroke="#274a68" stroke-width="3" stroke-linejoin="round"/>
  <path d="M98 164Q115 128 132 164" fill="#fff7e8" fill-opacity="0" stroke="#274a68" stroke-width="3"/>
  <g stroke="#bcd9ee" stroke-width="2" opacity=".75" fill="none"><path d="M96 164L134 124M134 164L96 124M104 124L128 90M128 124L104 90M109 90L122 56M122 90L109 56M112 56L118 24M118 56L112 24"/></g>
  <rect x="94" y="120" width="42" height="7" rx="3" fill="#a05a32" stroke="#6b3a1c" stroke-width="2.5"/><rect x="102" y="84" width="26" height="6" rx="3" fill="#a05a32" stroke="#6b3a1c" stroke-width="2.5"/><rect x="108" y="48" width="14" height="5" rx="2" fill="#a05a32" stroke="#6b3a1c" stroke-width="2"/>
  <g id="towL" fill="#ffe14a" stroke="#c78d1d" stroke-width="1.5"><circle cx="86" cy="176" r="3.5"/><circle cx="144" cy="176" r="3.5"/><circle cx="98" cy="150" r="3.5"/><circle cx="132" cy="150" r="3.5"/><circle cx="104" cy="112" r="3.5"/><circle cx="126" cy="112" r="3.5"/><circle cx="108" cy="72" r="3.5"/><circle cx="122" cy="72" r="3.5"/><circle cx="115" cy="36" r="3.5"/></g>
  <g id="towB" opacity="0"><path d="M115 10L20 -6V26Z" fill="#fff3a0" opacity=".7"/><path d="M115 10L210 -6V26Z" fill="#fff3a0" opacity=".7"/></g><circle cx="115" cy="9" r="5" fill="#ff5a5a" stroke="#a83a3e" stroke-width="2"/></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s), ls = [...root.querySelectorAll('#towL circle')], bm = $('#towB');
    gsap.set(ls, { opacity: .15 }); ls.slice().sort((a, b) => b.getAttribute('cy') - a.getAttribute('cy')).forEach((c, i) => { const t = .2 + i * .22; tl.set(c, { opacity: 1 }, t).to(c, { scale: 1.9, svgOrigin: c.getAttribute('cx') + ' ' + c.getAttribute('cy'), duration: .15, yoyo: true, repeat: 1 }, t); if (i % 3 === 0) tl.call(() => A('de-glitter'), null, t); });
    tl.set(bm, { opacity: 1 }, 2.4).to(bm, { scaleX: 0, svgOrigin: '115 10', duration: .45, repeat: 3, yoyo: true, ease: 'sine.inOut' }, 2.4).call(() => A('chime'), null, 2.4).to(bm, { opacity: 0, duration: .3 }, 4.0);
    sparkles(root, tl, 2.4, 115, 12, 5, '#fff3a0', 26); return tl; }
};
// =====================================================================================================================
// BIKE / دراجة: the bike rides along on the spot - wheels and pedals spin, the road lines rush past, the bell rings
W.bike = {
  svg: () => { const wh = (id, cx) => part(id, cx, 142, `<circle cx="${cx}" cy="142" r="36" fill="none" stroke="#2b2f3a" stroke-width="7"/><circle cx="${cx}" cy="142" r="30" fill="none" stroke="#ff9a1f" stroke-width="2.5"/><g stroke="#cfd6df" stroke-width="2">${[0, 36, 72, 108, 144].map(a => `<path d="M${cx} 142L${(cx + 30 * Math.cos(a * Math.PI / 180)).toFixed(1)} ${(142 + 30 * Math.sin(a * Math.PI / 180)).toFixed(1)}M${cx} 142L${(cx - 30 * Math.cos(a * Math.PI / 180)).toFixed(1)} ${(142 - 30 * Math.sin(a * Math.PI / 180)).toFixed(1)}"/>`).join('')}</g><circle cx="${cx}" cy="142" r="5" fill="#2b2f3a"/>`);
    return `<svg viewBox="0 0 230 200" overflow="visible"><ellipse cx="115" cy="184" rx="104" ry="5" fill="#000" opacity=".12"/><g id="bikRd" stroke="#b8a98c" stroke-width="4" stroke-linecap="round"><path d="M20 186H46M70 186H96M150 186H176M196 186H214"/></g>
  <g id="bikAll">${wh('bikW1', 52)}${wh('bikW2', 178)}
  <path d="M52 142L92 92H146L178 142M92 92L112 142H52M146 92L112 142" fill="none" stroke="#35a8e8" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/><path d="M146 92L136 66" stroke="#35a8e8" stroke-width="7" stroke-linecap="round"/><path d="M120 66H152" stroke="#2b2f3a" stroke-width="7" stroke-linecap="round"/><path d="M82 82Q92 78 104 82V88H82Z" fill="#ff7a1a" stroke="#c4540c" stroke-width="3"/><path d="M92 92L88 84" stroke="#2b2f3a" stroke-width="5"/>
  <circle cx="158" cy="62" r="6" fill="#ffd86a" stroke="#c78d1d" stroke-width="2.5"/>${part('bikCr', 112, 142, '<circle cx="112" cy="142" r="12" fill="#cfd6df" stroke="#8795a5" stroke-width="3"/><path d="M112 142L124 160" stroke="#2b2f3a" stroke-width="6" stroke-linecap="round"/><rect x="118" y="158" width="14" height="7" rx="3" fill="#2b2f3a"/><path d="M112 142L100 124" stroke="#2b2f3a" stroke-width="6" stroke-linecap="round"/><rect x="90" y="120" width="14" height="7" rx="3" fill="#2b2f3a"/>')}</g></svg>`; },
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['bikW1', 'bikW2', 'bikCr']); const all = $('#bikAll'), rd = $('#bikRd'), ay = gsap.getProperty(all, 'y');
    tl.call(() => A('de-skate'), null, .1).to([$('#bikW1'), $('#bikW2')], { rotation: '+=900', duration: 3.2, ease: 'power1.inOut' }, .1).to($('#bikCr'), { rotation: '+=480', duration: 3.2, ease: 'power1.inOut' }, .1)
      .to(all, { y: ay - 1.5, duration: .2, repeat: 15, yoyo: true, ease: 'sine.inOut' }, .1).to(rd, { x: '-=230', duration: 3.2, ease: 'none' }, .1);
    [1.0, 2.2].forEach(t => { tl.call(() => A('de-squeak2'), null, t); waves(root, tl, t, 168, 54, 1, '#ff9a1f', .8, 2); }); return tl; }
};
// =====================================================================================================================
// BALL / كرة: the blue ball bounces three times, squashing on the ground, the shadow shrinks and grows
W.ball = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><radialGradient id="balG" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#7cc4ff"/><stop offset=".5" stop-color="#2f7fe0"/><stop offset="1" stop-color="#1a4aa8"/></radialGradient></defs>
  <ellipse id="balSh" cx="115" cy="184" rx="44" ry="6" fill="#000" opacity=".16"/><g id="balAll"><circle cx="115" cy="136" r="46" fill="url(#balG)" stroke="#173f8f" stroke-width="3"/><path d="M69 136Q115 114 161 136M115 90Q96 136 115 182M115 90Q134 136 115 182" fill="none" stroke="#173f8f" stroke-width="2.5" opacity=".6"/><ellipse cx="96" cy="114" rx="14" ry="8" fill="#fff" opacity=".55" transform="rotate(-35 96 114)"/></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s), b = $('#balAll'), sh = $('#balSh'); gsap.set(b, { svgOrigin: '115 182' });
    tl.call(() => A('de-ballbounce'), null, .15);
    [[.15, 72], [1.0, 44], [1.6, 24]].forEach(([t, h], i) => { const d = .3 + h / 240; tl.to(b, { y: -h, scaleX: .96, scaleY: 1.06, duration: d, ease: 'power2.out' }, t).to(b, { y: 0, scaleX: 1, scaleY: 1, duration: d, ease: 'power2.in' }, t + d).to(b, { scaleX: 1.2, scaleY: .8, duration: .07 }, t + 2 * d).to(b, { scaleX: 1, scaleY: 1, duration: .12 }, t + 2 * d + .07).to(sh, { scaleX: .55, opacity: .07, svgOrigin: '115 184', duration: d, ease: 'power2.out' }, t).to(sh, { scaleX: 1, opacity: .16, duration: d, ease: 'power2.in' }, t + d); });
    return tl; }
};
// =====================================================================================================================
// BOX / صندوق: the flaps shut, the box shakes, then the flaps burst open and a star pops out on a spring
W.box = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="boxF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9ae7a"/><stop offset="1" stop-color="#b68650"/></linearGradient></defs>
  <ellipse cx="115" cy="186" rx="78" ry="5" fill="#000" opacity=".12"/>
  <g id="boxAll"><path d="M72 104H158L166 172H64Z" fill="#8a6234"/>
  ${part('boxSt', 115, 130, '<path d="M115 96L123 116L145 118L128 132L134 154L115 142L96 154L102 132L85 118L107 116Z" fill="#ffd23f" stroke="#c78d1d" stroke-width="3" stroke-linejoin="round"/><path d="M115 130V176" stroke="#9aa8b6" stroke-width="5" stroke-dasharray="5 4"/>')}
  <path d="M64 104H166L172 176H58Z" fill="url(#boxF)" stroke="#8a6234" stroke-width="3" stroke-linejoin="round"/><rect x="100" y="104" width="30" height="12" fill="#e8c898" stroke="#8a6234" stroke-width="2.5"/><path d="M64 104H166" stroke="#8a6234" stroke-width="5"/>
  <g id="boxL" transform="rotate(-125 64 104)"><path d="M64 104H118L112 116H64Z" fill="#c89a62" stroke="#8a6234" stroke-width="3" stroke-linejoin="round"/></g><g id="boxR" transform="rotate(125 166 104)"><path d="M166 104H112L118 116H166Z" fill="#c89a62" stroke="#8a6234" stroke-width="3" stroke-linejoin="round"/></g></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s), L = $('#boxL'), R = $('#boxR'), all = $('#boxAll'); pv(root, ['boxSt']); const st = $('#boxSt'), sy = gsap.getProperty(st, 'y');
    gsap.set(L, { svgOrigin: '64 104' }); gsap.set(R, { svgOrigin: '166 104' }); gsap.set(all, { svgOrigin: '115 176' }); gsap.set(st, { scale: .3 });
    tl.call(() => A('thud'), null, .5).to(L, { rotation: 0, duration: .5, ease: 'power2.in' }, 0).to(R, { rotation: 0, duration: .5, ease: 'power2.in' }, 0)
      .to(all, { rotation: 2.5, duration: .08, repeat: 7, yoyo: true }, 1.0).call(() => A('de-spring'), null, 1.0)
      .call(() => A('pop'), null, 1.9).to(L, { rotation: -125, duration: .25, ease: 'back.out(2)' }, 1.9).to(R, { rotation: 125, duration: .25, ease: 'back.out(2)' }, 1.9)
      .to(st, { y: sy - 38, scale: 1, duration: .45, ease: 'back.out(2.5)' }, 2.0).to(st, { rotation: 14, duration: .2, repeat: 5, yoyo: true }, 2.5);
    sparkles(root, tl, 2.0, 115, 70, 5, '#fff3a0', 44); tl.call(() => A('chime'), null, 2.1); return tl; }
};
// =====================================================================================================================
// BEE / نحلة: the bee buzzes over to a flower, hovers with blurred wings, sips nectar and buzzes home
W.bee = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><clipPath id="beeC"><ellipse cx="0" cy="0" rx="40" ry="28"/></clipPath></defs>
  <ellipse cx="115" cy="188" rx="60" ry="4.5" fill="#000" opacity=".1"/>
  <path d="M170 186V150" stroke="#3f9e4a" stroke-width="6" stroke-linecap="round"/><g id="beeFl" transform="translate(170 140)"><g fill="#ff7aa8" stroke="#d8457a" stroke-width="2.5"><circle cx="0" cy="-14" r="9"/><circle cx="13" cy="-4" r="9"/><circle cx="8" cy="12" r="9"/><circle cx="-8" cy="12" r="9"/><circle cx="-13" cy="-4" r="9"/></g><circle cx="0" cy="0" r="8" fill="#ffd23f" stroke="#c78d1d" stroke-width="2.5"/></g>
  <g id="beeAll">${part('beeW1', 110, 70, '<ellipse cx="104" cy="52" rx="14" ry="30" transform="rotate(-18 104 52)" fill="#dff1ff" fill-opacity=".85" stroke="#7fb6e0" stroke-width="2.5"/>')}${part('beeW2', 120, 70, '<ellipse cx="128" cy="54" rx="13" ry="28" transform="rotate(20 128 54)" fill="#dff1ff" fill-opacity=".7" stroke="#7fb6e0" stroke-width="2.5"/>')}
  <g transform="translate(115 100)"><ellipse cx="0" cy="0" rx="40" ry="28" fill="#ffd23f" stroke="#3b2a1a" stroke-width="3.5"/><g clip-path="url(#beeC)" fill="#3b2a1a"><rect x="-12" y="-30" width="9" height="60"/><rect x="6" y="-30" width="9" height="60"/><rect x="22" y="-30" width="9" height="60"/></g><ellipse cx="0" cy="0" rx="40" ry="28" fill="none" stroke="#3b2a1a" stroke-width="3.5"/><path d="M38 0L50 -2L38 4Z" fill="#3b2a1a"/></g>
  <g transform="translate(78 92)"><circle r="17" fill="#ffd23f" stroke="#3b2a1a" stroke-width="3.5"/><circle cx="-4" cy="-3" r="8.5" fill="#fff" stroke="#3b2a1a" stroke-width="2.5"/><circle cx="-6" cy="-2" r="4" fill="#3b2a1a"/><path d="M-14 8Q-6 16 4 10" fill="none" stroke="#3b2a1a" stroke-width="3" stroke-linecap="round"/><path d="M-4 -16Q-8 -30 -18 -32M6 -16Q12 -28 20 -28" fill="none" stroke="#3b2a1a" stroke-width="2.5" stroke-linecap="round"/><circle cx="-18" cy="-32" r="3.5" fill="#3b2a1a"/><circle cx="20" cy="-28" r="3.5" fill="#3b2a1a"/></g></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['beeW1', 'beeW2']); const all = $('#beeAll'), w1 = $('#beeW1'), w2 = $('#beeW2'); gsap.set(all, { svgOrigin: '115 100' });
    tl.call(() => A('b-buzz'), null, .1).to([w1, w2], { rotation: '+=0', duration: .001 }, 0);
    tl.fromTo(w1, { rotation: -26 }, { rotation: 22, duration: .06, repeat: 59, yoyo: true, ease: 'none', immediateRender: false }, .1).fromTo(w2, { rotation: 26 }, { rotation: -22, duration: .06, repeat: 59, yoyo: true, ease: 'none', immediateRender: false }, .1);
    tl.to(all, { x: 50, y: 26, rotation: 6, duration: 1.0, ease: 'sine.inOut' }, .2).to(all, { y: 30, duration: .18, repeat: 5, yoyo: true, ease: 'sine.inOut' }, 1.2).call(() => A('b-buzz'), null, 1.2);
    sparkles(root, tl, 1.5, 168, 130, 3, '#ffd23f', 18);
    tl.to(all, { x: 0, y: 0, rotation: 0, duration: 1.0, ease: 'sine.inOut' }, 2.4); return tl; }
};
// =====================================================================================================================
// BEAR / دب: the big bear stands up, raises both paws and roars (mouth opens wide, sound waves), then settles
W.bear = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><radialGradient id="berG" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#c98a4b"/><stop offset="1" stop-color="#8a5226"/></radialGradient></defs>
  <ellipse cx="115" cy="188" rx="64" ry="5" fill="#000" opacity=".13"/>
  <g id="berAll"><ellipse cx="88" cy="176" rx="20" ry="11" fill="#7a4a1c"/><ellipse cx="142" cy="176" rx="20" ry="11" fill="#7a4a1c"/>
  <path d="M70 100Q64 150 74 176H156Q166 150 160 100Z" fill="url(#berG)" stroke="#5a3410" stroke-width="3.5"/><ellipse cx="115" cy="140" rx="32" ry="34" fill="#e8bf8a"/>
  ${part('berA1', 76, 108, '<path d="M76 108Q50 126 50 152" stroke="#5a3410" stroke-width="22" fill="none" stroke-linecap="round"/><path d="M76 108Q50 126 50 152" stroke="#a86a32" stroke-width="15" fill="none" stroke-linecap="round"/><circle cx="50" cy="154" r="11" fill="#7a4a1c"/>')}${part('berA2', 154, 108, '<path d="M154 108Q180 126 180 152" stroke="#5a3410" stroke-width="22" fill="none" stroke-linecap="round"/><path d="M154 108Q180 126 180 152" stroke="#a86a32" stroke-width="15" fill="none" stroke-linecap="round"/><circle cx="180" cy="154" r="11" fill="#7a4a1c"/>')}
  ${part('berHd', 115, 96, '<circle cx="82" cy="50" r="15" fill="#8a5226" stroke="#5a3410" stroke-width="3.5"/><circle cx="148" cy="50" r="15" fill="#8a5226" stroke="#5a3410" stroke-width="3.5"/><circle cx="82" cy="50" r="7" fill="#e8bf8a"/><circle cx="148" cy="50" r="7" fill="#e8bf8a"/><ellipse cx="115" cy="76" rx="42" ry="38" fill="url(#berG)" stroke="#5a3410" stroke-width="3.5"/><ellipse cx="115" cy="90" rx="22" ry="17" fill="#e8bf8a"/><ellipse cx="115" cy="82" rx="8" ry="6" fill="#3b2a1a"/><circle cx="98" cy="66" r="4.5" fill="#3b2a1a"/><circle cx="132" cy="66" r="4.5" fill="#3b2a1a"/><g id="berMo"><path d="M104 92Q115 100 126 92" fill="none" stroke="#3b2a1a" stroke-width="3" stroke-linecap="round"/></g>')}</g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['berA1', 'berA2', 'berHd']); const all = $('#berAll'), a1 = $('#berA1'), a2 = $('#berA2'), hd = $('#berHd'), mo = $('#berMo'); gsap.set(all, { svgOrigin: '115 186' });
    const ns = 'http://www.w3.org/2000/svg', op = document.createElementNS(ns, 'ellipse'); op.setAttribute('cx', 115); op.setAttribute('cy', 94); op.setAttribute('rx', 12); op.setAttribute('ry', 0); op.setAttribute('fill', '#5a1410'); mo.parentNode.insertBefore(op, mo); const tg = document.createElementNS(ns, 'ellipse'); tg.setAttribute('cx', 115); tg.setAttribute('cy', 100); tg.setAttribute('rx', 7); tg.setAttribute('ry', 0); tg.setAttribute('fill', '#ff6f7e'); mo.parentNode.insertBefore(tg, mo);
    tl.to(all, { scaleY: 1.05, duration: .4, ease: 'power2.out' }, .2).to(a1, { rotation: 150, duration: .5, ease: 'back.out(1.6)' }, .2).to(a2, { rotation: -150, duration: .5, ease: 'back.out(1.6)' }, .2).to(hd, { rotation: -6, duration: .4 }, .4)
      .call(() => A('b-growl'), null, .8).to(op, { attr: { ry: 15 }, duration: .15 }, .8).to(tg, { attr: { ry: 6 }, duration: .15 }, .8).to(mo, { opacity: 0, duration: .05 }, .8).to(hd, { scale: 1.05, y: '-=2', duration: .1, repeat: 11, yoyo: true }, .95).to([a1, a2], { rotation: (i) => i ? -165 : 165, duration: .12, repeat: 7, yoyo: true }, .95);
    waves(root, tl, .9, 150, 92, 1, '#8a5226', 1.1, 3); waves(root, tl, 1.5, 150, 92, 1, '#8a5226', 1.1, 3); waves(root, tl, .9, 80, 92, -1, '#8a5226', 1.1, 3); waves(root, tl, 1.5, 80, 92, -1, '#8a5226', 1.1, 3);
    tl.to(op, { attr: { ry: 0 }, duration: .2 }, 2.3).to(tg, { attr: { ry: 0 }, duration: .2 }, 2.3).to(mo, { opacity: 1, duration: .05 }, 2.5).to(a1, { rotation: 0, duration: .5 }, 2.4).to(a2, { rotation: 0, duration: .5 }, 2.4).to(hd, { rotation: 0, scale: 1, duration: .3 }, 2.4).to(all, { scaleY: 1, duration: .4 }, 2.5); return tl; }
};
// =====================================================================================================================
// HYENA / ضبع: the spotted hyena throws back its head and laughs "ha ha ha", the jaw snapping open and shut and the body shaking
W.hyena = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="hyeG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9b97c"/><stop offset="1" stop-color="#a98a52"/></linearGradient></defs>
  <ellipse cx="115" cy="188" rx="84" ry="5" fill="#000" opacity=".13"/>
  <g id="hyeAll"><path d="M168 98Q196 112 200 142" stroke="#8a6a3a" stroke-width="9" fill="none" stroke-linecap="round"/>
  <rect x="64" y="132" width="14" height="52" rx="6" fill="#a98a52" stroke="#6b5126" stroke-width="3"/><rect x="146" y="132" width="14" height="52" rx="6" fill="#a98a52" stroke="#6b5126" stroke-width="3"/>
  <path d="M52 104Q60 84 100 82Q150 78 176 96Q186 112 170 134Q140 146 90 140Q56 136 52 104Z" fill="url(#hyeG)" stroke="#6b5126" stroke-width="3.5"/>
  <g fill="#6b4a1c" opacity=".8"><circle cx="86" cy="106" r="5"/><circle cx="108" cy="118" r="5.5"/><circle cx="130" cy="104" r="5"/><circle cx="152" cy="116" r="5"/><circle cx="96" cy="130" r="4"/><circle cx="140" cy="130" r="4"/></g>
  <rect x="86" y="132" width="14" height="52" rx="6" fill="#c4a56a" stroke="#6b5126" stroke-width="3"/><rect x="124" y="132" width="14" height="52" rx="6" fill="#c4a56a" stroke="#6b5126" stroke-width="3"/>
  ${part('hyeHd', 96, 112, '<path d="M92 78L84 54L98 64L102 46L112 66L124 58L118 90Z" fill="#6b4a1c" stroke="#4a3010" stroke-width="2.5" stroke-linejoin="round"/><circle cx="62" cy="62" r="11" fill="#a98a52" stroke="#6b5126" stroke-width="3"/><circle cx="62" cy="62" r="5" fill="#4a3010"/><circle cx="90" cy="64" r="11" fill="#a98a52" stroke="#6b5126" stroke-width="3"/><circle cx="90" cy="64" r="5" fill="#4a3010"/><path d="M70 108L32 108L38 126L68 124Z" fill="#7a1c20"/><ellipse cx="54" cy="118" rx="12" ry="5" fill="#ff6f7e"/><g id="hyeJw"><path d="M72 108L34 108Q28 118 36 126L64 128Q76 126 80 116Z" fill="#c4a56a" stroke="#6b5126" stroke-width="3" stroke-linejoin="round"/></g><path d="M60 82Q36 84 26 96Q26 108 38 108L76 108L84 92Z" fill="#c4a56a" stroke="#6b5126" stroke-width="3" stroke-linejoin="round"/><ellipse cx="27" cy="96" rx="6.5" ry="5.5" fill="#2b2118"/><ellipse cx="76" cy="90" rx="31" ry="29" fill="url(#hyeG)" stroke="#6b5126" stroke-width="3.5"/><path d="M50 84Q40 88 36 98" fill="none" stroke="#6b5126" stroke-width="2" opacity=".0"/><path d="M56 82Q64 72 72 82" fill="none" stroke="#3b2a1a" stroke-width="3.5" stroke-linecap="round"/><circle cx="84" cy="98" r="3.4" fill="#6b4a1c"/><circle cx="70" cy="100" r="3" fill="#6b4a1c"/><path d="M40 110Q56 106 72 110" fill="none" stroke="#6b5126" stroke-width="2.5" stroke-linecap="round"/>')}</g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['hyeHd']); const all = $('#hyeAll'), hd = $('#hyeHd'), jw = $('#hyeJw'); gsap.set(all, { svgOrigin: '115 186' }); gsap.set(jw, { svgOrigin: '72 108' });
    tl.call(() => A('b-hyena'), null, .2).to(hd, { rotation: 20, duration: .3, ease: 'power2.out' }, .2)
      .fromTo(jw, { rotation: -4 }, { rotation: -32, duration: .13, repeat: 11, yoyo: true, ease: 'sine.inOut', immediateRender: false }, .5).to(all, { y: '-=3', rotation: 1.3, duration: .13, repeat: 13, yoyo: true, ease: 'sine.inOut' }, .5).to(hd, { rotation: '+=3', duration: .13, repeat: 11, yoyo: true }, .5);
    [.5, 1.0, 1.5].forEach(t => waves(root, tl, t, 50, 70, -1, '#8a6a3a', 1, 3));
    tl.to(hd, { rotation: 0, duration: .4 }, 2.3).to(jw, { rotation: 0, duration: .3 }, 2.2).to(all, { y: 0, rotation: 0, duration: .3 }, 2.3); return tl; }
};
// =====================================================================================================================
// FALCON / صقر: perched on a branch it snaps its head round, spreads its great wings, screeches and folds them again
W.falcon = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="falG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a8683a"/><stop offset="1" stop-color="#6b3d1c"/></linearGradient></defs>
  <ellipse cx="115" cy="188" rx="64" ry="4.5" fill="#000" opacity=".1"/><path d="M20 164Q110 148 210 160" stroke="#6b4a2a" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M60 158L48 150M170 158L182 152" stroke="#6b4a2a" stroke-width="6" stroke-linecap="round"/>
  <g id="falAll"><path d="M148 130L186 170L168 176L140 150Z" fill="#8a5226" stroke="#4a2a10" stroke-width="3" stroke-linejoin="round"/>
  <path d="M96 60Q60 70 62 110Q66 150 100 160Q138 158 144 120Q146 74 112 58Z" fill="url(#falG)" stroke="#4a2a10" stroke-width="3.5"/><path d="M84 114Q100 160 126 156Q142 130 130 106Q108 120 84 114Z" fill="#e8b06a"/><g fill="#6b3d1c" opacity=".7"><circle cx="96" cy="124" r="3"/><circle cx="108" cy="136" r="3"/><circle cx="120" cy="124" r="3"/><circle cx="112" cy="146" r="3"/></g>
  <path d="M88 158V166M122 158V166" stroke="#f0b323" stroke-width="5" stroke-linecap="round"/>
  ${part('falHd', 104, 66, '<ellipse cx="104" cy="44" rx="24" ry="22" fill="url(#falG)" stroke="#4a2a10" stroke-width="3.5"/><path d="M86 56Q74 56 70 66Q82 64 94 66Z" fill="#f0b323" stroke="#a87a10" stroke-width="2.5" stroke-linejoin="round"/><circle cx="92" cy="40" r="6" fill="#fff"/><circle cx="91" cy="40" r="3.4" fill="#2b1810"/><path d="M82 34L98 36M92 48Q90 60 84 64" stroke="#2b1810" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M86 50Q76 48 70 56" fill="none" stroke="#a87a10" stroke-width="2"/>')}
  ${part('falW1', 126, 90, '<path d="M126 90Q150 80 160 108Q150 146 126 152Q118 124 126 90Z" fill="#7a4420" stroke="#4a2a10" stroke-width="3.5" stroke-linejoin="round"/><path d="M134 108Q148 112 150 124M132 124Q144 128 144 138" stroke="#4a2a10" stroke-width="2" fill="none"/>')}
  ${part('falW2', 100, 90, '<path d="M100 90Q76 80 66 108Q76 146 100 152Q108 124 100 90Z" fill="#8a5226" stroke="#4a2a10" stroke-width="3.5" stroke-linejoin="round"/>')}</g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['falHd', 'falW1', 'falW2']); const all = $('#falAll'), hd = $('#falHd'), w1 = $('#falW1'), w2 = $('#falW2'); gsap.set(all, { svgOrigin: '115 170' });
    tl.to(hd, { rotation: -16, duration: .15, yoyo: true, repeat: 3 }, .2).call(() => A('de-flap'), null, 1.0)
      .to(w1, { rotation: -80, scaleX: 1.9, duration: .35, ease: 'power2.out' }, 1.0).to(w2, { rotation: 80, scaleX: 1.9, duration: .35, ease: 'power2.out' }, 1.0).to(all, { y: '-=8', duration: .3, ease: 'power2.out' }, 1.0)
      .call(() => A('b-eagle'), null, 1.45).to(hd, { rotation: 16, duration: .2 }, 1.45).to([w1], { rotation: -66, duration: .09, repeat: 7, yoyo: true }, 1.5).to([w2], { rotation: 66, duration: .09, repeat: 7, yoyo: true }, 1.5);
    waves(root, tl, 1.5, 62, 52, -1, '#6b3d1c', 1.1, 3); waves(root, tl, 2.0, 62, 52, -1, '#6b3d1c', 1.1, 3);
    tl.call(() => A('de-flap'), null, 2.7).to(w1, { rotation: 0, scaleX: 1, duration: .4 }, 2.7).to(w2, { rotation: 0, scaleX: 1, duration: .4 }, 2.7).to(hd, { rotation: 0, duration: .3 }, 2.7).to(all, { y: 0, duration: .35 }, 2.7); return tl; }
};
// =====================================================================================================================
// BULBUL / بلبل: the little songbird on its branch lifts its head and sings, its beak opens, notes float up
W.bulbul = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="bulG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a6a4e"/><stop offset="1" stop-color="#5a4330"/></linearGradient></defs>
  <ellipse cx="115" cy="188" rx="64" ry="4.5" fill="#000" opacity=".1"/><path d="M26 160Q110 146 206 158" stroke="#6b4a2a" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M170 154Q186 140 198 142" stroke="#6b4a2a" stroke-width="5" fill="none" stroke-linecap="round"/><g fill="#5fb84a" stroke="#3b8a30" stroke-width="2"><ellipse cx="194" cy="140" rx="11" ry="6" transform="rotate(-25 194 140)"/><ellipse cx="206" cy="152" rx="10" ry="5" transform="rotate(15 206 152)"/></g>
  <g id="bulAll">${part('bulTl', 140, 124, '<path d="M138 118Q168 128 186 160L170 164Q150 146 132 134Z" fill="#4a3826" stroke="#2f2216" stroke-width="3" stroke-linejoin="round"/><path d="M168 132L186 160L172 160Z" fill="#fff" opacity=".8"/>')}
  <path d="M90 84Q66 100 74 130Q86 152 114 152Q146 148 150 118Q150 90 122 80Z" fill="url(#bulG)" stroke="#2f2216" stroke-width="3.5"/><path d="M86 116Q92 150 114 152Q136 150 142 128Q116 132 86 116Z" fill="#efe3d0"/><path d="M122 150Q130 160 138 152Q132 148 122 150Z" fill="#e5484d"/><path d="M104 120Q122 108 142 120Q132 146 112 142Z" fill="#6b523a" stroke="#2f2216" stroke-width="2.5"/>
  <path d="M96 154V162M118 154V162" stroke="#3b2a1a" stroke-width="4.5" stroke-linecap="round"/>
  ${part('bulHd', 96, 90, '<circle cx="98" cy="66" r="22" fill="#a07e5e" stroke="#2f2216" stroke-width="3.5"/><path d="M82 52Q84 26 100 28Q92 36 100 44Q108 38 112 48Z" fill="#26201a" stroke="#14100b" stroke-width="2.5" stroke-linejoin="round"/><path d="M82 52Q96 40 114 52Q112 62 98 62Q82 64 82 52Z" fill="#26201a"/><ellipse cx="90" cy="74" rx="10" ry="9" fill="#fff" stroke="#2f2216" stroke-width="2"/><circle cx="86" cy="62" r="3.6" fill="#14100b"/><circle cx="85" cy="61" r="1.2" fill="#fff"/><path d="M78 72L64 74L78 78Z" fill="#26201a" stroke="#14100b" stroke-width="2" stroke-linejoin="round"/>')}</g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['bulHd', 'bulTl']); const all = $('#bulAll'), hd = $('#bulHd'), tt = $('#bulTl'); gsap.set(all, { svgOrigin: '115 162' });
    tl.to(hd, { rotation: -14, duration: .3, ease: 'power2.out' }, .2).call(() => A('b-bulbul'), null, .5).to(hd, { rotation: -20, y: '-=2', duration: .13, repeat: 11, yoyo: true, ease: 'sine.inOut' }, .5).to(all, { scaleY: 1.03, scaleX: .985, duration: .13, repeat: 11, yoyo: true }, .5).to(tt, { rotation: 7, duration: .2, repeat: 7, yoyo: true }, .5);
    const g = fx2(root.querySelector('svg')); ['♪', '♫', '♪', '♫'].forEach((n, i) => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'text'); e.setAttribute('x', 54 - (i % 2) * 14); e.setAttribute('y', 60); e.setAttribute('font-size', 24); e.setAttribute('font-weight', 900); e.setAttribute('fill', '#e5784d'); e.setAttribute('opacity', 0); e.textContent = n; g.appendChild(e); const t = .6 + i * .35; tl.set(e, { opacity: 1, x: 0, y: 0 }, t).to(e, { x: -22 - i * 4, y: -36 - (i % 2) * 14, rotation: -14, duration: .9, ease: 'sine.out' }, t).to(e, { opacity: 0, duration: .3 }, t + .6); });
    tl.to(hd, { rotation: 0, duration: .3 }, 2.4); return tl; }
};
// =====================================================================================================================
// INK / حبر: a quill dips into the ink bottle, a drop falls, then it writes a flowing line across the page
W.ink = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="inkG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2d4ea8"/><stop offset=".5" stop-color="#3d63cc"/><stop offset="1" stop-color="#1f3a85"/></linearGradient></defs>
  <ellipse cx="115" cy="188" rx="96" ry="5" fill="#000" opacity=".12"/><rect x="40" y="170" width="170" height="8" rx="3" fill="#fff" stroke="#c4cfdb" stroke-width="2.5"/>
  <path d="M46 98Q46 90 56 90H84Q94 90 94 98V160Q94 172 82 172H58Q46 172 46 160Z" fill="url(#inkG)" stroke="#16275e" stroke-width="3.5"/><rect x="58" y="78" width="24" height="14" rx="4" fill="#26201a" stroke="#14100b" stroke-width="3"/><rect x="52" y="118" width="36" height="30" rx="5" fill="#fff7e8" stroke="#c4cfdb" stroke-width="2"/><path d="M58 128H82M58 136H76" stroke="#3d63cc" stroke-width="3" stroke-linecap="round"/><path d="M52 100Q58 96 66 100" stroke="#fff" stroke-opacity=".5" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path id="inkLn" d="M110 166Q126 142 140 160T170 156T204 150" fill="none" stroke="#1f3a85" stroke-width="5" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
  <g id="inkDp" opacity="0"><path d="M0 -8C-5 0 -5 6 0 6C5 6 5 0 0 -8Z" fill="#2d4ea8"/></g>
  ${part('inkQl', 120, 108, '<path d="M120 108L168 40Q184 26 198 22Q196 44 182 62Z" fill="#fff" stroke="#9aa8b6" stroke-width="3" stroke-linejoin="round"/><path d="M168 40Q176 50 190 38M172 52Q180 60 190 52" stroke="#c4cfdb" stroke-width="2.5" fill="none"/><path d="M120 108L112 126L126 118Z" fill="#26201a" stroke="#14100b" stroke-width="2.5" stroke-linejoin="round"/>')}</svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['inkQl']); const ql = $('#inkQl'), ln = $('#inkLn'), dp = $('#inkDp'), qx = gsap.getProperty(ql, 'x'), qy = gsap.getProperty(ql, 'y');
    tl.to(ql, { x: qx - 52, y: qy - 20, rotation: -20, duration: .6, ease: 'power2.inOut' }, .2).call(() => A('de-drip'), null, .9).to(ql, { y: qy - 10, duration: .2, yoyo: true, repeat: 1 }, .85).to(ql, { x: qx - 6, y: qy + 40, rotation: 8, duration: .6, ease: 'power2.inOut' }, 1.4)
      .set(dp, { opacity: 1, x: 74, y: 70 }, 1.0).to(dp, { y: 140, duration: .5, ease: 'power2.in' }, 1.0).to(dp, { opacity: 0, duration: .1 }, 1.5)
      .call(() => A('b-write'), null, 2.0).to(ln, { attr: { 'stroke-dashoffset': 0 }, duration: 1.6, ease: 'none' }, 2.0).to(ql, { x: '+=96', y: '-=8', rotation: 14, duration: 1.6, ease: 'sine.inOut' }, 2.0)
      .to(ql, { x: qx, y: qy, rotation: 0, duration: .7 }, 3.8).to(ln, { opacity: 0, duration: .3 }, 4.6).set(ln, { attr: { 'stroke-dashoffset': 1 } }, 4.9).set(ln, { opacity: 1 }, 4.9); return tl; }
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
W.hyenas = PL(W.hyena, 3);
W.falcons = PL(W.falcon, 3);
return W;})());
