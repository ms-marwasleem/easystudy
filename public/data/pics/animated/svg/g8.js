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
// GIRAFFE / زرافة: stretches its long neck up to a leafy branch, bites leaves (crunch), chews, blinks
W.giraffe = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="girG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd86a"/><stop offset="1" stop-color="#e9a82a"/></linearGradient></defs>
  <ellipse cx="108" cy="177" rx="70" ry="5" fill="#000" opacity=".13"/><g id="girAll">
  ${part('girL1', 70, 128, '<rect x="62" y="128" width="14" height="46" rx="5" fill="#e9a82a"/><rect x="62" y="166" width="14" height="9" rx="3" fill="#6a4a1a"/>')}${part('girL2', 130, 128, '<rect x="122" y="128" width="14" height="46" rx="5" fill="#e9a82a"/><rect x="122" y="166" width="14" height="9" rx="3" fill="#6a4a1a"/>')}
  <path d="M52 112Q40 124 44 144" stroke="#e9a82a" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="44" cy="146" r="5" fill="#6a4a1a"/>
  <ellipse cx="100" cy="112" rx="56" ry="32" fill="url(#girG)"/>
  ${part('girL3', 84, 130, '<rect x="76" y="130" width="14" height="44" rx="5" fill="#f2b83a"/><rect x="76" y="166" width="14" height="9" rx="3" fill="#6a4a1a"/>')}${part('girL4', 144, 130, '<rect x="136" y="130" width="14" height="44" rx="5" fill="#f2b83a"/><rect x="136" y="166" width="14" height="9" rx="3" fill="#6a4a1a"/>')}
  ${[[70, 100, 7], [92, 92, 8], [112, 106, 7], [84, 122, 6], [124, 124, 6], [60, 120, 5]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r - 1.5}" fill="#a8641c" opacity=".85"/>`).join('')}
  ${part('girNk', 128, 98, `<path d="M118 100L130 28L150 28L146 106Z" fill="url(#girG)"/>${[[134, 50, 5], [138, 72, 5.5], [136, 92, 5]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r - 1}" fill="#a8641c" opacity=".85"/>`).join('')}<path d="M130 28Q136 10 140 28" stroke="#d9992a" stroke-width="2" fill="none"/>
  <g id="girHd"><ellipse cx="150" cy="22" rx="20" ry="13" fill="url(#girG)" transform="rotate(-10 150 22)"/><ellipse cx="166" cy="26" rx="10" ry="8" fill="#f6cf80" transform="rotate(-10 166 26)"/><circle cx="170" cy="25" r="1.6" fill="#8a5a14"/><circle cx="144" cy="18" r="4.2" fill="#fff"/><circle id="girEy" cx="145" cy="18" r="2.4" fill="#222"/><rect x="138" y="3" width="3" height="10" rx="1.5" fill="#8a5a14"/><circle cx="139.5" cy="3" r="3" fill="#8a5a14"/><rect x="148" y="3" width="3" height="9" rx="1.5" fill="#8a5a14"/><circle cx="149.5" cy="3" r="3" fill="#8a5a14"/><ellipse cx="132" cy="24" rx="4" ry="7" fill="#e9a82a" transform="rotate(30 132 24)"/></g>`)}
  </g><g id="girBr" opacity="0"><path d="M182 36Q200 30 220 38" stroke="#7a5230" stroke-width="5" fill="none" stroke-linecap="round"/>${[[190, 30], [200, 22], [210, 30], [218, 22]].map(([x, y]) => `<ellipse class="girLf" cx="${x}" cy="${y + 8}" rx="7" ry="4" fill="#3fae4a" transform="rotate(-20 ${x} ${y + 8})"/>`).join('')}</g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['girL1', 'girL2', 'girL3', 'girL4', 'girNk']); const nk = $('#girNk'), br = $('#girBr'), lf = [...root.querySelectorAll('.girLf')], ey = $('#girEy'), hd = $('#girHd'); gsap.set(hd, { svgOrigin: '150 22' });
    tl.to(br, { opacity: 1, duration: .3 }, .1).to(nk, { rotation: 14, duration: .8, ease: 'sine.inOut' }, .3).call(() => A('b-squeak'), null, .5)
      .to(hd, { rotation: 8, duration: .12, repeat: 1, yoyo: true }, 1.2).call(() => A('de-bite-crunch'), null, 1.25).set(lf[0], { opacity: 0 }, 1.3).to(hd, { rotation: 8, duration: .12, repeat: 1, yoyo: true }, 1.7).call(() => A('de-bite-crunch'), null, 1.75).set(lf[1], { opacity: 0 }, 1.8)
      .to(nk, { rotation: 4, duration: .6, ease: 'sine.inOut' }, 2.2).to(hd, { rotation: -4, y: 2, duration: .1, repeat: 5, yoyo: true }, 2.3).call(() => A('de-yum'), null, 2.4).set(ey, { opacity: 0 }, 3.0).set(ey, { opacity: 1 }, 3.12).to(nk, { rotation: 0, duration: .6 }, 3.2).to(br, { opacity: 0, duration: .3 }, 3.3);
    hearts(root, tl, 2.5, 160, 4, 2);
    return tl; }
};
// =====================================================================================================================
// GRAPES / عنب: the bunch swings and shines, three grapes drop off and bounce on the ground
W.grapes = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><radialGradient id="grpG" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#b98ae6"/><stop offset="1" stop-color="#5a2a98"/></radialGradient></defs>
  <ellipse cx="115" cy="178" rx="52" ry="5" fill="#000" opacity=".12"/>
  <g id="grpAll"><path d="M115 20Q118 8 130 6" stroke="#7a5230" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M118 14Q142 2 154 20Q140 26 122 22Z" fill="#4fae48" stroke="#2f7a2c" stroke-width="2"/>
  ${[[115, 34, 15], [96, 54, 15], [134, 54, 15], [78, 76, 15], [115, 76, 15], [152, 76, 15], [96, 98, 15], [134, 98, 15], [115, 120, 15]].map(([x, y, r], i) => `<g id="grpB${i}"><circle cx="${x}" cy="${y}" r="${r}" fill="url(#grpG)" stroke="#47207a" stroke-width="2"/><ellipse cx="${x - 5}" cy="${y - 6}" rx="4.5" ry="3" fill="#fff" opacity=".6"/></g>`).join('')}</g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s), all = $('#grpAll'); gsap.set(all, { svgOrigin: '115 16' });
    tl.to(all, { rotation: 5, duration: .5, ease: 'sine.inOut', repeat: 3, yoyo: true }, .1).call(() => A('c-sparkle'), null, .3);
    sparkles(root, tl, .35, 100, 58, 3, '#ffffff', 16); sparkles(root, tl, .9, 140, 84, 3, '#fff3ff', 16);
    [[8, 2.0], [7, 2.45], [6, 2.9]].forEach(([i, t], k) => { const b = $('#grpB' + i), gy = [176 - 98 - 15, 176 - 98 - 15, 176 - 120 - 15][0]; const drop = [168 - (i === 8 ? 120 : 98) - 0, 0][0]; const fall = 161 - (i === 8 ? 120 : 98) + 2;
      tl.call(() => A('pop'), null, t).to(b, { y: fall, duration: .45, ease: 'power2.in' }, t + .05).to(b, { y: fall - 22, duration: .2, ease: 'power2.out' }, t + .5).to(b, { y: fall, duration: .2, ease: 'power2.in' }, t + .7).to(b, { x: (k - 1) * 22 + (i === 8 ? 0 : 6), duration: .7, ease: 'power1.out' }, t + .5).call(() => A('plop'), null, t + .5).call(() => A('plop'), null, t + .88); });
    return tl; }
};
// =====================================================================================================================
// HOOPOE / هدهد: fans its crest, bobs and pecks the ground twice, chirps
W.hoopoe = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><ellipse cx="112" cy="177" rx="62" ry="5" fill="#000" opacity=".13"/><g id="hdhAll">
  <rect x="96" y="146" width="4" height="28" fill="#6a4a3a"/><rect x="118" y="146" width="4" height="28" fill="#6a4a3a"/><path d="M90 175H104M112 175H126" stroke="#6a4a3a" stroke-width="3" stroke-linecap="round"/>
  <path d="M44 120L10 150L20 160L60 138Z" fill="#2a2a2e"/><path d="M26 138L36 130M20 148L30 140" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>
  <ellipse cx="108" cy="122" rx="52" ry="34" fill="#e9a05a"/><ellipse cx="116" cy="136" rx="34" ry="18" fill="#f6dcb4"/><path d="M70 100Q96 92 126 104L120 150Q90 150 70 130Z" fill="#2a2a2e"/><path d="M76 108L116 112M76 120L116 124M78 132L112 136" stroke="#fff" stroke-width="5"/>
  ${part('hdhHd', 140, 100, `<path d="M136 104Q132 76 154 66L168 80Q164 100 150 110Z" fill="#e9a05a"/><circle cx="156" cy="80" r="17" fill="#eeab68"/><path d="M168 82L208 96L170 92Z" fill="#3a2a22"/><circle cx="159" cy="76" r="4" fill="#fff"/><circle id="hdhEy" cx="160" cy="76" r="2.3" fill="#111"/>${part('hdhCr', 150, 66, '<path d="M142 66L132 40L146 58L146 34L154 58L160 34L162 62L174 44L166 68Z" fill="#e9a05a"/><path d="M132 40L136 46M146 34L148 41M160 34L158 41M174 44L170 51" stroke="#222" stroke-width="3.2" stroke-linecap="round"/>')}`)}</g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['hdhHd', 'hdhCr']); const hd = $('#hdhHd'), cr = $('#hdhCr'), all = $('#hdhAll');
    tl.to(cr, { rotation: -14, scaleY: 1.18, duration: .25, repeat: 3, yoyo: true }, .1).call(() => A('b-chirp'), null, .2).to(all, { rotation: -2, svgOrigin: '108 176', duration: .2, repeat: 3, yoyo: true }, .2);
    [1.3, 1.9].forEach(t => tl.to(hd, { rotation: 38, duration: .18, ease: 'power2.in' }, t).call(() => A('tiptap'), null, t + .15).to(hd, { rotation: 0, duration: .25 }, t + .25));
    tl.to(cr, { rotation: 10, scaleY: 1.1, duration: .2, repeat: 3, yoyo: true }, 2.6).call(() => A('b-chirp'), null, 2.7); waves(root, tl, 2.7, 200, 80, 1, '#a07a4a', 1);
    return tl; }
};
// =====================================================================================================================
// SOLDIER / جندي: stamps his feet twice and salutes
W.soldier = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><radialGradient id="solS" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#ffd9bd"/><stop offset="1" stop-color="#e8a47c"/></radialGradient></defs>
  <ellipse cx="115" cy="177" rx="48" ry="5" fill="#000" opacity=".13"/><g id="solAll">
  ${part('solL1', 102, 128, '<rect x="94" y="128" width="17" height="42" rx="4" fill="#5a6a38"/><ellipse cx="100" cy="172" rx="14" ry="6" fill="#2a1e16"/>')}${part('solL2', 128, 128, '<rect x="120" y="128" width="17" height="42" rx="4" fill="#5a6a38"/><ellipse cx="132" cy="172" rx="14" ry="6" fill="#2a1e16"/>')}
  <path d="M82 134L82 96C82 84 94 78 115 78C136 78 148 84 148 96L148 134Z" fill="#6f7f45"/><rect x="82" y="122" width="66" height="9" fill="#3a2a1a"/><rect x="108" y="122" width="14" height="9" rx="2" fill="#e8c24a"/><path d="M100 80L115 100L130 80" fill="#8a9a58"/><rect x="92" y="94" width="10" height="9" rx="2" fill="#e8c24a"/><circle cx="136" cy="98" r="3" fill="#e8c24a"/>
  <path d="M84 94L74 122" stroke="#6f7f45" stroke-width="14" stroke-linecap="round"/><circle cx="73" cy="125" r="7.5" fill="url(#solS)"/>
  ${part('solUa', 146, 94, '<path d="M146 94L160 120" stroke="#6f7f45" stroke-width="14" stroke-linecap="round"/>' + part('solFa', 160, 120, '<path d="M160 120L152 138" stroke="#6f7f45" stroke-width="13" stroke-linecap="round"/><circle cx="151" cy="141" r="7.5" fill="url(#solS)"/>'))}
  <g id="solHd"><circle cx="115" cy="58" r="22" fill="url(#solS)"/><circle cx="106" cy="58" r="3.4" fill="#222"/><circle cx="124" cy="58" r="3.4" fill="#222"/><path d="M106 70Q115 75 124 70" stroke="#a5503a" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M96 50Q115 44 134 50" stroke="#2a1e16" stroke-width="3" fill="none" stroke-linecap="round" opacity=".5"/>
  <path d="M90 52C90 30 100 22 115 22C130 22 140 30 140 52Z" fill="#5a6a38"/><path d="M92 50H138" stroke="#3f4a28" stroke-width="5"/><path d="M104 36L115 26L126 36" fill="none" stroke="#e8c24a" stroke-width="3"/></g></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['solL1', 'solL2', 'solUa', 'solFa']); const l1 = $('#solL1'), l2 = $('#solL2'), ua = $('#solUa'), fa = $('#solFa'), all = $('#solAll');
    [.3, .9].forEach((t, i) => tl.to(i ? l2 : l1, { rotation: i ? -14 : 14, duration: .18, ease: 'power2.out' }, t).to(i ? l2 : l1, { rotation: 0, duration: .15, ease: 'power2.in' }, t + .18).call(() => A('thud'), null, t + .32).to(all, { y: -3, duration: .1, yoyo: true, repeat: 1 }, t + .2));
    tl.to(ua, { rotation: -135, duration: .4, ease: 'power2.out' }, 1.7).to(fa, { rotation: 168, duration: .4, ease: 'power2.out' }, 1.7).call(() => A('c-sparkle'), null, 2.1).to($('#solHd'), { y: -2, duration: .15, yoyo: true, repeat: 1 }, 2.1)
      .to(ua, { rotation: -137, duration: .12, repeat: 5, yoyo: true }, 2.2).to(ua, { rotation: 0, duration: .4 }, 3.2).to(fa, { rotation: 0, duration: .4 }, 3.2);
    sparkles(root, tl, 2.15, 156, 40, 3, '#ffe27a', 16);
    return tl; }
};
// =====================================================================================================================
// FIRE / نار: campfire flames dance, embers float up, smoke drifts, crackling sound
W.fire = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><radialGradient id="firG" cx=".5" cy=".9" r=".8"><stop offset="0" stop-color="#ffb52a" stop-opacity=".55"/><stop offset="1" stop-color="#ffb52a" stop-opacity="0"/></radialGradient></defs>
  <ellipse cx="115" cy="178" rx="64" ry="5" fill="#000" opacity=".13"/><circle id="firHl" cx="115" cy="118" r="58" fill="url(#firG)" opacity=".6"/>
  <g id="firF"><path id="firF1" d="M115 150C70 140 76 90 100 56C100 80 118 84 124 62C158 92 168 140 115 150Z" fill="#ff6a1a"/><path id="firF2" d="M115 150C88 142 92 108 108 88C110 104 122 106 126 92C142 108 146 140 115 150Z" fill="#ffb52a"/><path id="firF3" d="M115 150C100 146 102 128 115 116C128 128 130 146 115 150Z" fill="#fff2a8"/></g>
  <rect x="66" y="146" width="100" height="14" rx="7" fill="#6e4420" transform="rotate(10 116 153)"/><rect x="64" y="146" width="100" height="14" rx="7" fill="#8a5a2c" transform="rotate(-10 114 153)"/><circle cx="68" cy="160" r="5" fill="#6e4420"/><circle cx="160" cy="159" r="5" fill="#6e4420"/>
  <g stroke="#7a7f88" stroke-width="2" stroke-linecap="round" fill="#6c717a">${[[64, 168], [84, 172], [146, 172], [166, 168]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="6"/>`).join('')}</g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); const f = ['#firF1', '#firF2', '#firF3'].map($); f.forEach(e => gsap.set(e, { svgOrigin: '115 150' }));
    f.forEach((e, i) => tl.to(e, { scaleY: 1.14 - i * .03, scaleX: .93 + i * .03, rotation: i % 2 ? -4 : 4, duration: .18, repeat: 21, yoyo: true, ease: 'sine.inOut' }, i * .05));
    tl.to($('#firHl'), { opacity: 1, duration: .3, repeat: 11, yoyo: true }, 0).call(() => A('b-fire'), null, .1);
    const g = fx2(root.querySelector('svg')); for (let i = 0; i < 10; i++) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); s.setAttribute('r', 2.6); s.setAttribute('fill', i % 2 ? '#ffd23f' : '#ff8a2a'); s.setAttribute('opacity', 0); g.appendChild(s); const t = .3 + i * .36, x = 98 + (i * 11) % 36; tl.set(s, { opacity: 1, x, y: 100 }, t).to(s, { y: 20, x: x + (i % 2 ? 14 : -14), duration: .9, ease: 'power1.out' }, t).to(s, { opacity: 0, duration: .35 }, t + .6); }
    for (let i = 0; i < 3; i++) { const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('r', 8 + i * 2); c.setAttribute('fill', '#8a8f98'); c.setAttribute('opacity', 0); g.appendChild(c); const t = .6 + i * 1.0; tl.set(c, { opacity: .35, x: 115, y: 52 }, t).to(c, { y: -10, x: 115 + (i - 1) * 14, scale: 1.8, duration: 1.2, ease: 'sine.out' }, t).to(c, { opacity: 0, duration: .5 }, t + .8); }
    return tl; }
};
// =====================================================================================================================
// CHICK / كتكوت: peeps, flaps its tiny wings and hops twice
W.chick = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><radialGradient id="chkG" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#fff59a"/><stop offset="1" stop-color="#ffc928"/></radialGradient></defs>
  <ellipse id="chkSh" cx="115" cy="177" rx="48" ry="5" fill="#000" opacity=".13"/><g id="chkAll">
  <path d="M104 160L100 174M96 174H110M128 160L130 174M124 174H138" stroke="#ff8a2a" stroke-width="4" stroke-linecap="round" fill="none"/>
  <ellipse cx="115" cy="120" rx="46" ry="42" fill="url(#chkG)"/><path d="M100 82Q104 70 110 80M112 80Q118 66 124 80" stroke="#ffc928" stroke-width="4" fill="none" stroke-linecap="round"/>
  ${part('chkWl', 72, 118, '<ellipse cx="68" cy="124" rx="12" ry="20" fill="#ffd84a" transform="rotate(14 68 124)"/>')}${part('chkWr', 158, 118, '<ellipse cx="162" cy="124" rx="12" ry="20" fill="#ffd84a" transform="rotate(-14 162 124)"/>')}
  <circle cx="98" cy="108" r="6" fill="#fff"/><circle cx="132" cy="108" r="6" fill="#fff"/><circle id="chkE1" cx="99" cy="109" r="3.6" fill="#1a1a1a"/><circle id="chkE2" cx="133" cy="109" r="3.6" fill="#1a1a1a"/><circle cx="100" cy="107" r="1.2" fill="#fff"/><circle cx="134" cy="107" r="1.2" fill="#fff"/><ellipse cx="86" cy="124" rx="7" ry="4" fill="#ff9a6a" opacity=".6"/><ellipse cx="144" cy="124" rx="7" ry="4" fill="#ff9a6a" opacity=".6"/>
  <g id="chkBk"><path d="M106 120Q115 114 124 120Q115 138 106 120Z" fill="#ff8a2a"/></g></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['chkWl', 'chkWr']); const all = $('#chkAll'), sh = $('#chkSh'), wl = $('#chkWl'), wr = $('#chkWr'); gsap.set(all, { svgOrigin: '115 174' });
    tl.call(() => A('b-chirp'), null, .2).to(all, { scaleY: 1.06, scaleX: .96, duration: .12, repeat: 3, yoyo: true }, .2); waves(root, tl, .25, 168, 118, 1, '#d9a62a', 1);
    [1.2, 2.2].forEach(t => { tl.to(all, { y: -26, duration: .3, ease: 'power2.out' }, t).to(all, { y: 0, duration: .3, ease: 'power2.in' }, t + .3).to(sh, { scaleX: .7, opacity: .07, svgOrigin: '115 177', duration: .3 }, t).to(sh, { scaleX: 1, opacity: .13, duration: .3 }, t + .3).call(() => A('b-chirp'), null, t + .05).call(() => A('thud'), null, t + .6)
      .to(wl, { rotation: 40, duration: .15, repeat: 3, yoyo: true }, t).to(wr, { rotation: -40, duration: .15, repeat: 3, yoyo: true }, t); });
    hearts(root, tl, 3.1, 115, 60, 2);
    return tl; }
};
// =====================================================================================================================
// DRUM / طبل: two sticks hit alternately, the drumhead jumps, music notes fly out
W.drum = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="drmG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c8312e"/><stop offset=".5" stop-color="#ee4a42"/><stop offset="1" stop-color="#a82824"/></linearGradient></defs>
  <ellipse cx="115" cy="178" rx="70" ry="5" fill="#000" opacity=".13"/><g id="drmAll"><path d="M52 98L58 160Q115 178 172 160L178 98Z" fill="url(#drmG)"/><path d="M60 118L84 160M84 112L112 168M112 112L140 170M140 112L166 162M170 118L146 160" stroke="#f6e6c4" stroke-width="3" fill="none" opacity=".85"/><rect x="52" y="92" width="126" height="8" rx="4" fill="#d9a62a"/><rect x="56" y="158" width="116" height="8" rx="4" fill="#d9a62a"/>
  <ellipse id="drmHd" cx="115" cy="96" rx="63" ry="16" fill="#fff6e4" stroke="#d9a62a" stroke-width="4"/><ellipse cx="115" cy="94" rx="48" ry="9" fill="#fff" opacity=".55"/></g>
  ${part('drmS1', 76, 30, '<path d="M76 30L100 84" stroke="#e8c88a" stroke-width="7" stroke-linecap="round"/><circle cx="101" cy="86" r="6" fill="#b3813a"/>')}${part('drmS2', 154, 30, '<path d="M154 30L130 84" stroke="#e8c88a" stroke-width="7" stroke-linecap="round"/><circle cx="129" cy="86" r="6" fill="#b3813a"/>')}</svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['drmS1', 'drmS2']); const s1 = $('#drmS1'), s2 = $('#drmS2'), hd = $('#drmHd'); gsap.set(hd, { svgOrigin: '115 96' }); gsap.set(s1, { rotation: -22 }); gsap.set(s2, { rotation: 22 });
    const g = fx2(root.querySelector('svg')); let n = 0;
    for (let i = 0; i < 8; i++) { const t = .3 + i * .36, s = i % 2 ? s2 : s1, d = i % 2 ? -1 : 1;
      tl.to(s, { rotation: 0, duration: .13, ease: 'power2.in' }, t).call(() => A(i % 2 ? 'click' : 'thud'), null, t + .12).to(hd, { scaleY: 1.5, scaleX: 1.02, duration: .06, yoyo: true, repeat: 1 }, t + .12).to(s, { rotation: d * -22, duration: .2, ease: 'power2.out' }, t + .15);
      if (i % 2 === 0) { const nt = document.createElementNS('http://www.w3.org/2000/svg', 'path'); nt.setAttribute('d', 'M0 0V-16M0 -16Q8 -14 8 -8'); nt.setAttribute('stroke', '#8a4ad0'); nt.setAttribute('stroke-width', 3); nt.setAttribute('fill', 'none'); nt.setAttribute('stroke-linecap', 'round'); nt.setAttribute('opacity', 0); g.appendChild(nt); const nx = 80 + (i * 17) % 80; tl.set(nt, { opacity: 1, x: nx, y: 70 }, t + .15).to(nt, { y: 10, x: nx + (i % 4 ? 12 : -12), duration: .8, ease: 'power1.out' }, t + .15).to(nt, { opacity: 0, duration: .25 }, t + .7); } }
    return tl; }
};
// =====================================================================================================================
// FULL MOON / بدر: rises and glows, stars twinkle around, a cloud drifts across
W.fullmoon = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><radialGradient id="monG" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#fffbe0"/><stop offset="1" stop-color="#f3dc86"/></radialGradient><radialGradient id="monH"><stop offset="0" stop-color="#fff3a0" stop-opacity=".7"/><stop offset="1" stop-color="#fff3a0" stop-opacity="0"/></radialGradient></defs>
  <ellipse cx="115" cy="178" rx="50" ry="5" fill="#000" opacity=".1"/><circle id="monHl" cx="115" cy="96" r="90" fill="url(#monH)" opacity=".5"/>
  <g id="monAll"><circle cx="115" cy="96" r="62" fill="url(#monG)" stroke="#e5c85a" stroke-width="3"/><circle cx="92" cy="78" r="12" fill="#e8d27a" opacity=".6"/><circle cx="132" cy="112" r="16" fill="#e8d27a" opacity=".55"/><circle cx="100" cy="118" r="7" fill="#e8d27a" opacity=".6"/><circle cx="138" cy="74" r="6" fill="#e8d27a" opacity=".6"/>
  <circle cx="102" cy="96" r="4.2" fill="#8a6a1a"/><circle cx="128" cy="96" r="4.2" fill="#8a6a1a"/><path d="M104 112Q115 122 126 112" stroke="#8a6a1a" stroke-width="3.4" fill="none" stroke-linecap="round"/><ellipse cx="94" cy="108" rx="6" ry="3.4" fill="#ffb08a" opacity=".6"/><ellipse cx="136" cy="108" rx="6" ry="3.4" fill="#ffb08a" opacity=".6"/></g>
  <g id="monCl" opacity="0"><path d="M30 106Q30 88 50 90Q56 74 76 80Q92 70 104 86Q124 84 122 106Z" fill="#fff" stroke="#d9e3ee" stroke-width="3"/></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s), all = $('#monAll'), hl = $('#monHl'), cl = $('#monCl'); gsap.set(all, { svgOrigin: '115 96' });
    tl.from(all, { y: 50, scale: .8, opacity: 0, duration: .7, ease: 'power2.out' }, .1).call(() => A('b-whoosh'), null, .1).call(() => A('chime'), null, .7).to(hl, { opacity: 1, duration: .5, repeat: 7, yoyo: true }, .2);
    [[60, 36], [172, 40], [188, 120], [40, 110]].forEach(([x, y], i) => sparkles(root, tl, 1.0 + i * .35, x, y, 1, '#fff3a8', 0));
    tl.set(cl, { opacity: 1, x: -150 }, 1.8).to(cl, { x: 130, duration: 1.8, ease: 'none' }, 1.8).set(cl, { opacity: 0 }, 3.7).call(() => A('b-breeze'), null, 1.9).to(all, { scale: 1.04, duration: .4, yoyo: true, repeat: 1 }, 3.1).call(() => A('c-sparkle2'), null, 3.2);
    return tl; }
};
// =====================================================================================================================
// CHEF / طباخ: stirs the big pot (steam rises), tastes with the spoon, yum
W.chef = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><radialGradient id="chfS" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#ffd9bd"/><stop offset="1" stop-color="#e8a47c"/></radialGradient></defs>
  <ellipse cx="115" cy="178" rx="78" ry="5" fill="#000" opacity=".13"/>
  <path d="M74 150L74 96C74 84 90 78 115 78C140 78 156 84 156 96L156 150Z" fill="#fff" stroke="#dfe6ee" stroke-width="3"/><path d="M115 80V150" stroke="#dfe6ee" stroke-width="2"/>${[100, 116, 132].map(y => `<circle cx="122" cy="${y}" r="3" fill="#cfd8e3"/>`).join('')}<path d="M100 80L115 96L130 80" fill="#e8eef5"/>
  <g id="chfHd"><circle cx="115" cy="58" r="22" fill="url(#chfS)"/><circle id="chfE1" cx="106" cy="58" r="3.4" fill="#222"/><circle id="chfE2" cx="124" cy="58" r="3.4" fill="#222"/><path d="M100 70Q115 66 130 70Q124 78 115 74Q106 78 100 70Z" fill="#4a2a18"/><path id="chfMo" d="M107 74Q115 80 123 74" stroke="#a5503a" stroke-width="2.6" fill="none" stroke-linecap="round"/><ellipse cx="98" cy="66" rx="5" ry="3" fill="#ff9a8a" opacity=".6"/><ellipse cx="132" cy="66" rx="5" ry="3" fill="#ff9a8a" opacity=".6"/>
  <path d="M92 40C84 30 92 14 106 18C108 6 128 6 130 18C144 14 150 30 138 40Z" fill="#fff" stroke="#dfe6ee" stroke-width="3"/><rect x="92" y="38" width="46" height="10" rx="3" fill="#fff" stroke="#dfe6ee" stroke-width="3"/></g>
  <path d="M82 96L72 126" stroke="#fff" stroke-width="14" stroke-linecap="round"/><circle cx="71" cy="129" r="7.5" fill="url(#chfS)"/>
  <path id="chfSt" d="M90 120Q100 100 110 90" stroke="#dfe6ee" stroke-width="0" fill="none"/>
  <g id="chfPt"><ellipse cx="115" cy="152" rx="46" ry="9" fill="#5b6572"/><path d="M69 152L73 172Q115 184 157 172L161 152Z" fill="#8a95a3"/><ellipse cx="115" cy="152" rx="40" ry="7" fill="#e8923a"/><ellipse cx="115" cy="152" rx="40" ry="7" fill="none" stroke="#5b6572" stroke-width="3"/><path d="M62 152H52M168 152H178" stroke="#5b6572" stroke-width="5" stroke-linecap="round"/><path d="M80 160L84 172" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".35"/></g>
  ${part('chfUa', 146, 96, `<path d="M146 96L160 118" stroke="#fff" stroke-width="14" stroke-linecap="round"/>${part('chfFa', 160, 118, '<path d="M160 118L150 140" stroke="#fff" stroke-width="13" stroke-linecap="round"/><circle cx="149" cy="143" r="7.5" fill="url(#chfS)"/><g id="chfLd"><path d="M148 142L134 176" stroke="#8a5a2c" stroke-width="4" stroke-linecap="round"/><ellipse cx="132" cy="180" rx="9" ry="5" fill="#8a5a2c" transform="rotate(-20 132 180)"/></g>')}`)}</svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['chfUa', 'chfFa']); const ua = $('#chfUa'), fa = $('#chfFa'), hd = $('#chfHd');
    // stir: forearm swings side to side so the ladle circles in the pot
    tl.to(ua, { rotation: -8, duration: .2 }, .1).to(fa, { rotation: 18, duration: .22, repeat: 7, yoyo: true, ease: 'sine.inOut' }, .2).call(() => A('de-stir'), null, .25).call(() => A('de-stir'), null, 1.2);
    const g = fx2(root.querySelector('svg')); for (let i = 0; i < 6; i++) { const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('r', 6 + (i % 3) * 2); c.setAttribute('fill', '#fff'); c.setAttribute('opacity', 0); g.appendChild(c); const t = .3 + i * .35, x = 95 + (i * 15) % 50; tl.set(c, { opacity: .7, x, y: 140 }, t).to(c, { y: 100, x: x + (i % 2 ? 10 : -10), scale: 1.6, duration: 1, ease: 'sine.out' }, t).to(c, { opacity: 0, duration: .4 }, t + .6); }
    tl.to(ua, { rotation: -128, duration: .5, ease: 'sine.inOut' }, 2.4).to(fa, { rotation: 150, duration: .5, ease: 'sine.inOut' }, 2.4).to(hd, { rotation: -4, duration: .3 }, 2.6).call(() => A('de-sip'), null, 2.9).to(hd, { rotation: 5, y: -2, duration: .2, repeat: 3, yoyo: true }, 3.1).call(() => A('de-yum'), null, 3.2);
    hearts(root, tl, 3.2, 115, 20, 3);
    tl.to(ua, { rotation: 0, duration: .4 }, 4.1).to(fa, { rotation: 0, duration: .4 }, 4.1);
    return tl; }
};
// =====================================================================================================================
// CASTLE / قصر: flags wave on the towers, the drawbridge lowers with a thud, sparkles on the windows
W.castle = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="cstG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d9d4e6"/><stop offset="1" stop-color="#a8a2c0"/></linearGradient></defs>
  <ellipse cx="115" cy="178" rx="92" ry="5" fill="#000" opacity=".12"/>
  <rect x="22" y="76" width="44" height="98" fill="url(#cstG)" stroke="#8a84a6" stroke-width="2.5"/><rect x="164" y="76" width="44" height="98" fill="url(#cstG)" stroke="#8a84a6" stroke-width="2.5"/><rect x="70" y="98" width="90" height="76" fill="url(#cstG)" stroke="#8a84a6" stroke-width="2.5"/>
  <path d="M18 76H70V64H62V56H54V64H46V56H38V64H30V56H22V64H18Z M160 76H212V64H204V56H196V64H188V56H180V64H172V56H164V64H160Z" fill="#c4bedb" stroke="#8a84a6" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M70 98H160V88H154V80H146V88H138V80H130V88H122V80H114V88H106V80H98V88H90V80H82V88H74V80H70Z" fill="#c4bedb" stroke="#8a84a6" stroke-width="2.5" stroke-linejoin="round"/>
  <rect x="104" y="54" width="22" height="46" fill="url(#cstG)" stroke="#8a84a6" stroke-width="2.5"/><path d="M100 54L115 26L130 54Z" fill="#e5484d" stroke="#a83a3e" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M34 96Q44 82 54 96V112H34Z M176 96Q186 82 196 96V112H176Z" fill="#3a3560"/><circle cx="115" cy="76" r="6" fill="#3a3560"/>
  <path d="M100 174V140Q115 122 130 140V174Z" fill="#6a4524"/><path d="M115 128V174M104 146H126M103 158H127" stroke="#4a2c12" stroke-width="2.5"/>
  <path d="M115 26V6" stroke="#6a6a72" stroke-width="3"/><path d="M44 56V34M186 56V34" stroke="#6a6a72" stroke-width="3"/>
  <g id="cstF0"><path d="M115 6L138 12L115 20Z" fill="#ffd23f" stroke="#c28a08" stroke-width="2"/></g><g id="cstF1"><path d="M44 34L66 40L44 48Z" fill="#4ec1f0" stroke="#2a8ab8" stroke-width="2"/></g><g id="cstF2"><path d="M186 34L208 40L186 48Z" fill="#4ec1f0" stroke="#2a8ab8" stroke-width="2"/></g>
  ${part('cstBr', 100, 174, '<path d="M100 174H130L136 188H94Z" fill="#8a5a2c" stroke="#5a3a18" stroke-width="2.5" stroke-linejoin="round"/><path d="M104 178H126M102 183H128" stroke="#5a3a18" stroke-width="2"/>')}</svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['cstBr']); const br = $('#cstBr'), F = [0, 1, 2].map(i => $('#cstF' + i)); [[115, 13], [44, 41], [186, 41]].forEach(([x, y], i) => gsap.set(F[i], { svgOrigin: x + ' ' + y }));
    F.forEach((f, i) => tl.to(f, { scaleX: .62, skewY: 6, duration: .22, repeat: 17, yoyo: true, ease: 'sine.inOut' }, i * .07)); tl.call(() => A('b-breeze'), null, .1);
    tl.set(br, { rotation: -70 }, 0).to(br, { rotation: 0, duration: .5, ease: 'power2.in' }, 1.0).call(() => A('thud'), null, 1.5).to(br, { rotation: -4, duration: .12, yoyo: true, repeat: 1 }, 1.5);
    sparkles(root, tl, 2.0, 44, 100, 3, '#fff3a8', 14); sparkles(root, tl, 2.3, 186, 100, 3, '#fff3a8', 14); tl.call(() => A('chime'), null, 2.0).call(() => A('c-sparkle'), null, 2.3);
    return tl; }
};
// =====================================================================================================================
// PERFUME / عطر: the nozzle is pressed, a mist sprays out with hiss, sparkles and little hearts
W.perfume = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="prfG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd0e6"/><stop offset="1" stop-color="#e86aa8"/></linearGradient></defs>
  <ellipse cx="105" cy="178" rx="50" ry="5" fill="#000" opacity=".13"/><rect x="60" y="94" width="90" height="80" rx="16" fill="url(#prfG)" stroke="#c4488a" stroke-width="3"/><rect x="72" y="118" width="66" height="34" rx="6" fill="#fff" opacity=".85"/><path d="M82 136H128M90 144H120" stroke="#e86aa8" stroke-width="3" stroke-linecap="round"/><path d="M70 104Q68 130 72 158" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".55"/>
  <rect x="96" y="80" width="18" height="16" fill="#d9a62a"/><rect x="90" y="72" width="30" height="10" rx="3" fill="#ffd23f" stroke="#c28a08" stroke-width="2"/>
  ${part('prfNz', 105, 56, '<rect x="98" y="58" width="14" height="14" fill="#d9a62a"/><rect x="88" y="46" width="34" height="14" rx="5" fill="#ff7aa8" stroke="#c4488a" stroke-width="2.5"/><path d="M122 52H140" stroke="#c4488a" stroke-width="5" stroke-linecap="round"/><circle cx="142" cy="52" r="3" fill="#c4488a"/>')}</svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['prfNz']); const nz = $('#prfNz'), g = fx2(root.querySelector('svg'));
    [.4, 1.6].forEach(t => { tl.to(nz, { y: '+=8', duration: .1, yoyo: true, repeat: 1 }, t).call(() => A('b-hiss'), null, t + .02);
      for (let i = 0; i < 9; i++) { const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('r', 5 + (i % 3) * 3); c.setAttribute('fill', i % 2 ? '#ffb3d6' : '#fff'); c.setAttribute('opacity', 0); g.appendChild(c); const dy = (i % 3 - 1) * 14;
        tl.set(c, { opacity: .8, x: 146, y: 52 }, t + i * .04).to(c, { x: 190 + (i % 3) * 8, y: 52 + dy, scale: 2.2, duration: .7, ease: 'power1.out' }, t + i * .04).to(c, { opacity: 0, duration: .35 }, t + i * .04 + .45); } });
    sparkles(root, tl, .9, 190, 52, 4, '#fff3a8', 22); sparkles(root, tl, 2.1, 190, 52, 4, '#fff3a8', 22); hearts(root, tl, 1.0, 190, 40, 3, '#ff7aa8'); tl.call(() => A('c-sparkle'), null, 1.0);
    return tl; }
};
// =====================================================================================================================
// NEEDLE / إبرة: sews a line of stitches in a piece of cloth, thread trails from the spool
W.needle = (() => {
  const SX = 40, SY = 70, th = o => `M${SX} ${SY}Q${(SX + o.x) / 2} ${o.y + 40} ${o.x} ${o.y}`;
  return {
    svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><ellipse cx="115" cy="178" rx="84" ry="5" fill="#000" opacity=".12"/>
  <rect x="26" y="108" width="178" height="64" rx="8" fill="#4ec1f0" stroke="#2a8ab8" stroke-width="3"/><path d="M26 108H204" stroke="#fff" stroke-width="2.5" opacity=".5"/>
  <g id="ndlSt">${[...Array(6)].map((_, i) => `<path class="ndlS" d="M${54 + i * 22} 140L${68 + i * 22} 140" stroke="#ffd23f" stroke-width="5" stroke-linecap="round"/>`).join('')}</g>
  <rect x="24" y="48" width="30" height="40" rx="6" fill="#e5484d" stroke="#a83a3e" stroke-width="2.5"/><rect x="20" y="42" width="38" height="9" rx="4" fill="#d9a62a"/><rect x="20" y="85" width="38" height="9" rx="4" fill="#d9a62a"/><path d="M28 56H50M28 66H50M28 76H50" stroke="#ffd23f" stroke-width="3" opacity=".8"/>
  <path id="ndlTh" d="${th({ x: 70, y: 96 })}" fill="none" stroke="#ffd23f" stroke-width="3" stroke-linecap="round"/>
  <g id="ndlN" transform="translate(70 96)"><path d="M0 0L38 -38" stroke="#c9d0d8" stroke-width="5" stroke-linecap="round"/><path d="M0 0L38 -38" stroke="#fff" stroke-width="1.6" opacity=".7"/><ellipse cx="40" cy="-40" rx="3" ry="6" fill="#fff" stroke="#8795a5" stroke-width="2" transform="rotate(45 40 -40)"/></g></svg>`,
    build(root, A) {
      const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s), o = { x: 70, y: 96 }, n = $('#ndlN'), t = $('#ndlTh'), S = [...root.querySelectorAll('.ndlS')]; S.forEach(s => gsap.set(s, { opacity: 0 }));
      const draw = () => { n.setAttribute('transform', `translate(${o.x} ${o.y})`); t.setAttribute('d', th({ x: o.x + 40, y: o.y - 40 })); }; draw(); tl.eventCallback('onUpdate', draw);
      S.forEach((s, i) => { const tt = .3 + i * .5, x = 54 + i * 22; tl.to(o, { x: x + 14, y: 96, duration: .1 }, tt - .05).to(o, { y: 140, duration: .14, ease: 'power2.in' }, tt).call(() => A('tiptap'), null, tt + .1).set(s, { opacity: 1 }, tt + .12).to(o, { y: 96, duration: .16, ease: 'power2.out' }, tt + .16); });
      tl.call(() => A('c-sparkle'), null, 3.9); sparkles(root, tl, 3.9, 130, 130, 4, '#fff3a8', 50);
      return tl; }
  };
})();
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
W.drums = PL(W.drum, 3);
W.perfumes = PL(W.perfume, 3);
return W;})());
