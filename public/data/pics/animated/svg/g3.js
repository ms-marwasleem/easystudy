/* ANIMATED PICTURES, group 3 of the other subjects (Sonnet own drawings): hand, dates, eagle, engineer, gazelle, head, heart, school. */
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
// HAND / يد: waves hello (wrist swings, fingers flutter one after another), then a HIGH-FIVE: the hand pushes forward, a clap sound and a star burst
W.hand = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="haS" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffdcb8"/><stop offset="1" stop-color="#eeb184"/></linearGradient></defs>
  <ellipse cx="115" cy="184" rx="50" ry="5" fill="#000" opacity=".1"/>
  ${part('haAll', 115, 170, `${part('haTh', 90, 136, '<path d="M92 142C74 132 60 118 58 98" stroke="url(#haS)" stroke-width="17" fill="none" stroke-linecap="round"/><path d="M60 100L60 96" stroke="#fff3e6" stroke-width="5" stroke-linecap="round" opacity=".8"/>')}
    ${part('haF1', 91, 108, '<rect x="83" y="56" width="16" height="56" rx="8" fill="url(#haS)"/><ellipse cx="91" cy="62" rx="4" ry="3" fill="#fff3e6"/>')}
    ${part('haF2', 107, 108, '<rect x="99" y="44" width="16" height="64" rx="8" fill="url(#haS)"/><ellipse cx="107" cy="50" rx="4" ry="3" fill="#fff3e6"/>')}
    ${part('haF3', 123, 108, '<rect x="115" y="50" width="16" height="58" rx="8" fill="url(#haS)"/><ellipse cx="123" cy="56" rx="4" ry="3" fill="#fff3e6"/>')}
    ${part('haF4', 139, 110, '<rect x="131" y="66" width="16" height="46" rx="8" fill="url(#haS)"/><ellipse cx="139" cy="72" rx="3.6" ry="2.8" fill="#fff3e6"/>')}
    <path d="M84 106H146C152 130 150 156 140 168H92C82 156 80 130 84 106Z" fill="url(#haS)"/><path d="M96 124Q115 134 134 124" stroke="#d9966a" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".6"/><ellipse cx="110" cy="128" rx="18" ry="10" fill="#fff" opacity=".18"/>
    <rect x="88" y="164" width="54" height="20" rx="6" fill="#4a8fe0"/><rect x="88" y="164" width="54" height="6" rx="3" fill="#7db4f2"/>`)}
  </svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['haAll', 'haTh', 'haF1', 'haF2', 'haF3', 'haF4']);
    const all = $('#haAll'), fs = ['haF1', 'haF2', 'haF3', 'haF4'].map(i => $('#' + i)), th = $('#haTh');
    // wave: the hand swings ±14° from the wrist; the fingers flutter in a wave
    tl.to(all, { rotation: 14, duration: .22, yoyo: true, repeat: 7, ease: 'sine.inOut' }, 0).call(() => A('flutter'), null, .05);
    fs.forEach((f, i) => tl.to(f, { rotation: i % 2 ? 9 : -9, duration: .16, yoyo: true, repeat: 7, ease: 'sine.inOut' }, i * .06)); tl.to(th, { rotation: -10, duration: .2, yoyo: true, repeat: 7 }, 0);
    tl.to(all, { rotation: 0, duration: .2 }, 1.85);
    // high-five: pull back, then push forward (grows), clap + star burst, back
    tl.to(all, { scale: .9, y: '+=6', duration: .25, ease: 'power2.inOut' }, 2.1).to(all, { scale: 1.22, y: '-=10', duration: .12, ease: 'power3.in' }, 2.4).call(() => A('b-clap'), null, 2.5).to(all, { scale: 1, y: '+=4', duration: .35, ease: 'elastic.out(1,.5)' }, 2.55);
    sparkles(root, tl, 2.5, 115, 70, 6, '#ffd23f', 58); return tl; }
};
// =====================================================================================================================
// HEART / قلب: BEATS - lub-dub, lub-dub, lub-dub (the heart swells and shrinks with the sound, a ripple ring spreads), little hearts float up
W.heart = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><radialGradient id="heR" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#ff8a9a"/><stop offset=".6" stop-color="#e8264a"/><stop offset="1" stop-color="#b3102e"/></radialGradient></defs>
  <ellipse id="heSh" cx="115" cy="176" rx="50" ry="5" fill="#000" opacity=".12"/>
  ${part('heHeart', 115, 110, '<path d="M115 168C60 130 38 100 46 70C54 42 96 38 115 68C134 38 176 42 184 70C192 100 170 130 115 168Z" fill="url(#heR)"/><path d="M62 70C64 56 80 50 92 56" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".55"/><ellipse cx="96" cy="64" rx="5" ry="3" fill="#fff" opacity=".8"/>')}</svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['heHeart']); const h = $('#heHeart'), g = fx2(root.querySelector('svg')), ns = 'http://www.w3.org/2000/svg';
    for (let b = 0; b < 3; b++) { const t = .2 + b * .85;
      tl.call(() => A('b-heart'), null, t).to(h, { scale: 1.16, transformOrigin: '50% 55%', duration: .1, ease: 'power2.out' }, t).to(h, { scale: .97, duration: .1 }, t + .1).call(() => A('b-heart'), null, t + .28).to(h, { scale: 1.1, duration: .09, ease: 'power2.out' }, t + .28).to(h, { scale: 1, duration: .3, ease: 'power2.inOut' }, t + .38);
      const r = document.createElementNS(ns, 'path'); r.setAttribute('d', 'M115 168C60 130 38 100 46 70C54 42 96 38 115 68C134 38 176 42 184 70C192 100 170 130 115 168Z'); r.setAttribute('fill', 'none'); r.setAttribute('stroke', '#ff4f6a'); r.setAttribute('stroke-width', 4); r.setAttribute('opacity', 0); g.appendChild(r);
      tl.set(r, { opacity: .7 }, t).to(r, { scale: 1.45, opacity: 0, svgOrigin: '115 105', duration: .6, ease: 'power1.out' }, t); }
    hearts(root, tl, 1.2, 115, 40, 3, '#ff6a85'); hearts(root, tl, 2.0, 115, 40, 3, '#ff4f6a'); return tl; }
};
// =====================================================================================================================
// HEAD / رأس: nods YES (twice), shakes NO (twice), then thinks - a light bulb pops up above with a ding: an idea!
W.head = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="hdS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffdcb8"/><stop offset="1" stop-color="#eeb184"/></linearGradient><linearGradient id="hdH" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a4a2a"/><stop offset="1" stop-color="#4a2a14"/></linearGradient></defs>
  <ellipse cx="115" cy="184" rx="46" ry="5" fill="#000" opacity=".12"/>
  <path d="M96 150H134V176C134 182 96 182 96 176Z" fill="url(#hdS)"/><path d="M80 176C84 164 100 160 115 160C130 160 146 164 150 176Z" fill="#4a8fe0"/>
  ${part('hdHead', 115, 160, `<ellipse cx="68" cy="112" rx="10" ry="14" fill="url(#hdS)"/><ellipse cx="162" cy="112" rx="10" ry="14" fill="url(#hdS)"/><ellipse cx="68" cy="112" rx="5" ry="8" fill="#e6a47a"/><ellipse cx="162" cy="112" rx="5" ry="8" fill="#e6a47a"/>
    <ellipse cx="115" cy="100" rx="48" ry="56" fill="url(#hdS)"/><path d="M66 94C62 52 100 36 130 42C158 48 170 70 164 94C156 72 138 62 118 64C98 62 76 74 66 94Z" fill="url(#hdH)"/>
    <ellipse cx="97" cy="104" rx="5.4" ry="7" fill="#2a1710"/><ellipse cx="133" cy="104" rx="5.4" ry="7" fill="#2a1710"/><circle cx="99" cy="101" r="2" fill="#fff"/><circle cx="135" cy="101" r="2" fill="#fff"/>
    <path d="M88 92Q97 86 106 91M124 91Q133 86 142 92" stroke="#4a2a14" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M115 108Q111 120 117 124" stroke="#d9966a" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <path d="M100 136Q115 148 130 136" stroke="#a03a4a" stroke-width="3.4" fill="none" stroke-linecap="round"/><ellipse cx="88" cy="124" rx="8" ry="5" fill="#ff8a9a" opacity=".5"/><ellipse cx="142" cy="124" rx="8" ry="5" fill="#ff8a9a" opacity=".5"/>`)}
  <g transform="translate(34 -18) scale(.7)"><g id="hdBulb" opacity="0"><path d="M115 -12C94 -12 82 4 86 20C88 30 98 34 98 44H132C132 34 142 30 144 20C148 4 136 -12 115 -12Z" fill="#ffe45e" stroke="#e0b000" stroke-width="2.4"/><rect x="100" y="44" width="30" height="12" rx="3" fill="#aab3bc"/><path d="M104 56H126L122 64H108Z" fill="#6e7882"/><path d="M104 22L110 8L115 20L120 8L126 22" stroke="#e0a000" stroke-width="2.4" fill="none" stroke-linejoin="round"/><ellipse cx="102" cy="6" rx="5" ry="9" transform="rotate(-20 102 6)" fill="#fff" opacity=".6"/></g></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['hdHead']); const h = $('#hdHead'), bulb = $('#hdBulb'), by = gsap.getProperty(bulb, 'y');
    for (let i = 0; i < 2; i++) { const t = .2 + i * .5; tl.call(() => A('click'), null, t + .1).to(h, { y: '+=9', rotation: 0, duration: .16, ease: 'power2.out' }, t).to(h, { y: '-=9', duration: .22, ease: 'sine.inOut' }, t + .17); }
    for (let i = 0; i < 2; i++) { const t = 1.35 + i * .6; tl.to(h, { rotation: -10, svgOrigin: '115 160', duration: .15, ease: 'power2.out' }, t).to(h, { rotation: 10, svgOrigin: '115 160', duration: .3, ease: 'sine.inOut' }, t + .15).to(h, { rotation: 0, svgOrigin: '115 160', duration: .15 }, t + .45); }
    tl.to(h, { rotation: 5, svgOrigin: '115 160', duration: .3 }, 2.6).call(() => A('chime'), null, 2.75).fromTo(bulb, { opacity: 0, y: by + 30, scale: .3, transformOrigin: '50% 100%' }, { opacity: 1, y: by, scale: 1, duration: .35, ease: 'back.out(2.5)', immediateRender: false }, 2.75)
      .to(bulb, { scale: 1.1, duration: .15, yoyo: true, repeat: 3, transformOrigin: '50% 100%' }, 3.15).to(h, { rotation: 0, svgOrigin: '115 160', duration: .3 }, 3.3); sparkles(root, tl, 2.9, 115, -6, 6, '#ffe45e', 44); return tl; }
};
// =====================================================================================================================
// DATES / تمر: a bunch of sweet dates sways on the palm; one ripe date drops, thuds on the ground, bounces, and a "yum" sparkle follows
W.dates = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><radialGradient id="dtD" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#b8693a"/><stop offset=".5" stop-color="#7a3a18"/><stop offset="1" stop-color="#4a1f0a"/></radialGradient><linearGradient id="dtL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fd05a"/><stop offset="1" stop-color="#2f8a36"/></linearGradient></defs>
  ${part('dtBunch', 115, 22, `<path d="M20 40C50 4 90 6 115 22C140 6 180 4 210 40C170 22 140 30 115 34C90 30 60 22 20 40Z" fill="url(#dtL)"/><path d="M40 34C70 14 96 18 115 26M190 34C160 14 134 18 115 26" stroke="#bff09c" stroke-width="3" fill="none" opacity=".6"/>
    <path d="M115 26L115 56M115 40L82 70M115 40L148 70M115 46L96 96M115 46L134 96M115 50L115 108" stroke="#7a4a26" stroke-width="5" stroke-linecap="round" fill="none"/>
    <ellipse cx="82" cy="82" rx="12" ry="17" transform="rotate(14 82 82)" fill="url(#dtD)"/><ellipse cx="148" cy="82" rx="12" ry="17" transform="rotate(-14 148 82)" fill="url(#dtD)"/>
    <ellipse cx="96" cy="112" rx="12" ry="17" transform="rotate(8 96 112)" fill="url(#dtD)"/><ellipse cx="134" cy="112" rx="12" ry="17" transform="rotate(-8 134 112)" fill="url(#dtD)"/>
    <ellipse cx="78" cy="76" rx="3" ry="6" fill="#e8a070" opacity=".6"/><ellipse cx="144" cy="76" rx="3" ry="6" fill="#e8a070" opacity=".6"/><ellipse cx="92" cy="106" rx="3" ry="6" fill="#e8a070" opacity=".6"/><ellipse cx="130" cy="106" rx="3" ry="6" fill="#e8a070" opacity=".6"/>
    ${part('dtDrop', 115, 112, '<path d="M115 108L115 114" stroke="#7a4a26" stroke-width="4" stroke-linecap="round"/><ellipse cx="115" cy="134" rx="13" ry="19" fill="url(#dtD)"/><ellipse cx="110" cy="126" rx="3.4" ry="7" fill="#e8a070" opacity=".6"/>')}`)}
  </svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['dtBunch']); const b = $('#dtBunch'), d = $('#dtDrop');
    const by = gsap.getProperty(d, 'y'), dr = gsap.getProperty(d, 'rotation');
    tl.to(b, { rotation: 3, duration: .4, yoyo: true, repeat: 5, ease: 'sine.inOut' }, 0).to(d, { rotation: -8, transformOrigin: '50% 0%', duration: .14, yoyo: true, repeat: 5 }, 1.0);
    // the ripe date drops (accelerates), thuds on the ground, bounces twice
    tl.call(() => A('de-fall'), null, 1.8).to(d, { y: by + 52, duration: .45, ease: 'power2.in' }, 1.8).call(() => A('thud'), null, 2.25).to(d, { y: by + 30, duration: .18, ease: 'power2.out' }, 2.25).to(d, { y: by + 52, duration: .18, ease: 'power2.in' }, 2.43).call(() => A('thud'), null, 2.61).to(d, { y: by + 44, duration: .1, ease: 'power2.out' }, 2.61).to(d, { y: by + 52, duration: .1, ease: 'power2.in' }, 2.71);
    puffs(root, tl, 2.25, 115, 176, '#d9c7a8', 5, 20, 8); tl.call(() => A('de-yum'), null, 2.9); sparkles(root, tl, 2.9, 115, 150, 5, '#ffd23f', 34); return tl; }
};
// =====================================================================================================================
// EAGLE / نسر: perched on a rock it turns its head and SCREECHES (beak opens, sound waves), spreads its huge wings, flaps and soars up and away
W.eagle = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="egB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a5a34"/><stop offset="1" stop-color="#523018"/></linearGradient><linearGradient id="egR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a9aa4"/><stop offset="1" stop-color="#5e5e6a"/></linearGradient></defs>
  <path d="M40 180C44 160 62 150 88 152C120 148 164 150 186 164C196 172 198 180 198 180Z" fill="url(#egR)"/><path d="M70 160Q110 152 160 160" stroke="#c4c4cc" stroke-width="3" fill="none" opacity=".4" stroke-linecap="round"/>
  <ellipse id="egSh" cx="116" cy="181" rx="68" ry="4" fill="#000" opacity=".1"/>
  <g id="egAll">
  ${part('egTail', 84, 120, '<path d="M92 118L60 164L78 170L100 128Z" fill="#6a4020"/><path d="M70 150L84 154M78 142L92 146" stroke="#fff" stroke-width="3" opacity=".6"/>')}
  <path d="M104 150L102 160M126 150L128 160" stroke="#f0b820" stroke-width="6" stroke-linecap="round"/><path d="M96 160L110 160M120 160L136 160" stroke="#f0b820" stroke-width="5" stroke-linecap="round"/>
  <ellipse cx="116" cy="112" rx="38" ry="44" fill="url(#egB)"/><ellipse cx="124" cy="126" rx="24" ry="26" fill="#a87a50" opacity=".7"/>
  ${part('egWing', 100, 84, '<path d="M98 84C70 96 62 128 72 152C94 146 116 128 124 100C118 88 108 82 98 84Z" fill="#6a4020" stroke="#3e2410" stroke-width="1.4"/><path d="M82 118Q100 112 116 106M80 130Q100 126 118 118M82 142Q98 138 112 130" stroke="#8a5a34" stroke-width="2.4" fill="none"/>')}
  ${part('egHead', 124, 80, `<circle cx="132" cy="62" r="24" fill="#fafafa"/><path d="M114 70C120 84 144 84 150 70C142 76 122 76 114 70Z" fill="#e6e6ea"/>
    ${part('egBeakU', 150, 58, '<path d="M148 50C166 50 176 58 174 70C170 64 162 62 152 64Z" fill="#ffc933" stroke="#d99a1a" stroke-width="1.4"/>')}${part('egBeakL', 150, 66, '<path d="M150 64L172 68C168 76 158 76 150 72Z" fill="#f0b820" stroke="#d99a1a" stroke-width="1.2"/>')}
    <g id="egMo" opacity="0"><path d="M150 64L172 68L166 74L150 72Z" fill="#8a2f40"/></g>
    <circle cx="140" cy="56" r="5.6" fill="#fff4a8"/><circle cx="141" cy="56" r="3.2" fill="#1d1410"/><path d="M132 48Q142 44 152 50" stroke="#a8a8b0" stroke-width="3.4" fill="none" stroke-linecap="round"/>`)}
  </g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['egTail', 'egWing', 'egHead', 'egBeakU', 'egBeakL']);
    const all = $('#egAll'), head = $('#egHead'), bu = $('#egBeakU'), bl = $('#egBeakL'), mo = $('#egMo'), wing = $('#egWing'), sh = $('#egSh');
    tl.to(head, { rotation: -8, duration: .25, yoyo: true, repeat: 1 }, .1).call(() => A('b-eagle'), null, .7)
      .to(head, { rotation: -14, duration: .12 }, .7).to(bu, { rotation: -14, duration: .1 }, .7).to(bl, { rotation: 18, duration: .1 }, .7).set(mo, { opacity: 1 }, .7).to(head, { rotation: 0, duration: .15 }, 1.45).to(bu, { rotation: 0, duration: .1 }, 1.45).to(bl, { rotation: 0, duration: .1 }, 1.45).set(mo, { opacity: 0 }, 1.5);
    waves(root, tl, .75, 182, 66, 1, '#7f8da3', 1); waves(root, tl, 1.1, 182, 66, 1, '#7f8da3', .8);
    // spreads the wing, flaps, takes off: the shadow fades
    tl.call(() => A('flap'), null, 1.8).to(wing, { rotation: 70, duration: .25, ease: 'power2.out' }, 1.7).to(wing, { rotation: 20, duration: .2, yoyo: true, repeat: 9, ease: 'sine.inOut' }, 1.95).to($('#egTail'), { rotation: 10, duration: .3 }, 1.7)
      .to(sh, { opacity: 0, scaleX: .5, svgOrigin: '116 181', duration: .4 }, 1.9).to(all, { x: 260, y: -150, duration: 1.6, ease: 'power2.in' }, 1.95).to(all, { rotation: -16, svgOrigin: '116 120', duration: .4 }, 1.95); return tl; }
};
// =====================================================================================================================
// GAZELLE / غزال: ears twitch and it looks around alertly, then it STOTS - four stiff-legged bounds forward, all four legs tucked in the air (the shadow stays on the ground and shrinks)
W.gazelle = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="gzB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8b878"/><stop offset="1" stop-color="#c08a48"/></linearGradient></defs>
  <ellipse id="gzSh" cx="104" cy="178" rx="66" ry="5" fill="#000" opacity=".12"/>
  <g id="gzAll">
  ${legP('gzLBF', 72, 118, 60, 8, '#b07a3c', '#3a2a1a')}${legP('gzLFF', 134, 118, 60, 8, '#b07a3c', '#3a2a1a')}
  ${part('gzTail', 52, 100, '<path d="M52 100C40 100 36 112 38 124C46 116 52 108 56 102Z" fill="#6a4a28"/>')}
  <g id="gzBody"><path d="M52 98C60 78 120 74 146 88C156 94 150 118 130 122C100 128 62 124 52 98Z" fill="url(#gzB)"/><path d="M60 104C90 108 124 108 148 100" stroke="#5a3a1a" stroke-width="5" fill="none" stroke-linecap="round" opacity=".75"/><path d="M62 112C92 118 126 118 146 112L140 122C110 128 76 126 64 116Z" fill="#fff3dc"/></g>
  ${legP('gzLBN', 62, 118, 60, 9, '#d4a05c', '#3a2a1a')}${legP('gzLFN', 124, 118, 60, 9, '#d4a05c', '#3a2a1a')}
  ${part('gzHead', 142, 92, `<path d="M138 94C144 70 152 52 160 44L174 54C170 70 166 86 160 100Z" fill="url(#gzB)"/>
    <path d="M156 42C164 34 180 36 190 46C196 54 200 62 196 68C190 72 180 68 172 62C164 56 158 50 156 42Z" fill="url(#gzB)"/><ellipse cx="195" cy="64" rx="7" ry="5.4" fill="#fff3dc"/><circle cx="198" cy="64" r="3.4" fill="#2a1a14"/>
    <path d="M160 40C166 40 176 44 182 50" stroke="#fff3dc" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M164 46C172 50 184 56 192 56" stroke="#4a2a14" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".7"/>
    <circle cx="176" cy="50" r="4.6" fill="#2a1a14"/><circle cx="177.4" cy="48.6" r="1.5" fill="#fff"/>
    <path d="M166 40C164 28 170 14 178 6M172 42C172 30 180 16 190 10" stroke="#3a2a1a" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M166 34L172 33M167 28L173 27M170 22L176 21M175 14L181 13" stroke="#8a6a44" stroke-width="2" stroke-linecap="round"/>
    ${part('gzEar', 158, 44, '<path d="M156 46C146 40 138 42 132 46C142 52 150 52 158 50Z" fill="url(#gzB)"/><path d="M150 46C146 44 142 45 138 46" stroke="#f0a8a0" stroke-width="2" fill="none" stroke-linecap="round"/>')}`)}
  </g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['gzLBF', 'gzLFF', 'gzLBN', 'gzLFN', 'gzTail', 'gzHead', 'gzEar']);
    const all = $('#gzAll'), head = $('#gzHead'), ear = $('#gzEar'), tail = $('#gzTail'), sh = $('#gzSh'), legs = ['gzLBF', 'gzLFF', 'gzLBN', 'gzLFN'].map(i => $('#' + i));
    // alert: ears flick, head turns up and down, tail flicks
    tl.to(ear, { rotation: -14, duration: .1, yoyo: true, repeat: 7 }, .1).to(head, { rotation: -10, duration: .35, yoyo: true, repeat: 3, ease: 'sine.inOut' }, .2).to(tail, { rotation: 20, duration: .12, yoyo: true, repeat: 9 }, .1);
    // four stiff-legged bounds: body arcs up, legs fold, then land; the shadow stays on the ground (follows, shrinks)
    for (let i = 0; i < 4; i++) { const t = 1.5 + i * .6;
      tl.call(() => A('boing'), null, t).to(all, { x: '+=22', duration: .54, ease: 'none' }, t).to(all, { y: -50, duration: .27, ease: 'power2.out' }, t).to(all, { y: 0, duration: .27, ease: 'power2.in' }, t + .27)
        .to(sh, { x: '+=22', duration: .54, ease: 'none' }, t).to(sh, { scaleX: .65, opacity: .06, svgOrigin: '104 178', duration: .27 }, t).to(sh, { scaleX: 1, opacity: .12, svgOrigin: '104 178', duration: .27 }, t + .27)
        .to(legs, { rotation: i % 2 ? -26 : 26, duration: .2, ease: 'power2.out' }, t).to(legs, { rotation: 0, duration: .25, ease: 'power2.in' }, t + .3).to(head, { rotation: -8, duration: .27, yoyo: true, repeat: 1 }, t); tl.call(() => A('b-hooves'), null, t + .52); }
    return tl; }
};
// =====================================================================================================================
// ENGINEER / مهندس: taps his hard hat, UNROLLS a blueprint (paper opens downward, lines appear), points at it and nods
W.engineer = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="enS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffdcb8"/><stop offset="1" stop-color="#eeb184"/></linearGradient><linearGradient id="enH" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe45e"/><stop offset="1" stop-color="#f0b000"/></linearGradient><linearGradient id="enV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9a3a"/><stop offset="1" stop-color="#e86a10"/></linearGradient></defs>
  <ellipse cx="115" cy="182" rx="56" ry="5" fill="#000" opacity=".12"/>
  <g id="enAll"><rect x="94" y="150" width="16" height="30" rx="5" fill="#3a5a9a"/><rect x="120" y="150" width="16" height="30" rx="5" fill="#3a5a9a"/><ellipse cx="102" cy="180" rx="14" ry="5.4" fill="#3a2a1a"/><ellipse cx="128" cy="180" rx="14" ry="5.4" fill="#3a2a1a"/>
  <g id="enPaper" opacity="0" transform="translate(0 0)"><rect x="124" y="104" width="72" height="62" rx="4" fill="#3d7fe0" stroke="#fff" stroke-width="2.4" id="enSheet"/><g stroke="#fff" stroke-width="2" fill="none" opacity=".85" id="enLines"><rect x="134" y="114" width="26" height="20"/><path d="M134 144H186M134 152H170M168 116L186 116M168 124L184 134"/><circle cx="178" cy="130" r="5"/></g></g>
  <path d="M84 104H146L152 154H78Z" fill="#fff"/><path d="M84 104H146L152 154H78Z" fill="url(#enV)"/><path d="M104 104V154M126 104V154" stroke="#fff3c0" stroke-width="5"/><rect x="78" y="146" width="74" height="10" rx="4" fill="#3a5a9a"/>
  ${part('enArmL', 84, 108, '<path d="M84 108C74 124 76 140 82 150" stroke="url(#enV)" stroke-width="14" fill="none" stroke-linecap="round"/><circle cx="82" cy="152" r="7.4" fill="url(#enS)"/>')}
  ${part('enHead', 115, 100, `<circle cx="115" cy="76" r="26" fill="url(#enS)"/><ellipse cx="106" cy="76" rx="3.4" ry="4.6" fill="#2a1710"/><ellipse cx="124" cy="76" rx="3.4" ry="4.6" fill="#2a1710"/><circle cx="107" cy="74.4" r="1.2" fill="#fff"/><circle cx="125" cy="74.4" r="1.2" fill="#fff"/><path d="M104 66Q106 63 109 65M121 65Q124 63 126 66" stroke="#4a2a14" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M104 88Q115 96 126 88" stroke="#a03a4a" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M104 90Q115 100 126 90Q124 98 115 99Q106 98 104 90Z" fill="#6a2a2a" opacity=".0"/>
    <path d="M110 80Q108 86 114 86" stroke="#d9966a" stroke-width="2" fill="none" stroke-linecap="round"/>
    ${part('enHat', 115, 56, '<path d="M86 60C86 32 144 32 144 60Z" fill="url(#enH)"/><rect x="82" y="58" width="66" height="8" rx="4" fill="#f0b000"/><rect x="108" y="30" width="14" height="30" rx="5" fill="#ffd23f"/><ellipse cx="102" cy="44" rx="6" ry="3" fill="#fff" opacity=".5"/>')}`)}
  ${part('enArmR', 146, 108, '<path d="M146 108C160 114 168 108 172 96" stroke="url(#enV)" stroke-width="14" fill="none" stroke-linecap="round"/><circle cx="173" cy="92" r="7.4" fill="url(#enS)"/>')}
  </g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['enArmL', 'enArmR', 'enHead', 'enHat']); const hat = $('#enHat'), head = $('#enHead'), aR = $('#enArmR'), aL = $('#enArmL'), paper = $('#enPaper'), sheet = $('#enSheet'), lines = $('#enLines');
    // taps the hard hat twice (knock)
    [.15, .45].forEach(t => tl.to(aR, { rotation: -75, duration: .12, ease: 'power2.out' }, t).call(() => A('click'), null, t + .1).to(hat, { y: '+=3', duration: .06, yoyo: true, repeat: 1 }, t + .1).to(aR, { rotation: -50, duration: .12 }, t + .15));
    tl.to(aR, { rotation: 0, duration: .2 }, .8);
    // the blueprint unrolls from a thin roll: the sheet grows downward, then the lines fade in
    tl.set(paper, { opacity: 1 }, 1.0).call(() => A('de-unwrap'), null, 1.0).fromTo(sheet, { attr: { height: 6 } }, { attr: { height: 62 }, duration: .7, ease: 'power2.out', immediateRender: false }, 1.0).fromTo(lines, { opacity: 0 }, { opacity: .85, duration: .3, immediateRender: false }, 1.6);
    gsap.set(sheet, { attr: { height: 6 } }); gsap.set(lines, { opacity: 0 });
    // points at it with the left hand and nods approvingly
    tl.to(aL, { rotation: -55, duration: .3, ease: 'power2.out' }, 1.9).to(aL, { rotation: -45, duration: .14, yoyo: true, repeat: 5 }, 2.2).to(head, { y: '+=5', duration: .14, yoyo: true, repeat: 3 }, 2.1).call(() => A('chime'), null, 2.2).to(aL, { rotation: 0, duration: .3 }, 3.1); return tl; }
};
// =====================================================================================================================
// SCHOOL / مدرسة: the bell rings (it swings, notes fly), the flag waves, the door opens and three children pop out, one after another, and cheer
W.school = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="scW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd27a"/><stop offset="1" stop-color="#f0a53a"/></linearGradient><linearGradient id="scR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8564a"/><stop offset="1" stop-color="#b8302a"/></linearGradient></defs>
  <ellipse cx="115" cy="182" rx="86" ry="6" fill="#000" opacity=".12"/>
  <rect x="112" y="6" width="4" height="40" fill="#8a949e"/>${part('scFlag', 116, 8, '<path d="M116 8C130 4 138 14 152 10L152 30C138 34 130 24 116 28Z" fill="#e8264a"/><path d="M122 14L146 14M122 20L146 20" stroke="#fff" stroke-width="2" opacity=".6"/>')}
  <path d="M60 52L115 22L170 52Z" fill="url(#scR)"/><rect x="104" y="40" width="22" height="22" rx="3" fill="#fff3dc" stroke="#c08a48" stroke-width="2"/>${part('scBell', 115, 46, '<path d="M115 46C108 46 107 56 105 58H125C123 56 122 46 115 46Z" fill="#ffc933" stroke="#d99a1a" stroke-width="1.4"/><circle cx="115" cy="60" r="2.4" fill="#c98a10"/>')}
  <rect x="30" y="62" width="170" height="116" rx="4" fill="url(#scW)"/><rect x="30" y="62" width="170" height="8" fill="#e8943a" opacity=".8"/>
  <rect x="44" y="82" width="30" height="30" rx="3" fill="#9fd8ff" stroke="#fff" stroke-width="3"/><path d="M59 82V112M44 97H74" stroke="#fff" stroke-width="2.4"/><rect x="156" y="82" width="30" height="30" rx="3" fill="#9fd8ff" stroke="#fff" stroke-width="3"/><path d="M171 82V112M156 97H186" stroke="#fff" stroke-width="2.4"/>
  <rect x="44" y="128" width="30" height="30" rx="3" fill="#9fd8ff" stroke="#fff" stroke-width="3"/><path d="M59 128V158M44 143H74" stroke="#fff" stroke-width="2.4"/><rect x="156" y="128" width="30" height="30" rx="3" fill="#9fd8ff" stroke="#fff" stroke-width="3"/><path d="M171 128V158M156 143H186" stroke="#fff" stroke-width="2.4"/>
  <rect x="94" y="116" width="42" height="62" rx="4" fill="#4a2a14" id="scDoorIn"/><g id="scKids"><g id="scK1" opacity="0"><circle cx="108" cy="140" r="9" fill="#ffdcb8"/><rect x="100" y="148" width="16" height="22" rx="5" fill="#4a8fe0"/><circle cx="105" cy="139" r="1.4" fill="#2a1710"/><circle cx="111" cy="139" r="1.4" fill="#2a1710"/><path d="M105 144Q108 146 111 144" stroke="#a03a4a" fill="none" stroke-width="1.2"/><path d="M99 133Q108 126 117 133Z" fill="#4a2a14"/></g><g id="scK2" opacity="0"><circle cx="122" cy="140" r="9" fill="#ffdcb8"/><rect x="114" y="148" width="16" height="22" rx="5" fill="#e8564a"/><circle cx="119" cy="139" r="1.4" fill="#2a1710"/><circle cx="125" cy="139" r="1.4" fill="#2a1710"/><path d="M119 144Q122 146 125 144" stroke="#a03a4a" fill="none" stroke-width="1.2"/><path d="M113 134Q122 124 131 134Z" fill="#7a4a2a"/></g></g>
  ${part('scDoor', 94, 150, '<rect x="94" y="116" width="42" height="62" rx="4" fill="#a8652a"/><rect x="100" y="124" width="30" height="20" rx="2" fill="#c98a50"/><circle cx="128" cy="150" r="2.6" fill="#ffd23f"/>')}
  <rect x="86" y="174" width="58" height="8" rx="2" fill="#c8c8d0"/>
  <g id="scOut" opacity="0"/></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['scFlag', 'scBell', 'scDoor']); const bell = $('#scBell'), flag = $('#scFlag'), door = $('#scDoor'), k1 = $('#scK1'), k2 = $('#scK2'), svg = root.querySelector('svg'), g = fx2(svg), ns = 'http://www.w3.org/2000/svg';
    // bell swings + notes fly up
    tl.call(() => A('b-schoolbell'), null, .05).to(bell, { rotation: 18, duration: .14, yoyo: true, repeat: 11, ease: 'sine.inOut' }, .05).to(flag, { rotation: 8, scaleX: .94, duration: .25, yoyo: true, repeat: 11, ease: 'sine.inOut' }, 0);
    for (let i = 0; i < 3; i++) { const n = document.createElementNS(ns, 'path'); n.setAttribute('d', 'M0 0L0 -14M0 -14Q7 -12 7 -7M0 0C-5 2 -7 7 -2 7C3 7 3 2 0 0Z'); n.setAttribute('fill', '#ff8a3d'); n.setAttribute('stroke', '#ff8a3d'); n.setAttribute('stroke-width', 2); n.setAttribute('opacity', 0); n.setAttribute('transform', `translate(${96 + i * 20} 40)`); g.appendChild(n); const t = .3 + i * .35; tl.set(n, { opacity: 1 }, t).to(n, { y: -26, x: (i - 1) * 14, duration: .8 }, t).to(n, { opacity: 0, duration: .2 }, t + .6); }
    // door opens (the door swings: scaleX toward its hinge), kids pop out and hop one after another
    tl.call(() => A('de-door-open'), null, 1.5).to(door, { scaleX: .12, transformOrigin: '0% 50%', duration: .45, ease: 'power2.inOut' }, 1.5);
    [[k1, 1.9, -36], [k2, 2.15, 34]].forEach(([k, t, dx]) => tl.set(k, { opacity: 1 }, t).fromTo(k, { y: 0, x: 0 }, { x: dx, y: 28, duration: .45, ease: 'power1.out', immediateRender: false }, t).to(k, { y: 18, duration: .15, yoyo: true, repeat: 3 }, t + .45).call(() => A('boing'), null, t + .45));
    tl.call(() => A('de-kid-cheer'), null, 2.7); sparkles(root, tl, 2.8, 115, 120, 6, '#ffd23f', 66); return tl; }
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
W.hearts = PL(W.heart, 3);
W.eagles = PL(W.eagle, 3);
W.gazelles = PL(W.gazelle, 3);
return W;})());
