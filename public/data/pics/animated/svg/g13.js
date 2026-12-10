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
// BALL / كرة: small hops that touch the ground; every touch squashes the ball and has its own thump
W.ball = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><radialGradient id="balG" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#7cc4ff"/><stop offset=".5" stop-color="#2f7fe0"/><stop offset="1" stop-color="#1a4aa8"/></radialGradient></defs>
  <rect x="20" y="182" width="190" height="6" rx="3" fill="#a8d878" opacity=".55"/><ellipse id="balSh" cx="115" cy="184" rx="44" ry="6" fill="#000" opacity=".16"/><g id="balAll"><circle cx="115" cy="136" r="46" fill="url(#balG)" stroke="#173f8f" stroke-width="3"/><path d="M69 136Q115 114 161 136M115 90Q96 136 115 182M115 90Q134 136 115 182" fill="none" stroke="#173f8f" stroke-width="2.5" opacity=".6"/><ellipse cx="96" cy="114" rx="14" ry="8" fill="#fff" opacity=".55" transform="rotate(-35 96 114)"/></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s), b = $('#balAll'), sh = $('#balSh'); gsap.set(b, { svgOrigin: '115 182' });
    let t = .1;
    [38, 26, 16, 9, 4].forEach(h => { const d = .12 + h / 190;
      tl.to(b, { y: -h, scaleX: .97, scaleY: 1.04, duration: d, ease: 'power2.out' }, t).to(sh, { scaleX: 1 - h / 120, opacity: .16 - h / 400, svgOrigin: '115 184', duration: d, ease: 'power2.out' }, t)
        .to(b, { y: 0, scaleX: 1, scaleY: 1, duration: d, ease: 'power2.in' }, t + d).to(sh, { scaleX: 1, opacity: .16, duration: d, ease: 'power2.in' }, t + d)
        .call(() => A('c-bounce'), null, t + 2 * d).to(b, { scaleX: 1.16, scaleY: .84, duration: .05 }, t + 2 * d).to(b, { scaleX: 1, scaleY: 1, duration: .1, ease: 'power1.out' }, t + 2 * d + .05); t += 2 * d + .12; });
    return tl; }
};
// =====================================================================================================================
// BRANCH / غصن: the branch itself grows out from the trunk, forks, stretches, then leaves unfold and the whole branch sways
W.branch = {
  svg: () => { const lf = (id, x, y, a) => part(id, x, y, `<path d="M${x} ${y}Q${x + 12} ${y - 26} ${x + 30} ${y - 30}Q${x + 26} ${y - 5} ${x} ${y}Z" fill="#7fd45a" stroke="#3b8a30" stroke-width="2.5" stroke-linejoin="round" transform="rotate(${a} ${x} ${y})"/><path d="M${x} ${y}L${x + 23} ${y - 23}" stroke="#d6f5b8" stroke-width="2.5" transform="rotate(${a} ${x} ${y})"/>`);
    return `<svg viewBox="0 0 230 200" overflow="visible"><rect x="2" y="150" width="46" height="46" rx="6" fill="#8a6a43" stroke="#5a3a14" stroke-width="3"/><path d="M14 160V190M30 156V192" stroke="#6b4a26" stroke-width="3" fill="none" opacity=".6"/><g id="brnAll">
    <path id="brnM" d="M40 168Q56 142 86 122Q118 102 154 88Q178 76 204 44" stroke="#7a5a3a" stroke-width="11" fill="none" stroke-linecap="round"/><path id="brnT1" d="M104 112Q120 132 150 136" stroke="#7a5a3a" stroke-width="7" fill="none" stroke-linecap="round"/><path id="brnT2" d="M146 90Q170 106 192 98" stroke="#7a5a3a" stroke-width="6" fill="none" stroke-linecap="round"/><path id="brnT3" d="M74 130Q70 108 58 96" stroke="#7a5a3a" stroke-width="5" fill="none" stroke-linecap="round"/>
    ${lf('brnA', 58, 96, -70)}${lf('brnB', 98, 112, -20)}${lf('brnC', 130, 98, 10)}${lf('brnD', 158, 82, -30)}${lf('brnE', 150, 136, 40)}${lf('brnF', 204, 44, -50)}${lf('brnG', 192, 98, 20)}</g></svg>`; },
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s), ids = ['brnA', 'brnB', 'brnC', 'brnD', 'brnE', 'brnF', 'brnG'], all = $('#brnAll'); pv(root, ids); gsap.set(all, { svgOrigin: '30 170' });
    const draw = (sel, t, d) => { const p = $(sel), L = p.getTotalLength(); gsap.set(p, { strokeDasharray: L, strokeDashoffset: L, opacity: 0 }); tl.set(p, { opacity: 1 }, t).to(p, { strokeDashoffset: 0, duration: d, ease: 'power1.out' }, t); };
    ids.forEach(id => gsap.set($('#' + id), { scale: 0 }));
    tl.call(() => A('sprout'), null, .1); draw('#brnM', .1, 1.0); draw('#brnT3', .7, .35); draw('#brnT1', .9, .4); draw('#brnT2', 1.2, .4);
    ids.forEach((id, i) => tl.to($('#' + id), { scale: 1.12, duration: .35, ease: 'back.out(2.4)' }, 1.5 + i * .12).to($('#' + id), { scale: 1, duration: .15 }, 1.85 + i * .12));
    tl.call(() => A('b-leaves'), null, 2.5).to(all, { rotation: -3, duration: .35, repeat: 5, yoyo: true, ease: 'sine.inOut' }, 2.5).to(all, { rotation: 0, duration: .3 }, 4.4);
    sparkles(root, tl, 2.0, 120, 70, 5, '#d6f5b8', 70); return tl; }
};
// =====================================================================================================================
// FIG / تين: a ripe purple fig sways, splits open to show the pink inside full of seeds, sparkles, closes again
W.fig = {
  svg: () => { const sil = 'M115 36C107 36 103 48 101 60C72 78 56 108 62 140C68 170 94 186 115 186C136 186 162 170 168 140C174 108 158 78 129 60C127 48 123 36 115 36Z', seeds = [[100, 120], [118, 108], [134, 124], [108, 142], [126, 152], [90, 140], [142, 104], [114, 130], [130, 140], [98, 102], [120, 168], [102, 158], [142, 146], [86, 120], [146, 124], [112, 92]];
    const skin = (clip, hl) => `<g clip-path="url(#${clip})"><path d="${sil}" fill="url(#figP)" stroke="#220e3a" stroke-width="3.5" stroke-linejoin="round"/><path d="${hl}" stroke="#d9a8e8" stroke-opacity=".35" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M88 96Q80 140 96 172M100 84Q92 130 108 178M138 84Q146 130 132 178M150 100Q158 140 142 170" stroke="#1c0a30" stroke-opacity=".25" stroke-width="2.5" fill="none"/><circle cx="115" cy="182" r="3.5" fill="#c9a0d8" opacity=".8"/></g>`;
    return `<svg viewBox="0 0 230 200" overflow="visible"><defs><clipPath id="figCL"><rect x="0" y="0" width="115" height="200"/></clipPath><clipPath id="figCR"><rect x="115" y="0" width="115" height="200"/></clipPath>
    <linearGradient id="figP" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a4a9a"/><stop offset=".55" stop-color="#5a2a78"/><stop offset="1" stop-color="#2e1450"/></linearGradient><radialGradient id="figI" cx=".5" cy=".6" r=".6"><stop offset="0" stop-color="#ff8a98"/><stop offset=".7" stop-color="#e0405e"/><stop offset="1" stop-color="#b82a48"/></radialGradient></defs>${SHW(60)}
    <path d="M115 40V22Q116 12 128 10" stroke="#6a8a3a" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M128 10Q150 -2 168 12Q150 26 128 10Z" fill="#5fb44a" stroke="#3b8a30" stroke-width="2.5"/>
    <g id="figIn"><path d="${sil}" fill="#f0f0c0" stroke="#d8d890" stroke-width="3" stroke-linejoin="round"/><path d="${sil}" transform="translate(115 118) scale(.88) translate(-115 -118)" fill="url(#figI)"/><path d="M115 70Q100 100 108 140M115 70Q130 100 124 140" stroke="#ffb0b8" stroke-width="2" fill="none" opacity=".6"/><g fill="#ffe6a8" stroke="#c88a3a" stroke-width=".8">${seeds.map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.4" ry="1.6" transform="rotate(${(x * 7) % 90} ${x} ${y})"/>`).join('')}</g></g>
    ${part('figL', 62, 120, skin('figCL', 'M76 104Q72 134 84 160'))}${part('figR', 168, 120, skin('figCR', 'M154 130Q152 150 142 166'))}</svg>`; },
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['figL', 'figR']); const L = $('#figL'), R = $('#figR');
    tl.to([L, R], { rotation: 3, svgOrigin: '115 186', duration: .18, repeat: 3, yoyo: true, ease: 'sine.inOut' }, .2);
    tl.call(() => A('pop'), null, 1.0).to(L, { scaleX: .05, duration: .45, ease: 'power2.inOut' }, 1.0).to(R, { scaleX: .05, duration: .45, ease: 'power2.inOut' }, 1.0);
    sparkles(root, tl, 1.5, 115, 110, 6, '#ffe6a8', 46); tl.call(() => A('c-sparkle'), null, 1.5);
    tl.to([L, R], { opacity: 0, duration: .12 }, 1.4).set([L, R], { opacity: 1 }, 3.15).to(L, { scaleX: 1, duration: .45, ease: 'power2.inOut' }, 3.2).to(R, { scaleX: 1, duration: .45, ease: 'power2.inOut' }, 3.2); return tl; }
};
// =====================================================================================================================
// MESSAGE / رسالة: the flap opens, the letter slides OUT of the envelope (the front pocket stays in front of it) with hearts
W.message = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="msgG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ecd0a0"/><stop offset="1" stop-color="#c8a06a"/></linearGradient></defs>${SHW(86)}
  <path d="M26 82H204V172Q204 180 196 180H34Q26 180 26 172Z" fill="#b88d58" stroke="#8a6a3a" stroke-width="3.5" stroke-linejoin="round"/>
  ${part('msgFo', 115, 82, '<path d="M26 82L115 22L204 82Z" fill="#a67c48" stroke="#8a6a3a" stroke-width="3.5" stroke-linejoin="round"/>')}
  <clipPath id="msgClip"><rect x="0" y="-60" width="230" height="238"/></clipPath><g clip-path="url(#msgClip)">${part('msgLt', 115, 130, '<rect x="52" y="60" width="126" height="130" rx="5" fill="#fff" stroke="#c4cfdb" stroke-width="3"/><path d="M68 80H162M68 96H150M68 112H158M68 128H130" stroke="#b6c4d4" stroke-width="4" stroke-linecap="round"/><path d="M140 150C128 142 132 132 140 138C148 132 152 142 140 150Z" fill="#ff6f86"/>')}</g>
  <path d="M26 82L115 140L204 82V172Q204 180 196 180H34Q26 180 26 172Z" fill="url(#msgG)" stroke="#8a6a3a" stroke-width="3.5" stroke-linejoin="round"/><path d="M26 172L84 124M204 172L146 124" stroke="#8a6a3a" stroke-width="2.5" fill="none" opacity=".7"/>
  ${part('msgFl', 115, 82, '<path d="M26 82H204L115 140Z" fill="#dcb67e" stroke="#8a6a3a" stroke-width="3.5" stroke-linejoin="round"/><circle cx="115" cy="122" r="7" fill="#d84a3a" stroke="#8a2a1a" stroke-width="2"/>')}</svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['msgLt', 'msgFl', 'msgFo']); const lt = $('#msgLt'), fl = $('#msgFl'), fo = $('#msgFo'), ly = gsap.getProperty(lt, 'y'); gsap.set(lt, { y: ly + 92 }); gsap.set(fo, { scaleY: 0 });
    tl.call(() => A('de-unwrap'), null, .2).to(fl, { scaleY: 0, duration: .22, ease: 'power2.in' }, .2).to(fo, { scaleY: 1, duration: .25, ease: 'power2.out' }, .42)
      .call(() => A('b-paper'), null, .8).to(lt, { y: ly - 40, duration: .75, ease: 'power2.out' }, .8).call(() => A('pop'), null, 1.55);
    hearts(root, tl, 1.6, 115, 40, 3); sparkles(root, tl, 1.7, 115, 30, 4, '#fff3a0', 56);
    tl.to(lt, { y: ly + 92, duration: .6, ease: 'power2.in' }, 3.1).to(fo, { scaleY: 0, duration: .22 }, 3.7).to(fl, { scaleY: 1, duration: .25 }, 3.85); return tl; }
};
// =====================================================================================================================
// NET / شبكة (fishing net): the net dips into the water, the fish swims in, the net lifts it out, the fish flaps and drips
W.net = {
  svg: () => { const fish = id => `<g id="${id}"><path d="M20 0Q8 -16 -18 -14Q-12 -2 -18 14Q8 16 20 0Z" fill="#ff9a2e" stroke="#c4601a" stroke-width="2.5" stroke-linejoin="round"/><path d="M-16 -4L-30 -14V14L-16 4Z" fill="#e8741a" stroke="#c4601a" stroke-width="2.5" stroke-linejoin="round"/><path d="M-4 -12Q4 -22 8 -12" fill="#e8741a"/><circle cx="12" cy="-3" r="3.2" fill="#fff"/><circle cx="12.8" cy="-3" r="1.6" fill="#222"/><path d="M0 -10Q-4 0 0 10" stroke="#fff" stroke-opacity=".6" stroke-width="3" fill="none"/></g>`;
    return `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="netW" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d9a066"/><stop offset="1" stop-color="#a8683a"/></linearGradient><linearGradient id="netSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd4f4"/><stop offset="1" stop-color="#3a8ed0"/></linearGradient></defs>
    <g id="netFs" transform="translate(150 158)">${fish('netF1')}</g>
    <g id="netAll"><path d="M222 6L176 60" stroke="url(#netW)" stroke-width="8" stroke-linecap="round"/><path d="M92 62Q98 118 130 120Q164 118 168 62" fill="#fff" fill-opacity=".25" stroke="#2f7a4a" stroke-width="2.5" stroke-linejoin="round"/><g stroke="#2f7a4a" stroke-width="1.8" opacity=".8" fill="none"><path d="M104 70Q108 100 118 116M120 66Q122 100 126 120M136 66Q136 100 132 120M152 68Q146 100 140 116M96 84Q130 94 164 84M100 100Q130 110 160 100"/></g>
    <g id="netC" opacity="0" transform="translate(130 84)">${fish('netF2')}</g><ellipse cx="130" cy="62" rx="40" ry="11" fill="none" stroke="#2f7a4a" stroke-width="5"/></g>
    <rect x="0" y="130" width="230" height="70" fill="url(#netSea)" opacity=".55"/><path d="M0 130Q15 122 30 130T60 130T90 130T120 130T150 130T180 130T210 130T240 130" fill="none" stroke="#fff" stroke-width="3" opacity=".8"/></svg>`; },
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s), net = $('#netAll'), fs = $('#netFs'), fc = $('#netC'); gsap.set(fc, { opacity: 0 }); pv(root, ['netF1', 'netF2']);
    const g = ns => ns; // hoop mouth centre at rest = (130,62); net lowers by (-64,+66) so the mouth sits at (66,128) with the bag under water
    tl.to(fs, { x: '-=6', y: '+=2', duration: .3, repeat: 7, yoyo: true, ease: 'sine.inOut' }, 0).call(() => A('b-whoosh'), null, .25).to(net, { x: -64, y: 66, duration: .8, ease: 'power2.inOut' }, .25).call(() => A('de-splash'), null, .9);
    bubbles(root, tl, 1.0, 74, 150, 4);
    tl.to(fs, { x: '-=84', duration: .7, ease: 'power1.inOut' }, 1.2).set(fs, { opacity: 0 }, 1.9).set(fc, { opacity: 1 }, 1.9);
    tl.call(() => A('b-whoosh'), null, 2.1).to(net, { x: -10, y: -6, duration: .9, ease: 'power2.out' }, 2.1).call(() => A('de-fish-move'), null, 2.9).to(fc, { rotation: 14, duration: .12, repeat: 7, yoyo: true }, 3.0);
    const dr = root.querySelector('svg'); for (let i = 0; i < 5; i++) { const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('r', 3); c.setAttribute('cx', 98 + i * 11); c.setAttribute('cy', 100); c.setAttribute('fill', '#8fd4f4'); c.setAttribute('opacity', 0); fx2(dr).appendChild(c); tl.set(c, { opacity: 1 }, 3.0 + i * .08).to(c, { y: 70, duration: .5, ease: 'power1.in' }, 3.0 + i * .08).to(c, { opacity: 0, duration: .12 }, 3.45 + i * .08); }
    return tl; }
};
// =====================================================================================================================
// SADDLE / سرج: a horse with the saddle on its back stands and trots on the spot: the saddle bounces, the stirrup swings, hooves clip-clop
W.saddle = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="shB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d98a45"/><stop offset="1" stop-color="#a9591f"/></linearGradient><linearGradient id="shD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c47a38"/><stop offset="1" stop-color="#8f4a18"/></linearGradient><linearGradient id="shM" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5a3016"/><stop offset="1" stop-color="#2e170a"/></linearGradient></defs>
  <g id="shAll"><ellipse cx="104" cy="176" rx="72" ry="6" fill="#000" opacity=".12"/>
  ${legP('shLBF', 74, 112, 62, 13, '#a9591f', '#3a2412')}${legP('shLFF', 140, 112, 62, 13, '#a9591f', '#3a2412')}
  ${part('shTail', 52, 92, '<path d="M54 90C30 96 20 124 30 152C36 140 40 130 46 124C44 140 46 152 52 162C58 142 56 118 60 100Z" fill="url(#shM)"/>')}
  <g id="shBody"><ellipse cx="104" cy="100" rx="58" ry="29" fill="url(#shB)"/><ellipse cx="100" cy="116" rx="48" ry="12" fill="#e4a468" opacity=".55"/><path d="M76 78Q104 70 132 78" stroke="#fff" stroke-opacity=".18" stroke-width="6" fill="none" stroke-linecap="round"/></g>
  <g id="shSad"><path d="M72 84Q104 66 138 84L134 108Q104 118 76 108Z" fill="#d84a3a" stroke="#8a2a1a" stroke-width="3" stroke-linejoin="round"/><path d="M82 78Q104 62 128 78Q124 90 104 92Q86 90 82 78Z" fill="#8a5226" stroke="#5a3a14" stroke-width="3" stroke-linejoin="round"/><path d="M84 76Q104 66 126 76" fill="none" stroke="#e8b06a" stroke-width="3" stroke-linecap="round"/><path d="M92 74Q82 68 78 72" stroke="#8a5226" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="104" cy="70" r="3.6" fill="#ffd23f" stroke="#c78d1d" stroke-width="1.6"/><path d="M72 86Q104 100 136 86" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2.5" stroke-dasharray="4 4"/>
${part('shStir', 100, 94, '<path d="M100 94L104 122" stroke="#5a3a14" stroke-width="4" stroke-linecap="round"/><path d="M95 122H113V134H95Z" fill="none" stroke="#c4cfdb" stroke-width="4" stroke-linejoin="round"/>')}</g>${legP('shLBN', 60, 114, 62, 15, '#c47a38', '#3a2412')}${legP('shLFN', 128, 114, 62, 15, '#c47a38', '#3a2412')}
  ${part('shHead', 134, 84, `<path d="M122 86C126 60 140 36 158 28L178 50C166 62 160 80 158 102Z" fill="url(#shB)"/>
    <path d="M154 22C148 38 136 56 124 80C132 56 138 40 152 26" fill="none"/>
    <path d="M160 24C146 34 134 56 124 82" stroke="#3a1c0a" stroke-width="13" fill="none" stroke-linecap="round" id="shManeP"/>
    <path d="M154 26C140 40 130 60 124 80M162 26C150 40 138 58 130 82" stroke="#5a3016" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>
    <ellipse cx="177" cy="50" rx="31" ry="15" transform="rotate(52 177 50)" fill="url(#shB)"/>
    <ellipse cx="194" cy="73" rx="12.5" ry="10" transform="rotate(52 194 73)" fill="#f1c9a2"/>
    <path d="M162 24L158 6L172 18Z" fill="#a9591f"/><path d="M162 22L160 11L168 18Z" fill="#f2a7a0"/>
    <path d="M168 28Q176 14 186 26Q178 34 168 34Z" fill="#3a1c0a"/>
    <ellipse cx="200" cy="77" rx="3.4" ry="2.4" transform="rotate(52 200 77)" fill="#5a3016"/>
    <ellipse cx="177" cy="46" rx="5.5" ry="6.4" fill="#2a1710"/><circle cx="178.8" cy="44" r="2" fill="#fff"/><path d="M170 39Q177 35 184 39" stroke="#3a1c0a" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path id="shSmile" d="M190 83Q198 86 205 80" stroke="#6b3412" stroke-width="2" fill="none" stroke-linecap="round"/>
    <g id="shMouth" opacity="0"><path d="M188 80L206 68L212 80L198 92Z" fill="#7d1f2a"/><path d="M190 80L206 70L208 74L194 84Z" fill="#fff"/><ellipse cx="203" cy="82" rx="6" ry="3" transform="rotate(-30 203 82)" fill="#ff8fa0"/></g>`)}
  </g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['shLBF', 'shLFF', 'shLBN', 'shLFN', 'shTail', 'shHead', 'shStir']);
    const head = $('#shHead'), tail = $('#shTail'), sad = $('#shSad'), st = $('#shStir'), body = $('#shBody'), all = $('#shAll'), legs = [[$('#shLFN'), 0], [$('#shLBF'), 0], [$('#shLFF'), 1], [$('#shLBN'), 1]];
    tl.call(() => A('b-hooves'), null, .2);
    legs.forEach(([el, ph]) => tl.fromTo(el, { rotation: ph ? 16 : -16 }, { rotation: ph ? -16 : 16, immediateRender: false, duration: .21, repeat: 13, yoyo: true, ease: 'sine.inOut' }, .2));
    tl.to([body, sad], { y: -3, duration: .21, repeat: 13, yoyo: true, ease: 'sine.inOut' }, .2).to(st, { rotation: 16, duration: .21, repeat: 13, yoyo: true, ease: 'sine.inOut' }, .2).to(head, { rotation: 5, duration: .42, repeat: 6, yoyo: true, ease: 'sine.inOut' }, .2).to(tail, { rotation: 12, duration: .25, repeat: 10, yoyo: true, ease: 'sine.inOut' }, .2);
    sparkles(root, tl, .6, 104, 74, 4, '#ffd23f', 40); return tl; }
};
// =====================================================================================================================
// WHALE / حوت: the whale rises and sinks in the sea, flaps its tail and blows a tall fountain from its blowhole (whale song)
W.whale = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="whB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f9de6"/><stop offset="1" stop-color="#2a62b8"/></linearGradient><linearGradient id="whSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd4f4"/><stop offset="1" stop-color="#3f94dc"/></linearGradient></defs>
  <g id="whAll">${part('whSp', 140, 84, '<path d="M140 84V50M140 50Q128 32 112 40M140 50Q152 32 168 40" stroke="#c8ecff" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="112" cy="40" r="4" fill="#c8ecff"/><circle cx="168" cy="40" r="4" fill="#c8ecff"/>')}
  ${part('whTl', 62, 134, '<path d="M66 134Q38 134 30 108Q14 106 6 88Q26 88 34 98Q36 82 28 68Q52 80 52 100Q56 118 72 124Z" fill="url(#whB)" stroke="#1e4a98" stroke-width="3" stroke-linejoin="round"/>')}
  <path d="M44 130Q40 88 106 82Q174 80 198 116Q204 148 170 158Q112 176 64 156Q48 148 44 130Z" fill="url(#whB)" stroke="#1e4a98" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M64 146Q112 172 172 152Q192 146 198 128Q150 152 104 150Q80 148 64 138Z" fill="#eaf5ff"/>
  <path d="M140 84Q146 80 152 84" stroke="#1e4a98" stroke-width="3" fill="none" stroke-linecap="round"/>
  ${part('whFl', 112, 140, '<path d="M112 140Q100 160 120 168Q130 156 128 140Z" fill="#3a82d4" stroke="#1e4a98" stroke-width="3" stroke-linejoin="round"/>')}
  <circle cx="176" cy="112" r="6.5" fill="#fff"/><circle cx="177.5" cy="112.5" r="3.6" fill="#1c2a4a"/><path d="M186 132Q198 134 204 124" stroke="#1e4a98" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="164" cy="126" rx="7" ry="4" fill="#ff9aa8" opacity=".5"/></g>
  <path d="M-10 150Q10 140 30 150T70 150T110 150T150 150T190 150T230 150T270 150V210H-10Z" fill="url(#whSea)" opacity=".7"/><path id="whWv" d="M-10 150Q10 140 30 150T70 150T110 150T150 150T190 150T230 150T270 150" stroke="#fff" stroke-width="3" fill="none" opacity=".85"/></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['whTl', 'whSp', 'whFl']); const all = $('#whAll'), tail = $('#whTl'), sp = $('#whSp'), fl = $('#whFl'), wv = $('#whWv'); gsap.set(sp, { scaleY: 0, opacity: 0 });
    tl.call(() => A('c-whale'), null, .1).to(all, { y: 6, duration: .7, repeat: 5, yoyo: true, ease: 'sine.inOut' }, .1).to(tail, { rotation: 16, duration: .35, repeat: 11, yoyo: true, ease: 'sine.inOut' }, .1).to(fl, { rotation: 14, duration: .35, repeat: 11, yoyo: true, ease: 'sine.inOut' }, .1).to(wv, { x: -40, duration: 4, ease: 'none' }, 0);
    [1.0, 2.6].forEach(t => { tl.call(() => A('b-whoosh'), null, t).set(sp, { opacity: 1 }, t).to(sp, { scaleY: 1, duration: .45, ease: 'back.out(1.8)' }, t).to(sp, { scaleY: .85, duration: .3, yoyo: true, repeat: 1 }, t + .45).to(sp, { opacity: 0, scaleY: 0, duration: .3 }, t + 1.1); bubbles(root, tl, t + .3, 140, 46, 4, '#ffffff'); });
    return tl; }
};
// =====================================================================================================================
// PENGUIN / بطريق: waddles from foot to foot, flippers flapping, beak open for a call
W.penguin = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="pnB" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3a4660"/><stop offset="1" stop-color="#1c2438"/></linearGradient></defs>
  <ellipse id="pnSh" cx="115" cy="186" rx="52" ry="6" fill="#000" opacity=".14"/><rect x="40" y="182" width="150" height="8" rx="4" fill="#dff2ff"/>
  <g id="pnAll">${part('pnFL', 106, 176, '<ellipse cx="96" cy="178" rx="18" ry="7" fill="#ff9a2e" stroke="#c4601a" stroke-width="2.5"/>')}${part('pnFR', 124, 176, '<ellipse cx="136" cy="178" rx="18" ry="7" fill="#ff9a2e" stroke="#c4601a" stroke-width="2.5"/>')}
  <g id="pnBody"><path d="M115 56C84 56 70 86 70 120C70 156 90 178 115 178C140 178 160 156 160 120C160 86 146 56 115 56Z" fill="url(#pnB)" stroke="#10182a" stroke-width="3.5"/><path d="M115 100C92 100 84 124 88 146C92 166 104 174 115 174C126 174 138 166 142 146C146 124 138 100 115 100Z" fill="#fff"/>
  <circle cx="115" cy="52" r="30" fill="#2a3450" stroke="#10182a" stroke-width="3.5"/><path d="M92 56Q92 40 105 44Q115 50 125 44Q138 40 138 56Q136 76 115 78Q94 76 92 56Z" fill="#fff"/>
  <circle cx="104" cy="52" r="4.4" fill="#10182a"/><circle cx="126" cy="52" r="4.4" fill="#10182a"/><circle cx="105.4" cy="50.6" r="1.5" fill="#fff"/><circle cx="127.4" cy="50.6" r="1.5" fill="#fff"/><ellipse cx="96" cy="64" rx="5" ry="3" fill="#ff9aa8" opacity=".6"/><ellipse cx="134" cy="64" rx="5" ry="3" fill="#ff9aa8" opacity=".6"/>
  <path d="M106 62L115 80L124 62Z" fill="#ff9a2e" stroke="#c4601a" stroke-width="2" stroke-linejoin="round"/>${part('pnBk', 106, 62, '<path d="M108 66L115 84L122 66Z" fill="#ff7a1e" stroke="#c4601a" stroke-width="2" stroke-linejoin="round" opacity="0"/>')}</g>
  ${part('pnWL', 74, 90, '<path d="M76 88Q50 100 56 136Q70 126 82 110Z" fill="#2a3450" stroke="#10182a" stroke-width="3" stroke-linejoin="round"/>')}${part('pnWR', 156, 90, '<path d="M154 88Q180 100 174 136Q160 126 148 110Z" fill="#2a3450" stroke="#10182a" stroke-width="3" stroke-linejoin="round"/>')}</g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['pnFL', 'pnFR', 'pnWL', 'pnWR']); const all = $('#pnAll'), wl = $('#pnWL'), wr = $('#pnWR'), fl = $('#pnFL'), fr = $('#pnFR'); gsap.set(all, { svgOrigin: '115 178' });
    tl.call(() => A('b-quack'), null, .1).to(all, { rotation: 7, duration: .26, repeat: 13, yoyo: true, ease: 'sine.inOut' }, .1).to(wl, { rotation: -22, duration: .26, repeat: 13, yoyo: true, ease: 'sine.inOut' }, .1).to(wr, { rotation: 22, duration: .26, repeat: 13, yoyo: true, ease: 'sine.inOut' }, .1);
    tl.to(fl, { y: '-=5', duration: .26, repeat: 13, yoyo: true, ease: 'power1.inOut' }, .1).to(fr, { y: '-=5', duration: .26, repeat: 13, yoyo: true, ease: 'power1.inOut' }, .36);
    tl.call(() => A('tiptap'), null, .12); waves(root, tl, .3, 148, 62, 1, '#7f8da3', .8); hearts(root, tl, 3.0, 115, 40, 3);
    tl.to(wl, { rotation: -50, duration: .3 }, 3.7).to(wr, { rotation: 50, duration: .3 }, 3.7).to([wl, wr], { rotation: 0, duration: .3 }, 4.1); return tl; }
};
// =====================================================================================================================
// ROOSTER / ديك: the sun peeps up, the rooster throws its head back and crows, sound waves, tail feathers shake
W.rooster = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="rsB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f08a3a"/><stop offset="1" stop-color="#c4501a"/></linearGradient></defs>
  <g id="rsSun"><circle cx="196" cy="178" r="30" fill="#ffd23f"/><g stroke="#ffd23f" stroke-width="5" stroke-linecap="round"><path d="M196 134V120M164 146L154 136M228 146L238 136M154 178H140M238 178H252"/></g></g>
  <ellipse cx="104" cy="186" rx="56" ry="6" fill="#000" opacity=".12"/>
  <g id="rsAll">${part('rsTl', 70, 112, '<path d="M72 118Q36 110 28 70Q50 80 58 96Q48 64 60 40Q70 70 74 94Q78 64 96 52Q90 84 86 106Z" fill="#2e9e5a" stroke="#1a6a38" stroke-width="2.5" stroke-linejoin="round"/><path d="M62 96Q54 72 60 52M78 92Q80 76 90 62" stroke="#3a6fd8" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M60 102Q40 90 34 80" stroke="#e8483a" stroke-width="5" fill="none" stroke-linecap="round"/>')}
  <path d="M96 168V186M120 168V186M88 186H104M112 186H128" stroke="#e8a020" stroke-width="6" stroke-linecap="round"/>
  <ellipse cx="104" cy="128" rx="48" ry="42" fill="url(#rsB)" stroke="#8a3410" stroke-width="3.5"/><path d="M70 130Q90 160 128 150Q110 172 80 160Z" fill="#a8400e" opacity=".5"/>
  ${part('rsWg', 98, 120, '<path d="M98 112Q132 112 138 136Q120 152 92 140Q86 124 98 112Z" fill="#e8b04a" stroke="#8a3410" stroke-width="2.5" stroke-linejoin="round"/>')}
  ${part('rsHd', 126, 96, '<path d="M120 108Q124 76 140 66L152 84Q146 96 150 110Z" fill="url(#rsB)" stroke="#8a3410" stroke-width="3" stroke-linejoin="round"/><circle cx="142" cy="62" r="22" fill="url(#rsB)" stroke="#8a3410" stroke-width="3.5"/><path d="M132 44Q130 30 138 34Q140 22 148 32Q154 24 156 38Q160 36 156 48Z" fill="#e8302a" stroke="#a01818" stroke-width="2.5" stroke-linejoin="round"/><path d="M150 76Q146 92 156 94Q162 84 156 74Z" fill="#e8302a" stroke="#a01818" stroke-width="2"/><circle cx="148" cy="58" r="4.4" fill="#fff"/><circle cx="149.4" cy="58.4" r="2.4" fill="#10182a"/><path d="M160 54L180 62L160 68Z" fill="#ffc83a" stroke="#c4901a" stroke-width="2" stroke-linejoin="round"/><g id="rsBk" opacity="0"><path d="M160 64L182 74L160 76Z" fill="#ffb01a" stroke="#c4901a" stroke-width="2" stroke-linejoin="round"/></g>')}</g>
  <rect x="0" y="182" width="230" height="18" fill="#7ac850"/></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['rsTl', 'rsHd', 'rsWg']); const hd = $('#rsHd'), tail = $('#rsTl'), wg = $('#rsWg'), sun = $('#rsSun'), bk = $('#rsBk'); gsap.set(sun, { y: 50 });
    tl.to(sun, { y: 0, duration: 1.0, ease: 'power1.out' }, 0);
    tl.call(() => A('de-crow'), null, .5).to(hd, { rotation: -22, duration: .3, ease: 'power2.out' }, .5).set(bk, { opacity: 1 }, .55).to(hd, { rotation: -14, duration: .25, repeat: 5, yoyo: true, ease: 'sine.inOut' }, .8).to(bk, { scaleY: .5, svgOrigin: '160 68', duration: .25, repeat: 5, yoyo: true }, .8).to(tail, { rotation: 6, duration: .2, repeat: 9, yoyo: true }, .5).to(wg, { rotation: -12, duration: .2, repeat: 9, yoyo: true }, .5);
    waves(root, tl, .8, 190, 62, 1, '#7f8da3', 1); waves(root, tl, 1.6, 190, 62, 1, '#7f8da3', .8);
    tl.to(hd, { rotation: 0, duration: .3 }, 2.6).set(bk, { opacity: 0 }, 2.7); return tl; }
};
// =====================================================================================================================
// TRAIN / قطار: the steam train chugs along: wheels turn, the rails and sleepers run backwards, smoke puffs, the horn toots
W.train = {
  svg: () => { const wh = (id, cx, r) => part(id, cx, 160, `<circle cx="${cx}" cy="160" r="${r}" fill="#2b2f3a" stroke="#10131a" stroke-width="3"/><circle cx="${cx}" cy="160" r="${r - 6}" fill="#c4cfdb"/><circle cx="${cx}" cy="160" r="3.5" fill="#2b2f3a"/><path d="M${cx - r + 6} 160H${cx + r - 6}M${cx} ${160 - r + 6}V${160 + r - 6}" stroke="#2b2f3a" stroke-width="3"/>`);
    return `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="trB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8483a"/><stop offset="1" stop-color="#a82a20"/></linearGradient></defs>
    <g id="trSl">${Array.from({ length: 9 }, (_, i) => `<rect x="${-10 + i * 40}" y="182" width="26" height="8" rx="2" fill="#8a6a43"/>`).join('')}</g><rect x="0" y="176" width="230" height="5" fill="#9aa6b6"/>
    <g id="trAll"><path d="M-6 112H40V160H-6Z" fill="#3a6fd8" stroke="#1a3a8a" stroke-width="3" stroke-linejoin="round"/><path d="M-6 104H44V114H-6Z" fill="#2a4fa8" stroke="#1a3a8a" stroke-width="3" stroke-linejoin="round"/><rect x="10" y="124" width="18" height="16" rx="3" fill="#ffe9a0" stroke="#1a3a8a" stroke-width="2.5"/><path d="M40 150H52" stroke="#2b2f3a" stroke-width="5"/>
    <rect x="150" y="78" width="20" height="30" rx="3" fill="#2b2f3a"/><path d="M146 72H174L168 80H152Z" fill="#2b2f3a"/>
    <rect x="52" y="108" width="122" height="44" rx="10" fill="url(#trB)" stroke="#7a1a12" stroke-width="3.5"/><rect x="174" y="116" width="14" height="36" rx="4" fill="#4a5568" stroke="#2b2f3a" stroke-width="3"/><circle cx="196" cy="132" r="9" fill="#ffe14a" stroke="#c78d1d" stroke-width="2.5"/><path d="M188 152L214 172V152Z" fill="#4a5568" stroke="#2b2f3a" stroke-width="3" stroke-linejoin="round"/>
    <rect x="56" y="76" width="50" height="76" rx="6" fill="#3a6fd8" stroke="#1a3a8a" stroke-width="3.5"/><path d="M52 76H110L104 68H58Z" fill="#2a4fa8" stroke="#1a3a8a" stroke-width="3" stroke-linejoin="round"/><rect x="66" y="86" width="30" height="24" rx="4" fill="#bfe6ff" stroke="#1a3a8a" stroke-width="2.5"/><circle cx="118" cy="96" r="7" fill="#ffd23f" stroke="#c78d1d" stroke-width="2.5"/><path d="M108 122H168" stroke="#fff" stroke-opacity=".5" stroke-width="3"/>
    ${wh('trW1', 78, 20)}${wh('trW2', 124, 16)}${wh('trW3', 164, 16)}<path d="M78 160H164" stroke="#c4cfdb" stroke-width="5" stroke-linecap="round"/></g><g id="trSm"></g></svg>`; },
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['trW1', 'trW2', 'trW3']); const all = $('#trAll'), sl = $('#trSl'), svg = root.querySelector('svg');
    tl.call(() => A('c-trainhorn'), null, .1).call(() => A('c-chuff'), null, 1.4).call(() => A('c-chuff'), null, 3.2);
    tl.to(sl, { x: -80, duration: 2.0, ease: 'none', repeat: 2 }, .2);
    ['trW1', 'trW2', 'trW3'].forEach(id => tl.to($('#' + id), { rotation: 1080, duration: 5.6, ease: 'none' }, .2));
    tl.to(all, { y: -1.5, duration: .12, repeat: 40, yoyo: true }, .2);
    const g = fx2(svg); for (let i = 0; i < 9; i++) { const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('r', 7); c.setAttribute('cx', 160); c.setAttribute('cy', 70); c.setAttribute('fill', '#f4f6f8'); c.setAttribute('stroke', '#cfd6de'); c.setAttribute('stroke-width', 2); c.setAttribute('opacity', 0); g.appendChild(c); const t = .5 + i * .5;
      tl.set(c, { opacity: .95 }, t).to(c, { x: -50 - i * 3, y: -52, scale: 2.4, duration: 1.3, ease: 'power1.out' }, t).to(c, { opacity: 0, duration: .6 }, t + .7); }
    return tl; }
};
// =====================================================================================================================
// ROCKET / صاروخ: the rocket shakes on the pad, the flame roars, it blasts off upward in a cloud of smoke (shadow fades)
W.rocket = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="rkB" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#e8eef6"/><stop offset="1" stop-color="#b8c4d4"/></linearGradient><radialGradient id="rkF" cx=".5" cy=".2" r=".9"><stop offset="0" stop-color="#fff6a0"/><stop offset=".5" stop-color="#ffb02e"/><stop offset="1" stop-color="#ff4a1a"/></radialGradient></defs>
  <ellipse id="rkSh" cx="115" cy="184" rx="34" ry="5" fill="#000" opacity=".14"/><rect x="40" y="182" width="150" height="14" rx="5" fill="#7ac850"/><rect x="82" y="176" width="66" height="8" rx="3" fill="#8795a5"/>
  <g id="rkAll"><g id="rkFl" opacity="0"><path d="M98 168Q92 196 115 214Q138 196 132 168Z" fill="url(#rkF)"/><path d="M106 168Q104 186 115 198Q126 186 124 168Z" fill="#fff6a0"/></g>
  <path d="M96 150L66 176V148L90 120Z" fill="#e8483a" stroke="#8a1a12" stroke-width="3" stroke-linejoin="round"/><path d="M134 150L164 176V148L140 120Z" fill="#e8483a" stroke="#8a1a12" stroke-width="3" stroke-linejoin="round"/>
  <rect x="98" y="164" width="34" height="10" rx="3" fill="#6b7686" stroke="#3a4350" stroke-width="2.5"/><path d="M115 18C92 38 90 70 94 160H136C140 70 138 38 115 18Z" fill="url(#rkB)" stroke="#6b7686" stroke-width="3.5" stroke-linejoin="round"/><path d="M115 18C100 30 94 46 93 64H137C136 46 130 30 115 18Z" fill="#e8483a" stroke="#8a1a12" stroke-width="3"/><circle cx="115" cy="96" r="14" fill="#7fc8ff" stroke="#3a4350" stroke-width="4"/><circle cx="110" cy="91" r="4.5" fill="#fff" opacity=".8"/><rect x="95" y="132" width="40" height="8" fill="#e8483a" opacity=".85"/></g><g id="rkSm"></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s), all = $('#rkAll'), fl = $('#rkFl'), sh = $('#rkSh'), svg = root.querySelector('svg'); gsap.set(fl, { svgOrigin: '115 168', scale: .3, opacity: 0 });
    tl.call(() => A('c-rumble'), null, .2).to(all, { x: 2, duration: .05, repeat: 24, yoyo: true }, .2).set(fl, { opacity: 1 }, .4).to(fl, { scaleY: 1.1, scaleX: 1, duration: .8, ease: 'power1.out' }, .4).to(fl, { scaleY: 1.3, duration: .1, repeat: 20, yoyo: true }, 1.2);
    const g = fx2(svg); for (let i = 0; i < 8; i++) { const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('r', 9); c.setAttribute('cx', 115 + (i % 2 ? 1 : -1) * (10 + i * 5)); c.setAttribute('cy', 178); c.setAttribute('fill', '#f1f4f8'); c.setAttribute('stroke', '#c8d0da'); c.setAttribute('stroke-width', 2); c.setAttribute('opacity', 0); g.appendChild(c); const t = .8 + i * .12;
      tl.set(c, { opacity: .95 }, t).to(c, { x: (i % 2 ? 1 : -1) * (20 + i * 9), y: -8 - (i % 3) * 6, scale: 2 + i * .15, duration: 1.4, ease: 'power1.out' }, t).to(c, { opacity: 0, duration: .8 }, t + 1.4); }
    tl.to(all, { y: -300, duration: 1.6, ease: 'power2.in' }, 1.4).to(sh, { opacity: 0, scaleX: .3, svgOrigin: '115 184', duration: .6 }, 1.4); return tl; }
};
// =====================================================================================================================
// RAIN CLOUD / مطر: the grey cloud rumbles, a flash of lightning, raindrops pour down into a growing puddle
W['rain-cloud'] = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="rcB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b8c4d4"/><stop offset="1" stop-color="#7f8da3"/></linearGradient></defs>
  <rect x="20" y="182" width="190" height="12" rx="5" fill="#7ac850"/><ellipse id="rcPd" cx="115" cy="186" rx="10" ry="3" fill="#5aa8e8" opacity="0"/><g id="rcDr"></g>
  <path id="rcBolt" d="M118 80L98 116H114L104 148L134 106H116L128 80Z" fill="#ffe14a" stroke="#e8a020" stroke-width="3" stroke-linejoin="round" opacity="0"/>
  <g id="rcCl"><path d="M56 78Q40 78 40 60Q40 42 60 42Q64 22 90 24Q108 10 128 26Q150 18 160 40Q184 40 184 62Q184 80 164 80Z" fill="url(#rcB)" stroke="#5a6a80" stroke-width="3.5" stroke-linejoin="round"/><circle cx="96" cy="56" r="4.5" fill="#2b3445"/><circle cx="130" cy="56" r="4.5" fill="#2b3445"/><path d="M104 68Q113 62 122 68" stroke="#2b3445" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="82" cy="64" rx="6" ry="3.5" fill="#ff9aa8" opacity=".55"/><ellipse cx="146" cy="64" rx="6" ry="3.5" fill="#ff9aa8" opacity=".55"/></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s), cl = $('#rcCl'), bolt = $('#rcBolt'), pd = $('#rcPd'), dr = $('#rcDr'); gsap.set(pd, { svgOrigin: '115 186' });
    tl.call(() => A('c-rain'), null, .2).to(cl, { x: 3, duration: .08, repeat: 12, yoyo: true }, .1);
    for (let c = 0; c < 6; c++) for (let k = 0; k < 3; k++) { const e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); const x = 62 + c * 20 + (k % 2) * 6; e.setAttribute('d', 'M0 0Q4 8 0 12Q-4 8 0 0Z'); e.setAttribute('fill', '#5aa8e8'); e.setAttribute('opacity', 0); e.setAttribute('transform', `translate(${x} 84)`); dr.appendChild(e);
      const t0 = .3 + c * .12 + k * .45; tl.set(e, { opacity: 1 }, t0).to(e, { y: 98, duration: .5, ease: 'power1.in' }, t0).to(e, { opacity: 0, duration: .05 }, t0 + .5); }
    tl.to(pd, { opacity: .85, scaleX: 5, scaleY: 1.4, duration: 3.0, ease: 'power1.out' }, .6);
    tl.call(() => A('c-thunder'), null, 1.8).set(bolt, { opacity: 1 }, 1.8).set(bolt, { opacity: 0 }, 1.9).set(bolt, { opacity: 1 }, 2.0).set(bolt, { opacity: 0 }, 2.15).to(cl, { fill: '#fff', duration: .05, yoyo: true, repeat: 1 }, 1.8); return tl; }
};
// =====================================================================================================================
// TEAPOT / إبريق: steam rises and the whistle blows, the lid rattles, then it tips over and pours tea into the cup
W.teapot = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="tpB" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e8483a"/><stop offset=".5" stop-color="#ff7a5a"/><stop offset="1" stop-color="#b82a20"/></linearGradient></defs>
  <ellipse cx="115" cy="186" rx="100" ry="5" fill="#000" opacity=".1"/>
  <g id="tpCup"><path d="M18 156H56L52 184H22Z" fill="#fff" stroke="#8795a5" stroke-width="3.5" stroke-linejoin="round"/><path d="M56 160Q68 160 66 170Q64 178 54 178" fill="none" stroke="#8795a5" stroke-width="3.5"/><rect id="tpWt" x="24" y="162" width="28" height="22" fill="#c88a3a" opacity="0"/></g>
  <g id="tpAll"><path d="M98 168H182Q190 168 190 160V124Q190 98 140 96Q92 98 92 124V160Q92 168 98 168Z" fill="url(#tpB)" stroke="#7a1a12" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M96 138Q70 132 64 100Q62 92 70 94Q76 94 82 108Q92 124 98 126Z" fill="url(#tpB)" stroke="#7a1a12" stroke-width="3.5" stroke-linejoin="round"/><path d="M188 110Q216 108 214 136Q212 158 186 158" fill="none" stroke="#7a1a12" stroke-width="9" stroke-linecap="round"/><path d="M188 110Q216 108 214 136Q212 158 186 158" fill="none" stroke="#ff7a5a" stroke-width="3.5" stroke-linecap="round"/>
  <path d="M108 112Q104 138 112 156" stroke="#fff" stroke-opacity=".5" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M96 150H186" stroke="#ffe14a" stroke-width="4"/>
  ${part('tpLd', 140, 96, '<path d="M106 96Q108 78 140 76Q172 78 174 96Z" fill="#c4301f" stroke="#7a1a12" stroke-width="3.5" stroke-linejoin="round"/><circle cx="140" cy="72" r="7" fill="#ffd23f" stroke="#c78d1d" stroke-width="2.5"/>')}</g><g id="tpPo" opacity="0"><path id="tpSt" d="M45 124V158" stroke="#c88a3a" stroke-width="5" stroke-linecap="round"/></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['tpLd']); const all = $('#tpAll'), ld = $('#tpLd'), po = $('#tpPo'), wt = $('#tpWt'); gsap.set(all, { svgOrigin: '140 182' }); gsap.set(wt, { svgOrigin: '38 184', scaleY: .05 });
    tl.call(() => A('c-kettle'), null, .2).to(ld, { y: '-=4', rotation: 4, duration: .08, repeat: 13, yoyo: true }, .2).to(all, { x: 1.5, duration: .06, repeat: 14, yoyo: true }, .2);
    const svg = root.querySelector('svg'), g = fx2(svg); for (let i = 0; i < 6; i++) { const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('r', 5); c.setAttribute('cx', 138 + (i % 2) * 8); c.setAttribute('cy', 66); c.setAttribute('fill', '#f4f6f8'); c.setAttribute('opacity', 0); g.appendChild(c); const t = .3 + i * .17;
      tl.set(c, { opacity: .9 }, t).to(c, { y: -40, x: (i % 2 ? 10 : -8), scale: 2, duration: .9, ease: 'power1.out' }, t).to(c, { opacity: 0, duration: .4 }, t + .5); }
    tl.to(all, { rotation: -18, duration: .8, ease: 'power2.inOut' }, 1.6).set(po, { opacity: 1 }, 2.3).call(() => A('s-pour'), null, 2.3).to(wt, { scaleY: 1, opacity: .9, duration: 1.2, ease: 'none' }, 2.3).to(po, { opacity: 0, duration: .15 }, 3.6).to(all, { rotation: 0, duration: .6, ease: 'power2.inOut' }, 3.6);
    hearts(root, tl, 3.7, 38, 140, 2); return tl; }
};
// =====================================================================================================================
// SHARK / قرش: the grey shark glides, its tail sweeping, the fin cuts the water, then it opens wide and snaps its jaws at a little fish that darts away
W.shark = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="skB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7f95b0"/><stop offset="1" stop-color="#4a607e"/></linearGradient><linearGradient id="skS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd4f4"/><stop offset="1" stop-color="#3f94dc"/></linearGradient></defs>
  <rect x="-10" y="40" width="250" height="170" fill="url(#skS)" opacity=".75"/><path id="skWv" d="M-10 40Q10 30 30 40T70 40T110 40T150 40T190 40T230 40T270 40" stroke="#fff" stroke-width="3.5" fill="none"/>
  ${part('skFish', 214, 124, '<path d="M200 0Q210 -9 224 -4Q232 0 224 6Q210 9 200 0Z" transform="translate(0 124)" fill="#ffb02e" stroke="#c4601a" stroke-width="2"/><path d="M224 124L236 116V132Z" fill="#e8741a"/><circle cx="206" cy="122" r="2" fill="#222"/>')}
  <g id="skAll">${part('skTl', 56, 124, '<path d="M60 124Q40 126 28 150Q44 142 52 138Q40 124 28 98Q44 108 60 118Z" fill="url(#skB)" stroke="#2f4560" stroke-width="3" stroke-linejoin="round"/>')}
  <path d="M60 120Q82 92 128 94Q172 98 196 122L200 130Q184 142 150 146Q100 150 60 128Z" fill="url(#skB)" stroke="#2f4560" stroke-width="3.5" stroke-linejoin="round"/><path d="M70 134Q110 150 160 142Q184 138 196 128Q150 134 100 132Q80 130 70 124Z" fill="#eaf2fa"/>
  ${part('skDf', 110, 98, '<path d="M96 98Q110 66 130 94Z" fill="url(#skB)" stroke="#2f4560" stroke-width="3" stroke-linejoin="round"/>')}${part('skPf', 124, 136, '<path d="M120 138Q122 160 146 164Q142 148 140 136Z" fill="#5a728e" stroke="#2f4560" stroke-width="3" stroke-linejoin="round"/>')}
  <circle cx="170" cy="112" r="5" fill="#fff"/><circle cx="171.4" cy="112.4" r="3" fill="#10182a"/><path d="M150 112Q152 120 150 128M156 112Q158 120 156 128" stroke="#2f4560" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  ${part('skJw', 160, 134, '<path d="M162 134Q186 140 200 130Q180 150 156 142Z" fill="#c4301f" stroke="#2f4560" stroke-width="3" stroke-linejoin="round" opacity="1"/><path d="M168 138L172 132L176 139L180 133L184 139L188 133L192 137" fill="#fff" stroke="#fff" stroke-width="2"/>')}</g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['skTl', 'skDf', 'skPf', 'skJw', 'skFish']); const fx0 = gsap.getProperty($('#skFish'), 'x'), fy0 = gsap.getProperty($('#skFish'), 'y'); const all = $('#skAll'), tail = $('#skTl'), jw = $('#skJw'), fish = $('#skFish'), wv = $('#skWv'), df = $('#skDf');
    tl.call(() => A('b-whoosh'), null, .1).to(tail, { rotation: 14, duration: .3, repeat: 12, yoyo: true, ease: 'sine.inOut' }, .1).to(all, { y: 4, duration: .6, repeat: 5, yoyo: true, ease: 'sine.inOut' }, .1).to(wv, { x: -40, duration: 4, ease: 'none' }, 0).to(df, { rotation: 4, duration: .3, repeat: 12, yoyo: true }, .1);
    [1.2, 2.2].forEach((t, i) => { tl.to(all, { x: 12, duration: .25, ease: 'power2.out' }, t).to(jw, { rotation: 24, duration: .2 }, t).call(() => A('chomp'), null, t + .25).to(jw, { rotation: 0, duration: .08 }, t + .27).to(all, { x: 0, duration: .5 }, t + .45).to(fish, { y: '+=' + (i ? -6 : 8), duration: .2 }, t); });
    tl.to(fish, { x: '+=30', rotation: -10, duration: .4, ease: 'power2.in' }, 1.2).set(fish, { x: fx0, y: fy0, rotation: 0 }, 3.4); bubbles(root, tl, 1.5, 190, 130, 3); return tl; }
};
// =====================================================================================================================
// SQUIRREL / سنجاب: sits up on its hind legs, nibbles an acorn in both paws (crumbs fly), the big tail twitches
W.squirrel = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="sqB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d9894a"/><stop offset="1" stop-color="#a8581f"/></linearGradient></defs>
  <ellipse cx="110" cy="186" rx="64" ry="6" fill="#000" opacity=".12"/>
  <g id="sqAll">${part('sqTl', 74, 140, '<path d="M78 150Q30 150 28 96Q26 56 62 40Q50 62 62 78Q76 54 92 52Q76 80 90 110Q96 128 100 140Z" fill="url(#sqB)" stroke="#6b3412" stroke-width="3.5" stroke-linejoin="round"/><path d="M58 70Q50 100 70 130M80 70Q76 100 90 126" stroke="#f4c690" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/>')}
  <ellipse cx="110" cy="148" rx="30" ry="14" fill="url(#sqB)" stroke="#6b3412" stroke-width="3.5"/><ellipse cx="128" cy="166" rx="22" ry="9" fill="#a8581f" stroke="#6b3412" stroke-width="3"/>
  <path d="M92 150Q86 112 104 98Q126 90 138 110Q148 134 136 156Q112 166 92 150Z" fill="url(#sqB)" stroke="#6b3412" stroke-width="3.5"/><path d="M106 118Q104 142 114 156Q132 154 134 136Q130 116 106 118Z" fill="#f8dcb4"/>
  ${part('sqHd', 126, 92, '<circle cx="130" cy="74" r="25" fill="url(#sqB)" stroke="#6b3412" stroke-width="3.5"/><path d="M114 56L110 36L128 50Z" fill="#a8581f" stroke="#6b3412" stroke-width="3" stroke-linejoin="round"/><path d="M142 50L152 32L158 54Z" fill="#a8581f" stroke="#6b3412" stroke-width="3" stroke-linejoin="round"/><ellipse cx="144" cy="84" rx="14" ry="11" fill="#f8dcb4"/><circle cx="140" cy="68" r="4.6" fill="#10182a"/><circle cx="141.4" cy="66.6" r="1.5" fill="#fff"/><ellipse cx="154" cy="80" rx="4" ry="3" fill="#3a1c0a"/><path d="M144 90Q150 94 156 88" stroke="#6b3412" stroke-width="2" fill="none" stroke-linecap="round"/><rect x="146" y="90" width="6" height="7" rx="1.5" fill="#fff" stroke="#6b3412" stroke-width="1.5"/>')}
  ${part('sqAc', 150, 96, '<path d="M150 106Q142 90 152 86Q166 84 168 98Q168 108 150 106Z" fill="#8a5a2a" stroke="#4a2a0a" stroke-width="3"/><path d="M148 92Q158 82 170 92Q168 86 158 84Q150 84 148 92Z" fill="#5a3a1a" stroke="#4a2a0a" stroke-width="2"/>')}
  ${part('sqAr', 118, 114, '<ellipse cx="136" cy="112" rx="14" ry="7" transform="rotate(-30 136 112)" fill="url(#sqB)" stroke="#6b3412" stroke-width="3"/>')}</g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['sqTl', 'sqHd', 'sqAc', 'sqAr']); const tail = $('#sqTl'), hd = $('#sqHd'), ac = $('#sqAc'), ar = $('#sqAr');
    tl.to(tail, { rotation: -10, duration: .35, repeat: 9, yoyo: true, ease: 'sine.inOut' }, .1);
    [.5, 1.1, 1.7, 2.3].forEach((t, i) => { tl.to([hd, ac], { rotation: 7, y: '+=2', duration: .13, repeat: 3, yoyo: true }, t).call(() => A('de-bite-crunch'), null, t).to(ar, { rotation: 6, duration: .13, repeat: 3, yoyo: true }, t); puffs(root, tl, t + .1, 156, 100, '#c9a06a', 4, 14, 10); });
    hearts(root, tl, 3.2, 130, 40, 2); return tl; }
};
// =====================================================================================================================
// PANDA / باندا: the panda sits and munches a bamboo stalk: paws lift it to the mouth, bites, chews, leaves fall
W.panda = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="pdB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dfe6ee"/></linearGradient></defs>
  <ellipse cx="115" cy="186" rx="70" ry="6" fill="#000" opacity=".12"/>
  <g id="pdAll"><ellipse cx="115" cy="136" rx="52" ry="48" fill="url(#pdB)" stroke="#2b2f3a" stroke-width="3.5"/><ellipse cx="84" cy="178" rx="22" ry="10" fill="#2b2f3a"/><ellipse cx="146" cy="178" rx="22" ry="10" fill="#2b2f3a"/>
  ${part('pdHd', 115, 96, '<circle cx="82" cy="40" r="13" fill="#2b2f3a"/><circle cx="148" cy="40" r="13" fill="#2b2f3a"/><circle cx="115" cy="68" r="38" fill="url(#pdB)" stroke="#2b2f3a" stroke-width="3.5"/><ellipse cx="98" cy="64" rx="10" ry="13" transform="rotate(20 98 64)" fill="#2b2f3a"/><ellipse cx="132" cy="64" rx="10" ry="13" transform="rotate(-20 132 64)" fill="#2b2f3a"/><circle cx="99" cy="63" r="4" fill="#fff"/><circle cx="131" cy="63" r="4" fill="#fff"/><circle cx="100" cy="64" r="2" fill="#10182a"/><circle cx="130" cy="64" r="2" fill="#10182a"/><ellipse cx="115" cy="80" rx="8" ry="5.5" fill="#2b2f3a"/><path d="M115 85V90M115 90Q108 96 102 92M115 90Q122 96 128 92" stroke="#2b2f3a" stroke-width="2.5" fill="none" stroke-linecap="round"/>')}
  ${part('pdBb', 115, 120, '<path d="M60 160L128 96" stroke="#5fb44a" stroke-width="11" stroke-linecap="round"/><path d="M60 160L128 96" stroke="#3b8a30" stroke-width="2.5" stroke-dasharray="1 20" stroke-linecap="round" fill="none"/><path d="M96 118L92 104Q104 108 110 100Q108 112 96 118Z" fill="#7fd45a" stroke="#3b8a30" stroke-width="2"/><path d="M70 150L58 142Q70 138 74 132Q74 144 70 150Z" fill="#7fd45a" stroke="#3b8a30" stroke-width="2"/>')}
  ${part('pdAr', 80, 118, '<path d="M76 108Q70 140 98 142Q112 132 104 116Q92 100 76 108Z" fill="#2b2f3a" stroke="#10131a" stroke-width="3"/>')}${part('pdAr2', 150, 118, '<path d="M154 108Q160 140 132 142Q118 132 126 116Q138 100 154 108Z" fill="#2b2f3a" stroke="#10131a" stroke-width="3"/>')}</g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['pdHd', 'pdBb', 'pdAr', 'pdAr2']); const hd = $('#pdHd'), bb = $('#pdBb'), a1 = $('#pdAr'), a2 = $('#pdAr2'), all = $('#pdAll');
    tl.to(bb, { rotation: -10, duration: .5, ease: 'power2.inOut' }, .2).to(a1, { rotation: -12, duration: .5 }, .2).to(a2, { rotation: 12, duration: .5 }, .2);
    [.9, 1.55, 2.2, 2.85].forEach(t => { tl.call(() => A('crunch'), null, t).to(hd, { rotation: 5, duration: .12, repeat: 3, yoyo: true }, t).to(bb, { rotation: '-=2', duration: .12, repeat: 3, yoyo: true }, t); puffs(root, tl, t + .08, 120, 90, '#7fd45a', 4, 16, 12); });
    hearts(root, tl, 3.4, 115, 24, 2); tl.to([bb, a1, a2], { rotation: 0, duration: .4 }, 3.6); return tl; }
};
// =====================================================================================================================
// PARROT / ببغاء: the colourful parrot on its perch bobs its head, opens its beak and talks, wings flutter
W.parrot = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="prB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff5a4a"/><stop offset="1" stop-color="#c4281f"/></linearGradient></defs>
  <path d="M30 168H200" stroke="#8a6a43" stroke-width="10" stroke-linecap="round"/><path d="M60 163V172M120 163V172M170 163V172" stroke="#6b4a26" stroke-width="3"/>
  <g id="prAll">${part('prTl', 96, 130, '<path d="M92 128Q80 170 92 196Q104 176 106 160Q112 180 124 188Q118 158 112 132Z" fill="#3a6fd8" stroke="#1a3a8a" stroke-width="3" stroke-linejoin="round"/><path d="M96 150Q92 170 98 186" stroke="#ffd23f" stroke-width="4" fill="none" stroke-linecap="round"/>')}
  <path d="M96 164V176M116 164V176" stroke="#7a7a7a" stroke-width="5" stroke-linecap="round"/>
  <path d="M84 92Q82 150 106 160Q132 160 134 118Q132 80 108 78Q90 78 84 92Z" fill="url(#prB)" stroke="#7a1a12" stroke-width="3.5" stroke-linejoin="round"/>
  ${part('prWg', 100, 100, '<path d="M92 100Q84 140 108 152Q124 142 122 112Q114 92 92 100Z" fill="#3a6fd8" stroke="#1a3a8a" stroke-width="3" stroke-linejoin="round"/><path d="M94 124Q106 126 114 120M96 136Q106 138 116 132" stroke="#ffd23f" stroke-width="4" fill="none" stroke-linecap="round"/>')}
  ${part('prHd', 112, 82, '<circle cx="116" cy="62" r="26" fill="url(#prB)" stroke="#7a1a12" stroke-width="3.5"/><path d="M100 42Q104 28 116 32Q108 40 108 46Z" fill="#ffd23f" stroke="#c78d1d" stroke-width="2"/><circle cx="124" cy="58" r="10" fill="#fff" stroke="#7a1a12" stroke-width="2.5"/><circle cx="126" cy="58" r="5.2" fill="#10182a"/><circle cx="127.6" cy="56.2" r="1.8" fill="#fff"/><path d="M134 52Q158 52 156 74Q154 86 144 84Q142 70 136 66Z" fill="#ffe14a" stroke="#c78d1d" stroke-width="3" stroke-linejoin="round"/><g id="prBk"><path d="M138 70Q156 74 154 88Q146 92 138 80Z" fill="#ffb01a" stroke="#c78d1d" stroke-width="3" stroke-linejoin="round" opacity="0"/></g>')}</g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['prTl', 'prWg', 'prHd']); const hd = $('#prHd'), wg = $('#prWg'), tail = $('#prTl'), bk = $('#prBk path'), all = $('#prAll');
    [.3, 1.2, 2.1].forEach(t => { tl.call(() => A('c-parrot'), null, t).to(hd, { rotation: -9, duration: .22, repeat: 3, yoyo: true }, t).set(bk, { opacity: 1 }, t).set(bk, { opacity: 0 }, t + .45).set(bk, { opacity: 1 }, t + .55).set(bk, { opacity: 0 }, t + .8); waves(root, tl, t + .1, 160, 70, 1, '#7f8da3', .9); });
    tl.to(wg, { rotation: -16, duration: .18, repeat: 7, yoyo: true }, 1.0).to(tail, { rotation: 6, duration: .4, repeat: 7, yoyo: true }, .3).to(all, { y: -3, duration: .3, repeat: 5, yoyo: true, ease: 'sine.inOut' }, .3); return tl; }
};
// =====================================================================================================================
// CROCODILE / تمساح: lies still at the water's edge, the eye blinks, then the great jaws open wide and SNAP shut, tail sways
W.crocodile = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="crB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fbf4a"/><stop offset="1" stop-color="#2e7a2a"/></linearGradient></defs>
  <rect x="-10" y="150" width="250" height="60" fill="#8fd4f4" opacity=".7"/>
  <g id="crAll">${part('crTl', 70, 130, '<path d="M74 118Q40 124 20 100Q14 92 8 96Q16 130 62 146Q70 146 76 142Z" fill="url(#crB)" stroke="#1e5a1c" stroke-width="3.5" stroke-linejoin="round"/>')}
  <path d="M72 112Q76 96 104 96H148Q150 96 160 104L168 126Q166 144 148 146H92Q72 148 70 128Z" fill="url(#crB)" stroke="#1e5a1c" stroke-width="3.5" stroke-linejoin="round"/><path d="M88 98L92 88L98 98M104 96L108 86L114 96M120 96L124 86L130 96M136 98L140 88L146 98" fill="#2e7a2a" stroke="#1e5a1c" stroke-width="2.5" stroke-linejoin="round"/><path d="M80 134Q110 146 160 138L166 128Q120 138 80 128Z" fill="#d9eeb0"/>
  <path d="M104 146L98 164H120L120 146Z M140 146L136 164H158L156 146Z" fill="#2e7a2a" stroke="#1e5a1c" stroke-width="3" stroke-linejoin="round"/>
  ${part('crLw', 160, 122, '<path d="M158 122H222Q226 126 220 130L160 138Z" fill="url(#crB)" stroke="#1e5a1c" stroke-width="3.5" stroke-linejoin="round"/><path d="M170 122L174 114L180 122M188 122L192 114L198 122M206 122L210 114L216 122" fill="#fff" stroke="#fff" stroke-width="1.5"/><path d="M162 126Q190 132 218 128" stroke="#e8707a" stroke-width="5" fill="none" stroke-linecap="round" opacity=".9"/>')}
  ${part('crUp', 160, 122, '<path d="M150 96Q160 90 176 92H222Q228 96 224 104L158 120Q150 112 150 96Z" fill="url(#crB)" stroke="#1e5a1c" stroke-width="3.5" stroke-linejoin="round"/><path d="M176 120L180 128L186 120M194 118L198 126L204 118M212 116L216 124L222 112" fill="#fff" stroke="#fff" stroke-width="1.5"/><circle cx="160" cy="94" r="9" fill="#fff" stroke="#1e5a1c" stroke-width="3"/><ellipse id="crEy" cx="161" cy="94" rx="2.4" ry="6" fill="#10182a"/><circle cx="214" cy="98" r="2.6" fill="#1e5a1c"/>')}</g>
  <path id="crWv" d="M-10 150Q10 142 30 150T70 150T110 150T150 150T190 150T230 150T270 150" stroke="#fff" stroke-width="3" fill="none" opacity=".8"/></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['crTl', 'crLw', 'crUp']); const up = $('#crUp'), lw = $('#crLw'), tail = $('#crTl'), ey = $('#crEy'), wv = $('#crWv'); gsap.set(ey, { svgOrigin: '161 94' });
    tl.to(tail, { rotation: -8, duration: .6, repeat: 5, yoyo: true, ease: 'sine.inOut' }, 0).to(wv, { x: -40, duration: 4, ease: 'none' }, 0).to(ey, { scaleY: .1, duration: .1, repeat: 1, yoyo: true }, .5);
    [1.1, 2.4].forEach(t => { tl.call(() => A('b-hiss'), null, t).to(up, { rotation: -28, duration: .5, ease: 'power2.out' }, t).to(lw, { rotation: 14, duration: .5, ease: 'power2.out' }, t).call(() => A('chomp'), null, t + .75).to([up, lw], { rotation: 0, duration: .09, ease: 'power4.in' }, t + .72); puffs(root, tl, t + .8, 200, 126, '#bfe8ff', 5, 22, 10); });
    return tl; }
};
// =====================================================================================================================
// WOLF / ذئب: under a full moon the grey wolf throws its head up, opens its mouth and howls; stars twinkle
W.wolf = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="wlB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a8b4c4"/><stop offset="1" stop-color="#5f6f86"/></linearGradient><radialGradient id="wlM"><stop offset="0" stop-color="#fffbe0"/><stop offset="1" stop-color="#ffe9a0"/></radialGradient></defs>
  <rect x="0" y="0" width="230" height="200" rx="12" fill="#26325a"/><g id="wlSt" fill="#fff6c0">${[[24, 24], [60, 50], [30, 92], [112, 18], [88, 70]].map(([x, y]) => `<path d="M${x} ${y - 5}L${x + 1.6} ${y - 1.6}L${x + 5} ${y}L${x + 1.6} ${y + 1.6}L${x} ${y + 5}L${x - 1.6} ${y + 1.6}L${x - 5} ${y}L${x - 1.6} ${y - 1.6}Z"/>`).join('')}</g>
  <circle id="wlMn" cx="196" cy="34" r="22" fill="url(#wlM)"/><circle cx="189" cy="29" r="4.5" fill="#f2d98a" opacity=".6"/><circle cx="203" cy="42" r="3.5" fill="#f2d98a" opacity=".6"/>
  <path d="M0 176Q60 164 120 174T230 168V200H0Z" fill="#1a2240"/>
  <g id="wlAll">${part('wlTl', 62, 156, '<path d="M64 160Q22 168 14 134Q18 126 24 134Q40 150 66 142Z" fill="url(#wlB)" stroke="#2f3a50" stroke-width="3" stroke-linejoin="round"/>')}
  <path d="M54 172Q44 128 82 116Q112 110 126 130L130 174H112L110 156Q98 174 74 172Z" fill="url(#wlB)" stroke="#2f3a50" stroke-width="3.5" stroke-linejoin="round"/><ellipse cx="124" cy="176" rx="13" ry="5" fill="#8a97aa" stroke="#2f3a50" stroke-width="3"/><path d="M110 134Q124 130 126 146L124 168L114 168Z" fill="#dfe6ee" opacity=".85"/>
  ${part('wlHd', 128, 122, '<path d="M108 132Q114 94 134 70L160 80Q150 104 152 134Z" fill="url(#wlB)" stroke="#2f3a50" stroke-width="3.5" stroke-linejoin="round"/><path d="M134 108Q146 112 152 130Q146 140 128 136Z" fill="#dfe6ee" opacity=".85"/><path d="M130 62L134 38L152 56Z" fill="#7f8da3" stroke="#2f3a50" stroke-width="3" stroke-linejoin="round"/><circle cx="152" cy="62" r="19" fill="url(#wlB)" stroke="#2f3a50" stroke-width="3.5"/><path d="M160 52L184 28Q194 32 188 44L168 70Z" fill="url(#wlB)" stroke="#2f3a50" stroke-width="3.5" stroke-linejoin="round"/><circle cx="187" cy="31" r="4" fill="#10182a"/><ellipse cx="158" cy="58" rx="4" ry="3.2" fill="#ffe14a"/><circle cx="158.4" cy="58" r="1.6" fill="#10182a"/><g id="wlMo" opacity="0"><path d="M168 66L188 44L194 52L174 76Z" fill="#7d1f2a" stroke="#2f3a50" stroke-width="2.5" stroke-linejoin="round"/><path d="M172 64L184 50L186 54L176 68Z" fill="#fff"/></g>')}</g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['wlTl', 'wlHd']); const hd = $('#wlHd'), mo = $('#wlMo'), tail = $('#wlTl'), mn = $('#wlMn'), st = [...root.querySelectorAll('#wlSt path')]; gsap.set(mn, { svgOrigin: '196 34' });
    tl.call(() => A('c-howl'), null, .4).to(hd, { rotation: -14, duration: .5, ease: 'power2.out' }, .4).set(mo, { opacity: 1 }, .5).to(hd, { rotation: -20, duration: .35, repeat: 3, yoyo: true, ease: 'sine.inOut' }, 1.0).to(mn, { scale: 1.12, duration: .5, repeat: 3, yoyo: true }, .4).to(tail, { rotation: -8, duration: .4, repeat: 5, yoyo: true }, .4);
    waves(root, tl, .8, 196, 70, 1, '#e8eefc', 1); waves(root, tl, 1.8, 196, 70, 1, '#e8eefc', .9);
    st.forEach((s, i) => { const bb = s.getBBox(); gsap.set(s, { svgOrigin: (bb.x + bb.width / 2) + ' ' + (bb.y + bb.height / 2) }); tl.to(s, { scale: 1.8, duration: .25, repeat: 3, yoyo: true }, .3 + i * .3); });
    tl.to(hd, { rotation: 0, duration: .4 }, 2.8).set(mo, { opacity: 0 }, 3.0); return tl; }
};
// =====================================================================================================================
// KANGAROO / كنغر: the kangaroo hops on the spot on its big back legs with the baby peeking out of the pouch (shadow stays on the ground)
W.kangaroo = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="kgB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e0a060"/><stop offset="1" stop-color="#b8682a"/></linearGradient></defs>
  <ellipse id="kgSh" cx="115" cy="186" rx="60" ry="6" fill="#000" opacity=".14"/>
  <g id="kgAll"><path d="M70 146Q30 160 20 186Q50 188 84 170Z" fill="url(#kgB)" stroke="#6b3412" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M80 100Q76 74 104 62Q128 58 138 84Q150 120 138 150Q124 166 92 160Q72 150 80 100Z" fill="url(#kgB)" stroke="#6b3412" stroke-width="3.5" stroke-linejoin="round"/><path d="M104 110Q130 110 132 134Q128 152 108 150Q96 130 104 110Z" fill="#f8dcb4"/><path d="M104 112Q118 106 132 118" stroke="#6b3412" stroke-width="3" fill="none" stroke-linecap="round"/>
  <g id="kgJy"><circle cx="118" cy="112" r="11" fill="#c47a38" stroke="#6b3412" stroke-width="2.5"/><circle cx="114" cy="108" r="2" fill="#10182a"/><circle cx="123" cy="108" r="2" fill="#10182a"/><path d="M110 98L108 88L116 96ZM124 98L128 88L130 100Z" fill="#c47a38" stroke="#6b3412" stroke-width="2" stroke-linejoin="round"/></g>
  <path d="M104 130Q130 130 134 140Q130 150 108 150Q100 140 104 130Z" fill="#f8dcb4" stroke="#6b3412" stroke-width="2.5"/>
  ${part('kgLg', 100, 146, '<path d="M94 146Q92 176 80 182H122L120 176Q114 172 116 150Z" fill="url(#kgB)" stroke="#6b3412" stroke-width="3.5" stroke-linejoin="round"/>')}
  ${part('kgHd', 110, 68, '<path d="M104 72Q98 52 112 40Q132 30 148 44Q166 54 168 64L160 74Q146 66 130 78Z" fill="url(#kgB)" stroke="#6b3412" stroke-width="3.5" stroke-linejoin="round"/><path d="M114 44L112 14L128 38Z" fill="#c47a38" stroke="#6b3412" stroke-width="3" stroke-linejoin="round"/><path d="M130 38L138 12L146 42Z" fill="#c47a38" stroke="#6b3412" stroke-width="3" stroke-linejoin="round"/><circle cx="142" cy="52" r="4.4" fill="#10182a"/><circle cx="143.4" cy="50.6" r="1.5" fill="#fff"/><ellipse cx="166" cy="62" rx="5" ry="4" fill="#3a1c0a"/><path d="M148 70Q158 74 164 70" stroke="#6b3412" stroke-width="2" fill="none" stroke-linecap="round"/>')}
  ${part('kgAr', 126, 98, '<path d="M126 96Q146 100 150 112Q142 112 124 104Z" fill="url(#kgB)" stroke="#6b3412" stroke-width="3" stroke-linejoin="round"/>')}</g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['kgLg', 'kgHd', 'kgAr']); const all = $('#kgAll'), sh = $('#kgSh'), lg = $('#kgLg'), ar = $('#kgAr'), hd = $('#kgHd'), jy = $('#kgJy'); gsap.set(all, { svgOrigin: '115 186' });
    let t = .2; for (let i = 0; i < 4; i++) { const h = 44 - i * 3, d = .24 + h / 260;
      tl.to(all, { y: -h, scaleX: .98, scaleY: 1.03, duration: d, ease: 'power2.out' }, t).to(sh, { scaleX: .55, opacity: .05, svgOrigin: '115 186', duration: d, ease: 'power2.out' }, t).to(lg, { rotation: -18, duration: d }, t).to(ar, { rotation: -14, duration: d }, t).to(hd, { rotation: -6, duration: d }, t).to(jy, { y: -4, duration: d }, t)
        .to(all, { y: 0, scaleX: 1, scaleY: 1, duration: d, ease: 'power2.in' }, t + d).to(sh, { scaleX: 1, opacity: .14, duration: d, ease: 'power2.in' }, t + d).to([lg, ar, hd], { rotation: 0, duration: d }, t + d).to(jy, { y: 0, duration: d }, t + d)
        .call(() => A('c-boing'), null, t + 2 * d).to(all, { scaleX: 1.12, scaleY: .88, duration: .06 }, t + 2 * d).to(all, { scaleX: 1, scaleY: 1, duration: .1 }, t + 2 * d + .06); t += 2 * d + .2; }
    return tl; }
};
// =====================================================================================================================
// WORM / دودة: the worm arches its body and inches forward, segment by segment, over the grass, eyes blinking
W.worm = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><radialGradient id="wmB" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#ffb0b8"/><stop offset="1" stop-color="#e8707a"/></radialGradient></defs>
  <rect x="10" y="150" width="210" height="40" rx="10" fill="#7ac850"/><path d="M20 150L24 138L30 150M60 150L64 134L70 150M120 150L122 140L128 150M170 150L174 136L180 150M200 150L202 142L208 150" fill="#5fb44a"/>
  <ellipse id="wmSh" cx="100" cy="150" rx="46" ry="4" fill="#000" opacity=".12"/><g id="wmB1"></g><g id="wmHd"><circle cx="0" cy="0" r="15" fill="url(#wmB)" stroke="#b8404a" stroke-width="3"/><circle id="wmE1" cx="5" cy="-4" r="3.6" fill="#fff"/><circle cx="6" cy="-4" r="1.8" fill="#10182a"/><path d="M4 6Q10 9 14 4" stroke="#8a2a32" stroke-width="2" fill="none" stroke-linecap="round"/></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s), ns = 'http://www.w3.org/2000/svg', g = $('#wmB1'), hd = $('#wmHd'), sh = $('#wmSh'), N = 9, segs = [];
    for (let i = 0; i < N; i++) { const c = document.createElementNS(ns, 'circle'); c.setAttribute('r', 13 - i * .3); c.setAttribute('fill', 'url(#wmB)'); c.setAttribute('stroke', '#b8404a'); c.setAttribute('stroke-width', 3); g.appendChild(c); segs.push(c); }
    const o = { p: 0 }, GY = 136, place = () => { const cyc = Math.min(o.p, 2.999), k = Math.floor(cyc), ph = cyc - k, s = Math.sin(Math.PI * ph), len = 1 - .45 * s, base = 20 + (k + (ph < .5 ? 0 : (ph - .5) * 2)) * 24; // head moves in the 2nd half of each inch
      segs.forEach((c, i) => { const q = i / (N - 1), x = base + (1 - q) * 112 * len * (1 + 0) + (ph < .5 ? 0 : 0); c.setAttribute('cx', x); c.setAttribute('cy', GY - 28 * s * Math.sin(Math.PI * (1 - q))); });
      const h = segs[0]; hd.setAttribute('transform', `translate(${h.getAttribute('cx')} ${h.getAttribute('cy')})`); sh.setAttribute('cx', +h.getAttribute('cx') - 40); };
    place(); tl.call(() => A('rub'), null, .2).to(o, { p: 3, duration: 3.6, ease: 'none', onUpdate: place }, .2).call(() => A('rub'), null, 1.4).call(() => A('rub'), null, 2.6);
    hearts(root, tl, 3.4, 130, 90, 2); return tl; }
};
// =====================================================================================================================
// BAT / خفاش: the bat hangs upside down wrapped in its wings, wakes, squeaks, spreads its wings wide and flaps, then folds back
W.bat = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="btB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6a5a80"/><stop offset="1" stop-color="#2e2440"/></linearGradient></defs>
  <path d="M20 24H210" stroke="#7a5a3a" stroke-width="12" stroke-linecap="round"/><path d="M60 18L58 30M150 18L152 30" stroke="#5a3a1a" stroke-width="3"/>
  <g id="btAll">${part('btWl', 115, 70, '<path d="M115 70Q60 60 20 94Q40 92 48 104Q58 96 70 106Q78 100 90 112Q104 112 115 100Z" fill="url(#btB)" stroke="#1c1428" stroke-width="3.5" stroke-linejoin="round"/><path d="M48 104L60 80M70 106L72 82M90 112L90 84" stroke="#1c1428" stroke-width="2.5" fill="none"/>')}${part('btWr', 115, 70, '<path d="M115 70Q170 60 210 94Q190 92 182 104Q172 96 160 106Q152 100 140 112Q126 112 115 100Z" fill="url(#btB)" stroke="#1c1428" stroke-width="3.5" stroke-linejoin="round"/><path d="M182 104L170 80M160 106L158 82M140 112L140 84" stroke="#1c1428" stroke-width="2.5" fill="none"/>')}
  <path d="M100 30V50M130 30V50" stroke="#4a3a5a" stroke-width="5" stroke-linecap="round"/><ellipse cx="115" cy="82" rx="24" ry="34" fill="url(#btB)" stroke="#1c1428" stroke-width="3.5"/><path d="M96 54L94 34L108 48M134 54L136 34L122 48" fill="#2e2440" stroke="#1c1428" stroke-width="3" stroke-linejoin="round"/>
  <ellipse cx="115" cy="104" rx="20" ry="16" fill="#8a7aa0" stroke="#1c1428" stroke-width="3"/><circle cx="106" cy="100" r="5.4" fill="#fff"/><circle cx="124" cy="100" r="5.4" fill="#fff"/><circle cx="106" cy="101" r="2.8" fill="#10182a"/><circle cx="124" cy="101" r="2.8" fill="#10182a"/><ellipse cx="115" cy="109" rx="3" ry="2" fill="#10182a"/><path d="M108 114L111 120L114 114M116 114L119 120L122 114" fill="#fff" stroke="#fff" stroke-width="1"/></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['btWl', 'btWr']); const wl = $('#btWl'), wr = $('#btWr'), all = $('#btAll'); gsap.set(all, { svgOrigin: '115 30' }); gsap.set([wl, wr], { scaleX: .15 });
    tl.to(all, { rotation: 4, duration: .6, repeat: 5, yoyo: true, ease: 'sine.inOut' }, 0);
    tl.call(() => A('de-mouse-squeak'), null, .5).call(() => A('b-wings'), null, 1.0).to([wl, wr], { scaleX: 1, duration: .5, ease: 'back.out(1.7)' }, 1.0);
    tl.to(wl, { rotation: -10, duration: .2, repeat: 9, yoyo: true }, 1.6).to(wr, { rotation: 10, duration: .2, repeat: 9, yoyo: true }, 1.6).call(() => A('b-wings'), null, 1.8);
    tl.call(() => A('de-mouse-squeak'), null, 2.2).to([wl, wr], { rotation: 0, scaleX: .15, duration: .5, ease: 'power2.inOut' }, 3.6); return tl; }
};
// =====================================================================================================================
// STRAWBERRY / فراولة: the leaves wiggle, someone takes two juicy bites (crunch), little hearts float up
W.strawberry = {
  svg: () => { const seeds = [[92, 96], [112, 90], [134, 98], [100, 116], [124, 118], [146, 120], [88, 132], [112, 140], [136, 142], [100, 158], [124, 160]];
    return `<svg viewBox="0 0 230 200" overflow="visible"><defs><radialGradient id="stB" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#ff7a7a"/><stop offset=".6" stop-color="#e8283a"/><stop offset="1" stop-color="#b01a2a"/></radialGradient><mask id="stMk"><rect x="-20" y="0" width="270" height="220" fill="#fff"/><circle id="stBt1" cx="154" cy="104" r="0" fill="#000"/><circle id="stBt2" cx="154" cy="104" r="0" fill="#000"/><circle id="stBt3" cx="148" cy="124" r="0" fill="#000"/></mask></defs>${SHW(54)}
    <g id="stAll" mask="url(#stMk)"><path d="M115 84C80 78 62 106 70 134C78 162 100 184 115 190C130 184 152 162 160 134C168 106 150 78 115 84Z" fill="url(#stB)" stroke="#8a1220" stroke-width="3.5" stroke-linejoin="round"/><path d="M84 106Q80 126 92 148" stroke="#fff" stroke-opacity=".35" stroke-width="5" fill="none" stroke-linecap="round"/><g fill="#ffe8a0" stroke="#b8802a" stroke-width=".8">${seeds.map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.4" ry="3.4"/>`).join('')}</g></g>
    ${part('stLf', 115, 86, '<path d="M115 86Q90 84 76 98Q96 100 108 92Q100 108 112 112Q114 100 115 92Q116 100 118 112Q130 108 122 92Q134 100 154 98Q140 84 115 86Z" fill="#4fb44a" stroke="#2a7a2a" stroke-width="3" stroke-linejoin="round"/><path d="M115 86V62Q116 54 122 54" stroke="#4a8a2a" stroke-width="6" fill="none" stroke-linecap="round"/>')}</svg>`; },
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['stLf']); const lf = $('#stLf'), b1 = $('#stBt1'), b2 = $('#stBt2'), b3 = $('#stBt3');
    tl.to(lf, { rotation: 8, duration: .2, repeat: 5, yoyo: true, ease: 'sine.inOut' }, .1);
    [[.9, b1, 16], [1.6, b2, 22], [2.3, b3, 20]].forEach(([t, b, r]) => { tl.call(() => A('de-bite-soft'), null, t).to(b, { attr: { r }, duration: .12, ease: 'power2.out' }, t); puffs(root, tl, t + .05, 152, 108, '#ff7a7a', 5, 18, 10); });
    hearts(root, tl, 3.0, 115, 70, 3); return tl; }
};
// =====================================================================================================================
// TOMATO / طماطم: the tomato wobbles, rolls from side to side and bounces with a squash, the green star spins on top
W.tomato = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><radialGradient id="tmB" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#ff7a5a"/><stop offset=".6" stop-color="#e8302a"/><stop offset="1" stop-color="#a81a1a"/></radialGradient></defs>
  <ellipse id="tmSh" cx="115" cy="188" rx="56" ry="6" fill="#000" opacity=".14"/>
  <g id="tmAll"><g id="tmRo"><path d="M115 70C64 66 44 112 56 146C66 176 96 188 115 188C134 188 164 176 174 146C186 112 166 66 115 70Z" fill="url(#tmB)" stroke="#8a1212" stroke-width="3.5"/><path d="M80 100Q70 128 82 154" stroke="#fff" stroke-opacity=".4" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M96 78Q92 120 100 182M134 78Q138 120 130 182" stroke="#a81a1a" stroke-opacity=".25" stroke-width="2.5" fill="none"/>
  ${part('tmSt', 115, 74, '<path d="M115 74L100 60L108 74L92 74L106 80L100 94L115 84L130 94L124 80L138 74L122 74L130 60Z" fill="#4fb44a" stroke="#2a7a2a" stroke-width="2.5" stroke-linejoin="round"/><path d="M115 74V54" stroke="#4a8a2a" stroke-width="5" stroke-linecap="round"/>')}</g></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['tmSt']); const all = $('#tmAll'), ro = $('#tmRo'), st = $('#tmSt'), sh = $('#tmSh'); gsap.set(all, { svgOrigin: '115 188' }); gsap.set(ro, { svgOrigin: '115 130' });
    tl.to(ro, { rotation: -14, duration: .25, repeat: 3, yoyo: true, ease: 'sine.inOut' }, .1).to(all, { x: 22, duration: .5, ease: 'sine.inOut' }, .1).to(ro, { rotation: 120, duration: .6, ease: 'sine.inOut' }, .7).to(all, { x: -22, duration: 1.0, ease: 'sine.inOut' }, 1.0).to(ro, { rotation: -80, duration: 1.0, ease: 'sine.inOut' }, 1.0).to(all, { x: 0, duration: .5, ease: 'sine.inOut' }, 2.0).to(ro, { rotation: 0, duration: .5 }, 2.0);
    [2.6, 3.2].forEach(t => tl.to(all, { y: -34, scaleY: 1.06, duration: .26, ease: 'power2.out' }, t).to(sh, { scaleX: .6, opacity: .06, svgOrigin: '115 188', duration: .26 }, t).to(all, { y: 0, scaleY: 1, duration: .26, ease: 'power2.in' }, t + .26).to(sh, { scaleX: 1, opacity: .14, duration: .26 }, t + .26).call(() => A('c-boing'), null, t + .52).to(all, { scaleX: 1.14, scaleY: .86, duration: .06 }, t + .52).to(all, { scaleX: 1, scaleY: 1, duration: .1 }, t + .58));
    tl.to(st, { rotation: 360, duration: 1.2, ease: 'power1.inOut' }, 2.6); return tl; }
};
// =====================================================================================================================
// ONION / بصل: the onion sniffs, its eyes fill up and tears squirt out, then it sparkles clean
W.onion = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><radialGradient id="onB" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#f4d0e0"/><stop offset=".6" stop-color="#d890b0"/><stop offset="1" stop-color="#a85a80"/></radialGradient></defs>${SHW(56)}
  <g id="onAll"><path d="M115 36Q104 52 100 66Q54 80 52 132Q54 176 115 188Q176 176 178 132Q176 80 130 66Q126 52 115 36Z" fill="url(#onB)" stroke="#7a3a5a" stroke-width="3.5" stroke-linejoin="round"/><path d="M96 70Q70 100 80 170M134 70Q160 100 150 170M115 66Q92 110 100 184M115 66Q138 110 130 184" stroke="#7a3a5a" stroke-opacity=".35" stroke-width="2.5" fill="none"/><path d="M115 36Q112 26 118 16" stroke="#4fb44a" stroke-width="7" fill="none" stroke-linecap="round"/>
  <ellipse cx="92" cy="128" rx="9" ry="11" fill="#fff"/><ellipse cx="138" cy="128" rx="9" ry="11" fill="#fff"/><circle cx="94" cy="132" r="5" fill="#10182a"/><circle cx="136" cy="132" r="5" fill="#10182a"/><circle cx="95.6" cy="130" r="1.6" fill="#fff"/><circle cx="137.6" cy="130" r="1.6" fill="#fff"/><path d="M104 152Q115 146 126 152" stroke="#7a3a5a" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="78" cy="146" rx="7" ry="4" fill="#ff9aa8" opacity=".55"/><ellipse cx="152" cy="146" rx="7" ry="4" fill="#ff9aa8" opacity=".55"/></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s), all = $('#onAll'), svg = root.querySelector('svg'), g = fx2(svg); gsap.set(all, { svgOrigin: '115 188' });
    tl.call(() => A('de-sniff'), null, .2).to(all, { scaleY: 1.05, scaleX: .97, duration: .2, repeat: 3, yoyo: true }, .2);
    tl.call(() => A('b-squeak'), null, 1.2).to(all, { x: 2, duration: .06, repeat: 9, yoyo: true }, 1.2);
    for (let i = 0; i < 10; i++) { const side = i % 2 ? 1 : -1, x = 115 + side * 23, c = document.createElementNS('http://www.w3.org/2000/svg', 'path'); c.setAttribute('d', 'M0 -6Q5 2 0 6Q-5 2 0 -6Z'); c.setAttribute('fill', '#7fd4ff'); c.setAttribute('stroke', '#3a94d0'); c.setAttribute('stroke-width', 1.2); c.setAttribute('opacity', 0); c.setAttribute('transform', `translate(${x} 138)`); g.appendChild(c); const t = 1.1 + i * .14;
      tl.set(c, { opacity: 1 }, t).to(c, { x: side * (18 + (i % 3) * 8), y: 36 + (i % 2) * 14, duration: .55, ease: 'power1.in' }, t).to(c, { opacity: 0, duration: .15 }, t + .45); }
    sparkles(root, tl, 3.0, 115, 110, 5, '#ffffff', 50); tl.call(() => A('chime'), null, 3.0); return tl; }
};
// =====================================================================================================================
// POMEGRANATE / رمان: it shakes, the crowned lid pops open and the shiny ruby seeds sparkle inside
W.pomegranate = {
  svg: () => { const sd = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 8 - r * 2; c++) sd.push([115 - (7 - r * 2 - 1) * 7.2 + c * 14.4, 96 + r * 11]);
    return `<svg viewBox="0 0 230 200" overflow="visible"><defs><radialGradient id="pgB" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#ff6a6a"/><stop offset=".6" stop-color="#d82a3a"/><stop offset="1" stop-color="#8a1226"/></radialGradient><radialGradient id="pgS" cx=".35" cy=".3"><stop offset="0" stop-color="#ff9aa8"/><stop offset="1" stop-color="#c8183a"/></radialGradient></defs>${SHW(60)}
    <g id="pgAll"><path d="M115 86C62 84 50 126 62 156C72 180 98 190 115 190C132 190 158 180 168 156C180 126 168 84 115 86Z" fill="url(#pgB)" stroke="#6a0f22" stroke-width="3.5"/><path d="M84 112Q76 138 88 164" stroke="#fff" stroke-opacity=".35" stroke-width="6" fill="none" stroke-linecap="round"/>
    <ellipse id="pgIn" cx="115" cy="92" rx="52" ry="13" fill="#ffe9c8" stroke="#6a0f22" stroke-width="3" opacity="0"/><g id="pgSd" opacity="0">${sd.map(([x, y]) => `<ellipse cx="${x}" cy="${y - 6}" rx="5" ry="6" fill="url(#pgS)" stroke="#8a1226" stroke-width="1.3"/>`).join('')}</g>
    ${part('pgLd', 160, 90, '<path d="M115 90C62 88 52 122 60 136H170C178 122 168 88 115 90Z" fill="url(#pgB)" stroke="#6a0f22" stroke-width="3.5" stroke-linejoin="round"/><path d="M100 90L96 70L108 78L115 64L122 78L134 70L130 90Z" fill="#c4301f" stroke="#6a0f22" stroke-width="3" stroke-linejoin="round"/><path d="M84 106Q80 120 84 130" stroke="#fff" stroke-opacity=".35" stroke-width="6" fill="none" stroke-linecap="round"/>')}</g></svg>`; },
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['pgLd']); const ld = $('#pgLd'), inn = $('#pgIn'), sd = $('#pgSd'), all = $('#pgAll'); gsap.set(all, { svgOrigin: '115 190' });
    tl.to(all, { rotation: 4, duration: .1, repeat: 9, yoyo: true }, .2).set([inn, sd], { opacity: 1 }, 1.2).call(() => A('pop'), null, 1.2).to(ld, { rotation: 64, duration: .5, ease: 'back.out(1.8)' }, 1.2);
    sparkles(root, tl, 1.6, 115, 96, 6, '#ff9aa8', 50); tl.call(() => A('c-sparkle'), null, 1.6).to(sd, { scale: 1.04, svgOrigin: '115 100', duration: .3, repeat: 5, yoyo: true }, 1.7);
    tl.to(ld, { rotation: 0, duration: .5, ease: 'power2.inOut' }, 3.4).set([inn, sd], { opacity: 0 }, 3.9); return tl; }
};
// =====================================================================================================================
// TOOTH / ضرس: a toothbrush scrubs the tooth, foam bubbles pop, then it shines with a sparkle and a happy ding
W.tooth = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="thB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dfe8f2"/></linearGradient></defs>${SHW(60)}
  <g id="thAll"><path d="M115 52C84 40 58 52 56 84C54 108 70 112 74 140Q80 190 96 186Q108 184 108 150Q115 140 122 150Q122 184 134 186Q150 190 156 140C160 112 176 108 174 84C172 52 146 40 115 52Z" fill="url(#thB)" stroke="#8795a5" stroke-width="3.5" stroke-linejoin="round"/><path d="M76 66Q66 80 70 98" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/><circle id="thEl" cx="96" cy="92" r="5" fill="#2b3445"/><circle id="thEr" cx="134" cy="92" r="5" fill="#2b3445"/><path d="M100 110Q115 124 130 110" stroke="#2b3445" stroke-width="3.5" fill="none" stroke-linecap="round"/><ellipse cx="84" cy="106" rx="7" ry="4" fill="#ff9aa8" opacity=".6"/><ellipse cx="146" cy="106" rx="7" ry="4" fill="#ff9aa8" opacity=".6"/></g>
  ${part('thBr', 160, 72, '<path d="M168 40L196 28" stroke="#3a6fd8" stroke-width="10" stroke-linecap="round"/><rect x="132" y="56" width="42" height="14" rx="6" fill="#ffffff" stroke="#3a6fd8" stroke-width="3" transform="rotate(-20 153 63)"/><g stroke="#ff7a5a" stroke-width="3" stroke-linecap="round" transform="rotate(-20 153 63)"><path d="M138 56V48M146 56V48M154 56V48M162 56V48M170 56V48"/></g>')}</svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['thBr']); const br = $('#thBr'), bx = gsap.getProperty(br, 'x'), by = gsap.getProperty(br, 'y');
    tl.set(br, { x: bx + 70, y: by - 20 }, 0).to(br, { x: bx - 20, y: by + 14, duration: .5, ease: 'power2.out' }, .2);
    tl.call(() => A('c-comb'), null, .8).to(br, { x: bx - 56, y: by + 24, duration: .14, repeat: 11, yoyo: true, ease: 'sine.inOut' }, .8);
    const svg = root.querySelector('svg'), g = fx2(svg); for (let i = 0; i < 7; i++) { const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('r', 4 + (i % 3) * 2); c.setAttribute('cx', 70 + i * 14); c.setAttribute('cy', 90 + (i % 3) * 8); c.setAttribute('fill', '#fff'); c.setAttribute('stroke', '#9ad4f4'); c.setAttribute('stroke-width', 1.5); c.setAttribute('opacity', 0); g.appendChild(c); const t = .9 + i * .2;
      tl.set(c, { opacity: .95 }, t).to(c, { y: -26, scale: 1.4, duration: .6 }, t).to(c, { opacity: 0, duration: .2 }, t + .5); }
    tl.to(br, { x: bx + 80, y: by - 30, duration: .5, ease: 'power2.in' }, 2.7);
    sparkles(root, tl, 3.1, 76, 66, 5, '#fff3a0', 18); tl.call(() => A('chime'), null, 3.1).to($('#thAll'), { scale: 1.06, svgOrigin: '115 188', duration: .2, repeat: 1, yoyo: true }, 3.1); return tl; }
};
// =====================================================================================================================
// BELL / جرس: the golden bell swings on its bracket, the clapper strikes, ring waves spread out
W.bell = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="blB" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffd23f"/><stop offset=".5" stop-color="#ffec8a"/><stop offset="1" stop-color="#e59a12"/></linearGradient></defs>
  <path d="M40 24H190" stroke="#7a5a3a" stroke-width="12" stroke-linecap="round"/><path d="M115 24V40" stroke="#5a3a1a" stroke-width="6"/>
  ${part('blAll', 115, 36, `<path d="M115 40C86 40 80 70 76 110Q72 130 54 144V156H176V144Q158 130 154 110C150 70 144 40 115 40Z" fill="url(#blB)" stroke="#a8700a" stroke-width="3.5" stroke-linejoin="round"/><path d="M96 64Q88 100 88 124" stroke="#fff" stroke-opacity=".5" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M60 150H170" stroke="#a8700a" stroke-width="3" opacity=".5"/><circle cx="115" cy="38" r="8" fill="#e59a12" stroke="#a8700a" stroke-width="3"/>${part('blCl', 115, 150, '<path d="M115 150V168" stroke="#7a5a3a" stroke-width="4"/><circle cx="115" cy="172" r="10" fill="#e59a12" stroke="#a8700a" stroke-width="3"/>')}`)}</svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['blAll', 'blCl']); const b = $('#blAll'), c = $('#blCl');
    [.2, .7, 1.2, 1.7, 2.2, 2.7].forEach((t, i) => { const dir = i % 2 ? 1 : -1, amp = 22 - i * 3; tl.to(b, { rotation: dir * amp, duration: .25, ease: 'sine.inOut' }, t).to(c, { rotation: -dir * amp * 1.6, duration: .25, ease: 'sine.inOut' }, t); if (i < 5) tl.call(() => A('c-ring'), null, t + .2); });
    waves(root, tl, .3, 190, 130, 1, '#c78d1d', 1); waves(root, tl, .3, 40, 130, -1, '#c78d1d', 1); waves(root, tl, 1.4, 190, 130, 1, '#c78d1d', .8); waves(root, tl, 1.4, 40, 130, -1, '#c78d1d', .8);
    tl.to([b, c], { rotation: 0, duration: .5 }, 3.2); return tl; }
};
// =====================================================================================================================
// ROBOT / روبوت: the robot's antenna light blinks, its eyes flash, the arm waves hello and it beeps
W.robot = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="rbB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c8d4e4"/><stop offset="1" stop-color="#8a9ab4"/></linearGradient></defs>${SHW(64)}
  <g id="rbAll"><path d="M96 168V184M134 168V184" stroke="#4a5568" stroke-width="10" stroke-linecap="round"/><ellipse cx="94" cy="186" rx="16" ry="6" fill="#4a5568"/><ellipse cx="136" cy="186" rx="16" ry="6" fill="#4a5568"/>
  ${part('rbAl', 66, 118, '<path d="M66 116L44 140" stroke="#8a9ab4" stroke-width="9" stroke-linecap="round"/><circle cx="40" cy="144" r="10" fill="#ff7a5a" stroke="#a8381a" stroke-width="3"/>')}
  <rect x="70" y="104" width="90" height="66" rx="12" fill="url(#rbB)" stroke="#4a5568" stroke-width="3.5"/><rect x="88" y="120" width="54" height="28" rx="6" fill="#2b3445"/><g id="rbLt"><circle cx="102" cy="134" r="5" fill="#ff5a4a"/><circle cx="116" cy="134" r="5" fill="#ffe14a"/><circle cx="130" cy="134" r="5" fill="#4adf6a"/></g><path d="M92 158H138" stroke="#4a5568" stroke-width="3" stroke-dasharray="6 5"/>
  ${part('rbAr', 164, 118, '<path d="M162 118L190 98" stroke="#8a9ab4" stroke-width="9" stroke-linecap="round"/><circle cx="196" cy="92" r="10" fill="#ff7a5a" stroke="#a8381a" stroke-width="3"/>')}
  ${part('rbHd', 115, 100, '<path d="M115 54V36" stroke="#4a5568" stroke-width="5"/><circle id="rbAn" cx="115" cy="32" r="8" fill="#ff5a4a" stroke="#a8381a" stroke-width="3"/><rect x="78" y="54" width="74" height="48" rx="12" fill="url(#rbB)" stroke="#4a5568" stroke-width="3.5"/><rect x="88" y="64" width="54" height="22" rx="8" fill="#2b3445"/><circle id="rbE1" cx="101" cy="75" r="6.5" fill="#6ae0ff"/><circle id="rbE2" cx="129" cy="75" r="6.5" fill="#6ae0ff"/><path d="M96 94H134" stroke="#4a5568" stroke-width="3" stroke-dasharray="4 4"/><rect x="70" y="68" width="8" height="20" rx="3" fill="#4a5568"/><rect x="152" y="68" width="8" height="20" rx="3" fill="#4a5568"/>')}</g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['rbAl', 'rbAr', 'rbHd']); const ar = $('#rbAr'), hd = $('#rbHd'), an = $('#rbAn'), e1 = $('#rbE1'), e2 = $('#rbE2'), lt = [...root.querySelectorAll('#rbLt circle')];
    tl.call(() => A('c-robot'), null, .2).to(ar, { rotation: -40, duration: .25, repeat: 7, yoyo: true, ease: 'sine.inOut' }, .2).to(hd, { rotation: 8, duration: .5, repeat: 3, yoyo: true, ease: 'sine.inOut' }, .2);
    tl.to(an, { opacity: .2, duration: .15, repeat: 15, yoyo: true }, .2).to([e1, e2], { fill: '#ffffff', duration: .12, repeat: 7, yoyo: true }, .5);
    lt.forEach((c, i) => tl.to(c, { opacity: .2, duration: .15, repeat: 9, yoyo: true }, .2 + i * .1)); sparkles(root, tl, 2.4, 115, 40, 4, '#6ae0ff', 30); return tl; }
};
// =====================================================================================================================
// SWORD / سيف: the sword flashes a glint, swings down in a bright slash arc, and rests again
W.sword = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="swB" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e8f0fa"/><stop offset=".5" stop-color="#ffffff"/><stop offset="1" stop-color="#a8b8cc"/></linearGradient></defs>
  <path id="swArc" d="M40 120Q100 20 200 90" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round" opacity="0"/>
  ${part('swAll', 115, 170, '<path d="M115 12L127 112H103Z" fill="url(#swB)" stroke="#6b7686" stroke-width="3.5" stroke-linejoin="round"/><path d="M115 22V112" stroke="#a8b8cc" stroke-width="3"/><rect x="86" y="112" width="58" height="12" rx="6" fill="#ffd23f" stroke="#a8700a" stroke-width="3.5"/><rect x="108" y="124" width="14" height="38" rx="5" fill="#8a3a2a" stroke="#4a1a10" stroke-width="3"/><path d="M108 134H122M108 144H122M108 154H122" stroke="#4a1a10" stroke-width="2"/><circle cx="115" cy="170" r="10" fill="#ffd23f" stroke="#a8700a" stroke-width="3.5"/><circle cx="115" cy="118" r="4.5" fill="#e8302a" stroke="#8a1212" stroke-width="2"/>')}</svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['swAll']); const sw = $('#swAll'), arc = $('#swArc'); gsap.set(sw, { svgOrigin: '115 170' });
    sparkles(root, tl, .2, 118, 30, 3, '#ffffff', 14); tl.call(() => A('chime'), null, .2);
    tl.to(sw, { rotation: -55, duration: .5, ease: 'power2.inOut' }, .8).call(() => A('c-shing'), null, 1.3).to(sw, { rotation: 55, duration: .22, ease: 'power3.in' }, 1.3).set(arc, { opacity: .95 }, 1.32).to(arc, { opacity: 0, duration: .4 }, 1.5).to(sw, { rotation: 0, duration: .6, ease: 'elastic.out(1,.4)' }, 1.7);
    tl.call(() => A('c-shing'), null, 2.6).to(sw, { rotation: -40, duration: .3 }, 2.5).to(sw, { rotation: 40, duration: .2, ease: 'power3.in' }, 2.8).to(sw, { rotation: 0, duration: .5 }, 3.0); return tl; }
};
// =====================================================================================================================
// HAMMER / مطرقة: the hammer swings down three times and drives the nail into the board, each blow with a clang and sparks
W.hammer = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="hmW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9a066"/><stop offset="1" stop-color="#b07a3a"/></linearGradient></defs>${SHW(90)}
  <rect x="20" y="150" width="190" height="34" rx="6" fill="url(#hmW)" stroke="#7a5230" stroke-width="3.5"/><path d="M40 160H190M52 172H178" stroke="#8a5a2a" stroke-width="2" opacity=".5"/>
  ${part('hmNl', 188, 150, '<rect x="184" y="124" width="8" height="30" rx="2" fill="#8795a5" stroke="#4a5568" stroke-width="2.5"/><rect x="178" y="118" width="20" height="8" rx="3" fill="#8795a5" stroke="#4a5568" stroke-width="2.5"/>')}
  ${part('hmAll', 70, 160, '<rect x="64" y="62" width="14" height="100" rx="6" fill="#b07a3a" stroke="#7a5230" stroke-width="3.5"/><path d="M64 150H78M64 138H78M64 126H78" stroke="#7a5230" stroke-width="2"/><rect x="40" y="30" width="86" height="34" rx="8" fill="#8795a5" stroke="#4a5568" stroke-width="3.5"/><rect x="108" y="30" width="18" height="34" rx="6" fill="#6b7686" stroke="#4a5568" stroke-width="3"/><path d="M48 38H100" stroke="#fff" stroke-opacity=".5" stroke-width="4" stroke-linecap="round"/>')}</svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['hmAll', 'hmNl']); const h = $('#hmAll'), n = $('#hmNl'), ny = gsap.getProperty(n, 'y'), ham = h; gsap.set(h, { svgOrigin: '70 160' });
    [.2, 1.2, 2.2].forEach((t, i) => { tl.to(h, { rotation: -38, duration: .35, ease: 'power2.out' }, t).to(h, { rotation: 46, duration: .22, ease: 'power3.in' }, t + .4).call(() => A('c-clang'), null, t + .62).to(n, { y: ny + (i + 1) * 9, duration: .05 }, t + .62).to(h, { rotation: 0, duration: .3, ease: 'power2.out' }, t + .7); sparkles(root, tl, t + .63, 190, 118, 4, '#ffd23f', 10); });
    return tl; }
};
// =====================================================================================================================
// COMB / مشط: the comb is drawn down the tangled hair and leaves it smooth and shiny behind it
W.comb = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><clipPath id="cbCp"><rect id="cbRc" x="40" y="20" width="150" height="0"/></clipPath><linearGradient id="cbB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9ab8"/><stop offset="1" stop-color="#e8507a"/></linearGradient></defs>
  <path d="M60 20H170" stroke="#7a5a3a" stroke-width="10" stroke-linecap="round"/>
  <g id="cbTg" fill="none" stroke="#6b3a1a" stroke-width="7" stroke-linecap="round"><path d="M72 24Q48 56 76 80Q96 104 70 132Q54 150 78 176"/><path d="M96 24Q120 52 94 78Q76 106 106 130Q122 152 98 178"/><path d="M122 24Q96 60 124 84Q142 108 116 134Q100 154 124 178"/><path d="M148 24Q172 56 146 82Q130 106 158 132Q172 152 150 176"/></g>
  <g clip-path="url(#cbCp)" fill="none" stroke="#8a4a22" stroke-width="7" stroke-linecap="round"><path d="M72 24V176M96 24V178M122 24V178M148 24V176"/><path d="M80 30V150M108 30V150M134 30V150M160 30V150" stroke="#c4824a" stroke-width="3" opacity=".7"/></g>
  ${part('cbCm', 115, 54, '<rect x="52" y="40" width="126" height="18" rx="8" fill="url(#cbB)" stroke="#a8205a" stroke-width="3.5"/><g stroke="#a8205a" stroke-width="3.5" stroke-linecap="round">' + Array.from({ length: 14 }, (_, i) => `<path d="M${60 + i * 8.6} 58V82"/>`).join('') + '</g>')}</svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['cbCm']); const cm = $('#cbCm'), rc = $('#cbRc'), tg = $('#cbTg'), cy = gsap.getProperty(cm, 'y');
    [[.3, 0], [1.9, 1]].forEach(([t, k]) => { if (!k) tl.call(() => A('c-comb'), null, t).to(cm, { y: cy + 110, duration: 1.4, ease: 'sine.inOut' }, t).to(rc, { attr: { height: 170 }, duration: 1.4, ease: 'sine.inOut' }, t); });
    tl.to(tg, { opacity: 0, duration: .3 }, 1.7); sparkles(root, tl, 1.8, 115, 100, 6, '#fff3a0', 52); tl.call(() => A('chime'), null, 1.8).to(cm, { y: cy, duration: .6, ease: 'power2.inOut' }, 2.6).to(rc, { attr: { height: 0 }, duration: .6 }, 2.6).to(tg, { opacity: 1, duration: .3 }, 3.1); return tl; }
};
// =====================================================================================================================
// PILLOW / وسادة: the pillow is fluffed up: squashed flat and sprung back three times, feathers float out, then Zzz
W.pillow = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="piB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe8ff"/><stop offset="1" stop-color="#8fbff0"/></linearGradient></defs>${SHW(86)}
  <g id="piAll"><path d="M34 70Q112 52 196 70Q210 120 196 170Q112 188 34 170Q20 120 34 70Z" fill="url(#piB)" stroke="#3a6fb0" stroke-width="3.5" stroke-linejoin="round"/><path d="M46 84Q112 70 184 84M46 156Q112 170 184 156" stroke="#fff" stroke-opacity=".6" stroke-width="3" fill="none" stroke-dasharray="7 6"/><path d="M60 110Q110 100 170 110M60 132Q110 124 170 132" stroke="#6aa0e0" stroke-width="3" fill="none" opacity=".6"/>
  <circle cx="34" cy="70" r="7" fill="#ffd23f" stroke="#a8700a" stroke-width="2.5"/><circle cx="196" cy="70" r="7" fill="#ffd23f" stroke="#a8700a" stroke-width="2.5"/><circle cx="34" cy="170" r="7" fill="#ffd23f" stroke="#a8700a" stroke-width="2.5"/><circle cx="196" cy="170" r="7" fill="#ffd23f" stroke="#a8700a" stroke-width="2.5"/></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), all = root.querySelector('#piAll'), svg = root.querySelector('svg'), g = fx2(svg); gsap.set(all, { svgOrigin: '115 178' });
    [.3, 1.0, 1.7].forEach(t => tl.to(all, { scaleY: .62, scaleX: 1.1, duration: .16, ease: 'power2.in' }, t).call(() => A('c-pillow'), null, t + .1).to(all, { scaleY: 1.06, scaleX: .98, duration: .3, ease: 'back.out(2)' }, t + .18).to(all, { scaleY: 1, scaleX: 1, duration: .2 }, t + .5));
    for (let i = 0; i < 12; i++) { const f = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse'); f.setAttribute('rx', 3); f.setAttribute('ry', 8); f.setAttribute('fill', '#fff'); f.setAttribute('stroke', '#cfd6de'); f.setAttribute('stroke-width', 1); f.setAttribute('cx', 50 + i * 12); f.setAttribute('cy', 70); f.setAttribute('opacity', 0); g.appendChild(f); const t = .35 + (i % 3) * .7 + i * .04;
      tl.set(f, { opacity: 1 }, t).to(f, { y: -50 - (i % 4) * 12, x: (i % 2 ? 1 : -1) * (10 + i * 2), rotation: (i % 2 ? 1 : -1) * 70, duration: 1.2, ease: 'power1.out' }, t).to(f, { opacity: 0, duration: .5 }, t + .8); }
    ['Z', 'z', 'Z'].forEach((z, i) => { const t = 2.7 + i * .35, e = document.createElementNS('http://www.w3.org/2000/svg', 'text'); e.textContent = z; e.setAttribute('x', 150 + i * 16); e.setAttribute('y', 60 - i * 10); e.setAttribute('font-size', 24 - i * 3); e.setAttribute('font-weight', 700); e.setAttribute('fill', '#3a6fb0'); e.setAttribute('opacity', 0); g.appendChild(e); tl.set(e, { opacity: 1 }, t).to(e, { y: -24, opacity: 0, duration: 1.0 }, t); });
    return tl; }
};
// =====================================================================================================================
// SHOES / حذاء: the pair of shoes taps in turn, one lifts and stamps, the other follows, laces bouncing
W.shoes = {
  svg: () => { const shoe = (id, x, c) => part(id, x + 40, 176, `<path d="M${x} 176V132Q${x} 116 ${x + 14} 116H${x + 30}Q${x + 36} 140 ${x + 62} 142Q${x + 84} 144 ${x + 84} 160V176Z" fill="${c}" stroke="#2b2f3a" stroke-width="3.5" stroke-linejoin="round"/><rect x="${x - 2}" y="168" width="${x === 30 ? 90 : 90}" height="12" rx="6" fill="#fff" stroke="#2b2f3a" stroke-width="3.5"/><path d="M${x + 12} 124L${x + 30} 132M${x + 14} 134L${x + 34} 142" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/><path d="M${x + 4} 150Q${x + 40} 156 ${x + 84} 150" stroke="#fff" stroke-opacity=".7" stroke-width="3" fill="none"/>`);
    return `<svg viewBox="0 0 230 200" overflow="visible">${SHW(100)}<g id="shAll">${shoe('shL', 18, '#e8483a')}${shoe('shR', 120, '#3a6fd8')}</g></svg>`; },
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['shL', 'shR']); const l = $('#shL'), r = $('#shR');
    [0, 1, 2, 3].forEach(i => { const e = i % 2 ? r : l, t = .3 + i * .7; tl.to(e, { y: '-=14', rotation: i % 2 ? 8 : -8, duration: .25, ease: 'power2.out' }, t).to(e, { y: '+=14', rotation: 0, duration: .15, ease: 'power2.in' }, t + .25).call(() => A('step'), null, t + .4).to(e, { scaleY: .94, duration: .05, yoyo: true, repeat: 1 }, t + .4); });
    sparkles(root, tl, 3.2, 115, 120, 4, '#ffd23f', 40); tl.call(() => A('chime'), null, 3.2); return tl; }
};
// CANDLE (re-shown, unchanged)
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
return W;})());
