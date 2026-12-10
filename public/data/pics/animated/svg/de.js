/* ANIMATED PICTURES, German batch 1+2 (Sonnet own drawings, approved by Ahmed 2026-12-09; cake/chocolate use the Opus drawings, cheese/dolphin use the old Fluent motion). W[id]={svg(),build(root,A)}; played by js/wordmotion.js (wmSvgRun). */
window.ANIM_SVG=Object.assign(window.ANIM_SVG||{},(function(){
// Sonnet batch 1 (German words): every picture drawn as SVG from parts, every motion built on its own parts with GSAP.
// W[id] = {svg: string (viewBox in units), build(root, A) -> gsap timeline (paused)}. A(name) plays /sfx/<name>.mp3.
const W = {};
const pt = (cx, cy, r, deg) => { const a = (deg - 90) * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
const f1 = n => Math.round(n * 10) / 10;
// shared knife (blade points down, origin = top of blade, handle above). serrated=true adds teeth
function knife(id, serrated) {
  let teeth = ''; if (serrated) { for (let y = 4; y < 56; y += 6) teeth += `L7 ${y} L11 ${y + 3} `; }
  return `<g id="${id}"><defs><linearGradient id="${id}g" x1="0" x2="1"><stop offset="0" stop-color="#f5f7fa"/><stop offset=".5" stop-color="#c3cad3"/><stop offset="1" stop-color="#8b94a0"/></linearGradient></defs>
  <path d="M-7 0 L7 0 ${teeth} L7 58 L0 78 Q-7 68 -7 58 Z" fill="url(#${id}g)" stroke="#6b7480" stroke-width="1"/>
  <rect x="-8" y="-38" width="16" height="38" rx="5" fill="#7a4a25" stroke="#4d2c12" stroke-width="1"/><circle cx="0" cy="-28" r="2" fill="#d9b98a"/><circle cx="0" cy="-12" r="2" fill="#d9b98a"/></g>`;
}
function bite(mask, list, grow) { // mask circles for one bite: returns [circles]
  return list.map(([x, y, r]) => { const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', 0); c.setAttribute('fill', '#000'); mask.appendChild(c); return c; });
}
function crumbs(root, tl, t, x, y, col, n = 6, spread = 26) { // little pieces fly out and fall
  const s = root.querySelector('svg'); const g = s.querySelector('.fx') || (() => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'fx'); s.appendChild(g); return g; })();
  for (let i = 0; i < n; i++) { const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); const r = 1.6 + (i % 3) * .8; c.setAttribute('r', r); c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('fill', col[i % col.length]); c.setAttribute('opacity', 0); g.appendChild(c);
    const a = -Math.PI / 2 + (i / (n - 1) - .5) * 2.6, d = spread * (.6 + (i % 3) * .3);
    tl.set(c, { opacity: 1 }, t).to(c, { x: Math.cos(a) * d, y: Math.sin(a) * d - 6, duration: .2, ease: 'power2.out' }, t).to(c, { y: '+=' + (d * .9 + 18), opacity: 0, duration: .35, ease: 'power2.in' }, t + .2); }
}
function hearts(root, tl, t, x, y, n = 3, col = '#ff4f7b') { // little hearts float up (yum)
  const s = root.querySelector('svg'); const g = s.querySelector('.fx') || (() => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'fx'); s.appendChild(g); return g; })();
  for (let i = 0; i < n; i++) { const h = document.createElementNS('http://www.w3.org/2000/svg', 'path'); h.setAttribute('d', 'M0 4C-9 -3 -5 -10 0 -5C5 -10 9 -3 0 4Z'); h.setAttribute('fill', col); h.setAttribute('opacity', 0); h.setAttribute('transform', `translate(${x + (i - (n - 1) / 2) * 16} ${y})`); g.appendChild(h);
    tl.set(h, { opacity: 1, scale: 0, svgOrigin: `${x + (i - (n - 1) / 2) * 16} ${y}` }, t + i * .12).to(h, { scale: 1.1, y: -26 - i * 4, duration: .5, ease: 'back.out(2)' }, t + i * .12).to(h, { opacity: 0, y: -44 - i * 4, duration: .35 }, t + i * .12 + .5); }
}
// =====================================================================================================================
// APFEL: four bites with real crunch, a cream rim around each bite mark, the apple squashes while chewing, ends as a core with seeds
W.apple = {
  svg: () => { const BP = 'M100 58C80 42 30 52 30 112C30 160 62 186 84 182C94 180 106 180 116 182C138 186 170 160 170 112C170 52 120 42 100 58Z';
    return `<svg viewBox="0 0 200 200" overflow="visible"><defs>
    <radialGradient id="aR" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ff7a63"/><stop offset=".5" stop-color="#e3282f"/><stop offset="1" stop-color="#a5101c"/></radialGradient>
    <linearGradient id="aF" x1="0" x2="1"><stop offset="0" stop-color="#fffbe6"/><stop offset="1" stop-color="#f7e8b4"/></linearGradient>
    <mask id="aMs" maskUnits="userSpaceOnUse" x="-40" y="-40" width="280" height="280"><rect x="-40" y="-40" width="280" height="280" fill="#fff"/><g id="aMsG"></g></mask>
    <mask id="aMf" maskUnits="userSpaceOnUse" x="-40" y="-40" width="280" height="280"><rect x="-40" y="-40" width="280" height="280" fill="#fff"/><g id="aMfG"></g></mask></defs>
    <ellipse cx="100" cy="190" rx="52" ry="7" fill="#000" opacity=".12"/>
    <g id="aAll"><g id="aCore"><path d="M85 64Q100 58 115 64Q110 98 114 122Q118 150 113 180Q100 186 87 180Q82 150 86 122Q90 98 85 64Z" fill="#f4e7bd" stroke="#cdb678" stroke-width="1.4"/><path d="M92 70Q100 66 108 70" stroke="#cdb678" fill="none"/>
    <g fill="#5a3216"><ellipse cx="94.5" cy="108" rx="3" ry="5.2" transform="rotate(-14 94.5 108)"/><ellipse cx="105.5" cy="108" rx="3" ry="5.2" transform="rotate(14 105.5 108)"/><ellipse cx="94.5" cy="128" rx="2.8" ry="4.8" transform="rotate(-10 94.5 128)"/><ellipse cx="105.5" cy="128" rx="2.8" ry="4.8" transform="rotate(10 105.5 128)"/></g></g>
    <g id="aFlesh" mask="url(#aMf)"><path d="${BP}" fill="url(#aF)"/></g>
    <g id="aSkin" mask="url(#aMs)"><path d="${BP}" fill="url(#aR)"/><ellipse cx="62" cy="86" rx="9" ry="16" fill="#fff" opacity=".33" transform="rotate(24 62 86)"/><ellipse cx="52" cy="112" rx="3" ry="5" fill="#fff" opacity=".28"/></g>
    <g id="aTop"><path d="M100 62C98 50 100 40 106 30" stroke="#6b4423" stroke-width="5.5" stroke-linecap="round" fill="none"/><path d="M106 40C116 24 140 24 148 34C138 48 118 50 106 40Z" fill="#53b53b" stroke="#2f7d23" stroke-width="1.4"/><path d="M108 40C120 36 132 34 144 34" stroke="#2f7d23" stroke-width="1.2" fill="none"/></g></g></svg>`; },
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); const ms = $('#aMsG'), mf = $('#aMfG'), all = $('#aAll'), top = $('#aTop');
    const BITES = [[[174, 84, 15], [182, 105, 16], [180, 127, 16], [172, 148, 14]], [[26, 100, 14], [20, 122, 16], [24, 145, 15], [36, 163, 13]],
      [[152, 66, 24], [150, 104, 30], [148, 142, 30], [142, 172, 22]], [[48, 66, 24], [50, 104, 30], [52, 142, 30], [58, 172, 22]], [[100, 74, 34], [100, 118, 36], [100, 164, 34]]];
    gsap.set(all, { svgOrigin: '100 188' }); const sounds = ['de-bite-crunch', 'de-bite-crunch', 'de-bite-crunch', 'de-bite-crunch', 'de-bite-crunch'];
    BITES.forEach((b, i) => { const t = .35 + i * .95; const last = i === BITES.length - 1, e = last ? 7 : 4, cs = bite(ms, b.map(([x, y, r]) => [x, y, r + e])), cf = bite(mf, b.map(([x, y, r]) => [x, y, last ? r + 7 : r]));
      tl.call(() => A(sounds[i]), null, t); b.forEach(([x, y, r], k) => { tl.to(cs[k], { attr: { r: r + e }, duration: .1, ease: 'power2.out' }, t + k * .05).to(cf[k], { attr: { r: last ? r + 7 : r }, duration: .1, ease: 'power2.out' }, t + k * .05); });
      crumbs(root, tl, t + .1, b[1][0], b[1][1], ['#fff4cf', '#f7e8b4', '#ff6a5c'], 7, 26);
      tl.to(all, { scaleY: .94, scaleX: 1.04, duration: .09, yoyo: true, repeat: 3, ease: 'sine.inOut' }, t + .22).to(top, { rotation: 7, svgOrigin: '100 62', duration: .09, yoyo: true, repeat: 3 }, t + .22); });
    hearts(root, tl, 5.2, 100, 70, 3); tl.call(() => A('de-yum'), null, 5.15);
    return tl; }
};
// =====================================================================================================================
// PIZZA: one slice is pulled out with stretching cheese strings, held up, then bitten from the tip, chewed
W.pizza = {
  svg: () => { const R = 82, CX = 100, CY = 108; const sector = (r, a1, a2) => `M${CX} ${CY} L${pt(CX, CY, r, a1).map(f1)} A${r} ${r} 0 0 1 ${pt(CX, CY, r, a2).map(f1)}Z`;
    const crust = (a1, a2) => `M${pt(CX, CY, R, a1).map(f1)} A${R} ${R} 0 0 1 ${pt(CX, CY, R, a2).map(f1)} L${pt(CX, CY, R - 13, a2).map(f1)} A${R - 13} ${R - 13} 0 0 0 ${pt(CX, CY, R - 13, a1).map(f1)}Z`;
    let sl = ''; for (let k = 0; k < 6; k++) { const a1 = k * 60 - 29.3, a2 = k * 60 + 29.3, c = k * 60; const pp = (r, d) => pt(CX, CY, r, c + d).map(f1); const [px, py] = pp(52, -9), [ox, oy] = pp(30, 11), [bx, by] = pp(64, 13), [qx, qy] = pp(34, -12), [zx, zy] = pp(58, -17);
      sl += `<g class="sl" id="pS${k}"><path d="${crust(a1, a2)}" fill="url(#pC)" stroke="#a8601c" stroke-width="1"/><path d="${sector(R - 13, a1, a2)}" fill="#d63f28"/><path d="${sector(R - 17, a1, a2)}" fill="#ffd45c"/>
      <ellipse cx="${pp(70, 3)[0]}" cy="${pp(70, 3)[1]}" rx="6" ry="3.4" fill="#f1b436" opacity=".8" transform="rotate(${c} ${pp(70, 3)})"/><ellipse cx="${qx}" cy="${qy}" rx="5" ry="3" fill="#f1b436" opacity=".8"/>
      <circle cx="${px}" cy="${py}" r="9" fill="#c0291f" stroke="#8f1b14" stroke-width="1.2"/><circle cx="${px - 2.5}" cy="${py - 2}" r="1.5" fill="#8f1b14"/><circle cx="${px + 3}" cy="${py + 2}" r="1.3" fill="#8f1b14"/><circle cx="${px + 1}" cy="${py - 4}" r="1.1" fill="#8f1b14"/>
      <circle cx="${ox}" cy="${oy}" r="4.6" fill="#2d2d33"/><circle cx="${ox}" cy="${oy}" r="2" fill="#ffd45c"/><path d="M${bx} ${by}q6 -10 12 -2q-4 9 -12 2Z" fill="#46a53a" stroke="#2c7a26" stroke-width=".9"/><circle cx="${zx}" cy="${zy}" r="3.4" fill="#46a53a"/></g>`; }
    return `<svg viewBox="0 -40 200 240" overflow="visible"><defs><linearGradient id="pC" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f0b65a"/><stop offset="1" stop-color="#c47b2c"/></linearGradient>
    <mask id="pM" maskUnits="userSpaceOnUse" x="-80" y="-80" width="360" height="360"><rect x="-80" y="-80" width="360" height="360" fill="#fff"/><g id="pMG"></g></mask></defs>
    <ellipse cx="100" cy="196" rx="62" ry="5" fill="#000" opacity=".1"/><g id="pAll">${sl}</g><g id="pStr"><path class="st" fill="none" stroke="#ffd45c" stroke-linecap="round"/><path class="st" fill="none" stroke="#ffd45c" stroke-linecap="round"/><path class="st" fill="none" stroke="#ffd45c" stroke-linecap="round"/></g></svg>`; },
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); const s0 = $('#pS0'), sts = [...root.querySelectorAll('.st')], ms = $('#pMG');
    s0.setAttribute('mask', 'url(#pM)'); const o = { d: 0, a: 0, o: 1 }; const edge = [[-29.3, 22], [29.3, 22], [0, 0]]; const upd = () => { sts.forEach((p, i) => { const [ad, rr] = edge[i], a = (ad - 90) * Math.PI / 180, x0 = 100 + rr * Math.cos(a) * (rr ? 1 : 0) + 0, y0 = 108 + rr * Math.sin(a) * (rr ? 1 : 0), x1 = x0 + Math.sin(o.d * .12 + i) * 1.5, y1 = y0 - o.d; const sag = Math.max(0, 10 - o.d * .12);
      p.setAttribute('d', `M${f1(x0)} ${f1(y0)} Q${f1((x0 + x1) / 2 + (i - 1) * 3)} ${f1((y0 + y1) / 2 + sag)} ${f1(x1)} ${f1(y1)}`); p.setAttribute('stroke-width', Math.max(1.2, 6 - o.d * .08)); p.setAttribute('opacity', o.o); }); }; upd();
    gsap.set(s0, { svgOrigin: '100 108' });
    tl.to(s0, { rotation: -2, duration: .12, yoyo: true, repeat: 3 }, 0).call(() => A('s-pop'), null, .5)
      .to(o, { d: 52, duration: .75, ease: 'power1.inOut', onUpdate: upd }, .5).to(s0, { y: -52, rotation: -5, duration: .75, ease: 'power1.inOut' }, .5)
      .to(o, { d: 6, o: 0, duration: .22, ease: 'power3.in', onUpdate: upd }, 1.3).to(s0, { y: -56, rotation: 0, duration: .25, ease: 'back.out(3)' }, 1.3);
    const BITES = [[[100, 100, 22], [90, 108, 14], [110, 108, 14]], [[100, 70, 22], [88, 78, 14], [112, 78, 14]], [[100, 38, 26], [84, 46, 14], [116, 46, 14]]];
    BITES.forEach((b, i) => { const t = 1.8 + i * .9; const cs = bite(ms, b); tl.call(() => A(['de-bite-crisp', 'de-bite-crisp', 'de-bite-crisp'][i]), null, t); cs.forEach((c, k) => tl.to(c, { attr: { r: b[k][2] }, duration: .12, ease: 'power2.out' }, t + k * .04));
      crumbs(root, tl, t + .1, 100, 108 + b[0][1] - 108 - 56 + 56 - 0 + 0, ['#ffd45c', '#d63f28', '#e8b060'], 6, 22);
      tl.to(s0, { y: -56 + 3, scaleY: .96, duration: .09, yoyo: true, repeat: 3 }, t + .2); });
    tl.call(() => A('de-yum'), null, 4.6); hearts(root, tl, 4.65, 100, 40, 3);
    return tl; }
};
// =====================================================================================================================
// BROT: a bread knife saws a slice off the warm loaf (steam rises), the slice falls over beside the loaf
W.bread = {
  svg: () => { const face = (cx, op) => `<ellipse cx="${cx}" cy="109" rx="21" ry="45" fill="#f6dfa4" stroke="#bf7424" stroke-width="5"/><ellipse cx="${cx}" cy="109" rx="16" ry="40" fill="#fbebc2"/><g fill="#e3c27a" opacity=".85"><ellipse cx="${cx - 4}" cy="90" rx="2.6" ry="1.6"/><ellipse cx="${cx + 5}" cy="104" rx="3" ry="1.8"/><ellipse cx="${cx - 6}" cy="118" rx="2.4" ry="1.5"/><ellipse cx="${cx + 3}" cy="132" rx="2.8" ry="1.6"/><ellipse cx="${cx + 4}" cy="80" rx="1.8" ry="1.2"/><ellipse cx="${cx - 2}" cy="104" rx="1.6" ry="1"/></g>`;
    return `<svg viewBox="0 0 250 200" overflow="visible"><defs><linearGradient id="bC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3a248"/><stop offset=".55" stop-color="#c9772a"/><stop offset="1" stop-color="#a65a1c"/></linearGradient></defs>
    <ellipse cx="94" cy="160" rx="92" ry="8" fill="#000" opacity=".1"/>
    <g id="bBody"><path d="M24 112C22 74 58 62 98 62L150 64L150 154L98 156C58 156 24 148 24 112Z" fill="url(#bC)" stroke="#8f4d17" stroke-width="2"/><g stroke="#f4d08e" stroke-width="5" stroke-linecap="round" fill="none" opacity=".9"><path d="M58 76Q66 96 62 126"/><path d="M88 70Q96 96 90 136"/><path d="M118 70Q124 96 118 134"/></g><path d="M34 90Q60 70 110 70" stroke="#f1bd6a" stroke-width="3" fill="none" opacity=".6" stroke-linecap="round"/>${face(150)}</g>
    <g id="bSlice"><path d="M150 64L164 64L164 154L150 154Z" fill="url(#bC)" stroke="#8f4d17" stroke-width="2"/>${face(164)}</g>
    <g id="bSteam" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="0"><path d="M120 54q-8 -10 0 -20t0 -20"/><path d="M140 54q-8 -10 0 -20t0 -20"/><path d="M100 54q-8 -10 0 -20t0 -20"/></g>
    <g id="bK" transform="translate(157 -40)" opacity="0">${knife('bKn', true)}</g></svg>`; },
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); const sl = $('#bSlice'), k = $('#bK'), st = $('#bSteam'), steam = [...st.children];
    gsap.set(sl, { svgOrigin: '164 154' });
    tl.set(k, { opacity: 1 }, 0).to(k, { y: 0, duration: .35, ease: 'power2.out' }, 0).call(() => A('s-saw'), null, .4);
    for (let i = 0; i < 6; i++) tl.to(k, { y: (i + 1) * 17 + (i % 2 ? -14 : 8), duration: .28, ease: 'sine.inOut' }, .4 + i * .28);
    tl.to(k, { y: 104, duration: .2 }, 2.05).to(k, { y: -110, opacity: 0, duration: .45, ease: 'power2.in' }, 2.35)
      .to(sl, { rotation: 14, duration: .3, ease: 'power2.in' }, 2.1).to(sl, { x: 14, rotation: 26, duration: .35, ease: 'power2.in' }, 2.4).to(sl, { rotation: 21, duration: .25, ease: 'bounce.out' }, 2.75);
    tl.set(st, { opacity: 1 }, 2.7); steam.forEach((p, i) => { tl.fromTo(p, { y: 8, opacity: 0 }, { y: -12, opacity: .95, duration: .45 }, 2.7 + i * .2).to(p, { y: -34, opacity: 0, duration: .55 }, 3.15 + i * .2); });
    crumbs(root, tl, 2.4, 160, 150, ['#e3c27a', '#c9772a'], 6, 22); tl.call(() => A('s-pop'), null, 2.75); return tl; }
};
// =====================================================================================================================
// ORANGE: knife cuts a triangular wedge, the wedge is lifted out and turned over (juicy inside), squeezed over a glass that fills with juice
W.orange = {
  svg: () => { const CX = 88, CY = 112, R = 68, A1 = -105, A2 = -45; const p = (r, d) => { const a = d * Math.PI / 180; return [CX + r * Math.cos(a), CY + r * Math.sin(a)].map(f1); };
    const sec = (r, a1, a2) => `M${CX} ${CY} L${p(r, a1)} A${r} ${r} 0 0 1 ${p(r, a2)}Z`; let seg = '', mem = ''; for (let i = 0; i < 9; i++) { const a = i * 40; seg += `<path d="M${CX} ${CY} L${p(57, a + 3)} A57 57 0 0 1 ${p(57, a + 37)}Z" fill="url(#oS)" stroke="#fff0c8" stroke-width="2.2" stroke-linejoin="round"/>`; }
    let dots = ''; for (let i = 0; i < 40; i++) { const a = i * 137.5, r = 14 + (i * 7.3 % 50); const q = p(r, a); dots += `<circle cx="${q[0]}" cy="${q[1]}" r=".9" fill="#d96a0c" opacity=".55"/>`; }
    const wedgeFlesh = `<g id="oWF"><path d="${sec(R, A1, A2)}" fill="#f28a14"/><path d="${sec(R - 5, A1, A2)}" fill="#fff1cf"/><path d="${sec(R - 9, A1, A2)}" fill="url(#oS)"/><path d="M${CX} ${CY} L${p(R - 9, (A1 + A2) / 2)}" stroke="#fff1cf" stroke-width="2"/><g fill="#ffd27a" opacity=".9"><circle cx="${p(40, -80)[0]}" cy="${p(40, -80)[1]}" r="2"/><circle cx="${p(52, -70)[0]}" cy="${p(52, -70)[1]}" r="1.6"/><circle cx="${p(30, -66)[0]}" cy="${p(30, -66)[1]}" r="1.6"/></g></g>`;
    const wedgePeel = `<g id="oWP"><path d="${sec(R, A1, A2)}" fill="url(#oP)"/>${dots}</g>`;
    return `<svg viewBox="0 0 240 200" overflow="visible"><defs><radialGradient id="oP" gradientUnits="userSpaceOnUse" cx="${CX - 24}" cy="${CY - 26}" r="${R * 1.3}"><stop offset="0" stop-color="#ffb546"/><stop offset=".55" stop-color="#f58a14"/><stop offset="1" stop-color="#d4650a"/></radialGradient><radialGradient id="oS" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#ffd05a"/><stop offset="1" stop-color="#ff9a1c"/></radialGradient>
    <clipPath id="oCw"><path d="${sec(R + 2, A1, A2)}"/></clipPath><mask id="oMk" maskUnits="userSpaceOnUse" x="-20" y="-20" width="300" height="260"><rect x="-20" y="-20" width="300" height="260" fill="#fff"/><path id="oHole" d="${sec(R + 6, A1, A2)}" fill="#000" opacity="0"/></mask></defs>
    <ellipse cx="88" cy="182" rx="58" ry="7" fill="#000" opacity=".12"/>
    <g id="oIn"><circle cx="${CX}" cy="${CY}" r="${R}" fill="#f28a14"/><circle cx="${CX}" cy="${CY}" r="${R - 5}" fill="#fff1cf"/><circle cx="${CX}" cy="${CY}" r="${R - 9}" fill="#ffe9b0"/>${seg}<circle cx="${CX}" cy="${CY}" r="5" fill="#fff4d6"/></g>
    <g id="oPeelAll" mask="url(#oMk)"><circle cx="${CX}" cy="${CY}" r="${R}" fill="url(#oP)"/>${dots}<ellipse cx="${CX - 28}" cy="${CY - 30}" rx="14" ry="8" fill="#fff" opacity=".3" transform="rotate(-35 ${CX - 28} ${CY - 30})"/><g id="oLeaf"><path d="M${CX + 1} ${CY - R + 3}q10 -22 28 -18q-3 18 -28 18Z" fill="#4aa83a" stroke="#2c7a26"/><circle cx="${CX}" cy="${CY - R + 3}" r="3.2" fill="#6b4a1e"/></g></g>
    <g id="oW">${wedgeFlesh}${wedgePeel}</g>
    <g id="oG" opacity="0" transform="translate(170 118)"><path d="M0 0h50l-6 66q-1 6 -7 6h-24q-6 0 -7 -6Z" fill="#e6f4ff" opacity=".55" stroke="#9fc2e0" stroke-width="2"/><clipPath id="oGc"><path d="M2 2h46l-5.4 64q-1 4 -5 4h-25q-4 0 -5 -4Z"/></clipPath><g clip-path="url(#oGc)"><rect id="oJ" x="0" y="72" width="50" height="70" fill="#ffa21c"/><ellipse id="oJt" cx="25" cy="72" rx="25" ry="3" fill="#ffc45a"/></g><path d="M6 6v50" stroke="#fff" stroke-width="3" opacity=".7" stroke-linecap="round"/></g>
    <g id="oK" transform="translate(${CX} ${CY})" opacity="0">${knife('oKn')}</g><g id="oDr"></g></svg>`; },
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); const CX = 88, CY = 112; const w = $('#oW'), wf = $('#oWF'), wp = $('#oWP'), k = $('#oK'), hole = $('#oHole'), g = $('#oG'), j = $('#oJ'), jt = $('#oJt'), dr = $('#oDr');
    const mid = -75 * Math.PI / 180; gsap.set(w, { svgOrigin: `${CX} ${CY}` }); gsap.set(wf, { opacity: 0 }); gsap.set(k, { opacity: 0 });
    // two knife strokes along the wedge edges (from outside toward the centre)
    const stab = (deg, t0) => { const a = deg * Math.PI / 180, ox = CX + 92 * Math.cos(a), oy = CY + 92 * Math.sin(a); tl.set(k, { x: ox, y: oy, rotation: deg + 90, svgOrigin: undefined, opacity: 1 }, t0).to(k, { x: CX + 6 * Math.cos(a), y: CY + 6 * Math.sin(a), duration: .28, ease: 'power2.in' }, t0).call(() => A('s-slice'), null, t0 + .2).to(k, { x: ox, y: oy, opacity: 0, duration: .22 }, t0 + .45); };
    stab(-105, .1); stab(-45, .7); tl.set(hole, { opacity: 1 }, 1.25)
      // wedge lifts out, turns over (peel side -> juicy inside) and moves to the glass
      .call(() => A('s-pop'), null, 1.25).to(w, { x: 18, y: -46, rotation: 8, duration: .45, ease: 'back.out(1.6)' }, 1.25)
      .to(w, { scaleX: 0, duration: .18, ease: 'power1.in' }, 1.75).set(wp, { opacity: 0 }, 1.93).set(wf, { opacity: 1 }, 1.93).to(w, { scaleX: 1, duration: .18, ease: 'power1.out' }, 1.93)
      .to(g, { opacity: 1, duration: .3 }, 1.6).to(w, { x: 118, y: 16, rotation: 20, duration: .55, ease: 'power2.inOut' }, 2.15);
    for (let i = 0; i < 3; i++) { const t = 2.8 + i * .5; tl.call(() => A('s-squirt'), null, t).to(w, { scaleX: .78, scaleY: 1.18, duration: .12, ease: 'power2.in' }, t).to(w, { scaleX: 1, scaleY: 1, duration: .25, ease: 'elastic.out(1,.4)' }, t + .12);
      for (let d = 0; d < 4; d++) { const c = document.createElementNS('http://www.w3.org/2000/svg', 'path'); c.setAttribute('d', 'M0 -5C4 0 4 4 0 4C-4 4 -4 0 0 -5Z'); c.setAttribute('fill', '#ffa21c'); c.setAttribute('opacity', 0); dr.appendChild(c); const x0 = 190 + d * 8 - 2 + (i % 2) * 3, y0 = 48 + d * 2; tl.set(c, { opacity: 1, x: x0, y: y0 }, t + .08 + d * .06).to(c, { y: 112, duration: .3 + d * .01, ease: 'power2.in' }, t + .08 + d * .06).set(c, { opacity: 0 }, t + .4 + d * .06); } }
    tl.to(j, { y: -50, duration: 1.4, ease: 'none' }, 2.9).to(jt, { y: -50, duration: 1.4, ease: 'none' }, 2.9).call(() => A('s-pour'), null, 2.9).call(() => A('de-yum'), null, 4.6)
      .to(w, { scale: .55, opacity: 0, x: '+=14', duration: .4 }, 4.35); hearts(root, tl, 4.7, 90, 60, 3, '#ff9a1c'); return tl; }
};
// =====================================================================================================================
// JOGHURT: the spoon scoops three times; each time the level sinks, the spoonful goes up to the mouth; the word «Joghurt» stays whole on the cup
W.joghurt = {
  svg: () => `<svg viewBox="0 0 220 230" overflow="visible"><defs><linearGradient id="jC" x1="0" x2="1"><stop offset="0" stop-color="#e8edf5"/><stop offset=".4" stop-color="#fff"/><stop offset="1" stop-color="#d9e0eb"/></linearGradient><linearGradient id="jP" x1="0" x2="1"><stop offset="0" stop-color="#f0527e"/><stop offset=".45" stop-color="#ff7aa0"/><stop offset="1" stop-color="#e03a69"/></linearGradient>
    <clipPath id="jOpen"><ellipse cx="110" cy="76" rx="62" ry="16"/></clipPath><linearGradient id="jSp" x1="0" x2="1"><stop offset="0" stop-color="#f7f9fb"/><stop offset="1" stop-color="#9aa3af"/></linearGradient></defs>
    <ellipse cx="110" cy="204" rx="62" ry="9" fill="#000" opacity=".12"/>
    <ellipse cx="110" cy="76" rx="62" ry="16" fill="#cfd6e2"/><path d="M52 80Q110 62 168 80" fill="none"/>
    <g clip-path="url(#jOpen)"><path d="M48 76h124v30h-124Z" fill="#d6dbe6" opacity=".9"/><g id="jLevel"><ellipse id="jSurf" cx="110" cy="76" rx="60" ry="14.5" fill="#fffdf4" stroke="#f1ead2" stroke-width="2"/><ellipse cx="94" cy="73" rx="22" ry="3.6" fill="#fff" opacity=".9"/></g></g>
    <g id="jCup"><path d="M48 76Q110 96 172 76L158 196Q110 214 62 196Z" fill="url(#jC)" stroke="#bfc8d6" stroke-width="2"/><path d="M52 108Q110 124 168 108L162 176Q110 192 58 176Z" fill="url(#jP)"/>
    <text x="110" y="153" text-anchor="middle" font-family="Arial Black,Arial,Helvetica,sans-serif" font-weight="900" font-size="25" textLength="86" lengthAdjust="spacingAndGlyphs" fill="#fff" stroke="#b81f4d" stroke-width="1.2" paint-order="stroke">Joghurt</text>
    <g transform="translate(110 125)"><path d="M0 9C-9 4 -9 -6 0 -9C9 -6 9 4 0 9Z" fill="#e0262f" stroke="#fff" stroke-width="1.2"/><path d="M-5 -9l5 -5l5 5" fill="#4aa83a" stroke="#fff" stroke-width=".6"/></g>
    <path d="M52 76Q110 96 168 76" fill="none" stroke="#fff" stroke-width="3" opacity=".6"/><path d="M60 100L68 186" stroke="#fff" stroke-width="3" opacity=".5" stroke-linecap="round"/></g>
    <g id="jSpoon" transform="translate(190 20) rotate(24)"><g id="jSpIn"><rect x="-3.5" y="-110" width="7" height="104" rx="3.5" fill="url(#jSp)" stroke="#7b8490" stroke-width=".9"/><ellipse cx="0" cy="8" rx="13" ry="18" fill="url(#jSp)" stroke="#7b8490" stroke-width="1"/><g id="jBlob"><path d="M-10 4C-12 -8 12 -8 10 4C12 14 -12 14 -10 4Z" fill="#fffdf4" stroke="#efe6c8" stroke-width="1.2"/><ellipse cx="-3" cy="0" rx="4" ry="2.4" fill="#fff"/></g></g></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); const sp = $('#jSpoon'), blob = $('#jBlob'), lv = $('#jLevel'), cup = $('#jCup'); gsap.set(blob, { scale: 0, svgOrigin: '0 6' });
    // spoon in cup pose: bowl tip at (112,80) ; handle leans right
    for (let i = 0; i < 3; i++) { const t = .2 + i * 1.9;
      tl.fromTo(sp, { x: 190, y: 20, rotation: 24 }, { x: 118, y: 62, rotation: 24, duration: .5, ease: 'power2.out', immediateRender: false }, t)
        .to(sp, { x: 108, y: 70 + i * 3, rotation: 14, duration: .25, ease: 'sine.inOut' }, t + .5).call(() => A('s-spoon'), null, t + .55)
        .to(blob, { scale: 1, duration: .3, ease: 'back.out(2)' }, t + .6).to(lv, { y: (i + 1) * 7, duration: .3 }, t + .6)
        .to(sp, { x: 120, y: 38, rotation: 20, duration: .35, ease: 'power2.out' }, t + .95)
        .to(sp, { x: 38, y: -26, rotation: -52, duration: .5, ease: 'power2.inOut' }, t + 1.2).to(blob, { scale: 0, duration: .15 }, t + 1.62).call(() => A('de-yum'), null, t + 1.65)
        .to(cup, { scaleY: .98, duration: .08, yoyo: true, repeat: 1, svgOrigin: '110 204' }, t + 1.65); if (i < 2) tl.to(sp, { x: 190, y: 20, rotation: 24, duration: .4 }, t + 1.7); }
    // after the last spoonful the spoon rests back in the cup
    tl.to(sp, { x: 116, y: 74, rotation: 20, duration: .6 }, 5.9); hearts(root, tl, 5.75, 40, 60, 3); return tl; }
};
if (typeof module !== 'undefined') module.exports = W;

// Sonnet batch 2 (animals): same method as batch 1 (own SVG from separate parts, gradients, meaning-based motion).
// Rule from Ahmed: the animal makes its real sound FIRST, then walks off the screen moving its legs (no jumping).
// part(id,px,py,inner): a moving part. `inner` is drawn in absolute picture coordinates; the part rotates round (px,py).
const part = (id, px, py, inner) => `<g id="${id}" class="pt" transform="translate(${px} ${py})"><g transform="translate(${-px} ${-py})">${inner}</g></g>`;
const pv = (root, ids) => ids.forEach(id => gsap.set(root.querySelector('#' + id), { transformOrigin: '0 0' }));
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
  o.legs.forEach(([el, ph]) => tl.fromTo(el, { rotation: ph ? o.amp : -o.amp }, { rotation: ph ? -o.amp : o.amp, duration: o.step / 2, repeat: n * 2 - 1, yoyo: true, ease: 'sine.inOut' }, t0));
  if (o.rock) tl.to(o.rock, { rotation: o.rockAmp || 3, duration: o.step / 2, repeat: n * 2 - 1, yoyo: true, ease: 'sine.inOut' }, t0);
  if (o.tail) tl.to(o.tail, { rotation: '+=' + (o.tailAmp || 10), duration: o.step / 2, repeat: n * 2 - 1, yoyo: true, ease: 'sine.inOut' }, t0);
}
// =====================================================================================================================
// HUND: barks twice (mouth opens, sound waves), tail wags, then trots off to the right on four moving legs
W.dog = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="dgB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fcecd2"/><stop offset="1" stop-color="#e0b982"/></linearGradient><linearGradient id="dgBr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c47c3a"/><stop offset="1" stop-color="#8f5322"/></linearGradient></defs>
  <g id="dgAll"><ellipse cx="108" cy="176" rx="66" ry="6" fill="#000" opacity=".12"/>
  ${legP('dgLBF', 86, 134, 42, 15, '#d8b17a', '#c99a5e')}${legP('dgLFF', 124, 134, 42, 15, '#d8b17a', '#c99a5e')}
  ${part('dgTail', 56, 108, '<path d="M56 108Q38 104 32 78" stroke="#e0b982" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M33 84Q31 80 32 78" stroke="#c47c3a" stroke-width="11" fill="none" stroke-linecap="round"/>')}
  <g id="dgBody"><ellipse cx="104" cy="118" rx="54" ry="30" fill="url(#dgB)"/><ellipse cx="86" cy="106" rx="24" ry="17" fill="url(#dgBr)" opacity=".95"/><ellipse cx="122" cy="132" rx="28" ry="12" fill="#fff6e4" opacity=".9"/></g>
  ${legP('dgLBN', 74, 136, 42, 16, '#fcecd2', '#fff')}${legP('dgLFN', 136, 136, 42, 16, '#fcecd2', '#fff')}
  ${part('dgHead', 138, 96, `<path d="M134 100Q142 112 158 112L160 102Q146 102 140 94Z" fill="#d8362f"/><circle cx="147" cy="113" r="4.5" fill="#ffd45c" stroke="#c99a1a"/><circle cx="156" cy="80" r="26" fill="url(#dgB)"/><path d="M142 66Q156 56 172 66Q160 62 142 66Z" fill="#c47c3a" opacity=".0"/>
    <path id="dgMouth" d="M170 92L198 90L198 96Q184 108 168 100Z" fill="#7d1f2a" opacity="0"/><ellipse cx="180" cy="87" rx="17" ry="10.5" fill="#fff3dc"/><ellipse cx="192" cy="82" rx="6.4" ry="4.8" fill="#2a1d18"/><ellipse cx="190.6" cy="80.6" rx="1.8" ry="1.2" fill="#fff" opacity=".8"/>
    <ellipse cx="164" cy="74" rx="4.4" ry="4.8" fill="#2a1d18"/><circle cx="165.6" cy="72.4" r="1.5" fill="#fff"/><path d="M158 66Q164 62 170 65" stroke="#8f5322" stroke-width="2" fill="none" stroke-linecap="round"/><ellipse cx="170" cy="90" rx="5" ry="3" fill="#ff9aa8" opacity=".35"/>
    ${part('dgEar', 146, 62, '<path d="M146 62Q126 60 126 88Q126 104 140 98Q146 86 152 70Z" fill="url(#dgBr)" stroke="#7a4518" stroke-width="1"/>')}
    ${part('dgJaw', 170, 96, '<path d="M168 95Q184 111 198 94Q184 99 168 95Z" fill="#f3d4a6"/><ellipse id="dgTongue" cx="184" cy="100" rx="9" ry="3.6" fill="#ff8fa0" opacity="0"/>')}<path id="dgSmile" d="M172 94Q186 102 197 93" stroke="#7a4a2a" stroke-width="1.8" fill="none" stroke-linecap="round"/>`)}
  </g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['dgLBF', 'dgLFF', 'dgLBN', 'dgLFN', 'dgTail', 'dgHead', 'dgEar', 'dgJaw']);
    const head = $('#dgHead'), jaw = $('#dgJaw'), ear = $('#dgEar'), mouth = $('#dgMouth'), tong = $('#dgTongue'), smile = $('#dgSmile'), all = $('#dgAll'), tail = $('#dgTail'), body = $('#dgBody');
    tl.call(() => A('b-bark'), null, .05);
    [[.05, .25], [.85, 1.05]].forEach(([a, b]) => { tl.to(head, { rotation: -9, duration: .07, ease: 'power2.out' }, a).to(jaw, { rotation: 26, duration: .07 }, a).set([mouth, tong], { opacity: 1 }, a).set(smile, { opacity: 0 }, a).to(ear, { rotation: -14, duration: .07 }, a).to(body, { x: -2, duration: .07 }, a)
      .to(head, { rotation: 0, duration: .15 }, b).to(jaw, { rotation: 0, duration: .12 }, b).set([mouth, tong], { opacity: 0 }, b + .1).set(smile, { opacity: 1 }, b + .1).to(ear, { rotation: 0, duration: .15 }, b).to(body, { x: 0, duration: .15 }, b); waves(root, tl, a + .02, 204, 82, 1, '#7f8da3', 1); });
    tl.to(tail, { rotation: 18, duration: .1, yoyo: true, repeat: 15, ease: 'sine.inOut' }, 0);
    // trots off to the right (diagonal leg pairs), head level, tail wagging
    walk(tl, 1.5, { all, dist: 330, dur: 3.2, step: .5, amp: 24, legs: [[$('#dgLFN'), 0], [$('#dgLBF'), 0], [$('#dgLFF'), 1], [$('#dgLBN'), 1]], tail, tailAmp: 8 });
    tl.to(ear, { rotation: 8, duration: .25, yoyo: true, repeat: 11 }, 1.5); return tl; }
};
// =====================================================================================================================
// GANS: honks (neck stretches forward, beak opens, wing lifts), then waddles off, rocking side to side
W.goose = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="gsB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d7e0ec"/></linearGradient><linearGradient id="gsO" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb02e"/><stop offset="1" stop-color="#f27c00"/></linearGradient></defs>
  <g id="gsAll"><ellipse cx="104" cy="176" rx="56" ry="6" fill="#000" opacity=".12"/>
  ${part('gsLegB', 112, 150, `<rect x="110" y="150" width="5.5" height="20" rx="2.5" fill="#e8780c"/><path d="M108 168L128 171L123 176L113 175L106 176Z" fill="#e8780c"/>`)}${part('gsLegA', 94, 150, `<rect x="92" y="150" width="6" height="20" rx="3" fill="url(#gsO)"/><path d="M90 168L112 171L107 176L97 175L88 176Z" fill="url(#gsO)"/>`)}
  ${part('gsRock', 100, 152, `    ${part('gsNeck', 132, 112, `<path d="M136 114C170 108 146 76 154 52" stroke="#d7e0ec" stroke-width="23" fill="none" stroke-linecap="round"/><path d="M136 112C168 106 144 76 153 52" stroke="#fff" stroke-width="19" fill="none" stroke-linecap="round"/><circle cx="154" cy="46" r="13" fill="#fff" stroke="#e1e8f2"/>
      ${part('gsBU', 162, 48, '<path d="M162 41Q176 40 190 50Q192 53 188 55L162 54Z" fill="url(#gsO)"/><circle cx="168" cy="42" r="2.6" fill="#e8780c"/>')}${part('gsBL', 162, 55, '<path d="M162 54L188 55Q184 63 162 61Z" fill="#e8780c"/>')}<circle cx="156" cy="43" r="3" fill="#1d1b1b"/><circle cx="157" cy="42" r="1" fill="#fff"/>`)}<path d="M52 106L28 94L38 109L26 114L52 120Z" fill="#eef2f8"/><path d="M50 114C52 90 82 86 110 90C138 94 158 104 156 124C154 146 120 156 92 152C64 148 48 136 50 114Z" fill="url(#gsB)" stroke="#cdd7e5" stroke-width="1.2"/>
    ${part('gsWing', 112, 106, '<path d="M80 102C100 94 136 100 146 122C130 134 100 138 76 126C72 116 74 108 80 102Z" fill="#eef2f8" stroke="#bfcade" stroke-width="1.4"/><path d="M90 112Q112 108 134 118M86 120Q110 118 130 126" stroke="#cdd7e5" stroke-width="1.6" fill="none"/>')}
`)}
  </g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['gsLegA', 'gsLegB', 'gsRock', 'gsNeck', 'gsBU', 'gsBL', 'gsWing']);
    const neck = $('#gsNeck'), bu = $('#gsBU'), bl = $('#gsBL'), wing = $('#gsWing'), rock = $('#gsRock'), all = $('#gsAll');
    tl.call(() => A('b-honk'), null, .05);
    [[.05, .35], [.5, .8]].forEach(([a, b]) => { tl.to(neck, { rotation: 16, duration: .1, ease: 'power2.out' }, a).to(bu, { rotation: -16, duration: .08 }, a).to(bl, { rotation: 18, duration: .08 }, a).to(wing, { rotation: -9, duration: .1 }, a)
      .to(neck, { rotation: 0, duration: .2 }, b).to(bu, { rotation: 0, duration: .12 }, b).to(bl, { rotation: 0, duration: .12 }, b).to(wing, { rotation: 0, duration: .2 }, b); waves(root, tl, a + .03, 196, 52, 1, '#7f8da3', 1); });
    // waddles off: legs alternate, body rocks side to side, head nods
    tl.to(neck, { rotation: 4, duration: .3, yoyo: true, repeat: 9, ease: 'sine.inOut' }, 1.4);
    walk(tl, 1.3, { all, dist: 330, dur: 3.4, step: .6, amp: 26, legs: [[$('#gsLegA'), 0], [$('#gsLegB'), 1]], rock, rockAmp: 3 }); return tl; }
};
// =====================================================================================================================
// KATZE: meows with head raised and mouth open (sound waves), then walks off with the tail held high
W.cat = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="ctB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f9b762"/><stop offset="1" stop-color="#dd862c"/></linearGradient><clipPath id="ctC"><ellipse cx="98" cy="120" rx="48" ry="25"/></clipPath></defs>
  <g id="ctAll"><ellipse cx="106" cy="176" rx="62" ry="6" fill="#000" opacity=".12"/>
  ${legP('ctLBF', 78, 134, 42, 12, '#d9822a', '#fff')}${legP('ctLFF', 122, 134, 42, 12, '#d9822a', '#fff')}
  ${part('ctTail', 54, 116, '<path d="M54 116C28 118 20 92 32 64" stroke="#dd862c" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M26 82L38 86M24 74L37 76M28 66L38 66" stroke="#9b5214" stroke-width="3.4" stroke-linecap="round"/>')}
  <g id="ctBody"><ellipse cx="98" cy="120" rx="48" ry="25" fill="url(#ctB)"/><g clip-path="url(#ctC)" stroke="#a85a16" stroke-width="5" stroke-linecap="round" fill="none"><path d="M70 98Q74 112 70 124"/><path d="M88 96Q92 112 88 126"/><path d="M106 96Q110 112 106 126"/><path d="M124 98Q127 112 124 124"/></g><ellipse cx="112" cy="138" rx="28" ry="9" fill="#fff6e8" opacity=".85"/></g>
  ${legP('ctLBN', 68, 136, 42, 13, '#e9963c', '#fff')}${legP('ctLFN', 132, 136, 42, 13, '#e9963c', '#fff')}
  ${part('ctHead', 132, 100, `<path d="M130 74L132 48L148 66Z" fill="url(#ctB)"/><path d="M152 66L168 48L170 76Z" fill="url(#ctB)"/><path d="M134 68L135 55L144 65Z" fill="#ffb3c1"/><path d="M156 65L165 55L166 70Z" fill="#ffb3c1"/><circle cx="150" cy="88" r="23" fill="url(#ctB)"/>
    <path d="M144 68L146 76M150 66L150 75M156 68L154 76" stroke="#a85a16" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="143" cy="97" rx="8" ry="6" fill="#fff6e8"/><ellipse cx="157" cy="97" rx="8" ry="6" fill="#fff6e8"/>
    <ellipse cx="142" cy="86" rx="5.4" ry="6.2" fill="#8fd05a"/><ellipse cx="158" cy="86" rx="5.4" ry="6.2" fill="#8fd05a"/><ellipse cx="142" cy="86" rx="1.8" ry="5" fill="#1d1b1b"/><ellipse cx="158" cy="86" rx="1.8" ry="5" fill="#1d1b1b"/><circle cx="143.4" cy="83.6" r="1.3" fill="#fff"/><circle cx="159.4" cy="83.6" r="1.3" fill="#fff"/>
    <path d="M146.5 93L153.5 93L150 97.5Z" fill="#ff8aa0"/><path id="ctMouthC" d="M150 97.5Q146 102 142 100M150 97.5Q154 102 158 100" stroke="#8a4a22" stroke-width="1.7" fill="none" stroke-linecap="round"/>
    <g id="ctMouthO" opacity="0"><ellipse cx="150" cy="103" rx="5.6" ry="6.4" fill="#7d1f2a"/><ellipse cx="150" cy="106" rx="3.4" ry="2.6" fill="#ff8fa0"/></g>
    <g id="ctWh" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity=".95"><path d="M138 96L118 91M138 99L117 100M139 102L120 109M162 96L182 91M162 99L183 100M161 102L180 109"/></g>`)}
  </g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['ctLBF', 'ctLFF', 'ctLBN', 'ctLFN', 'ctTail', 'ctHead']);
    const head = $('#ctHead'), mc = $('#ctMouthC'), mo = $('#ctMouthO'), wh = $('#ctWh'), tail = $('#ctTail'), all = $('#ctAll');
    tl.call(() => A('b-meow'), null, .1).to(head, { rotation: -10, duration: .2, ease: 'power2.out' }, .1).set(mc, { opacity: 0 }, .12).set(mo, { opacity: 1 }, .12).fromTo(mo, { scaleY: .3, svgOrigin: '150 100' }, { scaleY: 1, duration: .2 }, .12)
      .to(mo, { scaleY: .55, duration: .25, yoyo: true, repeat: 1 }, .4).set(mo, { opacity: 0 }, .95).set(mc, { opacity: 1 }, .95).to(head, { rotation: 0, duration: .25 }, .85); waves(root, tl, .2, 172, 94, 1, '#7f8da3', .9);
    tl.to(wh, { rotation: 3, svgOrigin: '150 98', duration: .1, yoyo: true, repeat: 7 }, .1);
    tl.to(tail, { rotation: 10, duration: .5, yoyo: true, repeat: 8, ease: 'sine.inOut' }, 0);
    walk(tl, 1.3, { all, dist: 330, dur: 3.4, step: .65, amp: 20, legs: [[$('#ctLFN'), 0], [$('#ctLBF'), 0], [$('#ctLFF'), 1], [$('#ctLBN'), 1]], tail, tailAmp: 6 }); return tl; }
};
// =====================================================================================================================
// MAUS: squeaks twice (whiskers twitch, ears flick, mouth opens), then scurries off on very fast tiny steps
W.mouse = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="msB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d4d8e1"/><stop offset="1" stop-color="#9aa2b3"/></linearGradient></defs>
  <g id="msAll"><ellipse cx="108" cy="170" rx="62" ry="5" fill="#000" opacity=".12"/>
  ${legP('msLBF', 82, 150, 18, 9, '#aab1c0', '#f0aab8')}${legP('msLFF', 132, 150, 18, 9, '#aab1c0', '#f0aab8')}
  ${part('msTail', 46, 148, '<path d="M46 148C22 152 8 132 22 108" stroke="#f0aab8" stroke-width="4" fill="none" stroke-linecap="round"/>')}
  <g id="msBody"><path d="M46 152C40 112 78 90 112 94C140 96 160 110 172 124C180 134 172 150 152 154C120 160 62 162 46 152Z" fill="url(#msB)"/><ellipse cx="112" cy="152" rx="42" ry="8" fill="#eef0f5" opacity=".9"/></g>
  ${legP('msLBN', 94, 152, 18, 10, '#c3c9d6', '#f0aab8')}${legP('msLFN', 144, 152, 18, 10, '#c3c9d6', '#f0aab8')}
  ${part('msEarF', 108, 96, '<circle cx="108" cy="88" r="20" fill="#8e96a8"/><circle cx="108" cy="88" r="12" fill="#f3b8c4"/>')}${part('msEarN', 130, 92, '<circle cx="130" cy="84" r="22" fill="#c0c6d3"/><circle cx="130" cy="84" r="13.5" fill="#f6c3cd"/>')}
  <g id="msFace"><ellipse cx="150" cy="112" rx="4.4" ry="5.2" fill="#1d1b1b"/><circle cx="151.4" cy="110.2" r="1.5" fill="#fff"/><ellipse cx="176" cy="127" rx="5" ry="4.2" fill="#ff8fa8"/><path id="msMc" d="M168 134Q172 138 160 138" stroke="#6b5a64" stroke-width="1.6" fill="none" stroke-linecap="round"/><ellipse id="msMo" cx="166" cy="136" rx="5" ry="4" fill="#7d1f2a" opacity="0"/><ellipse cx="146" cy="126" rx="5" ry="3" fill="#ff9aa8" opacity=".35"/>
  ${part('msWh', 166, 128, '<path d="M166 126L190 118M167 130L193 130M166 134L188 142" stroke="#6b5a64" stroke-width="1.5" stroke-linecap="round" fill="none"/>')}</g></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['msLBF', 'msLFF', 'msLBN', 'msLFN', 'msTail', 'msEarF', 'msEarN', 'msWh']);
    const wh = $('#msWh'), mo = $('#msMo'), mc = $('#msMc'), eF = $('#msEarF'), eN = $('#msEarN'), all = $('#msAll'), tail = $('#msTail'), face = $('#msFace');
    [.05, .6].forEach(a => { tl.call(() => A('b-squeak'), null, a).set(mo, { opacity: 1 }, a).set(mc, { opacity: 0 }, a).to(wh, { rotation: 7, duration: .05, yoyo: true, repeat: 5 }, a).to([eF, eN], { rotation: -8, duration: .08, yoyo: true, repeat: 3 }, a).to(face, { y: -2, duration: .08, yoyo: true, repeat: 1 }, a)
      .set(mo, { opacity: 0 }, a + .3).set(mc, { opacity: 1 }, a + .3); waves(root, tl, a + .02, 192, 130, 1, '#7f8da3', .7); });
    tl.to(tail, { rotation: 12, duration: .3, yoyo: true, repeat: 6, ease: 'sine.inOut' }, 0);
    walk(tl, 1.3, { all, dist: 340, dur: 1.9, step: .16, amp: 34, legs: [[$('#msLFN'), 0], [$('#msLBF'), 0], [$('#msLFF'), 1], [$('#msLBN'), 1]], tail, tailAmp: 14 }); return tl; }
};

// Sonnet batch 2, part 2: hedgehog, fish, dolphin, zoo (uses helpers of sonnet2.js)
// =====================================================================================================================
// IGEL: sniffs (nose twitches), gets a fright (!), bristles, curls into a spiky ball (face + feet tuck away) and rolls off
W.hedgehog = {
  svg: () => { const spines = (a0, a1, step, rr, col1, col2, len) => { let o = ''; for (let a = a0, i = 0; a <= a1; a += step, i++) { const r = a * Math.PI / 180, cx = 112 + rr * 60 * Math.cos(r), cy = 118 + rr * 38 * Math.sin(r), nx = Math.cos(r), ny = Math.sin(r) * .8, tx = -ny, ty = nx, w = 6.2;
      const p1 = [cx + tx * w, cy + ty * w], p2 = [cx - tx * w, cy - ty * w], tip = [cx + nx * len + tx * (i % 2 ? 2 : -2), cy + ny * len + ty * (i % 2 ? 2 : -2)]; o += `<path d="M${p1.map(f1)}L${tip.map(f1)}L${p2.map(f1)}Z" fill="${i % 2 ? col1 : col2}"/>`; } return o; };
    return `<svg viewBox="0 0 240 200" overflow="visible"><defs><radialGradient id="hgB" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#a1683a"/><stop offset="1" stop-color="#5d3a20"/></radialGradient><linearGradient id="hgMg" gradientUnits="userSpaceOnUse" x1="138" x2="164" y1="0" y2="0"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="hgM" maskUnits="userSpaceOnUse" x="100" y="80" width="130" height="90"><rect x="100" y="80" width="130" height="90" fill="url(#hgMg)"/></mask><linearGradient id="hgF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbe5c2"/><stop offset="1" stop-color="#e3b783"/></linearGradient></defs>
    <g id="hgAll"><ellipse cx="116" cy="176" rx="68" ry="6" fill="#000" opacity=".12"/>
    ${part('hgBall', 112, 118, `<g id="hgSpB">${spines(150, 400, 7, 1.02, '#4a2c16', '#6a4223', 22)}</g><ellipse cx="112" cy="118" rx="60" ry="38" fill="url(#hgB)" stroke="#5d3a20" stroke-width="4"/><g id="hgSpF">${spines(160, 392, 8, 1.0, '#7b4e2b', '#3d2412', 20)}${spines(166, 388, 8, .86, '#a8723e', '#6b4223', 17)}</g><g id="hgSpL" opacity="0">${spines(10, 160, 8, 1.02, '#5a361d', '#8b5a2e', 20)}</g>`)}
    ${legP('hgLB', 96, 146, 24, 14, '#d7a477', '#c28a5c')}
    ${part('hgFace', 150, 130, `<path d="M140 100C152 94 178 106 200 124C205 128 204 134 198 137C176 144 154 144 142 138Z" fill="url(#hgF)"/>${(() => { let o = ''; for (let k = 0; k < 11; k++) { const y = 98 + k * 4.2, x = 140 + Math.sin(k / 10 * Math.PI) * 4; o += `<path d="M${x - 4} ${y - 4}L${x + 17 - k * .5} ${y - 3 + (k < 3 ? -3 : 0)}L${x - 4} ${y + 4}Z" fill="${k % 2 ? '#4a2c16' : '#7b4e2b'}"/>`; } return o; })()}<circle cx="205" cy="128" r="5.6" fill="#1d1b1b"/><circle cx="203.6" cy="126" r="1.6" fill="#fff"/><circle cx="178" cy="119" r="4" fill="#1d1b1b"/><circle cx="179.4" cy="117.6" r="1.3" fill="#fff"/><circle cx="154" cy="108" r="7" fill="#c98f62"/><circle cx="154" cy="108" r="3.6" fill="#f2b8a5"/><ellipse cx="186" cy="133" rx="5" ry="3" fill="#ff9aa8" opacity=".4"/><path d="M190 134Q196 138 202 134" stroke="#7a4a2a" stroke-width="1.6" fill="none" stroke-linecap="round"/>`)}
    ${legP('hgLF', 150, 146, 24, 14, '#e3b58a', '#c28a5c')}
    <g id="hgBang" opacity="0"><circle cx="190" cy="66" r="15" fill="#e53935"/><path d="M190 56L190 68" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/><circle cx="190" cy="75" r="2.8" fill="#fff"/></g></g></svg>`; },
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['hgBall', 'hgFace', 'hgLB', 'hgLF']);
    const ball = $('#hgBall'), face = $('#hgFace'), lb = $('#hgLB'), lf = $('#hgLF'), bang = $('#hgBang'), sl = $('#hgSpL'), all = $('#hgAll'), sf = $('#hgSpF');
    tl.call(() => A('b-sniff'), null, .05);
    [.2, .85].forEach(a => tl.to(face, { rotation: -5, y: '-=2', duration: .06, yoyo: true, repeat: 3 }, a));
    tl.to(all, { x: '+=18', duration: 1.1, ease: 'sine.inOut' }, .1).fromTo([lf, lb], { rotation: -14 }, { rotation: 14, duration: .2, yoyo: true, repeat: 5 }, .1);
    tl.call(() => A('b-whoosh'), null, 1.5).set(bang, { opacity: 1 }, 1.5).fromTo(bang, { scale: 0, svgOrigin: '190 70' }, { scale: 1, svgOrigin: '190 70', duration: .2, ease: 'back.out(3)' }, 1.5).to(sf, { scale: 1.1, svgOrigin: '112 118', duration: .12, yoyo: true, repeat: 3 }, 1.5);
    tl.to(face, { scale: .15, x: '-=40', y: '-=10', opacity: 0, duration: .45, ease: 'power2.in' }, 2.0).to([lf, lb], { scale: .1, opacity: 0, y: '-=14', duration: .35 }, 2.0).to(sl, { opacity: 1, duration: .3 }, 2.2)
      .to(ball, { scaleX: .8, scaleY: 1.26, duration: .45, ease: 'back.out(2)' }, 2.0).to(bang, { opacity: 0, duration: .2 }, 2.4);
    tl.call(() => A('b-whoosh'), null, 3.0).to(ball, { x: '+=420', rotation: 900, duration: 2.0, ease: 'power2.in' }, 3.0);
    return tl; }
};
// =====================================================================================================================
// FISCH: blows bubbles, wags its tail, swims across the picture and out on the right (body waves like a real fish)
W.fish = {
  svg: () => `<svg viewBox="0 0 240 200" overflow="visible"><defs><linearGradient id="fsB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8a3a"/><stop offset=".6" stop-color="#ff6a1f"/><stop offset="1" stop-color="#ffd15c"/></linearGradient><linearGradient id="fsT" x1="0" x2="1"><stop offset="0" stop-color="#e8431a"/><stop offset="1" stop-color="#ff8a3a"/></linearGradient>
  <clipPath id="fsC"><path d="M70 100C80 62 140 50 178 82C192 94 192 108 178 120C140 150 80 140 70 100Z"/></clipPath></defs><g id="fsAll"><g id="fsSwim">
  ${part('fsTail', 76, 100, '<path d="M76 100C58 84 42 64 24 60C34 82 34 118 24 140C42 136 58 116 76 100Z" fill="url(#fsT)" stroke="#d6381a" stroke-width="1.4"/><path d="M60 92Q44 82 34 76M60 100Q42 100 32 100M60 108Q44 118 34 124" stroke="#ffc07a" stroke-width="2" fill="none" opacity=".8"/>')}
  ${part('fsDorsal', 124, 64, '<path d="M98 68C108 36 142 34 154 66Q124 56 98 68Z" fill="#e8431a" stroke="#c93314" stroke-width="1.2"/><path d="M110 60Q118 46 126 58M126 58Q134 44 142 60" stroke="#ffb27a" stroke-width="1.6" fill="none"/>')}
  ${part('fsAnal', 116, 138, '<path d="M100 138C108 156 132 158 140 138Q120 144 100 138Z" fill="#e8431a" stroke="#c93314" stroke-width="1.2"/>')}
  <path d="M70 100C80 62 140 50 178 82C192 94 192 108 178 120C140 150 80 140 70 100Z" fill="url(#fsB)" stroke="#d6481a" stroke-width="1.6"/>
  <g clip-path="url(#fsC)" fill="none" stroke="#ffb76a" stroke-width="1.8" opacity=".85"><path d="M96 84q8 8 0 16q-8 -8 0 -16M96 104q8 8 0 16q-8 -8 0 -16M114 76q8 8 0 16q-8 -8 0 -16M114 96q8 8 0 16q-8 -8 0 -16M114 116q8 8 0 16q-8 -8 0 -16M132 84q8 8 0 16q-8 -8 0 -16M132 104q8 8 0 16q-8 -8 0 -16M132 124q8 8 0 16q-8 -8 0 -16"/><ellipse cx="124" cy="78" rx="30" ry="9" fill="#fff" stroke="none" opacity=".25"/></g>
  <path d="M152 80Q142 100 152 122" stroke="#d6481a" stroke-width="3" fill="none" stroke-linecap="round"/>
  <circle cx="168" cy="92" r="9" fill="#fff" stroke="#d6481a" stroke-width="1.4"/><circle cx="170" cy="92" r="4.6" fill="#1d1b1b"/><circle cx="171.6" cy="90.2" r="1.6" fill="#fff"/>
  <path id="fsMc" d="M190 104Q186 108 180 106" stroke="#a8300f" stroke-width="2.4" fill="none" stroke-linecap="round"/><ellipse id="fsMo" cx="188" cy="105" rx="3.6" ry="4.4" fill="#7d1f2a" opacity="0"/>
  ${part('fsFin', 142, 108, '<path d="M142 108C126 108 112 124 116 136C132 136 144 124 142 108Z" fill="#ff7a2e" stroke="#c93314" stroke-width="1.2"/><path d="M134 116Q128 124 124 130" stroke="#ffb27a" stroke-width="1.5" fill="none"/>')}
  </g></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['fsTail', 'fsDorsal', 'fsAnal', 'fsFin']); const tail = $('#fsTail'), fin = $('#fsFin'), dor = $('#fsDorsal'), swim = $('#fsSwim'), all = $('#fsAll'), mo = $('#fsMo'), mc = $('#fsMc');
    [.1, .55, 1.0].forEach(a => { tl.call(() => A('b-bubble'), null, a).set(mo, { opacity: 1 }, a).set(mc, { opacity: 0 }, a).set(mo, { opacity: 0 }, a + .18).set(mc, { opacity: 1 }, a + .18); bubbles(root, tl, a + .05, 196, 104, 3); });
    tl.to(tail, { rotation: 16, duration: .18, yoyo: true, repeat: 30, ease: 'sine.inOut' }, 0).to(fin, { rotation: 18, duration: .2, yoyo: true, repeat: 20 }, 0).to(dor, { rotation: 4, duration: .25, yoyo: true, repeat: 20 }, 0);
    tl.call(() => A('b-fish'), null, 1.5).to(all, { x: '+=380', duration: 3.2, ease: 'power1.in' }, 1.5).to(swim, { rotation: 3, svgOrigin: '124 100', duration: .35, yoyo: true, repeat: 8, ease: 'sine.inOut' }, 1.5).to(swim, { y: '-=6', duration: .6, yoyo: true, repeat: 4, ease: 'sine.inOut' }, 1.5); return tl; }
};
// =====================================================================================================================
// ZOO: three animals behind the sign. The lion roars (mouth opens, mane bristles), the elephant raises its trunk and trumpets, the giraffe stretches up and nibbles leaves
W.zoo = {
  svg: () => `<svg viewBox="0 0 300 200" overflow="visible"><defs><linearGradient id="zlB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f8cc6c"/><stop offset="1" stop-color="#d9962a"/></linearGradient><radialGradient id="zlM" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#c0773a"/><stop offset="1" stop-color="#6a3a18"/></radialGradient><linearGradient id="zeB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b3bdcc"/><stop offset="1" stop-color="#6f7b90"/></linearGradient><linearGradient id="zgB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbd873"/><stop offset="1" stop-color="#e5a638"/></linearGradient><linearGradient id="zsW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c98a4c"/><stop offset="1" stop-color="#9a5f2c"/></linearGradient>
  <clipPath id="zgN"><path d="M236 138C236 110 228 86 218 62L234 56C246 84 254 112 254 138Z"/></clipPath></defs>
  <ellipse cx="150" cy="180" rx="140" ry="7" fill="#000" opacity=".1"/>
  <g id="zSign"><rect x="104" y="6" width="6" height="104" rx="2" fill="#9a5f2c"/><rect x="190" y="6" width="6" height="104" rx="2" fill="#9a5f2c"/><rect x="108" y="12" width="84" height="30" rx="5" fill="url(#zsW)" stroke="#6e4118" stroke-width="2"/><text x="150" y="35" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="22" textLength="60" lengthAdjust="spacingAndGlyphs" fill="#fff4d6" stroke="#6e4118" stroke-width="1" paint-order="stroke">ZOO</text></g>
  <g id="zLion">${legP('zlL1', 26, 152, 26, 11, '#d6a04a', '#b9812e')}${legP('zlL2', 66, 152, 26, 11, '#d6a04a', '#b9812e')}${part('zlTail', 14, 140, '<path d="M14 140Q2 142 4 160" stroke="#d9962a" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="5" cy="163" rx="5" ry="7" fill="#6a3a18"/>')}<ellipse cx="46" cy="142" rx="36" ry="20" fill="url(#zlB)"/>${legP('zlL3', 36, 154, 24, 12, '#f1c267', '#d9962a')}${legP('zlL4', 74, 154, 24, 12, '#f1c267', '#d9962a')}
    ${part('zlMane', 88, 126, '<circle cx="88" cy="126" r="29" fill="url(#zlM)"/><g fill="#8a4c22"><path d="M62 112l-8 -6l10 -2z"/><path d="M60 128l-10 2l9 5z"/><path d="M68 144l-7 8l12 -3z"/><path d="M90 98l-2 -10l8 6z"/><path d="M112 102l6 -8l1 11z"/></g>')}<circle cx="90" cy="128" r="18" fill="#f6c870"/><circle cx="78" cy="112" r="5.6" fill="#f6c870" stroke="#6a3a18"/><circle cx="100" cy="110" r="5.6" fill="#f6c870" stroke="#6a3a18"/>
    <path id="zlMo" d="M96 134L114 132L113 140Q104 150 94 142Z" fill="#7d1f2a" opacity="0"/><ellipse cx="102" cy="134" rx="11" ry="7.5" fill="#fbe0a8"/><path d="M100 128L108 128L104 133Z" fill="#3a2418"/><circle cx="94" cy="122" r="2.8" fill="#1d1b1b"/>${part('zlJaw', 94, 140, '<path d="M94 140Q104 150 114 138Q104 142 94 140Z" fill="#f1cf8e"/><path d="M99 142l1.5 3l1.5 -3M105 142l1.5 3l1.5 -3" stroke="#fff" fill="#fff" stroke-width="1"/>')}<path id="zlSm" d="M96 138Q105 142 113 136" stroke="#7a4a2a" stroke-width="1.6" fill="none" stroke-linecap="round"/></g>
  <g id="zEle">${legP('zeL1', 126, 150, 30, 15, '#8190a4', '#6f7b90')}${legP('zeL2', 168, 150, 30, 15, '#8190a4', '#6f7b90')}${part('zeTail', 118, 134, '<path d="M118 134Q108 140 110 156" stroke="#6f7b90" stroke-width="3.5" fill="none" stroke-linecap="round"/>')}<ellipse cx="148" cy="138" rx="36" ry="24" fill="url(#zeB)"/>${legP('zeL3', 138, 152, 28, 16, '#a1adbf', '#7f8ca0')}${legP('zeL4', 176, 152, 28, 16, '#a1adbf', '#7f8ca0')}
    <circle cx="180" cy="118" r="20" fill="url(#zeB)"/>${part('zeTrunk', 192, 124, '<path d="M190 122C206 128 210 150 200 168" stroke="#7f8ca0" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M190 120C204 126 208 148 198 166" stroke="#a1adbf" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M196 140Q200 144 204 142M198 150Q202 154 205 152" stroke="#6f7b90" stroke-width="1.4" fill="none"/>')}
    <path d="M186 130Q196 134 194 144Q188 142 186 134Z" fill="#fff8e8" stroke="#e1d6bc"/><circle cx="186" cy="114" r="2.8" fill="#1d1b1b"/>${part('zeEar', 170, 108, '<ellipse cx="164" cy="122" rx="15" ry="21" fill="#9aa6b8" stroke="#6f7b90" stroke-width="1.4"/><ellipse cx="166" cy="124" rx="9" ry="14" fill="#e7b0b8"/>')}</g>
  <g id="zGir">${legP('zgL1', 238, 152, 28, 8, '#f1c25a', '#4a2c16')}${legP('zgL2', 262, 152, 28, 8, '#f1c25a', '#4a2c16')}<ellipse cx="252" cy="142" rx="30" ry="18" fill="url(#zgB)"/><g fill="#a8602a" opacity=".9"><path d="M238 136l8 -4l5 6l-6 6z"/><path d="M256 142l9 -2l2 8l-8 3z"/><path d="M270 132l7 2l-2 7l-7 -1z"/></g>${legP('zgL3', 246, 154, 26, 8, '#f6d070', '#4a2c16')}${legP('zgL4', 270, 154, 26, 8, '#f6d070', '#4a2c16')}
    ${part('zgNeck', 244, 132, '<path d="M236 138C236 110 228 86 218 62L234 56C246 84 254 112 254 138Z" fill="url(#zgB)"/><g clip-path="url(#zgN)" fill="#a8602a" opacity=".9"><path d="M236 118l9 -2l2 8l-9 2z"/><path d="M232 96l8 -2l2 8l-8 2z"/><path d="M240 76l8 -1l1 7l-8 1z"/></g><g id="zgHead"><ellipse cx="216" cy="62" rx="15" ry="9.5" transform="rotate(-18 216 62)" fill="url(#zgB)"/><ellipse cx="205" cy="64" rx="8" ry="6.5" fill="#f7dc9a"/><circle cx="201" cy="64" r="1.5" fill="#6a3a18"/><circle cx="218" cy="58" r="2.4" fill="#1d1b1b"/><path d="M224 54l3 -9M230 56l4 -9" stroke="#8a5a26" stroke-width="2.4" stroke-linecap="round"/><circle cx="227" cy="44" r="2.6" fill="#6a3a18"/><circle cx="234" cy="46" r="2.6" fill="#6a3a18"/></g>')}
    <g id="zgLv"><circle cx="196" cy="48" r="9" fill="#58b640"/><circle cx="206" cy="42" r="8" fill="#6cc84e"/><circle cx="188" cy="58" r="7" fill="#4aa83a"/><circle cx="204" cy="54" r="6.4" fill="#58b640"/><path d="M200 70L196 50" stroke="#8a5a26" stroke-width="2.4"/></g></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['zlTail', 'zlMane', 'zlJaw', 'zeTrunk', 'zeEar', 'zeTail', 'zgNeck']);
    const mane = $('#zlMane'), jaw = $('#zlJaw'), mo = $('#zlMo'), sm = $('#zlSm'), lion = $('#zLion'), tr = $('#zeTrunk'), ear = $('#zeEar'), ele = $('#zEle'), neck = $('#zgNeck'), lv = [...$('#zgLv').querySelectorAll('circle')];
    tl.call(() => A('b-roar'), null, .1).to(lion, { y: 3, duration: .15 }, .1).set(mo, { opacity: 1 }, .15).set(sm, { opacity: 0 }, .15).to(jaw, { rotation: 32, duration: .2, ease: 'back.out(2)' }, .15).to(mane, { scale: 1.12, duration: .2, ease: 'back.out(3)' }, .15)
      .to(lion, { x: 2, duration: .05, yoyo: true, repeat: 17 }, .3).to(mane, { rotation: 5, duration: .08, yoyo: true, repeat: 11 }, .3).to(jaw, { rotation: 0, duration: .2 }, 1.2).set(mo, { opacity: 0 }, 1.35).set(sm, { opacity: 1 }, 1.35).to(mane, { scale: 1, rotation: 0, duration: .3 }, 1.2).to(lion, { y: 0, x: 0, duration: .2 }, 1.2); waves(root, tl, .3, 124, 134, 1, '#8a5a26', 1.1);
    tl.call(() => A('b-trumpet'), null, 1.8).to(tr, { rotation: -160, duration: .35, ease: 'power2.out' }, 1.8).to(ear, { rotation: -16, duration: .12, yoyo: true, repeat: 7 }, 1.9).to(ele, { y: -2, duration: .1, yoyo: true, repeat: 7 }, 1.9).to(tr, { rotation: 0, duration: .5, ease: 'power2.inOut' }, 3.0); waves(root, tl, 1.95, 198, 70, 1, '#6f7b90', 1.1);
    tl.to(neck, { rotation: -9, duration: .5, ease: 'power2.inOut' }, 3.3);
    lv.forEach((c, i) => { const t = 3.9 + i * .65; tl.call(() => A('b-leaves'), null, t).to(neck, { rotation: -13, duration: .1, yoyo: true, repeat: 1 }, t).to(c, { scale: 0, svgOrigin: `${c.getAttribute('cx')} ${c.getAttribute('cy')}`, opacity: 0, duration: .15 }, t + .12).call(() => A('de-bite-soft'), null, t + .3).to(neck, { rotation: -10, duration: .07, yoyo: true, repeat: 5 }, t + .25); });
    tl.to(neck, { rotation: 0, duration: .6 }, 6.7).call(() => A('de-yum'), null, 6.8); hearts(root, tl, 6.85, 232, 36, 3); return tl; }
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
W.mice = PL(W.mouse, 3);
W.oranges = PL(W.orange, 3);
return W;})());
