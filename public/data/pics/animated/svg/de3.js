/* ANIMATED PICTURES, German batch 3 (Sonnet's own drawings, approved by Ahmed 2026-12-09): phone, sun, water, clown, boy, father. Source: /mnt/project-files/de-motion/sonnet/src/sonnet4.js */
window.ANIM_SVG=Object.assign(window.ANIM_SVG||{},(function(){
const W = {};
const f1 = n => Math.round(n * 10) / 10;
const part = (id, px, py, inner) => `<g id="${id}" class="pt" transform="translate(${px} ${py})"><g transform="translate(${-px} ${-py})">${inner}</g></g>`;
const pv = (root, ids) => ids.forEach(id => { const el = root.querySelector('#' + id), bb = el.getBBox(); gsap.set(el, { transformOrigin: (-bb.x) + 'px ' + (-bb.y) + 'px' }); });
const fx2 = s => s.querySelector('.fx') || (() => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'fx'); s.appendChild(g); return g; })();
function hearts(root, tl, t, x, y, n = 3, col = '#ff4f7b') { // little hearts float up (yum)
  const s = root.querySelector('svg'); const g = s.querySelector('.fx') || (() => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'fx'); s.appendChild(g); return g; })();
  for (let i = 0; i < n; i++) { const h = document.createElementNS('http://www.w3.org/2000/svg', 'path'); h.setAttribute('d', 'M0 4C-9 -3 -5 -10 0 -5C5 -10 9 -3 0 4Z'); h.setAttribute('fill', col); h.setAttribute('opacity', 0); h.setAttribute('transform', `translate(${x + (i - (n - 1) / 2) * 16} ${y})`); g.appendChild(h);
    tl.set(h, { opacity: 1, scale: 0, svgOrigin: `${x + (i - (n - 1) / 2) * 16} ${y}` }, t + i * .12).to(h, { scale: 1.1, y: -26 - i * 4, duration: .5, ease: 'back.out(2)' }, t + i * .12).to(h, { opacity: 0, y: -44 - i * 4, duration: .35 }, t + i * .12 + .5); }
}
function waves(root, tl, t, x, y, dir = 1, col = '#7f8da3', sz = 1, n = 3) {
  const g = fx2(root.querySelector('svg'));
  for (let i = 0; i < n; i++) { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', 'M0 -10Q8 0 0 10'); p.setAttribute('fill', 'none'); p.setAttribute('stroke', col); p.setAttribute('stroke-width', 3); p.setAttribute('stroke-linecap', 'round'); p.setAttribute('opacity', 0);
    p.setAttribute('transform', `translate(${x + dir * i * 10 * sz} ${y}) scale(${dir * sz} ${sz})`); g.appendChild(p);
    tl.set(p, { opacity: 1 }, t + i * .09).to(p, { x: '+=' + dir * 16 * sz, opacity: 0, duration: .5, ease: 'power1.out' }, t + i * .09); }
}
const SKIN = '#ffd2ab';
// the boy (200 x 220 units); p = id prefix so he can be used twice. Parts: head (+eyes/mouth states), right arm (waves), left arm
function boyG(p) {
  return `<ellipse cx="100" cy="208" rx="46" ry="6" fill="#000" opacity=".12"/>
  <rect x="84" y="158" width="13" height="42" rx="6" fill="${SKIN}"/><rect x="104" y="158" width="13" height="42" rx="6" fill="${SKIN}"/><rect x="83" y="184" width="15" height="13" rx="4" fill="#fff"/><rect x="103" y="184" width="15" height="13" rx="4" fill="#fff"/><ellipse cx="89" cy="203" rx="12" ry="6.5" fill="#e23b3b"/><ellipse cx="111" cy="203" rx="12" ry="6.5" fill="#e23b3b"/>
  <path d="M78 148H122L125 176H104L100 166L96 176H75Z" fill="#3b5bb5"/><rect x="76" y="102" width="48" height="52" rx="15" fill="#f25555"/><path d="M77 122H123M77 136H123" stroke="#fff" stroke-width="5" opacity=".9"/>
  ${part(p + 'ArmL', 124, 114, '<path d="M124 112C137 114 143 130 141 150" stroke="#f25555" stroke-width="13" stroke-linecap="round" fill="none"/><circle cx="141" cy="155" r="7.5" fill="' + SKIN + '"/>')}
  ${part(p + 'Head', 100, 98, `<rect x="92" y="90" width="16" height="14" fill="${SKIN}"/><circle cx="68" cy="68" r="6.5" fill="${SKIN}"/><circle cx="132" cy="68" r="6.5" fill="${SKIN}"/><circle cx="100" cy="66" r="33" fill="${SKIN}"/>
    <path d="M67 60C64 26 136 26 133 60C125 46 110 42 100 47C90 42 75 46 67 60Z" fill="#4a2b17"/>
    <g id="${p}EyO"><ellipse cx="87" cy="70" rx="3.8" ry="4.8" fill="#2a1d18"/><ellipse cx="113" cy="70" rx="3.8" ry="4.8" fill="#2a1d18"/><circle cx="88.4" cy="68.2" r="1.4" fill="#fff"/><circle cx="114.4" cy="68.2" r="1.4" fill="#fff"/></g>
    <g id="${p}EyC" opacity="0" stroke="#2a1d18" stroke-width="3" fill="none" stroke-linecap="round"><path d="M81 72Q87 63 93 72"/><path d="M107 72Q113 63 119 72"/></g>
    <path d="M80 60Q87 56 94 60M106 60Q113 56 120 60" stroke="#4a2b17" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M99 74Q96 80 101 81" stroke="#e0a77c" stroke-width="2" fill="none" stroke-linecap="round"/><ellipse cx="78" cy="82" rx="6.5" ry="4.2" fill="#ff8a8a" opacity=".55"/><ellipse cx="122" cy="82" rx="6.5" ry="4.2" fill="#ff8a8a" opacity=".55"/>
    <path id="${p}Sm" d="M88 87Q100 97 112 87" stroke="#7a3a2a" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <g id="${p}Mo" opacity="0"><path d="M85 84Q100 110 115 84Z" fill="#8c1f2b"/><ellipse cx="100" cy="97" rx="8" ry="4.4" fill="#ff8fa0"/><path d="M87 85Q100 91 113 85L112 89Q100 94 88 89Z" fill="#fff"/></g>`)}
  ${part(p + 'ArmR', 76, 114, '<path d="M76 112C63 114 57 130 59 150" stroke="#f25555" stroke-width="13" stroke-linecap="round" fill="none"/><circle cx="59" cy="155" r="7.5" fill="' + SKIN + '"/>')}`;
}
// =====================================================================================================================
// SONNE: rises, rays spin, blinks, then bursts into a big laugh with twinkling stars and a magic chime
W.sun = {
  svg: () => { let rays = ''; for (let i = 0; i < 12; i++) rays += `<path d="M110 20L120 52L100 52Z" fill="${i % 2 ? '#ffb41f' : '#ffd23c'}" transform="rotate(${i * 30} 110 110)"/>`;
    let stars = ''; [[28, 40], [192, 36], [200, 150], [24, 170]].forEach(([x, y], i) => stars += `<path id="suSt${i}" d="M0 -11Q2 -2 11 0Q2 2 0 11Q-2 2 -11 0Q-2 -2 0 -11Z" fill="#fff6a8" stroke="#ffd23c" transform="translate(${x} ${y}) scale(0)"/>`);
    return `<svg viewBox="0 0 220 220" overflow="visible"><defs><radialGradient id="suB" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#fff58a"/><stop offset=".55" stop-color="#ffc41f"/><stop offset="1" stop-color="#ff9a00"/></radialGradient></defs>
    <g id="suAll">${part('suRays', 110, 110, rays)}<circle cx="110" cy="110" r="56" fill="url(#suB)" stroke="#ff9a00" stroke-width="2"/><ellipse cx="88" cy="84" rx="18" ry="10" fill="#fff" opacity=".35" transform="rotate(-30 88 84)"/>
    <g id="suEyO"><ellipse cx="92" cy="102" rx="5.4" ry="7" fill="#4a2a10"/><ellipse cx="128" cy="102" rx="5.4" ry="7" fill="#4a2a10"/><circle cx="93.8" cy="99.4" r="2" fill="#fff"/><circle cx="129.8" cy="99.4" r="2" fill="#fff"/></g><g id="suEyC" opacity="0" stroke="#4a2a10" stroke-width="4" fill="none" stroke-linecap="round"><path d="M84 104Q92 94 100 104"/><path d="M120 104Q128 94 136 104"/></g>
    <ellipse cx="78" cy="120" rx="9" ry="6" fill="#ff7a4a" opacity=".6"/><ellipse cx="142" cy="120" rx="9" ry="6" fill="#ff7a4a" opacity=".6"/><path id="suSm" d="M92 124Q110 144 128 124" stroke="#a8431a" stroke-width="4" fill="none" stroke-linecap="round"/><g id="suMo" opacity="0"><path d="M90 122Q110 160 130 122Z" fill="#8c1f2b"/><ellipse cx="110" cy="142" rx="11" ry="6" fill="#ff8fa0"/></g></g>${stars}</svg>`; },
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['suRays']); const rays = $('#suRays'), all = $('#suAll'), eo = $('#suEyO'), ec = $('#suEyC'), sm = $('#suSm'), mo = $('#suMo');
    gsap.set(all, { svgOrigin: '110 110' });
    tl.fromTo(all, { y: 60, scale: .7 }, { y: 0, scale: 1, duration: .9, ease: 'back.out(1.6)', immediateRender: false }, 0).call(() => A('c-sparkle'), null, .05).to(rays, { rotation: 360, duration: 3.4, ease: 'power1.inOut' }, 0).to(rays, { scale: 1.1, duration: .35, yoyo: true, repeat: 7 }, 0);
    tl.set(eo, { opacity: 0 }, 1.2).set(ec, { opacity: 1 }, 1.2).set(ec, { opacity: 0 }, 1.35).set(eo, { opacity: 1 }, 1.35);
    tl.call(() => A('c-sparkle2'), null, 1.8).set(mo, { opacity: 1 }, 1.8).set(sm, { opacity: 0 }, 1.8).set(eo, { opacity: 0 }, 1.8).set(ec, { opacity: 1 }, 1.8).to(all, { scale: 1.08, duration: .15, ease: 'back.out(3)' }, 1.8).to(all, { rotation: 3, duration: .1, yoyo: true, repeat: 9 }, 1.95);
    for (let i = 0; i < 4; i++) tl.to('#suSt' + i, { scale: 1.2, rotation: 90, duration: .25, ease: 'back.out(2)', svgOrigin: undefined }, 1.8 + i * .12).to('#suSt' + i, { scale: 0, duration: .25 }, 2.5 + i * .1);
    tl.to(all, { scale: 1, rotation: 0, duration: .3 }, 3.2).set(mo, { opacity: 0 }, 3.3).set(sm, { opacity: 1 }, 3.3).set(ec, { opacity: 0 }, 3.3).set(eo, { opacity: 1 }, 3.3); return tl; }
};
// =====================================================================================================================
// TELEFON: rings (whole phone vibrates in time with each ring, ring arcs on both sides), then the handset is lifted and a "Hallo!" bubble pops up
W.phone = {
  svg: () => { let holes = ''; for (let i = 0; i < 9; i++) { const a = (i * 36 - 90) * Math.PI / 180; holes += `<circle cx="${f1(110 + 18 * Math.cos(a))}" cy="${f1(152 + 18 * Math.sin(a))}" r="4.4" fill="#e9dcc3" stroke="#b8a888"/>`; }
    return `<svg viewBox="0 0 220 200" overflow="visible"><defs><linearGradient id="phR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0505c"/><stop offset="1" stop-color="#b3202c"/></linearGradient><linearGradient id="phK" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a4a58"/><stop offset="1" stop-color="#1f1f28"/></linearGradient></defs>
    <ellipse cx="110" cy="184" rx="86" ry="7" fill="#000" opacity=".12"/><g id="phAll"><path d="M26 176Q26 126 58 116L162 116Q194 126 194 176Q194 184 186 184L34 184Q26 184 26 176Z" fill="url(#phR)" stroke="#8c1620" stroke-width="2"/><path d="M40 134Q60 124 90 124" stroke="#fff" stroke-width="4" opacity=".35" fill="none" stroke-linecap="round"/>
    <circle cx="110" cy="152" r="31" fill="#f6ecd8" stroke="#b8a888" stroke-width="2"/>${holes}<circle cx="110" cy="152" r="7" fill="#d6c6a6"/><rect x="76" y="108" width="12" height="12" rx="3" fill="#8c1620"/><rect x="132" y="108" width="12" height="12" rx="3" fill="#8c1620"/>
    ${part('phHand', 110, 100, '<path d="M30 92Q30 70 52 70L168 70Q190 70 190 92L190 102Q190 112 180 112L168 112Q158 112 158 102L158 94L62 94L62 102Q62 112 52 112L40 112Q30 112 30 102Z" fill="url(#phK)" stroke="#111" stroke-width="1.6"/><path d="M50 78L170 78" stroke="#fff" stroke-width="3" opacity=".3" stroke-linecap="round"/><circle cx="44" cy="102" r="3" fill="#777"/><circle cx="176" cy="102" r="3" fill="#777"/>')}</g>
    <g id="phBub" opacity="0"><path d="M60 10H160Q172 10 172 22V44Q172 56 160 56H112L96 72L98 56H60Q48 56 48 44V22Q48 10 60 10Z" fill="#fff" stroke="#3a3a48" stroke-width="2.4"/><text x="110" y="42" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="22" textLength="86" lengthAdjust="spacingAndGlyphs" fill="#e63946">Hallo!</text></g></svg>`; },
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['phHand']); const all = $('#phAll'), hd = $('#phHand'), bub = $('#phBub'); gsap.set(all, { svgOrigin: '110 184' });
    // one ring burst = sound 0 .. 1.2 s; the phone shakes during the whole burst, quiet pause, second burst
    [0, 1.5].forEach(t => { tl.call(() => A('c-ring'), null, t).to(all, { rotation: 2.6, duration: .045, yoyo: true, repeat: 25, ease: 'none' }, t).to(hd, { rotation: -2.5, y: '-=1.5', duration: .045, yoyo: true, repeat: 25 }, t).to(all, { rotation: 0, duration: .05 }, t + 1.2).to(hd, { rotation: 0, y: 0, duration: .05 }, t + 1.2); waves(root, tl, t + .02, 22, 96, -1, '#e63946', 1.1); waves(root, tl, t + .02, 198, 96, 1, '#e63946', 1.1); waves(root, tl, t + .6, 22, 96, -1, '#e63946', 1.1); waves(root, tl, t + .6, 198, 96, 1, '#e63946', 1.1); });
    tl.to(hd, { y: -26, rotation: -8, duration: .45, ease: 'back.out(1.6)' }, 3.0).call(() => A('c-boing'), null, 3.0).set(bub, { opacity: 1 }, 3.3).fromTo(bub, { scale: 0, svgOrigin: '100 72' }, { scale: 1, svgOrigin: '100 72', duration: .3, ease: 'back.out(2.5)' }, 3.3)
      .to(bub, { opacity: 0, duration: .25 }, 4.5).to(hd, { y: 0, rotation: 0, duration: .45, ease: 'power2.inOut' }, 4.4); return tl; }
};
// =====================================================================================================================
// WASSER: the tap handle turns, a stream of water pours into the glass and the water level rises with bubbles; the tap turns off and a last drop falls
W.water = {
  svg: () => `<svg viewBox="0 0 220 230" overflow="visible"><defs><linearGradient id="waP" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8eef4"/><stop offset=".5" stop-color="#b9c6d4"/><stop offset="1" stop-color="#8d9db0"/></linearGradient><linearGradient id="waW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5ec8ff"/><stop offset="1" stop-color="#1f7cc4"/></linearGradient><clipPath id="waC"><path d="M80 122H144L136 198Q135 204 129 204H95Q89 204 88 198Z"/></clipPath></defs>
  <ellipse cx="112" cy="214" rx="50" ry="6" fill="#000" opacity=".12"/>
  <rect x="0" y="28" width="116" height="26" rx="9" fill="url(#waP)" stroke="#7d8da0" stroke-width="2"/><rect x="98" y="40" width="30" height="40" rx="8" fill="url(#waP)" stroke="#7d8da0" stroke-width="2"/><ellipse cx="113" cy="82" rx="18" ry="6" fill="#7d8da0"/>
  ${part('waHan', 58, 28, '<rect x="54" y="12" width="8" height="18" fill="#9aa8b8"/><path d="M34 10Q58 -8 82 10Q58 20 34 10Z" fill="#e63946" stroke="#a81c28" stroke-width="2"/>')}
  <rect id="waStr" x="107" y="86" width="12" height="124" fill="#6ccaff" opacity="0"/>
  <path d="M78 120H146L138 198Q137 206 129 206H95Q87 206 86 198Z" fill="#e8f6ff" opacity=".35" stroke="#9fc9e4" stroke-width="3"/>
  <g clip-path="url(#waC)"><g id="waLv"><rect x="70" y="206" width="90" height="100" fill="url(#waW)"/><ellipse cx="112" cy="206" rx="40" ry="4" fill="#9ae0ff"/><g id="waBub" fill="#fff" fill-opacity=".5" stroke="#cfeeff"><circle cx="98" cy="220" r="3"/><circle cx="116" cy="230" r="2.4"/><circle cx="126" cy="224" r="3.2"/></g></g></g>
  <path d="M86 128L92 196" stroke="#fff" stroke-width="3.4" opacity=".7" stroke-linecap="round"/><g id="waDr"></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['waHan']); const han = $('#waHan'), str = $('#waStr'), lv = $('#waLv'), bub = [...$('#waBub').children], dr = $('#waDr'); gsap.set(str, { opacity: 0, scaleY: 0, svgOrigin: '113 86' });
    // handle turns and the stream starts at the same moment as the water sound
    tl.to(han, { rotation: 40, duration: .25, ease: 'power2.out' }, 0).call(() => A('c-water'), null, .15).set(str, { opacity: .85 }, .15).to(str, { scaleY: 1, duration: .3, ease: 'power1.in' }, .15).to(lv, { y: -76, duration: 2.6, ease: 'sine.inOut' }, .45);
    bub.forEach((b, i) => tl.fromTo(b, { y: 0, opacity: 1 }, { y: -34 - i * 8, opacity: 0, duration: .8, repeat: 2, delay: 0, ease: 'sine.out' }, .8 + i * .3));
    // splashing drops where the stream hits the rising surface
    for (let i = 0; i < 10; i++) { const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('r', 2.4); c.setAttribute('fill', '#8fdcff'); c.setAttribute('cx', 112 + (i % 2 ? 7 : -7)); c.setAttribute('cy', 206); c.setAttribute('opacity', 0); lv.appendChild(c); const t = .6 + i * .22; tl.set(c, { opacity: 1 }, t).to(c, { x: (i % 2 ? 1 : -1) * (10 + i % 3 * 4), y: -22, duration: .15, ease: 'power2.out' }, t).to(c, { y: 2, opacity: 0, duration: .18, ease: 'power2.in' }, t + .15); }
    // tap off: stream shrinks away from the tap, last drop falls, glass sparkles
    tl.to(han, { rotation: 0, duration: .25 }, 3.05).to(str, { scaleY: 0, svgOrigin: '113 210', duration: .35, ease: 'power2.in' }, 3.05).set(str, { opacity: 0 }, 3.45);
    const dp = document.createElementNS('http://www.w3.org/2000/svg', 'path'); dp.setAttribute('d', 'M0 -8C6 0 6 6 0 6C-6 6 -6 0 0 -8Z'); dp.setAttribute('fill', '#6ccaff'); dp.setAttribute('opacity', 0); dp.setAttribute('transform', 'translate(113 86)'); dr.appendChild(dp);
    tl.set(dp, { opacity: 1 }, 3.5).to(dp, { y: '+=52', duration: .35, ease: 'power2.in' }, 3.5).set(dp, { opacity: 0 }, 3.85).call(() => A('c-drop'), null, 3.85).call(() => A('c-sparkle2'), null, 4.0); hearts(root, tl, 4.0, 112, 100, 3, '#ffd23c'); return tl; }
};
// =====================================================================================================================
// CLOWN: squeezes his red nose (it squishes and honks, eyes go cross-eyed), then juggles three balls and finishes with a toot and a bow
W.clown = {
  svg: () => { let wig = ''; const cols = ['#ff6b3d', '#ff9a3d', '#ffd23c', '#ff6b8a', '#ff6b3d', '#ff9a3d', '#ffd23c', '#ff6b8a', '#ff6b3d', '#ff9a3d']; for (let i = 0; i < 10; i++) { const a = (200 + i * 15.5) * Math.PI / 180; wig += `<circle cx="${f1(110 + 48 * Math.cos(a))}" cy="${f1(84 + 46 * Math.sin(a))}" r="17" fill="${cols[i]}"/>`; }
    let dots = ''; [[70, 190, '#ffd23c'], [100, 214, '#ff8fb8'], [140, 196, '#8fe0ff'], [158, 222, '#ffd23c'], [84, 168, '#8fe0ff'], [128, 226, '#ff8fb8'], [58, 224, '#ffd23c']].forEach(([x, y, c]) => dots += `<circle cx="${x}" cy="${y}" r="5" fill="${c}"/>`);
    return `<svg viewBox="0 0 220 240" overflow="visible"><defs><linearGradient id="cwS" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8c5cf0"/><stop offset="1" stop-color="#5a32c4"/></linearGradient><radialGradient id="cwF" cx=".5" cy=".42" r=".6"><stop offset=".7" stop-color="#fff"/><stop offset="1" stop-color="#ece6f6"/></radialGradient><radialGradient id="cwN" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ff8a8a"/><stop offset="1" stop-color="#d8202e"/></radialGradient></defs>
    <ellipse cx="110" cy="236" rx="64" ry="4" fill="#000" opacity=".12"/><g id="cwAll"><path d="M50 238Q48 160 82 148L138 148Q172 160 170 238Z" fill="url(#cwS)" stroke="#43229a" stroke-width="2"/>${dots}
    <g id="cwWig">${wig}</g><circle cx="76" cy="92" r="8" fill="#fff"/><circle cx="144" cy="92" r="8" fill="#fff"/><circle cx="110" cy="92" r="40" fill="url(#cwF)" stroke="#e8e0f0" stroke-width="2"/><path d="M86 52L96 40L106 54Z" fill="#3a7bff" opacity="0"/>
    <path d="M79 86Q92 70 105 86" stroke="#d8202e" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M115 86Q128 70 141 86" stroke="#d8202e" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M76 82l3 -9l4 8l9 -2l-6 7l5 7l-9 -3l-5 7l0 -9l-8 -4z" fill="#3a7bff" transform="translate(-2 -6) scale(.8)"/>
    <ellipse cx="94" cy="92" rx="10" ry="12" fill="#fff" stroke="#3a2a22" stroke-width="1.8"/><ellipse cx="126" cy="92" rx="10" ry="12" fill="#fff" stroke="#3a2a22" stroke-width="1.8"/><circle id="cwPL" cx="95" cy="94" r="5.6" fill="#2a1d18"/><circle id="cwPR" cx="125" cy="94" r="5.6" fill="#2a1d18"/><circle cx="97" cy="91.5" r="1.9" fill="#fff"/><circle cx="127" cy="91.5" r="1.9" fill="#fff"/><path d="M84 86Q94 78 104 86M116 86Q126 78 136 86" stroke="#3a2a22" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M84.5 100L82 103M88 103L86.5 106.5M135.5 100L138 103M132 103L133.5 106.5" stroke="#3a2a22" stroke-width="1.4" stroke-linecap="round"/>
    <ellipse cx="78" cy="112" rx="9" ry="6" fill="#ff8aa0" opacity=".7"/><ellipse cx="142" cy="112" rx="9" ry="6" fill="#ff8aa0" opacity=".7"/>
    <path d="M76 114Q110 156 144 114Q110 130 76 114Z" fill="#d8202e" stroke="#a81c28" stroke-width="2"/><path d="M88 119Q110 130 132 119Q110 138 88 119Z" fill="#fff"/><path d="M74 112Q72 118 78 121M146 112Q148 118 142 121" stroke="#a81c28" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    ${part('cwNose', 110, 104, '<circle cx="110" cy="104" r="12" fill="url(#cwN)"/><ellipse cx="106" cy="99" rx="4" ry="3" fill="#fff" opacity=".7"/>')}
    <path d="M92 150Q110 166 128 150L134 168Q110 176 86 168Z" fill="#e63946" stroke="#a81c28" stroke-width="1.6"/><circle cx="110" cy="158" r="7" fill="#3a7bff"/>
    <line id="cwArmL" x1="82" y1="160" x2="52" y2="190" stroke="#7a4de8" stroke-width="15" stroke-linecap="round"/><line id="cwArmR" x1="138" y1="160" x2="168" y2="190" stroke="#7a4de8" stroke-width="15" stroke-linecap="round"/>
    <circle id="cwHL" cx="52" cy="192" r="10" fill="#fff" stroke="#c8c0d8" stroke-width="2"/><circle id="cwHR" cx="168" cy="192" r="10" fill="#fff" stroke="#c8c0d8" stroke-width="2"/>
    <circle class="cwB" cx="${f1(110 + 66 * Math.cos(Math.PI * 200 / 180))}" cy="${f1(130 - 60 * Math.sin(Math.PI * 200 / 180))}" r="12" fill="#e63946" stroke="#9c1a24" stroke-width="2"/><circle class="cwB" cx="${f1(110 + 66 * Math.cos(Math.PI * 340 / 180))}" cy="${f1(130 - 60 * Math.sin(Math.PI * 340 / 180))}" r="12" fill="#3a8bff" stroke="#1f56a8" stroke-width="2"/><circle class="cwB" cx="110" cy="190" r="12" fill="#ffd23c" stroke="#b8920a" stroke-width="2"/></g></svg>`; },
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['cwNose']); const nose = $('#cwNose'), all = $('#cwAll'), wig = $('#cwWig'), pl = $('#cwPL'), pr = $('#cwPR'), hr = $('#cwHR'), hl = $('#cwHL'), aR = $('#cwArmR'), aL = $('#cwArmL'), balls = [...root.querySelectorAll('.cwB')];
    const arm = (a, h, sx, sy) => { a.setAttribute('x2', h.cx.baseVal.value + h._x); a.setAttribute('y2', h.cy.baseVal.value + h._y); };
    hr._x = 0; hr._y = 0; hl._x = 0; hl._y = 0; const upd = () => { const x = +gsap.getProperty(hr, 'x'), y = +gsap.getProperty(hr, 'y'), x2 = +gsap.getProperty(hl, 'x'), y2 = +gsap.getProperty(hl, 'y'); aR.setAttribute('x2', 168 + x); aR.setAttribute('y2', 190 + y); aL.setAttribute('x2', 52 + x2); aL.setAttribute('y2', 190 + y2); };
    gsap.set(balls, { transformOrigin: 'center' });
    // 1) glove squeezes the nose; honk starts exactly when it is squeezed
    tl.to(hr, { x: -46, y: -80, duration: .4, ease: 'power2.out', onUpdate: upd }, 0).to(pl, { x: 5, duration: .2 }, .25).to(pr, { x: -5, duration: .2 }, .25)
      .call(() => A('c-nose'), null, .4).to(nose, { scaleX: 1.35, scaleY: .55, duration: .08, ease: 'power2.in' }, .4).to(nose, { scaleX: 1, scaleY: 1, duration: .3, ease: 'elastic.out(1,.4)' }, .5).to(wig, { scale: 1.07, svgOrigin: '110 90', duration: .1, yoyo: true, repeat: 1 }, .4)
      .to(hr, { x: 0, y: 0, duration: .4, ease: 'power2.inOut', onUpdate: upd }, .75).to([pl, pr], { x: 0, duration: .2 }, .8);
    // 2) juggling: three balls travel round an oval, gloves flick up in time
    const R = 66, RY = 60, C = [110, 130]; const th = { v: 0 }; const place = () => balls.forEach((b, i) => { const a = (th.v + [200, 340, 270][i]) * Math.PI / 180; gsap.set(b, { x: C[0] + R * Math.cos(a) - [C[0] + R * Math.cos(Math.PI * 200 / 180), C[0] + R * Math.cos(Math.PI * 340 / 180), 110][i], y: C[1] - RY * Math.sin(a) - [C[1] - RY * Math.sin(Math.PI * 200 / 180), C[1] - RY * Math.sin(Math.PI * 340 / 180), 190][i] }); });
    tl.call(() => A('c-boing'), null, 1.3).to(th, { v: 1080, duration: 3.2, ease: 'none', onUpdate: place }, 1.3).to(hr, { y: -8, duration: .26, yoyo: true, repeat: 11, onUpdate: upd }, 1.3).to(hl, { y: -8, duration: .26, yoyo: true, repeat: 11, delay: .13, onUpdate: upd }, 1.3)
      .to(all, { rotation: 1.5, svgOrigin: '110 236', duration: .3, yoyo: true, repeat: 9, ease: 'sine.inOut' }, 1.3);
    // 3) finish: toot + bow
    tl.call(() => A('c-horn'), null, 4.7).to(nose, { scale: 1.3, duration: .1, yoyo: true, repeat: 1 }, 4.7).to(all, { rotation: 8, svgOrigin: '110 236', duration: .35, ease: 'power2.inOut' }, 4.9).to(all, { rotation: 0, duration: .35 }, 5.5); hearts(root, tl, 4.8, 110, 40, 3, '#ffd23c'); return tl; }
};
W.boy = {
  svg: () => `<svg viewBox="0 0 200 220" overflow="visible"><g id="boAll">${boyG('bo')}</g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['boArmR', 'boArmL', 'boHead']); const arm = $('#boArmR'), head = $('#boHead'), mo = $('#boMo'), sm = $('#boSm'), eo = $('#boEyO'), ec = $('#boEyC'), all = $('#boAll');
    // laughing starts the instant the first giggle sound starts
    tl.call(() => A('c-laugh'), null, 0).set(mo, { opacity: 1 }, 0).set(sm, { opacity: 0 }, 0).set(ec, { opacity: 1 }, 0).set(eo, { opacity: 0 }, 0).to(head, { rotation: -4, duration: .1, yoyo: true, repeat: 7, ease: 'sine.inOut' }, 0).to(all, { scaleY: .985, svgOrigin: '100 205', duration: .1, yoyo: true, repeat: 7 }, 0);
    tl.to(arm, { rotation: 128, duration: .35, ease: 'back.out(1.5)' }, 0).to(arm, { rotation: 150, duration: .22, yoyo: true, repeat: 9, ease: 'sine.inOut' }, .35)
      .to(head, { rotation: 4, duration: .1, yoyo: true, repeat: 7, ease: 'sine.inOut' }, 1.0)
      .set(mo, { opacity: 0 }, 2.2).set(sm, { opacity: 1 }, 2.2).set(ec, { opacity: 0 }, 2.2).set(eo, { opacity: 1 }, 2.2).to(arm, { rotation: 0, duration: .4, ease: 'power2.inOut' }, 2.3).to(head, { rotation: 0, duration: .2 }, 2.2); return tl; }
};
// =====================================================================================================================
// VATER: bends down to the boy, kisses his head (kiss sound exactly on touch), a big heart rises and the boy giggles
W.father = {
  svg: () => `<svg viewBox="0 0 260 230" overflow="visible"><defs><linearGradient id="faS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#46b574"/><stop offset="1" stop-color="#2f8f58"/></linearGradient></defs><ellipse cx="90" cy="210" rx="44" ry="6" fill="#000" opacity=".12"/>
  <g id="faDad"><rect x="72" y="150" width="14" height="52" rx="6" fill="#33405f"/><rect x="94" y="150" width="14" height="52" rx="6" fill="#33405f"/><ellipse cx="78" cy="205" rx="13" ry="7" fill="#2a2a33"/><ellipse cx="102" cy="205" rx="13" ry="7" fill="#2a2a33"/><rect x="68" y="136" width="44" height="26" rx="6" fill="#3d4b70"/>
  ${part('faTop', 90, 146, `<path d="M112 100C128 104 136 124 138 142" stroke="url(#faS)" stroke-width="15" stroke-linecap="round" fill="none"/><circle cx="139" cy="148" r="8" fill="${SKIN}"/><rect x="64" y="94" width="52" height="58" rx="16" fill="url(#faS)"/><path d="M90 96L90 152" stroke="#2a7a4a" stroke-width="2"/><path d="M84 96L90 106L96 96Z" fill="#fff"/>
    <path d="M66 100C54 104 48 124 50 142" stroke="url(#faS)" stroke-width="15" stroke-linecap="round" fill="none"/><circle cx="50" cy="148" r="8" fill="${SKIN}"/>
    ${part('faHead', 90, 98, `<rect x="82" y="86" width="16" height="14" fill="${SKIN}"/><circle cx="64" cy="62" r="6" fill="${SKIN}"/><circle cx="116" cy="62" r="6" fill="${SKIN}"/><circle cx="90" cy="60" r="28" fill="${SKIN}"/><path d="M62 56C60 28 120 28 118 56C112 44 100 40 90 44C80 40 68 44 62 56Z" fill="#3a2414"/>
      <g id="faEyO"><ellipse cx="79" cy="62" rx="3.4" ry="4.4" fill="#2a1d18"/><ellipse cx="101" cy="62" rx="3.4" ry="4.4" fill="#2a1d18"/><circle cx="80.2" cy="60.4" r="1.2" fill="#fff"/><circle cx="102.2" cy="60.4" r="1.2" fill="#fff"/></g>
      <g id="faEyC" opacity="0" stroke="#2a1d18" stroke-width="2.8" fill="none" stroke-linecap="round"><path d="M74 64Q79 57 84 64"/><path d="M96 64Q101 57 106 64"/></g>
      <path d="M71 54Q78 46 86 49M94 49Q102 46 109 54" stroke="#3a2414" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M89 66Q86 73 91 73" stroke="#d9996f" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M80 77Q85 72 90 75Q95 72 100 77Q95 79.5 90 77.5Q85 79.5 80 77Z" fill="#3a2414"/>
      <path id="faSm" d="M77 82Q90 94 103 82" stroke="#7a3a2a" stroke-width="2.4" fill="none" stroke-linecap="round"/><g id="faLips" opacity="0"><path d="M84 81Q90 76 96 81Q90 90 84 81Z" fill="#e6455a"/></g><ellipse cx="72" cy="74" rx="5.5" ry="3.6" fill="#ff8a8a" opacity=".5"/><ellipse cx="108" cy="74" rx="5.5" ry="3.6" fill="#ff8a8a" opacity=".5"/>`)}`)}</g>
  <g id="faBoy" transform="translate(112 92) scale(.6)">${boyG('fb')}</g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['faTop', 'faHead', 'fbArmL', 'fbArmR', 'fbHead']); const top = $('#faTop'), hd = $('#faHead'), sm = $('#faSm'), lips = $('#faLips'), bh = $('#fbHead'), bmo = $('#fbMo'), bsm = $('#fbSm'), bec = $('#fbEyC'), beo = $('#fbEyO'), eo = $('#faEyO'), ec = $('#faEyC');
    // father leans over (head follows), eyes close, lips pucker; boy lifts his face; touch at 0.9 s
    tl.to(top, { rotation: 62, y: '+=6', duration: .8, ease: 'power2.inOut' }, 0).to(hd, { rotation: 8, duration: .8 }, 0).set(sm, { opacity: 0 }, .5).set(lips, { opacity: 1 }, .5).set(eo, { opacity: 0 }, .6).set(ec, { opacity: 1 }, .6).to(bh, { rotation: 10, duration: .6 }, .2);
    tl.call(() => A('c-kiss'), null, .85); hearts(root, tl, .85, 160, 96, 3, '#ff3d6e'); tl.to(top, { rotation: 58, duration: .12, yoyo: true, repeat: 1 }, .85)
      .set(bmo, { opacity: 1 }, 1.0).set(bsm, { opacity: 0 }, 1.0).set(bec, { opacity: 1 }, 1.0).set(beo, { opacity: 0 }, 1.0).call(() => A('c-laugh'), null, 1.0).to(bh, { rotation: 4, duration: .1, yoyo: true, repeat: 7 }, 1.0)
      .to(top, { rotation: 0, y: '-=6', duration: .7, ease: 'power2.inOut' }, 2.0).to(hd, { rotation: 0, duration: .5 }, 2.0).set(lips, { opacity: 0 }, 2.0).set(sm, { opacity: 1 }, 2.0).set(eo, { opacity: 1 }, 2.4).set(ec, { opacity: 0 }, 2.4)
      .set(bmo, { opacity: 0 }, 2.3).set(bsm, { opacity: 1 }, 2.3).set(bec, { opacity: 0 }, 2.3).set(beo, { opacity: 1 }, 2.3).to(bh, { rotation: 0, duration: .3 }, 2.3); return tl; }
};
// =====================================================================================================================
// NASE: the flower rises to the nose, the nostrils flare, a deep sniff (sound with the nostrils), eyes close in joy and scent swirls into the nose
return W;})());
