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
// WATERMELON / بطيخ: a whole watermelon cracks open, red flesh with seeds appears, juicy sparkle
W.watermelon = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="wtmG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5fc25a"/><stop offset="1" stop-color="#1f7a35"/></linearGradient><radialGradient id="wtmR" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#ff6b78"/><stop offset="1" stop-color="#e02f4a"/></radialGradient>
  <clipPath id="wtmL"><rect x="0" y="0" width="115" height="200"/></clipPath><clipPath id="wtmRr"><rect x="115" y="0" width="115" height="200"/></clipPath>
  <mask id="wtmMk" maskUnits="userSpaceOnUse" x="-60" y="-60" width="120" height="120"><rect x="-60" y="-60" width="120" height="120" fill="#fff"/><circle id="wtmB1" cx="30" cy="-2" r="0" data-r="13" fill="#000"/><circle id="wtmB2" cx="14" cy="-6" r="0" data-r="14" fill="#000"/><circle id="wtmB3" cx="-6" cy="-4" r="0" data-r="15" fill="#000"/><circle id="wtmB4" cx="-26" cy="-2" r="0" data-r="14" fill="#000"/><circle id="wtmB5" cx="0" cy="8" r="0" data-r="42" fill="#000"/></mask></defs>
  <ellipse id="wtmSh" cx="115" cy="176" rx="76" ry="6" fill="#000" opacity=".13"/>
  <g id="wtmIn"><ellipse cx="115" cy="118" rx="62" ry="54" fill="#e8f7d4"/><ellipse cx="115" cy="118" rx="56" ry="48" fill="url(#wtmR)"/>${[[100, 100], [130, 98], [96, 122], [118, 118], [138, 124], [108, 140], [128, 142]].map(([x, y]) => `<path d="M${x} ${y - 5}Q${x + 4} ${y} ${x} ${y + 5}Q${x - 4} ${y} ${x} ${y - 5}Z" fill="#2a1a14"/>`).join('')}</g>
  <g id="wtmWd" opacity="0" transform="translate(115 100)"><g mask="url(#wtmMk)"><path d="M-40 0A40 40 0 0 0 40 0Z" fill="#1f7a35" transform="scale(1.1) translate(0 -1)"/><path d="M-37 0A37 37 0 0 0 37 0Z" fill="#e8f7d4"/><path d="M-34 0A34 34 0 0 0 34 0Z" fill="url(#wtmR)"/>${[[-18, 8], [-6, 16], [8, 12], [18, 6], [0, 5], [-12, 20]].map(([x, y]) => `<path d="M${x} ${y - 4}Q${x + 3} ${y} ${x} ${y + 4}Q${x - 3} ${y} ${x} ${y - 4}Z" fill="#2a1a14"/>`).join('')}<path d="M-34 0H34" stroke="#ff9aa6" stroke-width="3"/></g></g>
  ${['wtmA', 'wtmB'].map((id, k) => `${part(id, 115, 168, `<g clip-path="url(#${k ? 'wtmRr' : 'wtmL'})"><ellipse cx="115" cy="118" rx="62" ry="54" fill="url(#wtmG)"/><path d="M100 66Q92 118 100 170M115 64V172M130 66Q138 118 130 170M84 74Q70 118 84 164M146 74Q160 118 146 164" stroke="#14572a" stroke-width="5" fill="none" stroke-linecap="round" opacity=".55"/><ellipse cx="96" cy="92" rx="10" ry="5" fill="#fff" opacity=".28" transform="rotate(-30 96 92)"/></g>`)}`).join('')}</svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['wtmA', 'wtmB']); const a = $('#wtmA'), b = $('#wtmB'), wd = $('#wtmWd'), ax = gsap.getProperty(a, 'x'), bx = gsap.getProperty(b, 'x'), sh = $('#wtmSh');
    tl.to([a, b], { rotation: i => i ? 2 : -2, duration: .08, repeat: 5, yoyo: true }, .2).call(() => A('de-chop'), null, .45)
      .to(a, { x: ax - 30, rotation: -14, duration: .5, ease: 'back.out(1.6)' }, .8).to(b, { x: bx + 30, rotation: 14, duration: .5, ease: 'back.out(1.6)' }, .8).call(() => A('pop'), null, .8)
      .set(wd, { opacity: 1, scale: .3, x: 115, y: 112 }, 1.2).to(wd, { scale: 1, y: 40, rotation: -8, duration: .6, ease: 'back.out(1.6)' }, 1.2).call(() => A('b-whoosh'), null, 1.2);
    sparkles(root, tl, 1.2, 115, 100, 4, '#ff9fb0', 28);
    [1, 2, 3, 4].forEach((n, i) => { const t = 2.0 + i * .5; tl.to($('#wtmB' + n), { attr: { r: +$('#wtmB' + n).dataset.r }, duration: .12, ease: 'power1.out' }, t).call(() => A('de-bite-crunch'), null, t); puffs(root, tl, t + .05, 115 - 26 + (4 - n) * 0 + (n - 1) * -12 + 14, 46, '#ff5a6e', 3, 14, 10); });
    tl.to($('#wtmB5'), { attr: { r: 42 }, duration: .25 }, 4.0).call(() => A('de-yum'), null, 4.0).to(wd, { opacity: 0, duration: .2 }, 4.2);
    hearts(root, tl, 4.05, 115, 30, 2);
    tl.to(a, { x: ax, rotation: 0, duration: .5, ease: 'power2.inOut' }, 4.3).to(b, { x: bx, rotation: 0, duration: .5, ease: 'power2.inOut' }, 4.3);
    return tl; }
};
// =====================================================================================================================
// TURTLE / سلحفاة: walks slowly (legs swing), then pulls its head into the shell
W.turtle = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><radialGradient id="turS" cx=".4" cy=".25" r=".9"><stop offset="0" stop-color="#9a6b3a"/><stop offset="1" stop-color="#5a3a1a"/></radialGradient></defs>
  <ellipse id="turSh" cx="108" cy="177" rx="76" ry="5" fill="#000" opacity=".13"/><g id="turAll">
  ${part('turL1', 62, 140, '<rect x="52" y="140" width="20" height="34" rx="9" fill="#7fc45a"/>')}${part('turL2', 128, 140, '<rect x="118" y="140" width="20" height="34" rx="9" fill="#7fc45a"/>')}
  ${part('turTl', 34, 150, '<path d="M34 150L12 160L34 160Z" fill="#7fc45a"/>')}
  ${part('turHd', 150, 138, '<path d="M148 142L172 118Q190 108 198 124Q204 138 190 146L160 156Z" fill="#8fd06a"/><circle cx="188" cy="122" r="3.2" fill="#1a1a1a"/><circle cx="189" cy="121" r="1" fill="#fff"/><path d="M190 136Q196 138 200 134" stroke="#3a6a24" stroke-width="2.4" fill="none" stroke-linecap="round"/>')}
  <path d="M32 150C30 94 70 72 100 72C140 72 168 98 164 150Z" fill="url(#turS)"/><path d="M32 150H164" stroke="#3a2410" stroke-width="5"/><path d="M62 92L86 84L110 92L110 116L86 124L62 116ZM110 92L136 86L156 100L156 128L136 132L110 116ZM62 116L86 124L86 146M110 116L124 142" fill="none" stroke="#3a2410" stroke-width="3" stroke-linejoin="round" opacity=".7"/><ellipse cx="84" cy="88" rx="16" ry="6" fill="#fff" opacity=".22" transform="rotate(-14 84 88)"/>
  ${part('turL3', 80, 140, '<rect x="70" y="140" width="20" height="34" rx="9" fill="#8fd06a"/>')}${part('turL4', 148, 140, '<rect x="138" y="140" width="20" height="34" rx="9" fill="#8fd06a"/>')}</g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['turL1', 'turL2', 'turL3', 'turL4', 'turHd', 'turTl']); const all = $('#turAll'), hd = $('#turHd'), tail = $('#turTl'), sh = $('#turSh'), hx = gsap.getProperty(hd, 'x'), legs = ['turL1', 'turL2', 'turL3', 'turL4'].map(i => $('#' + i));
    walk(tl, .2, { all, dist: 26, dur: 2.0, step: .7, amp: 14, legs: [[legs[0], 0], [legs[3], 0], [legs[1], 1], [legs[2], 1]] });
    tl.call(() => A('tiptap'), null, .3).call(() => A('tiptap'), null, 1.0).call(() => A('tiptap'), null, 1.7).to(hd, { rotation: 6, duration: .35, repeat: 4, yoyo: true }, .2)
      .to(hd, { rotation: 0, duration: .1 }, 2.3)
      .to(hd, { x: hx - 46, scaleX: .4, scaleY: .6, duration: .4, ease: 'power2.in' }, 2.5).call(() => A('pop'), null, 2.6)
      .to(legs, { scaleY: .02, scaleX: .8, rotation: 0, duration: .4, ease: 'power2.in' }, 2.6).to(tail, { scale: .02, duration: .4, ease: 'power2.in' }, 2.6).set([...legs, tail], { opacity: 0 }, 3.0)
      .to(all, { y: '+=24', duration: .35, ease: 'power2.in' }, 3.1).to(sh, { scaleX: .85, duration: .35 }, 3.1).call(() => A('thud'), null, 3.4)
      .to(all, { scaleY: .94, svgOrigin: '100 174', duration: .1, yoyo: true, repeat: 1 }, 3.4);
    return tl; }
};
// =====================================================================================================================
// STAR / نجم: twinkles, pulses, rays turn, sparkles pop around it
W.star = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><radialGradient id="strG" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#fff3a0"/><stop offset="1" stop-color="#ffc21a"/></radialGradient><radialGradient id="strH"><stop offset="0" stop-color="#fff6b8" stop-opacity=".9"/><stop offset="1" stop-color="#fff6b8" stop-opacity="0"/></radialGradient></defs>
  <ellipse cx="115" cy="178" rx="50" ry="5" fill="#000" opacity=".1"/><circle id="strHl" cx="115" cy="98" r="84" fill="url(#strH)" opacity=".5"/>
  <g id="strRy" stroke="#ffd84a" stroke-width="4" stroke-linecap="round">${[...Array(8)].map((_, i) => { const a = i * Math.PI / 4; return `<path d="M${115 + Math.cos(a) * 74} ${98 + Math.sin(a) * 74}L${115 + Math.cos(a) * 88} ${98 + Math.sin(a) * 88}"/>`; }).join('')}</g>
  <g id="strBd"><path d="M115 28L133 72L180 76L144 106L156 152L115 128L74 152L86 106L50 76L97 72Z" fill="url(#strG)" stroke="#e59a0a" stroke-width="5" stroke-linejoin="round"/><path d="M115 40L128 76" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/><circle cx="104" cy="98" r="4.2" fill="#3a2410"/><circle cx="126" cy="98" r="4.2" fill="#3a2410"/><path d="M106 112Q115 121 124 112" stroke="#3a2410" stroke-width="3.2" fill="none" stroke-linecap="round"/><ellipse cx="96" cy="108" rx="5" ry="3" fill="#ff9a6a" opacity=".6"/><ellipse cx="134" cy="108" rx="5" ry="3" fill="#ff9a6a" opacity=".6"/></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s), bd = $('#strBd'), ry = $('#strRy'), hl = $('#strHl'); gsap.set([bd, ry], { svgOrigin: '115 98' });
    tl.to(ry, { rotation: 90, duration: 3.4, ease: 'none' }, 0).to(hl, { opacity: 1, duration: .35, repeat: 7, yoyo: true }, 0)
      .to(bd, { scale: 1.16, rotation: 8, duration: .3, ease: 'power2.out' }, .3).to(bd, { scale: 1, rotation: 0, duration: .35, ease: 'back.out(3)' }, .6).call(() => A('chime'), null, .3)
      .to(bd, { scale: 1.16, rotation: -8, duration: .3, ease: 'power2.out' }, 1.5).to(bd, { scale: 1, rotation: 0, duration: .35, ease: 'back.out(3)' }, 1.8).call(() => A('c-sparkle'), null, 1.5)
      .to(bd, { rotation: 360, scale: 1.1, duration: .8, ease: 'power2.inOut' }, 2.6).to(bd, { scale: 1, duration: .2 }, 3.4).call(() => A('c-sparkle2'), null, 2.7);
    sparkles(root, tl, .35, 115, 98, 6, '#fff3a8', 70); sparkles(root, tl, 1.55, 115, 98, 6, '#ffffff', 74); sparkles(root, tl, 2.9, 115, 98, 6, '#ffe27a', 70);
    return tl; }
};
// =====================================================================================================================
// OWL / بومة: turns its head left and right, blinks, hoots with sound waves, wings flutter
W.owl = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><radialGradient id="owbB" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#b98a58"/><stop offset="1" stop-color="#7a5230"/></radialGradient></defs>
  <ellipse cx="115" cy="178" rx="64" ry="4.5" fill="#000" opacity=".12"/><rect x="40" y="152" width="150" height="14" rx="7" fill="#6e4a28"/><rect x="40" y="152" width="150" height="5" rx="2.5" fill="#9a6a3a"/>
  <g id="owbAll"><path d="M70 150C60 100 80 70 115 70C150 70 170 100 160 150Q115 162 70 150Z" fill="url(#owbB)"/><path d="M92 112Q115 134 138 112Q138 138 115 146Q92 138 92 112Z" fill="#f0dcb4"/><path d="M100 120l6 6M110 124l6 6M120 124l6 6M128 120l6 6" stroke="#a87a48" stroke-width="2.6" stroke-linecap="round" fill="none"/>
  ${part('owbWl', 74, 94, '<path d="M72 92C52 104 52 138 70 152C82 144 84 110 76 92Z" fill="#6a4524"/><path d="M62 112Q66 130 70 142" stroke="#8a5e34" stroke-width="3" fill="none"/>')}${part('owbWr', 156, 94, '<path d="M158 92C178 104 178 138 160 152C148 144 146 110 154 92Z" fill="#6a4524"/><path d="M168 112Q164 130 160 142" stroke="#8a5e34" stroke-width="3" fill="none"/>')}
  <ellipse cx="102" cy="152" rx="11" ry="5" fill="#e8a23a"/><ellipse cx="128" cy="152" rx="11" ry="5" fill="#e8a23a"/>
  <g id="owbHd"><path d="M78 40L90 20L102 40Z" fill="#7a5230"/><path d="M128 40L140 20L152 40Z" fill="#7a5230"/><ellipse cx="115" cy="62" rx="40" ry="34" fill="url(#owbB)"/><circle cx="98" cy="62" r="17" fill="#fff4d4" stroke="#a87a48" stroke-width="2.5"/><circle cx="132" cy="62" r="17" fill="#fff4d4" stroke="#a87a48" stroke-width="2.5"/>
  <circle id="owbE1" cx="99" cy="63" r="9" fill="#2a1a10"/><circle id="owbE2" cx="131" cy="63" r="9" fill="#2a1a10"/><circle cx="102" cy="60" r="3" fill="#fff"/><circle cx="134" cy="60" r="3" fill="#fff"/><g id="owbL1" opacity="0"><circle cx="98" cy="62" r="17" fill="#9a6a3c"/><path d="M88 64Q98 70 108 64" stroke="#3a2410" stroke-width="3" fill="none" stroke-linecap="round"/></g><g id="owbL2" opacity="0"><circle cx="132" cy="62" r="17" fill="#9a6a3c"/><path d="M122 64Q132 70 142 64" stroke="#3a2410" stroke-width="3" fill="none" stroke-linecap="round"/></g><path d="M109 70L115 82L121 70Z" fill="#f0a030"/></g></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['owbWl', 'owbWr']); const hd = $('#owbHd'), wl = $('#owbWl'), wr = $('#owbWr'), l1 = $('#owbL1'), l2 = $('#owbL2'); gsap.set(hd, { svgOrigin: '115 90' });
    tl.to(hd, { rotation: -14, x: -6, duration: .5, ease: 'sine.inOut' }, .2).to(hd, { rotation: 14, x: 6, duration: .8, ease: 'sine.inOut' }, .8).to(hd, { rotation: 0, x: 0, duration: .4 }, 1.7)
      .set([l1, l2], { opacity: 1 }, 2.2).set([l1, l2], { opacity: 0 }, 2.4).call(() => A('b-owl'), null, 2.5);
    [2.55, 2.95].forEach(t => { tl.to(hd, { y: -3, duration: .12, repeat: 1, yoyo: true }, t); waves(root, tl, t, 160, 70, 1, '#9a7a52', 1.1); waves(root, tl, t, 70, 70, -1, '#9a7a52', 1.1); });
    tl.to(wl, { rotation: 14, duration: .15, repeat: 5, yoyo: true }, 3.3).to(wr, { rotation: -14, duration: .15, repeat: 5, yoyo: true }, 3.3);
    return tl; }
};
// =====================================================================================================================
// KITE / طائرة ورقية: floats and sways in the wind on its string, tail bows wave, gust whoosh
W.kite = (() => {
  const GX = 52, GY = 176, tail = o => { const kx = 150 + o.dx, ky = 76 + o.dy; let d = `M${kx} ${ky + 40}`; for (let j = 1; j <= 16; j++) { const u = j / 16; d += `L${(kx + 10 * Math.sin(u * 9 + o.ph) * u + o.r * -.8 * u).toFixed(1)} ${(ky + 40 + u * 60).toFixed(1)}`; } return d; };
  const bow = (o, i) => { const u = (i + 1) / 4, kx = 150 + o.dx; return { x: kx + 10 * Math.sin(u * 9 + o.ph) * u + o.r * -.8 * u, y: 76 + o.dy + 40 + u * 60, r: o.r + Math.sin(o.ph + i) * 16 }; };
  const O0 = { dx: 0, dy: 0, r: 0, ph: 0 };
  return {
    svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><ellipse cx="60" cy="178" rx="30" ry="4" fill="#000" opacity=".12"/><path id="kitS" d="M${GX} ${GY - 4}Q100 150 150 116" fill="none" stroke="#6a6a72" stroke-width="2"/><path id="kitT" d="${tail(O0)}" fill="none" stroke="#6a6a72" stroke-width="2"/>
  <g id="kitB" transform="translate(150 76)"><g id="kitK"><path d="M0 -44L30 -4L0 40L-30 -4Z" fill="#ff5a5f"/><path d="M0 -44L30 -4L0 -4Z" fill="#ffd23f"/><path d="M0 40L-30 -4L0 -4Z" fill="#4ec1f0"/><path d="M0 -44V40M-30 -4H30" stroke="#fff" stroke-width="2.4" opacity=".8"/><path d="M0 -44L30 -4L0 40L-30 -4Z" fill="none" stroke="#a83a3e" stroke-width="2.6" stroke-linejoin="round"/></g></g>
  ${[0, 1, 2].map(i => { const b = bow(O0, i); return `<path id="kitW${i}" transform="translate(${b.x.toFixed(1)} ${b.y.toFixed(1)}) rotate(${b.r.toFixed(1)})" d="M0 0l8 -5v10zM0 0l-8 -5v10z" fill="${['#ff5a5f', '#ffd23f', '#4ec1f0'][i]}"/>`; }).join('')}
  <circle cx="${GX}" cy="${GY - 4}" r="6" fill="#ffd9bd" stroke="#e8a47c" stroke-width="2"/></svg>`,
    build(root, A) {
      const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s), o = { dx: 0, dy: 0, r: 0, ph: 0 }, kb = $('#kitB'), st = $('#kitS'), tt = $('#kitT');
      const draw = () => { const kx = 150 + o.dx, ky = 76 + o.dy; kb.setAttribute('transform', `translate(${kx} ${ky}) rotate(${o.r})`); st.setAttribute('d', `M${GX} ${GY - 4}Q${(GX + kx) / 2 + 8} ${(GY + ky) / 2 + 24} ${kx} ${ky + 40}`); tt.setAttribute('d', tail(o));
        [0, 1, 2].forEach(i => { const b = bow(o, i); $('#kitW' + i).setAttribute('transform', `translate(${b.x.toFixed(1)} ${b.y.toFixed(1)}) rotate(${b.r.toFixed(1)})`); }); };
      draw(); tl.eventCallback('onUpdate', draw);
      tl.to(o, { ph: 20, duration: 4, ease: 'none' }, 0).call(() => A('b-whoosh'), null, .2)
        .to(o, { dx: 16, dy: -22, r: 10, duration: 1.0, ease: 'sine.inOut' }, .2).to(o, { dx: -22, dy: 6, r: -12, duration: 1.3, ease: 'sine.inOut' }, 1.2).call(() => A('b-whoosh'), null, 1.3)
        .to(o, { dx: 4, dy: -14, r: 6, duration: 1.0, ease: 'sine.inOut' }, 2.5).to(o, { dx: 0, dy: 0, r: 0, duration: .5, ease: 'sine.inOut' }, 3.5);
      return tl; }
  };
})();
// =====================================================================================================================
// UMBRELLA / مظلة: opens with a pop, rain falls onto it and rolls off the edges
W.umbrella = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><ellipse cx="115" cy="178" rx="38" ry="4.5" fill="#000" opacity=".12"/>
  <path id="umbH" d="M115 80V158Q115 172 102 172Q92 172 92 162" fill="none" stroke="#6e4a28" stroke-width="7" stroke-linecap="round"/>
  <g id="umbC"><path d="M30 96C30 54 70 32 115 32C160 32 200 54 200 96Q184 86 172 96Q158 86 143 96Q130 86 115 96Q100 86 87 96Q72 86 58 96Q44 86 30 96Z" fill="#ff5a5f"/>
  <path d="M115 32C100 44 94 70 100 96Q108 88 115 96Z" fill="#ffd23f"/><path d="M115 32C130 44 136 70 130 96Q122 88 115 96Z" fill="#ffd23f"/><path d="M70 40C50 56 44 78 58 96Q44 86 30 96C30 74 44 52 70 40Z" fill="#ffffff" opacity=".35"/>
  <path d="M30 96C30 54 70 32 115 32C160 32 200 54 200 96Q184 86 172 96Q158 86 143 96Q130 86 115 96Q100 86 87 96Q72 86 58 96Q44 86 30 96Z" fill="none" stroke="#b3353a" stroke-width="3" stroke-linejoin="round"/><circle cx="115" cy="30" r="4" fill="#b3353a"/></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s), c = $('#umbC'); gsap.set(c, { svgOrigin: '115 96' });
    tl.set(c, { scaleX: .18 }, 0).call(() => A('b-whoosh'), null, .15).to(c, { scaleX: 1.07, duration: .5, ease: 'power2.out' }, .4).call(() => A('pop'), null, .45).to(c, { scaleX: 1, duration: .25, ease: 'back.out(3)' }, .9);
    const g = fx2(root.querySelector('svg'));
    for (let i = 0; i < 16; i++) { const x = 44 + (i * 47) % 142, t = 1.2 + i * .17; const d = document.createElementNS('http://www.w3.org/2000/svg', 'path'); d.setAttribute('d', 'M0 -9Q6 0 0 6Q-6 0 0 -9Z'); d.setAttribute('fill', '#6ab8ee'); d.setAttribute('opacity', 0); g.appendChild(d);
      const top = 40 + 56 * (1 - Math.pow((x - 115) / 85, 2)) * .0 + 8; tl.set(d, { opacity: 1, x, y: -10 }, t).to(d, { y: top + Math.abs(x - 115) * .22, duration: .35, ease: 'power1.in' }, t).to(d, { opacity: 0, x: x + (x > 115 ? 14 : -14), y: '+=18', duration: .3 }, t + .35); if (i % 3 === 0) tl.call(() => A('c-drop'), null, t + .3); }
    tl.to(c, { rotation: 2, duration: .2, repeat: 7, yoyo: true }, 1.4);
    return tl; }
};
// =====================================================================================================================
// LEMON / ليمون: lemon is squeezed twice, juice squirts up, sour face
W.lemon = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><radialGradient id="lemG" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#fff176"/><stop offset="1" stop-color="#f2c012"/></radialGradient><radialGradient id="lemF" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#fff8b0"/><stop offset="1" stop-color="#ffe45a"/></radialGradient>
  <linearGradient id="lemJ" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff176"/><stop offset="1" stop-color="#f6c80e"/></linearGradient><clipPath id="lemC"><path d="M152 100L198 100L192 172L158 172Z"/></clipPath></defs>
  <ellipse id="lemSh" cx="115" cy="177" rx="70" ry="6" fill="#000" opacity=".13"/>
  <g id="lemW"><path d="M118 52Q132 20 156 34Q140 44 128 58Z" fill="#4fae48" stroke="#2f7a2c" stroke-width="2.5" stroke-linejoin="round"/><path d="M24 112C36 78 74 54 115 54C156 54 194 78 206 112C194 146 156 170 115 170C74 170 36 146 24 112Z" fill="url(#lemG)" stroke="#d09a08" stroke-width="3.5"/><path d="M24 112L16 106" stroke="#d09a08" stroke-width="6" stroke-linecap="round"/><path d="M206 112L214 106" stroke="#d09a08" stroke-width="6" stroke-linecap="round"/><ellipse cx="86" cy="84" rx="20" ry="9" fill="#fff" opacity=".4" transform="rotate(-24 86 84)"/>
  <g id="lemFc"><circle cx="92" cy="108" r="11" fill="#fff" stroke="#b88a08" stroke-width="2"/><circle cx="138" cy="108" r="11" fill="#fff" stroke="#b88a08" stroke-width="2"/><circle id="lemP1" cx="94" cy="110" r="5.5" fill="#2a1a08"/><circle id="lemP2" cx="140" cy="110" r="5.5" fill="#2a1a08"/><circle cx="96" cy="107" r="2" fill="#fff"/><circle cx="142" cy="107" r="2" fill="#fff"/><path d="M102 134Q115 146 128 134" stroke="#3a2a08" stroke-width="4" fill="none" stroke-linecap="round"/></g></g>
  <g id="lemHs" opacity="0">${[['lemA', 78], ['lemB', 78]].map(([id, x]) => part(id, x, 112, `<circle cx="${x}" cy="112" r="40" fill="#f2c012" stroke="#d09a08" stroke-width="3.5"/><circle cx="${x}" cy="112" r="34" fill="#fff6b8"/><circle cx="${x}" cy="112" r="30" fill="url(#lemF)"/>${[...Array(8)].map((_, i) => { const a = i * Math.PI / 4; return `<path d="M${x} ${112}L${x + Math.cos(a) * 29} ${112 + Math.sin(a) * 29}" stroke="#f5d84a" stroke-width="2.4"/>`; }).join('')}<circle cx="${x}" cy="112" r="4" fill="#f5d84a"/>`)).join('')}</g>
  <g id="lemKn" opacity="0"><rect x="112" y="-14" width="6" height="30" rx="3" fill="#7a4a24"/><path d="M110 16H120V90L110 100Z" fill="#dfe6ee" stroke="#8795a5" stroke-width="2" stroke-linejoin="round"/></g>
  <g id="lemGl" opacity="0"><path d="M150 96L158 172Q175 178 192 172L200 96Z" fill="#eaf7fd" fill-opacity=".3" stroke="#b9d9ea" stroke-width="3" stroke-linejoin="round"/><g clip-path="url(#lemC)"><rect id="lemJc" x="140" y="172" width="70" height="0" fill="url(#lemJ)" opacity=".9"/></g><ellipse cx="175" cy="96" rx="25" ry="5" fill="none" stroke="#c9e4f1" stroke-width="3"/><path d="M156 108L160 150" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".6"/></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['lemA', 'lemB']); const W_ = $('#lemW'), hs = $('#lemHs'), a = $('#lemA'), b = $('#lemB'), kn = $('#lemKn'), gl = $('#lemGl'), jc = $('#lemJc'), p1 = $('#lemP1'), p2 = $('#lemP2');
    const ax = gsap.getProperty(a, 'x'), bx = gsap.getProperty(b, 'x'); gsap.set(a, { x: ax + 37 }); gsap.set(b, { x: bx + 37 });   // both halves start centred where the whole lemon was
    tl.to([p1, p2], { x: -3, duration: .25, yoyo: true, repeat: 3 }, .1).to([W_, a, b], { x: '-=34', duration: .4, ease: 'power2.inOut' }, .6).set(gl, { opacity: 1 }, 1.7)
      .set(kn, { opacity: 1, x: 0, y: -90, rotation: 0 }, 1.1).to(kn, { y: 12, duration: .3, ease: 'power2.in' }, 1.1).call(() => A('de-chop'), null, 1.38)
      .set(W_, { opacity: 0 }, 1.4).set(hs, { opacity: 1 }, 1.4).to(kn, { y: -90, duration: .3 }, 1.55).set(kn, { opacity: 0 }, 1.9)
      .to(a, { x: '-=22', duration: .35, ease: 'back.out(1.6)' }, 1.5).to(b, { x: '+=16', duration: .35, ease: 'back.out(1.6)' }, 1.5);
    // right half lifts, turns cut face down over the glass, squeezes, juice runs into the glass
    tl.to(b, { x: '+=80', y: '-=46', rotation: 20, duration: .6, ease: 'power2.inOut' }, 2.0).call(() => A('b-whoosh'), null, 2.0)
      .to(b, { scaleY: .78, scaleX: 1.1, duration: .28, repeat: 3, yoyo: true, ease: 'power2.in' }, 2.7).call(() => A('b-squeak'), null, 2.7).call(() => A('b-squeak'), null, 3.25)
      .to(jc, { attr: { y: 126, height: 46 }, duration: 1.7, ease: 'power1.in' }, 2.8);
    const g = fx2(root.querySelector('svg')); for (let i = 0; i < 6; i++) { const d = document.createElementNS('http://www.w3.org/2000/svg', 'path'); d.setAttribute('d', 'M0 -7Q5 0 0 5Q-5 0 0 -7Z'); d.setAttribute('fill', '#ffe94a'); d.setAttribute('opacity', 0); g.appendChild(d); const t = 2.85 + i * .26, x = 168 + (i % 3) * 8; tl.set(d, { opacity: 1, x, y: 92 }, t).to(d, { y: 150 - (i * 4), duration: .35, ease: 'power1.in' }, t).to(d, { opacity: 0, duration: .1 }, t + .35); if (i % 2 === 0) tl.call(() => A('c-drop'), null, t + .3); }
    sparkles(root, tl, 4.6, 176, 120, 3, '#fff6a0', 22); tl.call(() => A('c-sparkle'), null, 4.6).call(() => A('de-sip'), null, 4.5);
    return tl; }
};
// =====================================================================================================================
// SHEEP / خروف: baa with sound waves and nodding head, then two happy hops (shadow shrinks)
W.sheep = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><ellipse id="shpSh" cx="115" cy="177" rx="68" ry="5" fill="#000" opacity=".13"/><g id="shpAll">
  ${part('shpL1', 78, 138, '<rect x="70" y="138" width="14" height="38" rx="5" fill="#4a3a30"/>')}${part('shpL2', 142, 138, '<rect x="134" y="138" width="14" height="38" rx="5" fill="#4a3a30"/>')}
  <g id="shpBd"><circle cx="72" cy="112" r="24" fill="#fff"/><circle cx="96" cy="94" r="28" fill="#fff"/><circle cx="126" cy="92" r="28" fill="#fff"/><circle cx="150" cy="110" r="26" fill="#fff"/><circle cx="104" cy="126" r="28" fill="#fff"/><circle cx="134" cy="128" r="26" fill="#fff"/>
  <path d="M60 98Q74 86 86 94M112 78Q126 70 138 80M140 104Q154 96 164 106M90 124Q104 116 118 124" stroke="#dfe6ee" stroke-width="3" fill="none" stroke-linecap="round"/></g>
  ${part('shpL3', 92, 142, '<rect x="84" y="142" width="14" height="34" rx="5" fill="#5a483c"/>')}${part('shpL4', 156, 142, '<rect x="148" y="142" width="14" height="34" rx="5" fill="#5a483c"/>')}
  <g id="shpHd"><ellipse cx="42" cy="86" rx="9" ry="14" fill="#5a483c" transform="rotate(30 42 86)"/><ellipse cx="62" cy="94" rx="22" ry="25" fill="#5a483c"/><circle cx="56" cy="88" r="4.4" fill="#fff"/><circle cx="57" cy="88" r="2.2" fill="#111"/><ellipse cx="46" cy="104" rx="3" ry="2" fill="#2a1e18"/><path d="M42 112Q52 118 60 112" stroke="#2a1e18" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="66" cy="72" r="14" fill="#fff"/></g></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['shpL1', 'shpL2', 'shpL3', 'shpL4']); const all = $('#shpAll'), hd = $('#shpHd'), sh = $('#shpSh'); gsap.set(hd, { svgOrigin: '70 100' });
    [.4, 1.3].forEach(t => tl.call(() => A('b-sheep'), null, t).to(hd, { rotation: -8, y: 2, duration: .25, repeat: 3, yoyo: true }, t));
    waves(root, tl, .45, 36, 100, -1, '#8a96a6', 1); waves(root, tl, 1.35, 36, 100, -1, '#8a96a6', 1);
    [2.3, 3.0].forEach(t => { tl.to(all, { y: -22, duration: .28, ease: 'power2.out' }, t).to(all, { y: 0, duration: .28, ease: 'power2.in' }, t + .28).to(sh, { scaleX: .72, opacity: .07, svgOrigin: '115 177', duration: .28, ease: 'power2.out' }, t).to(sh, { scaleX: 1, opacity: .13, duration: .28, ease: 'power2.in' }, t + .28).call(() => A('thud'), null, t + .56);
      tl.to([$('#shpL1'), $('#shpL4')], { rotation: 14, duration: .28, ease: 'power2.out' }, t).to([$('#shpL1'), $('#shpL4')], { rotation: 0, duration: .28 }, t + .28); });
    puffs(root, tl, 2.85, 115, 174, '#ffffff', 5, 40, 8);
    return tl; }
};
// =====================================================================================================================
// TRAFFIC LIGHT / إشارة المرور: red, then yellow, then green light up one after the other with clicks
W.trafficlight = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><ellipse cx="115" cy="178" rx="52" ry="5" fill="#000" opacity=".13"/><rect x="108" y="130" width="14" height="46" fill="#5b6572"/><rect x="92" y="168" width="46" height="9" rx="4" fill="#4a5360"/>
  <rect x="78" y="18" width="74" height="118" rx="16" fill="#2c333d" stroke="#171b21" stroke-width="3"/><rect x="82" y="22" width="12" height="108" rx="6" fill="#fff" opacity=".1"/>
  ${[['trfR', 48, '#ff3b3b'], ['trfY', 77, '#ffcf2b'], ['trfG', 106, '#2fd05a']].map(([id, y, c]) => `<circle cx="115" cy="${y}" r="15" fill="#1a1e24"/><circle id="${id}" cx="115" cy="${y}" r="13" fill="${c}" opacity=".25"/><circle id="${id}H" cx="115" cy="${y}" r="26" fill="${c}" opacity="0"/>`).join('')}
  <path d="M96 38A6 6 0 0 1 104 36" stroke="#fff" stroke-width="2" fill="none" opacity="0"/></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); const L = ['trfR', 'trfY', 'trfG'].map(i => [$('#' + i), $('#' + i + 'H')]);
    L.forEach(([c, h], i) => { const t = .3 + i * 1.1; tl.call(() => A(i === 2 ? 'chime' : 'click'), null, t).set(c, { opacity: 1 }, t).to(h, { opacity: .45, duration: .15, repeat: 3, yoyo: true }, t).set(h, { opacity: .25 }, t + .6); if (i < 2) tl.set(c, { opacity: .25 }, t + 1.0).set(h, { opacity: 0 }, t + 1.0); });
    sparkles(root, tl, 2.6, 115, 106, 4, '#b8ffcf', 30); tl.call(() => A('c-sparkle'), null, 2.6).set(L[2][0], { opacity: .25 }, 3.7).set(L[2][1], { opacity: 0 }, 3.7);
    return tl; }
};
// =====================================================================================================================
// TROPHY / كأس: shines, lifts up with a sparkle sweep, stars burst, crowd clap
W.trophy = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="troG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffe27a"/><stop offset=".5" stop-color="#ffc21a"/><stop offset="1" stop-color="#d89a0a"/></linearGradient><clipPath id="troC"><path d="M72 40H158V86C158 112 138 124 115 124C92 124 72 112 72 86Z"/></clipPath></defs>
  <ellipse id="troSh" cx="115" cy="178" rx="58" ry="5" fill="#000" opacity=".13"/><g id="troAll"><rect x="82" y="156" width="66" height="18" rx="4" fill="#6a4524"/><rect x="92" y="148" width="46" height="10" rx="3" fill="#8a5e34"/><rect x="104" y="124" width="22" height="26" fill="url(#troG)" stroke="#c28a08" stroke-width="2"/>
  <path d="M72 52H50C46 80 62 98 82 100" fill="none" stroke="#d89a0a" stroke-width="7" stroke-linecap="round"/><path d="M158 52H180C184 80 168 98 148 100" fill="none" stroke="#d89a0a" stroke-width="7" stroke-linecap="round"/>
  <path d="M72 40H158V86C158 112 138 124 115 124C92 124 72 112 72 86Z" fill="url(#troG)" stroke="#c28a08" stroke-width="3.5" stroke-linejoin="round"/><path d="M84 50V86C84 102 94 112 104 116" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".55"/><path d="M115 58L121 74L138 75L125 86L129 102L115 93L101 102L105 86L92 75L109 74Z" fill="#fff3b0" stroke="#e59a0a" stroke-width="2" stroke-linejoin="round"/>
  <g clip-path="url(#troC)"><path id="troGl" d="M-20 30L0 30L40 130L20 130Z" fill="#fff" opacity="0" transform="translate(60 0)"/></g></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s), all = $('#troAll'), gl = $('#troGl'), sh = $('#troSh'); gsap.set(all, { svgOrigin: '115 174' });
    tl.call(() => A('b-whoosh'), null, .2).to(all, { y: -16, scale: 1.06, duration: .5, ease: 'power2.out' }, .2).to(sh, { scaleX: .8, opacity: .08, svgOrigin: '115 178', duration: .5 }, .2)
      .set(gl, { opacity: .8 }, .8).to(gl, { x: 150, duration: .8, ease: 'power1.inOut' }, .8).set(gl, { opacity: 0 }, 1.6).call(() => A('chime'), null, .8).call(() => A('b-clap'), null, 1.3)
      .to(all, { rotation: -5, duration: .2, repeat: 3, yoyo: true }, 1.2).to(all, { y: 0, scale: 1, rotation: 0, duration: .45, ease: 'bounce.out' }, 2.6).to(sh, { scaleX: 1, opacity: .13, duration: .45 }, 2.6);
    sparkles(root, tl, .9, 115, 70, 6, '#fff3a8', 56); sparkles(root, tl, 1.6, 115, 70, 6, '#ffffff', 60); tl.call(() => A('c-sparkle'), null, 1.0).call(() => A('c-sparkle2'), null, 1.7);
    return tl; }
};
// =====================================================================================================================
// HAT / قبعة: tipped hello, then tossed up spinning and caught; sparkle on the ribbon
W.hat = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="hatG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3d089"/><stop offset="1" stop-color="#d4a653"/></linearGradient></defs>
  <ellipse id="hatSh" cx="115" cy="178" rx="78" ry="6" fill="#000" opacity=".13"/><g id="hatAll"><ellipse cx="115" cy="140" rx="92" ry="22" fill="url(#hatG)" stroke="#a9792a" stroke-width="3"/><path d="M55 140C52 96 70 62 115 62C160 62 178 96 175 140C150 152 80 152 55 140Z" fill="url(#hatG)" stroke="#a9792a" stroke-width="3" stroke-linejoin="round"/>
  <path d="M56 130C80 146 150 146 174 130L175 118C150 132 80 132 55 118Z" fill="#e5484d"/><path d="M80 134L80 152" stroke="#e5484d" stroke-width="0"/><circle cx="150" cy="128" r="9" fill="#ffd23f"/><circle cx="150" cy="128" r="4" fill="#ff8a2a"/>
  <path d="M82 82C92 70 108 66 120 66" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".45"/><path d="M70 150Q115 164 160 150" fill="none" stroke="#a9792a" stroke-width="2" opacity=".4"/></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s), all = $('#hatAll'), sh = $('#hatSh'); gsap.set(all, { svgOrigin: '115 150' });
    tl.to(all, { rotation: -16, y: -8, duration: .3, ease: 'power2.out' }, .2).call(() => A('de-cloth'), null, .2).to(all, { rotation: 0, y: 0, duration: .3 }, .75).to(all, { rotation: -16, y: -8, duration: .3, ease: 'power2.out' }, 1.0).to(all, { rotation: 0, y: 0, duration: .3 }, 1.5)
      .call(() => A('b-whoosh'), null, 2.0).to(all, { y: -70, duration: .45, ease: 'power2.out' }, 2.0).to(all, { rotation: 360, duration: .9, ease: 'none' }, 2.0).to(all, { y: 0, duration: .45, ease: 'power2.in' }, 2.45).call(() => A('thud'), null, 2.9)
      .to(sh, { scaleX: .6, opacity: .06, svgOrigin: '115 178', duration: .45 }, 2.0).to(sh, { scaleX: 1, opacity: .13, duration: .45 }, 2.45).set(all, { rotation: 0 }, 3.0);
    sparkles(root, tl, 2.95, 150, 124, 4, '#fff3a8', 18);
    return tl; }
};
// =====================================================================================================================
// TORCH / شعلة: the flame flickers and sparks float up
W.torch = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="torG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#a8703a"/><stop offset="1" stop-color="#6e4420"/></linearGradient></defs>
  <ellipse cx="115" cy="178" rx="44" ry="5" fill="#000" opacity=".13"/><path d="M108 100H122L126 168H104Z" fill="url(#torG)"/><rect x="104" y="166" width="22" height="8" rx="3" fill="#4a2c12"/><path d="M92 92H138L130 112H100Z" fill="#8a8f98" stroke="#5b6572" stroke-width="2" stroke-linejoin="round"/><rect x="92" y="88" width="46" height="8" rx="3" fill="#a6abb4"/>
  <g id="torF"><path id="torF1" d="M115 88C86 78 90 46 108 28C108 42 120 44 124 32C142 50 148 78 115 88Z" fill="#ff7a1a"/><path id="torF2" d="M115 88C98 82 100 62 112 50C114 60 122 62 124 54C134 66 134 82 115 88Z" fill="#ffc21a"/><path id="torF3" d="M115 88C106 84 108 74 115 68C121 74 124 84 115 88Z" fill="#fff6b8"/></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); const f = ['#torF1', '#torF2', '#torF3'].map($); f.forEach(e => gsap.set(e, { svgOrigin: '115 88' }));
    f.forEach((e, i) => tl.to(e, { scaleY: 1.12 - i * .03, scaleX: .92 + i * .03, rotation: i % 2 ? -3 : 3, duration: .17, repeat: 21, yoyo: true, ease: 'sine.inOut' }, i * .05));
    tl.call(() => A('b-whoosh'), null, .1).call(() => A('b-hiss'), null, 1.6);
    const g = fx2(root.querySelector('svg')); for (let i = 0; i < 9; i++) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); s.setAttribute('r', 2.4); s.setAttribute('fill', i % 2 ? '#ffd23f' : '#ff9a3a'); s.setAttribute('opacity', 0); g.appendChild(s); const t = .4 + i * .38, x = 100 + (i * 13) % 32; tl.set(s, { opacity: 1, x, y: 50 }, t).to(s, { y: -4, x: x + (i % 2 ? 12 : -12), duration: .8, ease: 'power1.out' }, t).to(s, { opacity: 0, duration: .35 }, t + .5); }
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
W.sheeps = PL(W.sheep, 3);
W.stars = PL(W.star, 3);
return W;})());
