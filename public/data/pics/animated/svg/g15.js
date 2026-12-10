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
const HORSE_DEFS = `<defs><linearGradient id="shB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d98a45"/><stop offset="1" stop-color="#a9591f"/></linearGradient><linearGradient id="shD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c47a38"/><stop offset="1" stop-color="#8f4a18"/></linearGradient><linearGradient id="shM" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5a3016"/><stop offset="1" stop-color="#2e170a"/></linearGradient></defs>`;
const HORSE_INNER = `<g id="shAll"><ellipse cx="104" cy="176" rx="72" ry="6" fill="#000" opacity=".12"/>
  ${legP('shLBF', 74, 112, 62, 13, '#a9591f', '#3a2412')}${legP('shLFF', 140, 112, 62, 13, '#a9591f', '#3a2412')}
  ${part('shTail', 52, 92, '<path d="M54 90C30 96 20 124 30 152C36 140 40 130 46 124C44 140 46 152 52 162C58 142 56 118 60 100Z" fill="url(#shM)"/>')}
  <g id="shBody"><ellipse cx="104" cy="100" rx="58" ry="29" fill="url(#shB)"/><ellipse cx="100" cy="116" rx="48" ry="12" fill="#e4a468" opacity=".55"/><path d="M76 78Q104 70 132 78" stroke="#fff" stroke-opacity=".18" stroke-width="6" fill="none" stroke-linecap="round"/></g>
  ${legP('shLBN', 60, 114, 62, 15, '#c47a38', '#3a2412')}${legP('shLFN', 128, 114, 62, 15, '#c47a38', '#3a2412')}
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
  </g>`;
const KN = id => part(id, 115, 0, `<rect x="106" y="-134" width="18" height="40" rx="6" fill="#8a5226" stroke="#4a2a0a" stroke-width="3"/><path d="M104 -96H126L124 -4Q115 8 106 -4Z" fill="#e8f0fa" stroke="#6b7686" stroke-width="3" stroke-linejoin="round"/><path d="M112 -90V-14" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`).replace('class="pt"', 'class="pt" opacity="0"');
// knife chops down the middle of fruit/veg `x`, from tip y0 to y1; returns the end time
function chop(root, tl, kn, line, t, y0, y1, A) {
  tl.set(kn, { opacity: 1, y: y0 }, t).call(() => A('s-slice'), null, t).to(kn, { y: y1, duration: .45, ease: 'power2.in' }, t).set(line, { opacity: 1 }, t + .05).to(line, { scaleY: 1, duration: .45, ease: 'power2.in' }, t + .05)
    .to(kn, { x: '+=70', y: y0 - 60, rotation: 20, duration: .4, ease: 'power2.out' }, t + .55).set(kn, { opacity: 0 }, t + .95); return t + .95; }
const CUT = (id, y0, y1) => `<path id="${id}" d="M115 ${y0}V${y1}" stroke="#3a1a1a" stroke-width="3" stroke-linecap="round" opacity="0" transform-origin="115 ${y0}"/>`;
// =====================================================================================================================
// CANDLE / شمعة: lit, flame flickers, one small wax drip slides a short way and hardens, a puff of air blows the flame OUT and smoke curls up
W.candle = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="canW" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffd86a"/><stop offset=".6" stop-color="#ffbe2e"/><stop offset="1" stop-color="#e59a12"/></linearGradient><radialGradient id="canG"><stop offset="0" stop-color="#fff3a0" stop-opacity=".95"/><stop offset="1" stop-color="#ffd35a" stop-opacity="0"/></radialGradient></defs>
  <ellipse cx="115" cy="186" rx="64" ry="5" fill="#000" opacity=".12"/><circle id="canGl" cx="115" cy="56" r="58" fill="url(#canG)" opacity=".7"/>
  <path d="M58 178Q115 192 172 178Q172 162 115 166Q58 162 58 178Z" fill="#c78d1d" stroke="#8a5a0a" stroke-width="3"/>
  <path d="M90 170V88Q90 80 98 80H132Q140 80 140 88V170Z" fill="url(#canW)" stroke="#b27d10" stroke-width="3"/>
  <path d="M90 88Q98 98 106 88Q114 100 122 88Q131 96 140 88" fill="#ffe9a8" stroke="#b27d10" stroke-width="2.5" stroke-linejoin="round"/>
  ${part('canDr', 104, 96, '<path d="M100 94Q100 106 104 110Q108 106 108 94Z" fill="#ffefb8" stroke="#b27d10" stroke-width="2"/>')}
  <path d="M115 80V70" stroke="#3b2a1a" stroke-width="3.5" stroke-linecap="round"/>
  ${part('canFl', 115, 70, '<path d="M115 70C97 54 104 32 115 14C126 32 133 54 115 70Z" fill="#ff9a1f"/><path d="M115 68C106 57 110 44 115 28C120 44 124 57 115 68Z" fill="#ffe14a"/>')}</svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['canFl', 'canDr']); const fl = $('#canFl'), gl = $('#canGl'), dr = $('#canDr'), dy = gsap.getProperty(dr, 'y');
    gsap.set(gl, { svgOrigin: '115 56' }); gsap.set(fl, { scale: 0 }); gsap.set(gl, { opacity: 0 });
    tl.call(() => A('de-sparkle'), null, .15).to(fl, { scale: 1, duration: .4, ease: 'back.out(2.2)' }, .15).to(gl, { opacity: .8, duration: .4 }, .15);
    tl.to(fl, { rotation: 5, scaleY: 1.08, duration: .17, repeat: 9, yoyo: true, ease: 'sine.inOut' }, .6).to(gl, { scale: 1.08, duration: .17, repeat: 9, yoyo: true }, .6);
    tl.to(dr, { y: dy + 22, scaleY: 1.3, duration: 1.3, ease: 'sine.out' }, .9);
    tl.call(() => A('de-blow'), null, 2.5).to(fl, { rotation: 38, scaleY: .55, duration: .3, ease: 'power2.out' }, 2.5).to(gl, { opacity: .3, duration: .3 }, 2.5).to(fl, { scale: 0, duration: .15 }, 2.8).to(gl, { opacity: 0, duration: .2 }, 2.8);
    const svg = root.querySelector('svg'), g = fx2(svg); for (let i = 0; i < 6; i++) { const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('r', 4); c.setAttribute('cx', 115); c.setAttribute('cy', 66); c.setAttribute('fill', '#b8c0cc'); c.setAttribute('opacity', 0); g.appendChild(c); const t = 2.85 + i * .22;
      tl.set(c, { opacity: .6 }, t).to(c, { y: -44, x: (i % 2 ? 10 : -8), scale: 2.2, duration: 1.2, ease: 'power1.out' }, t).to(c, { opacity: 0, duration: .6 }, t + .6); }
    return tl; }
};
// =====================================================================================================================
// COMB / مشط: seen from behind, a head of tangled long hair; the handled comb is drawn down through it and leaves the hair smooth and shiny
W.comb = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><clipPath id="cbCp"><rect id="cbRc" x="40" y="86" width="150" height="0"/></clipPath><linearGradient id="cbB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9ab8"/><stop offset="1" stop-color="#e8507a"/></linearGradient></defs>
  <g id="cbTg" fill="none" stroke="#5a2e12" stroke-width="10" stroke-linecap="round"><path d="M76 86Q56 110 82 132Q100 150 74 176"/><path d="M98 90Q122 112 96 134Q80 152 104 180"/><path d="M122 90Q98 114 126 136Q144 154 118 180"/><path d="M148 88Q170 112 144 134Q128 152 152 176"/></g>
  <g clip-path="url(#cbCp)" fill="none" stroke="#7a4220" stroke-width="11" stroke-linecap="round"><path d="M76 86V176M98 90V180M122 90V180M148 88V176"/><path d="M84 92V160M108 92V164M132 92V164M158 92V160" stroke="#c4824a" stroke-width="3" opacity=".8"/></g>
  <ellipse cx="115" cy="62" rx="54" ry="50" fill="#5a2e12" stroke="#3a1a08" stroke-width="3.5"/><path d="M70 40Q96 20 140 30" stroke="#8a5a32" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/><path d="M115 14Q112 40 116 70" stroke="#3a1a08" stroke-width="3" fill="none" opacity=".6"/><ellipse cx="62" cy="76" rx="6" ry="9" fill="#f2c4a0" stroke="#3a1a08" stroke-width="2.5"/><ellipse cx="168" cy="76" rx="6" ry="9" fill="#f2c4a0" stroke="#3a1a08" stroke-width="2.5"/>
  ${part('cbCm', 115, 40, `<path d="M62 40H160Q168 40 168 46V50H214Q222 52 222 58Q222 64 214 66H168V70Q168 74 160 74H62Q56 74 56 68V46Q56 40 62 40Z" fill="url(#cbB)" stroke="#a8205a" stroke-width="3.5" stroke-linejoin="round"/><path d="M180 52H212" stroke="#fff" stroke-opacity=".6" stroke-width="3" stroke-linecap="round"/><g stroke="#a8205a" stroke-width="3.5" stroke-linecap="round">${Array.from({ length: 12 }, (_, i) => `<path d="M${64 + i * 8.4} 74V98"/>`).join('')}</g>`)}</svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['cbCm']); const cm = $('#cbCm'), rc = $('#cbRc'), tg = $('#cbTg'), cy = gsap.getProperty(cm, 'y'), D = 82;
    tl.call(() => A('c-comb'), null, .3).to(cm, { y: cy + D, duration: 1.4, ease: 'sine.inOut' }, .3).to(rc, { attr: { height: D + 12 }, duration: 1.4, ease: 'sine.inOut' }, .3);
    tl.to(tg, { opacity: 0, duration: .3 }, 1.7); sparkles(root, tl, 1.8, 115, 130, 6, '#fff3a0', 52); tl.call(() => A('chime'), null, 1.8).to(cm, { y: cy, duration: .7, ease: 'power2.inOut' }, 2.7).to(rc, { attr: { height: 0 }, duration: .7 }, 2.7).to(tg, { opacity: 1, duration: .3 }, 3.3); return tl; }
};
// =====================================================================================================================
// FIG / تين: a knife slices the ripe purple fig down the middle, the two skins swing open and show the pink inside full of seeds, then it closes
W.fig = {
  svg: () => { const sil = 'M115 36C107 36 103 48 101 60C72 78 56 108 62 140C68 170 94 186 115 186C136 186 162 170 168 140C174 108 158 78 129 60C127 48 123 36 115 36Z', seeds = [[100, 120], [118, 108], [134, 124], [108, 142], [126, 152], [90, 140], [142, 104], [114, 130], [130, 140], [98, 102], [120, 168], [102, 158], [142, 146], [86, 120], [146, 124], [112, 92]];
    const skin = (clip, hl) => `<g clip-path="url(#${clip})"><path d="${sil}" fill="url(#figP)" stroke="#220e3a" stroke-width="3.5" stroke-linejoin="round"/><path d="${hl}" stroke="#d9a8e8" stroke-opacity=".35" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M88 96Q80 140 96 172M100 84Q92 130 108 178M138 84Q146 130 132 178M150 100Q158 140 142 170" stroke="#1c0a30" stroke-opacity=".25" stroke-width="2.5" fill="none"/><circle cx="115" cy="182" r="3.5" fill="#c9a0d8" opacity=".8"/></g>`;
    return `<svg viewBox="0 0 230 200" overflow="visible"><defs><clipPath id="figCL"><rect x="0" y="0" width="115" height="200"/></clipPath><clipPath id="figCR"><rect x="115" y="0" width="115" height="200"/></clipPath>
    <linearGradient id="figP" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a4a9a"/><stop offset=".55" stop-color="#5a2a78"/><stop offset="1" stop-color="#2e1450"/></linearGradient><radialGradient id="figI" cx=".5" cy=".6" r=".6"><stop offset="0" stop-color="#ff8a98"/><stop offset=".7" stop-color="#e0405e"/><stop offset="1" stop-color="#b82a48"/></radialGradient></defs>${SHW(60)}
    <path d="M115 40V22Q116 12 128 10" stroke="#6a8a3a" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M128 10Q150 -2 168 12Q150 26 128 10Z" fill="#5fb44a" stroke="#3b8a30" stroke-width="2.5"/>
    <g id="figIn"><path d="${sil}" fill="#f0f0c0" stroke="#d8d890" stroke-width="3" stroke-linejoin="round"/><path d="${sil}" transform="translate(115 118) scale(.88) translate(-115 -118)" fill="url(#figI)"/><path d="M115 70Q100 100 108 140M115 70Q130 100 124 140" stroke="#ffb0b8" stroke-width="2" fill="none" opacity=".6"/><g fill="#ffe6a8" stroke="#c88a3a" stroke-width=".8">${seeds.map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.4" ry="1.6" transform="rotate(${(x * 7) % 90} ${x} ${y})"/>`).join('')}</g></g>
    ${part('figL', 62, 120, skin('figCL', 'M76 104Q72 134 84 160'))}${part('figR', 168, 120, skin('figCR', 'M154 130Q152 150 142 166'))}${CUT('figCut', 38, 186)}${KN('figKn')}</svg>`; },
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['figL', 'figR']); const L = $('#figL'), R = $('#figR'), kn = $('#figKn'), ln = $('#figCut'); gsap.set(kn, { opacity: 0 }); gsap.set(ln, { opacity: 0, scaleY: 0 });
    tl.to([L, R], { rotation: 3, svgOrigin: '115 186', duration: .18, repeat: 3, yoyo: true, ease: 'sine.inOut' }, .1);
    const t1 = chop(root, tl, kn, ln, .8, -26, 182, A); tl.call(() => A('pop'), null, t1);
    tl.to(L, { scaleX: .05, duration: .45, ease: 'power2.inOut' }, t1).to(R, { scaleX: .05, duration: .45, ease: 'power2.inOut' }, t1).set(ln, { opacity: 0 }, t1);
    sparkles(root, tl, t1 + .5, 115, 110, 6, '#ffe6a8', 46); tl.call(() => A('c-sparkle'), null, t1 + .5);
    tl.to([L, R], { opacity: 0, duration: .12 }, t1 + .5).set([L, R], { opacity: 1 }, t1 + 2.2).to(L, { scaleX: 1, duration: .45, ease: 'power2.inOut' }, t1 + 2.25).to(R, { scaleX: 1, duration: .45, ease: 'power2.inOut' }, t1 + 2.25); return tl; }
};
// =====================================================================================================================
// TOMATO / طماطم: a knife cuts the tomato, it opens up and shows its juicy chambers with seeds, then closes
W.tomato = {
  svg: () => { const sil = 'M115 70C64 66 44 112 56 146C66 176 96 188 115 188C134 188 164 176 174 146C186 112 166 66 115 70Z';
    const skin = clip => `<g clip-path="url(#${clip})"><path d="${sil}" fill="url(#tmB)" stroke="#8a1212" stroke-width="3.5"/><path d="M80 100Q70 128 82 154" stroke="#fff" stroke-opacity=".4" stroke-width="6" fill="none" stroke-linecap="round"/></g>`, sd = [[96, 112], [134, 112], [94, 150], [136, 150], [115, 96], [115, 168], [104, 130], [126, 130]];
    return `<svg viewBox="0 0 230 200" overflow="visible"><defs><clipPath id="tmCL"><rect x="0" y="0" width="115" height="220"/></clipPath><clipPath id="tmCR"><rect x="115" y="0" width="115" height="220"/></clipPath><radialGradient id="tmB" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#ff7a5a"/><stop offset=".6" stop-color="#e8302a"/><stop offset="1" stop-color="#a81a1a"/></radialGradient></defs>${SHW(56)}
    <g id="tmIn"><path d="${sil}" fill="#f4584a" stroke="#c4301f" stroke-width="3"/><path d="M115 92Q74 92 70 130Q72 160 115 168Q158 160 160 130Q156 92 115 92Z" fill="#ffd9a0" opacity=".6"/><path d="M115 92V168M72 130H158" stroke="#f4584a" stroke-width="7"/><g fill="#fff3c0" stroke="#d8a840" stroke-width=".8">${sd.map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3" ry="4.2" transform="rotate(${(x * 3) % 60} ${x} ${y})"/>`).join('')}</g></g>
    ${part('tmL', 56, 130, skin('tmCL') + '<path d="M115 74L100 60L108 74L92 74L106 80L100 94L115 84" fill="#4fb44a" stroke="#2a7a2a" stroke-width="2.5" stroke-linejoin="round"/>')}${part('tmR', 174, 130, skin('tmCR') + '<path d="M115 74L130 60L122 74L138 74L124 80L130 94L115 84" fill="#4fb44a" stroke="#2a7a2a" stroke-width="2.5" stroke-linejoin="round"/>')}${CUT('tmCut', 74, 188)}${KN('tmKn')}</svg>`; },
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['tmL', 'tmR']); const L = $('#tmL'), R = $('#tmR'), kn = $('#tmKn'), ln = $('#tmCut'); gsap.set(kn, { opacity: 0 }); gsap.set(ln, { opacity: 0, scaleY: 0 });
    const t1 = chop(root, tl, kn, ln, .6, 26, 182, A);
    tl.to(L, { scaleX: .05, duration: .45, ease: 'power2.inOut' }, t1).to(R, { scaleX: .05, duration: .45, ease: 'power2.inOut' }, t1).set(ln, { opacity: 0 }, t1).call(() => A('de-splat'), null, t1);
    sparkles(root, tl, t1 + .5, 115, 120, 5, '#fff3c0', 46); tl.to([L, R], { opacity: 0, duration: .12 }, t1 + .5).set([L, R], { opacity: 1 }, t1 + 2.0).to(L, { scaleX: 1, duration: .45, ease: 'power2.inOut' }, t1 + 2.05).to(R, { scaleX: 1, duration: .45, ease: 'power2.inOut' }, t1 + 2.05); return tl; }
};
// =====================================================================================================================
// ONION / بصل: a knife slices the onion, it sniffs, then big tears run DOWN its face and drop to the ground
W.onion = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><radialGradient id="onB" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#f4d0e0"/><stop offset=".6" stop-color="#d890b0"/><stop offset="1" stop-color="#a85a80"/></radialGradient></defs>${SHW(56)}
  <g id="onAll"><path d="M115 36Q104 52 100 66Q54 80 52 132Q54 176 115 188Q176 176 178 132Q176 80 130 66Q126 52 115 36Z" fill="url(#onB)" stroke="#7a3a5a" stroke-width="3.5" stroke-linejoin="round"/><path d="M96 70Q70 100 80 170M134 70Q160 100 150 170M115 66Q92 110 100 184M115 66Q138 110 130 184" stroke="#7a3a5a" stroke-opacity=".35" stroke-width="2.5" fill="none"/><path d="M115 36Q112 26 118 16" stroke="#4fb44a" stroke-width="7" fill="none" stroke-linecap="round"/>
  <ellipse cx="92" cy="128" rx="9" ry="11" fill="#fff"/><ellipse cx="138" cy="128" rx="9" ry="11" fill="#fff"/><circle cx="94" cy="132" r="5" fill="#10182a"/><circle cx="136" cy="132" r="5" fill="#10182a"/><circle cx="95.6" cy="130" r="1.6" fill="#fff"/><circle cx="137.6" cy="130" r="1.6" fill="#fff"/><path d="M104 152Q115 146 126 152" stroke="#7a3a5a" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="78" cy="146" rx="7" ry="4" fill="#ff9aa8" opacity=".55"/><ellipse cx="152" cy="146" rx="7" ry="4" fill="#ff9aa8" opacity=".55"/></g>${CUT('onCut', 38, 188)}${KN('onKn')}</svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s), all = $('#onAll'), kn = $('#onKn'), ln = $('#onCut'), svg = root.querySelector('svg'), g = fx2(svg); gsap.set(all, { svgOrigin: '115 188' }); gsap.set(kn, { opacity: 0 }); gsap.set(ln, { opacity: 0, scaleY: 0 });
    const t1 = chop(root, tl, kn, ln, .5, -20, 184, A); tl.to(all, { scaleY: .95, scaleX: 1.03, duration: .1, repeat: 1, yoyo: true }, t1 - .5).to(ln, { opacity: 0, duration: .3 }, t1 + .6);
    tl.call(() => A('de-sniff'), null, t1 + .1).to(all, { scaleY: 1.04, scaleX: .98, duration: .2, repeat: 3, yoyo: true }, t1 + .1).call(() => A('b-squeak'), null, t1 + .9).to(all, { x: 2, duration: .06, repeat: 9, yoyo: true }, t1 + .9);
    for (let i = 0; i < 10; i++) { const side = i % 2 ? 1 : -1, x = 115 + side * 23 + side * ((i >> 1) % 3) * 3, c = document.createElementNS('http://www.w3.org/2000/svg', 'path'); c.setAttribute('d', 'M0 -6Q5 2 0 6Q-5 2 0 -6Z'); c.setAttribute('fill', '#7fd4ff'); c.setAttribute('stroke', '#3a94d0'); c.setAttribute('stroke-width', 1.2); c.setAttribute('opacity', 0); c.setAttribute('transform', `translate(${x} 138)`); g.appendChild(c); const t = t1 + .8 + i * .17, d = 186 - 138 - 4;
      tl.set(c, { opacity: 1 }, t).to(c, { y: '+=' + (30 + (i % 3) * 6), duration: .35, ease: 'power1.in' }, t).to(c, { y: '+=' + (d - 30 - (i % 3) * 6), x: '+=' + side * 8, duration: .35, ease: 'power2.in' }, t + .35).to(c, { opacity: 0, duration: .08 }, t + .7); puffs(root, tl, t + .68, x + side * 8, 184, '#9ad4f4', 3, 8, 6); }
    sparkles(root, tl, t1 + 3.0, 115, 110, 5, '#ffffff', 50); tl.call(() => A('chime'), null, t1 + 3.0); return tl; }
};
// =====================================================================================================================
// PANDA / باندا: the panda sits and munches bamboo: paws lift it, the mouth opens and chews, leaves fall
W.panda = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="pdB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dfe6ee"/></linearGradient></defs>
  <ellipse cx="115" cy="186" rx="70" ry="6" fill="#000" opacity=".12"/>
  <g id="pdAll"><ellipse cx="115" cy="136" rx="52" ry="48" fill="url(#pdB)" stroke="#2b2f3a" stroke-width="3.5"/><ellipse cx="84" cy="178" rx="22" ry="10" fill="#2b2f3a"/><ellipse cx="146" cy="178" rx="22" ry="10" fill="#2b2f3a"/>
  ${part('pdHd', 115, 96, '<circle cx="82" cy="40" r="13" fill="#2b2f3a"/><circle cx="148" cy="40" r="13" fill="#2b2f3a"/><circle cx="115" cy="68" r="38" fill="url(#pdB)" stroke="#2b2f3a" stroke-width="3.5"/><ellipse cx="98" cy="64" rx="10" ry="13" transform="rotate(20 98 64)" fill="#2b2f3a"/><ellipse cx="132" cy="64" rx="10" ry="13" transform="rotate(-20 132 64)" fill="#2b2f3a"/><circle cx="99" cy="63" r="4" fill="#fff"/><circle cx="131" cy="63" r="4" fill="#fff"/><circle cx="100" cy="64" r="2" fill="#10182a"/><circle cx="130" cy="64" r="2" fill="#10182a"/><ellipse cx="115" cy="80" rx="8" ry="5.5" fill="#2b2f3a"/><path id="pdSm" d="M115 85V90M115 90Q108 96 102 92M115 90Q122 96 128 92" stroke="#2b2f3a" stroke-width="2.5" fill="none" stroke-linecap="round"/><g id="pdMo" opacity="0"><ellipse cx="115" cy="94" rx="9" ry="1" fill="#7d1f2a" stroke="#2b2f3a" stroke-width="2.5"/></g>')}
  ${part('pdBb', 115, 120, '<path d="M60 160L128 96" stroke="#5fb44a" stroke-width="11" stroke-linecap="round"/><path d="M60 160L128 96" stroke="#3b8a30" stroke-width="2.5" stroke-dasharray="1 20" stroke-linecap="round" fill="none"/><path d="M96 118L92 104Q104 108 110 100Q108 112 96 118Z" fill="#7fd45a" stroke="#3b8a30" stroke-width="2"/><path d="M70 150L58 142Q70 138 74 132Q74 144 70 150Z" fill="#7fd45a" stroke="#3b8a30" stroke-width="2"/>')}
  ${part('pdAr', 80, 118, '<path d="M76 108Q70 140 98 142Q112 132 104 116Q92 100 76 108Z" fill="#2b2f3a" stroke="#10131a" stroke-width="3"/>')}${part('pdAr2', 150, 118, '<path d="M154 108Q160 140 132 142Q118 132 126 116Q138 100 154 108Z" fill="#2b2f3a" stroke="#10131a" stroke-width="3"/>')}</g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['pdHd', 'pdBb', 'pdAr', 'pdAr2']); const hd = $('#pdHd'), bb = $('#pdBb'), a1 = $('#pdAr'), a2 = $('#pdAr2'), mo = $('#pdMo'), sm = $('#pdSm'), me = $('#pdMo ellipse');
    tl.to(bb, { rotation: -10, duration: .5, ease: 'power2.inOut' }, .2).to(a1, { rotation: -12, duration: .5 }, .2).to(a2, { rotation: 12, duration: .5 }, .2);
    [.9, 1.8, 2.7].forEach(t => { tl.set(sm, { opacity: 0 }, t - .1).set(mo, { opacity: 1 }, t - .1).to(me, { attr: { ry: 8 }, duration: .12 }, t - .1).call(() => A('crunch'), null, t).to(me, { attr: { ry: 1 }, duration: .12 }, t + .05).to(me, { attr: { ry: 7 }, duration: .1 }, t + .22).to(me, { attr: { ry: 1 }, duration: .1 }, t + .34).to(me, { attr: { ry: 6 }, duration: .1 }, t + .5).to(me, { attr: { ry: 1 }, duration: .1 }, t + .62).to(hd, { rotation: 4, duration: .1, repeat: 5, yoyo: true }, t + .05); puffs(root, tl, t + .08, 120, 90, '#7fd45a', 4, 16, 12); });
    tl.set(mo, { opacity: 0 }, 3.6).set(sm, { opacity: 1 }, 3.6); hearts(root, tl, 3.6, 115, 24, 2); tl.to([bb, a1, a2], { rotation: 0, duration: .4 }, 3.7); return tl; }
};
// =====================================================================================================================
// POMEGRANATE / رمان: it shakes, the crowned lid pops open on a real inside (pale membranes, packed ruby seeds) and seeds jump out and drop back in
W.pomegranate = {
  svg: () => { const ar = [], rng = (i) => ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1; [[0, 1, 18], [1, .66, 12], [2, .34, 7], [3, 0, 1]].forEach(([r, k, n]) => { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + r * .4; ar.push([115 + Math.cos(a) * 41 * k + (rng(i + r * 20) - .5) * 4, 91 + Math.sin(a) * 9.6 * k - (1 - k) * 4 + (rng(i * 3 + r) - .5) * 2]); } });
    ar.sort((a, b) => a[1] - b[1]);
    return `<svg viewBox="0 0 230 200" overflow="visible"><defs><radialGradient id="pgB" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#ff6a6a"/><stop offset=".6" stop-color="#d82a3a"/><stop offset="1" stop-color="#8a1226"/></radialGradient><radialGradient id="pgS" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ff9aa8"/><stop offset=".55" stop-color="#e0243e"/><stop offset="1" stop-color="#9a1230"/></radialGradient></defs>${SHW(60)}
    <g id="pgAll"><path d="M115 86C62 84 50 126 62 156C72 180 98 190 115 190C132 190 158 180 168 156C180 126 168 84 115 86Z" fill="url(#pgB)" stroke="#6a0f22" stroke-width="3.5"/><path d="M84 112Q76 138 88 164" stroke="#fff" stroke-opacity=".35" stroke-width="6" fill="none" stroke-linecap="round"/>
    <g id="pgIn" opacity="0"><ellipse cx="115" cy="92" rx="53" ry="14.5" fill="#f6e2b8" stroke="#6a0f22" stroke-width="3"/><ellipse cx="115" cy="92" rx="47" ry="11.5" fill="#b8122e"/><g stroke="#f6e2b8" stroke-width="3" stroke-linecap="round"><path d="M115 92L162 92M115 92L101 82M115 92L129 82M115 92L68 92M115 92L101 102M115 92L129 102"/></g>
    ${ar.map(([x, y]) => `<g><ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="5.2" ry="5.6" fill="url(#pgS)" stroke="#8a1226" stroke-width="1"/><circle cx="${(x - 1.6).toFixed(1)}" cy="${(y - 2).toFixed(1)}" r="1.3" fill="#fff" opacity=".85"/></g>`).join('')}</g>
    ${part('pgLd', 160, 90, '<path d="M115 90C62 88 52 122 60 136H170C178 122 168 88 115 90Z" fill="url(#pgB)" stroke="#6a0f22" stroke-width="3.5" stroke-linejoin="round"/><path d="M100 90L96 70L108 78L115 64L122 78L134 70L130 90Z" fill="#c4301f" stroke="#6a0f22" stroke-width="3" stroke-linejoin="round"/><path d="M84 106Q80 120 84 130" stroke="#fff" stroke-opacity=".35" stroke-width="6" fill="none" stroke-linecap="round"/>')}</g></svg>`; },
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['pgLd']); const ld = $('#pgLd'), inn = $('#pgIn'), all = $('#pgAll'), svg = root.querySelector('svg'), g = fx2(svg); gsap.set(all, { svgOrigin: '115 190' });
    tl.to(all, { rotation: 4, duration: .1, repeat: 9, yoyo: true }, .2).set(inn, { opacity: 1 }, 1.2).call(() => A('pop'), null, 1.2).to(ld, { rotation: 64, duration: .5, ease: 'back.out(1.8)' }, 1.2);
    for (let i = 0; i < 9; i++) { const c = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse'); c.setAttribute('rx', 5.2); c.setAttribute('ry', 5.6); c.setAttribute('fill', 'url(#pgS)'); c.setAttribute('stroke', '#8a1226'); c.setAttribute('cx', 80 + i * 9); c.setAttribute('cy', 88); c.setAttribute('opacity', 0); g.appendChild(c); const t = 1.6 + i * .22, dx = (i - 4) * 9;
      tl.set(c, { opacity: 1 }, t).to(c, { y: -40 - (i % 3) * 14, x: dx, duration: .3, ease: 'power2.out' }, t).to(c, { y: 4, x: dx * .4, duration: .3, ease: 'power2.in' }, t + .3).set(c, { opacity: 0 }, t + .6); if (i % 3 === 0) tl.call(() => A('pop'), null, t + .02); }
    sparkles(root, tl, 1.7, 115, 92, 6, '#ff9aa8', 50); tl.call(() => A('c-sparkle'), null, 1.7);
    tl.to(ld, { rotation: 0, duration: .5, ease: 'power2.inOut' }, 3.9).set(inn, { opacity: 0 }, 4.4); return tl; }
};
// =====================================================================================================================
// RAIN CLOUD / مطر: a HAPPY cloud, rain falls all the way to the ground, splashes, the puddle grows and a little flower pops up
W['rain-cloud'] = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="rcB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8d4e4"/><stop offset="1" stop-color="#8a9ab4"/></linearGradient></defs>
  <rect x="20" y="182" width="190" height="12" rx="5" fill="#7ac850"/><ellipse id="rcPd" cx="115" cy="186" rx="10" ry="3" fill="#5aa8e8" opacity="0"/><g id="rcDr"></g>
  ${part('rcFl', 176, 184, '<path d="M176 184V154" stroke="#4fb44a" stroke-width="5" stroke-linecap="round"/><path d="M176 170Q192 168 194 158Q182 158 176 170Z" fill="#5fb44a"/><g fill="#ff7aa8" stroke="#c4306a" stroke-width="2"><circle cx="176" cy="146" r="7"/><circle cx="168" cy="152" r="7"/><circle cx="184" cy="152" r="7"/><circle cx="170" cy="142" r="7"/><circle cx="182" cy="142" r="7"/></g><circle cx="176" cy="147" r="5" fill="#ffd23f"/>')}
  <g id="rcCl"><path d="M56 78Q40 78 40 60Q40 42 60 42Q64 22 90 24Q108 10 128 26Q150 18 160 40Q184 40 184 62Q184 80 164 80Z" fill="url(#rcB)" stroke="#5a6a80" stroke-width="3.5" stroke-linejoin="round"/><path d="M88 56Q96 46 104 56M122 56Q130 46 138 56" stroke="#2b3445" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M98 62Q113 78 128 62Z" fill="#7d1f2a" stroke="#2b3445" stroke-width="3" stroke-linejoin="round"/><ellipse cx="80" cy="64" rx="7" ry="4" fill="#ff9aa8" opacity=".7"/><ellipse cx="148" cy="64" rx="7" ry="4" fill="#ff9aa8" opacity=".7"/></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['rcFl']); const cl = $('#rcCl'), pd = $('#rcPd'), dr = $('#rcDr'), fl = $('#rcFl'); gsap.set(pd, { svgOrigin: '115 186' }); gsap.set(fl, { scale: 0 });
    tl.call(() => A('c-rain'), null, .2).to(cl, { y: 2, duration: .25, repeat: 11, yoyo: true, ease: 'sine.inOut' }, .1);
    for (let c = 0; c < 6; c++) for (let k = 0; k < 3; k++) { const e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); const x = 62 + c * 20 + (k % 2) * 6; e.setAttribute('d', 'M0 0Q4 8 0 12Q-4 8 0 0Z'); e.setAttribute('fill', '#5aa8e8'); e.setAttribute('opacity', 0); e.setAttribute('transform', `translate(${x} 84)`); dr.appendChild(e);
      const t0 = .3 + c * .12 + k * .5; tl.set(e, { opacity: 1 }, t0).to(e, { y: '+=96', duration: .5, ease: 'power1.in' }, t0).to(e, { opacity: 0, duration: .05 }, t0 + .5); puffs(root, tl, t0 + .5, x, 184, '#9ad4f4', 3, 9, 6); }
    tl.to(pd, { opacity: .85, scaleX: 5, scaleY: 1.4, duration: 3.0, ease: 'power1.out' }, .6).to(fl, { scale: 1, duration: .5, ease: 'back.out(2)' }, 3.0).call(() => A('pop'), null, 3.0); sparkles(root, tl, 3.4, 176, 150, 4, '#fff3a0', 22); return tl; }
};
// =====================================================================================================================
// SADDLE / سرج: the picture is the SADDLE alone; when it plays a horse walks in, the saddle floats up and settles on its back, stirrups swing and the horse trots on the spot
W.saddle = {
  svg: () => { const SAD = `<path d="M72 84Q104 66 138 84L134 108Q104 118 76 108Z" fill="#d84a3a" stroke="#8a2a1a" stroke-width="3" stroke-linejoin="round"/><path d="M82 78Q104 62 128 78Q124 90 104 92Q86 90 82 78Z" fill="#8a5226" stroke="#5a3a14" stroke-width="3" stroke-linejoin="round"/><path d="M84 76Q104 66 126 76" fill="none" stroke="#e8b06a" stroke-width="3" stroke-linecap="round"/><path d="M92 74Q82 68 78 72" stroke="#8a5226" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="104" cy="70" r="3.6" fill="#ffd23f" stroke="#c78d1d" stroke-width="1.6"/><path d="M72 86Q104 100 136 86" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2.5" stroke-dasharray="4 4"/>${part('shStir', 100, 94, '<path d="M100 94L104 122" stroke="#5a3a14" stroke-width="4" stroke-linecap="round"/><path d="M95 122H113V134H95Z" fill="none" stroke="#c4cfdb" stroke-width="4" stroke-linejoin="round"/>')}${part('shStir2', 126, 94, '<path d="M126 94L124 122" stroke="#5a3a14" stroke-width="4" stroke-linecap="round"/><path d="M118 122H136V134H118Z" fill="none" stroke="#c4cfdb" stroke-width="4" stroke-linejoin="round"/>')}`;
    return `<svg viewBox="0 0 230 200" overflow="visible">${SHW(80)}${HORSE_DEFS}<g id="shHorse" opacity="0">${HORSE_INNER}</g><g id="sdW" transform="translate(115 104) scale(1.9) translate(-105 -92)">${SAD}</g></svg>`; },
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['shLBF', 'shLFF', 'shLBN', 'shLFN', 'shTail', 'shHead', 'shStir', 'shStir2']);
    const hor = $('#shHorse'), all = $('#shAll'), head = $('#shHead'), tail = $('#shTail'), body = $('#shBody'), sd = $('#sdW'), s1 = $('#shStir'), s2 = $('#shStir2'), legs = [[$('#shLFN'), 0], [$('#shLBF'), 0], [$('#shLFF'), 1], [$('#shLBN'), 1]];
    gsap.set(hor, { opacity: 1, x: -270 }); const o = { k: 0 }, place = () => { const k = o.k, e = k * k * (3 - 2 * k), tx = 115 + (105 - 115) * e, ty = 104 + (92 - 104) * e - 40 * Math.sin(Math.PI * k), s = 1.9 + (1 - 1.9) * e; sd.setAttribute('transform', `translate(${tx} ${ty}) scale(${s}) translate(-105 -92)`); };
    tl.call(() => A('b-hooves'), null, .2).to(hor, { x: 0, duration: 1.7, ease: 'power1.out' }, .2);
    legs.forEach(([el, ph]) => tl.fromTo(el, { rotation: ph ? 20 : -20 }, { rotation: ph ? -20 : 20, immediateRender: false, duration: .21, repeat: 8, yoyo: true, ease: 'sine.inOut' }, .2));
    tl.to(head, { rotation: 5, duration: .35, repeat: 5, yoyo: true }, .2).to(o, { k: 1, duration: 1.2, ease: 'none', onUpdate: place }, 2.1).call(() => A('pop'), null, 3.3); sparkles(root, tl, 3.3, 104, 76, 4, '#ffd23f', 40);
    legs.forEach(([el, ph]) => tl.fromTo(el, { rotation: ph ? 16 : -16 }, { rotation: ph ? -16 : 16, immediateRender: false, duration: .21, repeat: 11, yoyo: true, ease: 'sine.inOut' }, 3.4));
    tl.call(() => A('b-hooves'), null, 3.4).to([body, sd], { y: '-=3', duration: .21, repeat: 11, yoyo: true, ease: 'sine.inOut' }, 3.4).to(s1, { rotation: 16, duration: .21, repeat: 11, yoyo: true }, 3.4).to(s2, { rotation: -16, duration: .21, repeat: 11, yoyo: true }, 3.4).to(head, { rotation: 5, duration: .42, repeat: 5, yoyo: true }, 3.4).to(tail, { rotation: 12, duration: .25, repeat: 10, yoyo: true }, 3.4); return tl; }
};
// =====================================================================================================================
// SHARK / قرش: the grey shark glides; the first snap misses (the little fish jumps), the second snap swallows the fish whole with a gulp
W.shark = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="skB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7f95b0"/><stop offset="1" stop-color="#4a607e"/></linearGradient><linearGradient id="skS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd4f4"/><stop offset="1" stop-color="#3f94dc"/></linearGradient></defs>
  <rect x="-10" y="40" width="250" height="170" fill="url(#skS)" opacity=".75"/><path id="skWv" d="M-10 40Q10 30 30 40T70 40T110 40T150 40T190 40T230 40T270 40" stroke="#fff" stroke-width="3.5" fill="none"/>
  ${part('skFish', 214, 124, '<path d="M200 0Q210 -9 224 -4Q232 0 224 6Q210 9 200 0Z" transform="translate(0 124)" fill="#ffb02e" stroke="#c4601a" stroke-width="2"/><path d="M224 124L236 116V132Z" fill="#e8741a"/><circle cx="206" cy="122" r="2" fill="#222"/>')}
  <g id="skAll">${part('skTl', 56, 124, '<path d="M60 124Q40 126 28 150Q44 142 52 138Q40 124 28 98Q44 108 60 118Z" fill="url(#skB)" stroke="#2f4560" stroke-width="3" stroke-linejoin="round"/>')}
  <path d="M60 120Q82 92 128 94Q172 98 196 122L200 130Q184 142 150 146Q100 150 60 128Z" fill="url(#skB)" stroke="#2f4560" stroke-width="3.5" stroke-linejoin="round"/><path d="M70 134Q110 150 160 142Q184 138 196 128Q150 134 100 132Q80 130 70 124Z" fill="#eaf2fa"/><ellipse id="skBg" cx="150" cy="138" rx="9" ry="6" fill="#ffb02e" opacity="0"/>
  ${part('skDf', 110, 98, '<path d="M96 98Q110 66 130 94Z" fill="url(#skB)" stroke="#2f4560" stroke-width="3" stroke-linejoin="round"/>')}${part('skPf', 124, 136, '<path d="M120 138Q122 160 146 164Q142 148 140 136Z" fill="#5a728e" stroke="#2f4560" stroke-width="3" stroke-linejoin="round"/>')}
  <circle cx="170" cy="112" r="5" fill="#fff"/><circle cx="171.4" cy="112.4" r="3" fill="#10182a"/><path d="M150 112Q152 120 150 128M156 112Q158 120 156 128" stroke="#2f4560" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  ${part('skJw', 160, 134, '<path d="M162 134Q186 140 200 130Q180 150 156 142Z" fill="#c4301f" stroke="#2f4560" stroke-width="3" stroke-linejoin="round"/><path d="M168 138L172 132L176 139L180 133L184 139L188 133L192 137" fill="#fff" stroke="#fff" stroke-width="2"/>')}</g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['skTl', 'skDf', 'skPf', 'skJw', 'skFish']); const fish = $('#skFish'), fx0 = gsap.getProperty(fish, 'x'), fy0 = gsap.getProperty(fish, 'y'), all = $('#skAll'), tail = $('#skTl'), jw = $('#skJw'), wv = $('#skWv'), df = $('#skDf'), bg = $('#skBg');
    tl.call(() => A('b-whoosh'), null, .1).to(tail, { rotation: 14, duration: .3, repeat: 12, yoyo: true, ease: 'sine.inOut' }, .1).to(all, { y: 4, duration: .6, repeat: 5, yoyo: true, ease: 'sine.inOut' }, .1).to(wv, { x: -40, duration: 4, ease: 'none' }, 0).to(df, { rotation: 4, duration: .3, repeat: 12, yoyo: true }, .1);
    tl.to(all, { x: 12, duration: .25, ease: 'power2.out' }, 1.0).to(jw, { rotation: 24, duration: .2 }, 1.0).to(fish, { y: '-=26', duration: .22, ease: 'power2.out' }, 1.15).call(() => A('chomp'), null, 1.3).to(jw, { rotation: 0, duration: .08 }, 1.28).to(all, { x: 0, duration: .4 }, 1.4).to(fish, { y: '+=26', duration: .3, ease: 'power2.in' }, 1.4);
    tl.to(all, { x: 14, duration: .3, ease: 'power2.out' }, 2.3).to(jw, { rotation: 26, duration: .22 }, 2.3).to(fish, { x: '-=22', duration: .3, ease: 'power2.in' }, 2.35).call(() => A('chomp'), null, 2.72).to(jw, { rotation: 0, duration: .08 }, 2.7).set(fish, { opacity: 0 }, 2.72).to(all, { x: 0, duration: .4 }, 2.85);
    tl.set(bg, { opacity: .9 }, 2.8).to(bg, { x: -26, y: 4, duration: .7, ease: 'sine.inOut' }, 2.85).to(bg, { opacity: 0, duration: .2 }, 3.5).call(() => A('gulp'), null, 3.0); bubbles(root, tl, 2.9, 188, 130, 4); hearts(root, tl, 3.6, 150, 100, 2); return tl; }
};
// =====================================================================================================================
// SWORD / سيف: a LONG sword is drawn out of its scabbard with a bright ring, then it flashes
W.sword = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="swB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#dfe8f2"/><stop offset="1" stop-color="#a8b8cc"/></linearGradient><linearGradient id="swS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a4a2a"/><stop offset="1" stop-color="#4a2a14"/></linearGradient></defs>
  <g transform="rotate(-16 115 110)">${part('swBl', 126, 108, '<path d="M12 100H196L212 106L196 112H12Z" fill="url(#swB)" stroke="#6b7686" stroke-width="3" stroke-linejoin="round"/><path d="M20 106H196" stroke="#a8b8cc" stroke-width="2.5"/><rect x="118" y="86" width="12" height="40" rx="5" fill="#ffd23f" stroke="#a8700a" stroke-width="3.5"/><rect x="130" y="97" width="36" height="18" rx="6" fill="#8a3a2a" stroke="#4a1a10" stroke-width="3"/><path d="M140 97V115M150 97V115M160 97V115" stroke="#4a1a10" stroke-width="2"/><circle cx="172" cy="106" r="10" fill="#ffd23f" stroke="#a8700a" stroke-width="3.5"/><circle cx="124" cy="106" r="3.4" fill="#e8302a"/>')}
  <path d="M10 94Q8 106 10 118H114V94Z" fill="url(#swS)" stroke="#2a1408" stroke-width="3.5" stroke-linejoin="round"/><rect x="102" y="91" width="14" height="30" rx="4" fill="#ffd23f" stroke="#a8700a" stroke-width="3"/><rect x="34" y="94" width="8" height="24" fill="#ffd23f" opacity=".9"/><path d="M12 100H100" stroke="#a8683a" stroke-opacity=".6" stroke-width="3" stroke-linecap="round"/><circle cx="12" cy="106" r="7" fill="#ffd23f" stroke="#a8700a" stroke-width="3"/></g><path id="swGl" d="M0 0L5 -14L10 0L24 5L10 10L5 24L0 10L-14 5Z" fill="#fff" opacity="0" transform="translate(150 84)"/></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['swBl']); const bl = $('#swBl'), gl = $('#swGl'); const bx = gsap.getProperty(bl, 'x');
    tl.to(bl, { x: bx + 6, duration: .15, repeat: 3, yoyo: true }, .2).call(() => A('c-shing'), null, .9).to(bl, { x: bx + 96, duration: .6, ease: 'power2.inOut' }, .9);
    sparkles(root, tl, 1.6, 150, 80, 4, '#ffffff', 22); tl.call(() => A('chime'), null, 1.7).to(bl, { x: bx + 90, duration: .2 }, 2.4).to(bl, { x: bx + 96, duration: .2 }, 2.6).to(bl, { x: bx, duration: .8, ease: 'power2.inOut' }, 3.2).call(() => A('c-shing'), null, 3.4); return tl; }
};
// =====================================================================================================================
// HAMMER / مطرقة: a hand grips the hammer and swings it down three times, driving the nail into the board (clang + sparks)
W.hammer = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="hmW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9a066"/><stop offset="1" stop-color="#b07a3a"/></linearGradient></defs>${SHW(90)}
  <rect x="20" y="150" width="190" height="34" rx="6" fill="url(#hmW)" stroke="#7a5230" stroke-width="3.5"/><path d="M40 160H190M52 172H178" stroke="#8a5a2a" stroke-width="2" opacity=".5"/>
  ${part('hmNl', 142, 150, '<rect x="138" y="124" width="8" height="30" rx="2" fill="#8795a5" stroke="#4a5568" stroke-width="2.5"/><rect x="132" y="118" width="20" height="8" rx="3" fill="#8795a5" stroke="#4a5568" stroke-width="2.5"/>')}
  <path d="M-12 112H44V138H-12Z" fill="#3a6fd8" stroke="#1a3a8a" stroke-width="3.5" stroke-linejoin="round"/><rect x="38" y="108" width="12" height="34" rx="5" fill="#fff" stroke="#1a3a8a" stroke-width="3"/>
  ${part('hmAll', 60, 125, '<rect x="54" y="48" width="12" height="80" rx="5" fill="#b07a3a" stroke="#7a5230" stroke-width="3.5"/><path d="M54 112H66M54 100H66M54 88H66" stroke="#7a5230" stroke-width="2"/><rect x="25" y="34" width="70" height="32" rx="8" fill="#8795a5" stroke="#4a5568" stroke-width="3.5"/><rect x="78" y="34" width="17" height="32" rx="6" fill="#6b7686" stroke="#4a5568" stroke-width="3"/><path d="M33 42H72" stroke="#fff" stroke-opacity=".5" stroke-width="4" stroke-linecap="round"/><rect x="48" y="108" width="24" height="22" rx="10" fill="#f2b88a" stroke="#a8683a" stroke-width="3"/><path d="M52 114H68M52 120H68" stroke="#a8683a" stroke-width="2.5" stroke-linecap="round"/><rect x="40" y="116" width="14" height="12" rx="5" fill="#f2b88a" stroke="#a8683a" stroke-width="3"/>')}</svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['hmAll', 'hmNl']); const h = $('#hmAll'), n = $('#hmNl'), ny = gsap.getProperty(n, 'y'); gsap.set(h, { svgOrigin: '60 125' });
    [.2, 1.2, 2.2].forEach((t, i) => { tl.to(h, { rotation: -26, duration: .4, ease: 'power2.out' }, t).to(h, { rotation: 60, duration: .22, ease: 'power3.in' }, t + .45).call(() => A('c-clang'), null, t + .67).to(n, { y: ny + (i + 1) * 9, duration: .05 }, t + .67).to(h, { rotation: 0, duration: .3, ease: 'power2.out' }, t + .75); sparkles(root, tl, t + .68, 142, 118, 4, '#ffd23f', 10); });
    return tl; }
};
// =====================================================================================================================
// KANGAROO / كنغر: hops on the spot on its big hind legs with the baby peeking out of the pouch; the heavy tail swings, the shadow stays on the ground
W.kangaroo = {
  svg: () => `<svg viewBox="0 -24 230 224" overflow="visible"><defs><linearGradient id="kgB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e6a868"/><stop offset="1" stop-color="#b8682a"/></linearGradient></defs>
  <ellipse id="kgSh" cx="112" cy="186" rx="64" ry="6" fill="#000" opacity=".14"/>
  <g id="kgAll">${part('kgTl', 84, 150, '<path d="M88 126Q52 142 22 184Q16 190 30 190Q70 188 104 166Z" fill="url(#kgB)" stroke="#6b3412" stroke-width="3.5" stroke-linejoin="round"/>')}
  <path d="M90 70Q70 100 74 134Q78 164 104 172L142 172Q150 150 144 116Q140 84 122 62Z" fill="url(#kgB)" stroke="#6b3412" stroke-width="3.5" stroke-linejoin="round"/><path d="M110 98Q142 100 142 138Q136 168 112 168Q92 160 96 128Q98 104 110 98Z" fill="#f8dcb4"/>
  <path d="M104 126Q122 118 140 128" fill="none" stroke="#6b3412" stroke-width="3" stroke-linecap="round"/><g id="kgJy"><ellipse cx="120" cy="118" rx="13" ry="11" fill="#c47a38" stroke="#6b3412" stroke-width="2.5"/><path d="M112 110L108 96L119 106ZM126 108L134 95L134 110Z" fill="#c47a38" stroke="#6b3412" stroke-width="2.5" stroke-linejoin="round"/><circle cx="115" cy="116" r="2.2" fill="#10182a"/><circle cx="125" cy="116" r="2.2" fill="#10182a"/><ellipse cx="120" cy="122" rx="3" ry="2" fill="#6b3412"/></g>
  <path d="M104 128Q124 124 140 132Q138 142 118 144Q104 140 104 128Z" fill="#f8dcb4" stroke="#6b3412" stroke-width="2.5" opacity=".0"/>
  ${part('kgLg', 100, 150, '<path d="M84 150Q76 170 86 184Q100 190 150 188Q160 184 152 176Q126 176 120 170Q124 158 120 148Z" fill="url(#kgB)" stroke="#6b3412" stroke-width="3.5" stroke-linejoin="round"/><ellipse cx="100" cy="152" rx="24" ry="22" fill="url(#kgB)" stroke="#6b3412" stroke-width="3.5"/>')}
  ${part('kgHd', 112, 66, '<path d="M108 74Q106 56 118 46Q112 36 118 24Q128 14 146 18Q166 22 178 38Q184 46 176 50Q160 48 150 58Q140 72 124 80Z" fill="url(#kgB)" stroke="#6b3412" stroke-width="3.5" stroke-linejoin="round"/><path d="M118 28L108 2Q114 0 124 14ZM130 22L132 -2Q140 0 142 18Z" fill="#c47a38" stroke="#6b3412" stroke-width="3" stroke-linejoin="round"/><path d="M119 22L113 8M133 18L134 4" stroke="#f2a7a0" stroke-width="3" stroke-linecap="round"/><circle cx="148" cy="34" r="4.6" fill="#10182a"/><circle cx="149.4" cy="32.6" r="1.6" fill="#fff"/><ellipse cx="178" cy="40" rx="5" ry="4" fill="#3a1c0a"/><path d="M150 54Q164 58 172 52" stroke="#6b3412" stroke-width="2" fill="none" stroke-linecap="round"/>')}
  ${part('kgAr', 128, 90, '<path d="M126 88Q150 92 152 106Q146 108 124 98Z" fill="url(#kgB)" stroke="#6b3412" stroke-width="3" stroke-linejoin="round"/>')}</g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['kgLg', 'kgHd', 'kgAr', 'kgTl']); const all = $('#kgAll'), sh = $('#kgSh'), lg = $('#kgLg'), ar = $('#kgAr'), hd = $('#kgHd'), jy = $('#kgJy'), tail = $('#kgTl'); gsap.set(all, { svgOrigin: '112 186' });
    let t = .2; for (let i = 0; i < 4; i++) { const h = 22 - i * 2, d = .24 + h / 260;
      tl.to(all, { y: -h, scaleX: .98, scaleY: 1.03, duration: d, ease: 'power2.out' }, t).to(sh, { scaleX: .55, opacity: .05, svgOrigin: '112 186', duration: d, ease: 'power2.out' }, t).to(lg, { rotation: -18, duration: d }, t).to(ar, { rotation: -14, duration: d }, t).to(hd, { rotation: -6, duration: d }, t).to(tail, { rotation: 10, duration: d }, t).to(jy, { y: -4, duration: d }, t)
        .to(all, { y: 0, scaleX: 1, scaleY: 1, duration: d, ease: 'power2.in' }, t + d).to(sh, { scaleX: 1, opacity: .14, duration: d, ease: 'power2.in' }, t + d).to([lg, ar, hd, tail], { rotation: 0, duration: d }, t + d).to(jy, { y: 0, duration: d }, t + d)
        .call(() => A('c-boing'), null, t + 2 * d).to(all, { scaleX: 1.12, scaleY: .88, duration: .06 }, t + 2 * d).to(all, { scaleX: 1, scaleY: 1, duration: .1 }, t + 2 * d + .06); t += 2 * d + .2; }
    return tl; }
};
// =====================================================================================================================
// WORM / دودة: lies on the grass, then arches its body and inches forward, segment by segment
W.worm = {
  svg: () => { const N = 9, GY = 136, segs = Array.from({ length: N }, (_, i) => `<circle class="wmS" cx="${(20 + (1 - i / (N - 1)) * 112).toFixed(1)}" cy="${GY}" r="${(13 - i * .3).toFixed(1)}" fill="url(#wmB)" stroke="#b8404a" stroke-width="3"/>`).join('');
    return `<svg viewBox="0 0 230 200" overflow="visible"><defs><radialGradient id="wmB" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#ffb0b8"/><stop offset="1" stop-color="#e8707a"/></radialGradient></defs>
  <rect x="10" y="150" width="210" height="40" rx="10" fill="#7ac850"/><path d="M20 150L24 138L30 150M60 150L64 134L70 150M120 150L122 140L128 150M170 150L174 136L180 150M200 150L202 142L208 150" fill="#5fb44a"/>
  <ellipse id="wmSh" cx="92" cy="150" rx="56" ry="4" fill="#000" opacity=".12"/><g id="wmB1">${segs}</g><g id="wmHd" transform="translate(132 ${GY})"><circle cx="0" cy="0" r="15" fill="url(#wmB)" stroke="#b8404a" stroke-width="3"/><circle id="wmE1" cx="5" cy="-4" r="3.6" fill="#fff"/><circle cx="6" cy="-4" r="1.8" fill="#10182a"/><path d="M4 6Q10 9 14 4" stroke="#8a2a32" stroke-width="2" fill="none" stroke-linecap="round"/></g></svg>`; },
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s), segs = [...root.querySelectorAll('.wmS')], hd = $('#wmHd'), sh = $('#wmSh'), N = segs.length;
    const o = { p: 0 }, GY = 136, place = () => { const cyc = Math.min(o.p, 2.999), k = Math.floor(cyc), ph = cyc - k, s = Math.sin(Math.PI * ph), len = 1 - .45 * s, base = 20 + (k + (ph < .5 ? 0 : (ph - .5) * 2)) * 24;
      segs.forEach((c, i) => { const q = i / (N - 1); c.setAttribute('cx', base + (1 - q) * 112 * len); c.setAttribute('cy', GY - 28 * s * Math.sin(Math.PI * (1 - q))); });
      const h = segs[0]; hd.setAttribute('transform', `translate(${h.getAttribute('cx')} ${h.getAttribute('cy')})`); sh.setAttribute('cx', +h.getAttribute('cx') - 40); };
    tl.call(() => A('rub'), null, .2).to(o, { p: 3, duration: 3.6, ease: 'none', onUpdate: place }, .2).call(() => A('rub'), null, 1.4).call(() => A('rub'), null, 2.6);
    hearts(root, tl, 3.4, 130, 90, 2); return tl; }
};
// ===================== ROUND 2 NEW ITEMS =====================
const NS='http://www.w3.org/2000/svg';
const mk=(root,tag,attrs,parent)=>{const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);(parent||fx2(root.querySelector('svg'))).appendChild(e);return e;};
// DONKEY / حمار: nods, ears flop, opens the mouth and brays "hee-haw", tail swishes
W.donkey = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible">${SHW(78)}
  <g id="dkAll">
  ${part('dkTl',52,108,'<path d="M52 108Q36 120 40 146" stroke="#6e6e7c" stroke-width="6" fill="none" stroke-linecap="round"/><ellipse cx="40" cy="150" rx="6" ry="9" fill="#4a4a56"/>')}
  <rect x="68" y="130" width="12" height="54" rx="5" fill="#80808e"/><rect x="132" y="130" width="12" height="54" rx="5" fill="#80808e"/>
  <rect x="68" y="176" width="12" height="9" rx="3" fill="#3a3a44"/><rect x="132" y="176" width="12" height="9" rx="3" fill="#3a3a44"/>
  <ellipse cx="104" cy="120" rx="56" ry="32" fill="#9a9aa8" stroke="#55555f" stroke-width="3.5"/><ellipse cx="104" cy="134" rx="40" ry="14" fill="#d8d8e0"/>
  <rect x="86" y="130" width="12" height="54" rx="5" fill="#9a9aa8" stroke="#55555f" stroke-width="2.5"/><rect x="116" y="130" width="12" height="54" rx="5" fill="#9a9aa8" stroke="#55555f" stroke-width="2.5"/>
  <rect x="86" y="176" width="12" height="9" rx="3" fill="#3a3a44"/><rect x="116" y="176" width="12" height="9" rx="3" fill="#3a3a44"/>
  ${part('dkHd',146,102,`<path d="M138 108Q146 70 160 60L186 74Q178 100 160 114Z" fill="#9a9aa8" stroke="#55555f" stroke-width="3.5" stroke-linejoin="round"/>
   ${part('dkEr',166,64,'<path d="M162 66Q156 28 170 24Q180 40 174 68Z" fill="#9a9aa8" stroke="#55555f" stroke-width="3"/><path d="M165 60Q162 38 169 32Q174 44 171 62Z" fill="#f0b8c0"/>')}
   <path d="M150 74Q152 62 162 62" stroke="#55555f" stroke-width="5" fill="none" stroke-linecap="round"/>
   <path d="M176 84Q202 82 206 100Q206 114 190 114Q176 112 174 98Z" fill="#d8d8e0" stroke="#55555f" stroke-width="3.5" stroke-linejoin="round"/>
   <circle id="dkMo" cx="198" cy="110" r="0" fill="#7a2a2a"/><circle cx="196" cy="96" r="2.4" fill="#3a3a44"/><circle cx="172" cy="80" r="4" fill="#222"/><circle cx="173" cy="79" r="1.4" fill="#fff"/>`)}
  </g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['dkTl', 'dkHd', 'dkEr']); const hd = $('#dkHd'), er = $('#dkEr'), tail = $('#dkTl'), mo = $('#dkMo');
    tl.to(tail, { rotation: 18, duration: .3, repeat: 13, yoyo: true, ease: 'sine.inOut' }, 0);
    tl.to(hd, { rotation: -14, duration: .35, ease: 'power2.out' }, .3).call(() => A('b-neigh'), null, .5).to(mo, { attr: { r: 7 }, duration: .15, repeat: 5, yoyo: true }, .5).to(hd, { rotation: -10, duration: .18, repeat: 7, yoyo: true }, .6).to(er, { rotation: 14, duration: .2, repeat: 7, yoyo: true }, .6).to(hd, { rotation: 0, duration: .4 }, 2.3);
    waves(root, tl, .7, 212, 100, 1, '#7f8da3'); waves(root, tl, 1.6, 212, 100, 1, '#7f8da3'); return tl; }
};
// PUMPKIN / قرعة: a carved pumpkin lights up from inside, glowing eyes and smile, wobbling
W.pumpkin = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><radialGradient id="pkB" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#ffb04a"/><stop offset="1" stop-color="#e8741a"/></radialGradient></defs>${SHW(80)}
  <g id="pkAll"><circle id="pkGl" cx="115" cy="120" r="80" fill="#ffd23f" opacity="0"/>
  <path d="M112 54Q108 38 122 28" stroke="#4a7a2a" stroke-width="9" fill="none" stroke-linecap="round"/>
  <ellipse cx="62" cy="122" rx="36" ry="58" fill="#e8741a" stroke="#9a4a0a" stroke-width="3.5" transform="rotate(8 62 122)"/><ellipse cx="168" cy="122" rx="36" ry="58" fill="#e8741a" stroke="#9a4a0a" stroke-width="3.5" transform="rotate(-8 168 122)"/>
  <ellipse cx="115" cy="122" rx="52" ry="62" fill="url(#pkB)" stroke="#9a4a0a" stroke-width="3.5"/><path d="M92 66Q84 122 92 178M138 66Q146 122 138 178" stroke="#c8580a" stroke-width="3" fill="none"/>
  <g id="pkFc" fill="#5a2a05"><path d="M84 104L100 92L104 112Z"/><path d="M146 104L130 92L126 112Z"/><path d="M82 136Q115 170 148 136Q130 150 115 142Q100 150 82 136Z"/></g></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); const all = $('#pkAll'), gl = $('#pkGl'), fc = $('#pkFc'); gsap.set(all, { svgOrigin: '115 184' });
    tl.to(all, { rotation: 4, duration: .25, repeat: 5, yoyo: true, ease: 'sine.inOut' }, .2).call(() => A('c-sparkle'), null, .6).to(fc, { fill: '#ffe45a', duration: .4 }, .6).to(gl, { opacity: .35, duration: .4, repeat: 5, yoyo: true }, .6)
      .to(all, { scaleY: .94, scaleX: 1.04, duration: .15, repeat: 3, yoyo: true }, 2.2); sparkles(root, tl, 1.0, 115, 70, 5, '#ffd23f', 50); tl.to(fc, { fill: '#ffe45a' }, 3).to(all, { rotation: 0, duration: .2 }, 2.4); return tl; }
};
// CUCUMBER / خيار: slices are cut off one by one and stack up on a plate
W.cucumber = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible">${SHW(90)}
  <ellipse cx="170" cy="178" rx="52" ry="9" fill="#e8eef5" stroke="#9aa8ba" stroke-width="3"/>
  <g id="cuAll"><rect id="cuB" x="24" y="128" width="120" height="44" rx="20" fill="#3f9a3a" stroke="#1f5a1f" stroke-width="3.5"/><path d="M40 140H130M40 150H130M40 160H130" stroke="#7acb5a" stroke-width="3" opacity=".7"/></g>
  <g id="cuSl">${[0, 1, 2, 3].map(i => `<g class="sl" opacity="0"><ellipse cx="170" cy="${162 - i * 11}" rx="26" ry="9" fill="#bfe6a0" stroke="#3f9a3a" stroke-width="3"/><ellipse cx="170" cy="${162 - i * 11}" rx="17" ry="5" fill="#e6f5cc"/></g>`).join('')}</g>
  <g id="cuKn" opacity="0"><rect x="126" y="60" width="8" height="48" rx="3" fill="#7a4a24"/><path d="M122 108H138L136 148H124Z" fill="#e9eff6" stroke="#6a7a8e" stroke-width="3"/></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); const b = $('#cuB'), kn = $('#cuKn'), sl = [...root.querySelectorAll('.sl')]; gsap.set(kn, { svgOrigin: '130 100' });
    sl.forEach((s, i) => { const t = .4 + i * .75; tl.set(kn, { opacity: 1, x: -(i * 9) }, t - .1).to(kn, { y: 20, duration: .12, ease: 'power2.in' }, t).call(() => A('s-slice'), null, t + .02).to(b, { attr: { width: 120 - (i + 1) * 12 }, duration: .1 }, t + .02).to(kn, { y: 0, duration: .15 }, t + .12).fromTo(s, { y: -40, opacity: 0 }, { y: 0, opacity: 1, duration: .3, ease: 'bounce.out', immediateRender: false }, t + .12); });
    tl.set(kn, { opacity: 0 }, 3.6); sparkles(root, tl, 3.4, 170, 130, 4, '#bfe6a0', 30); tl.call(() => A('c-sparkle2'), null, 3.4); return tl; }
};
// PINEAPPLE / أناناس: happy dance, leaves flap, juice drops
W.pineapple = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible">${SHW(60)}
  <g id="paAll">${part('paLv', 115, 76, '<path d="M115 76Q95 50 80 30Q104 40 115 62Q112 30 118 8Q126 36 122 62Q136 40 152 30Q136 52 115 76Z" fill="#4a9a2a" stroke="#1f5a1f" stroke-width="3" stroke-linejoin="round"/><path d="M115 76Q88 66 70 54Q96 56 115 70M115 76Q142 66 160 54Q134 56 115 70" fill="#6ab83a" stroke="#1f5a1f" stroke-width="3" stroke-linejoin="round"/>')}
  <ellipse cx="115" cy="130" rx="48" ry="60" fill="#f2b82a" stroke="#9a6a0a" stroke-width="3.5"/>
  <g stroke="#b8781a" stroke-width="3" fill="none"><path d="M76 100L154 168M76 126L132 184M88 84L154 142M154 100L76 168M154 126L98 184M142 84L76 142"/></g>
  <g fill="#8a5a0a"><circle cx="100" cy="116" r="2.5"/><circle cx="130" cy="116" r="2.5"/><circle cx="115" cy="136" r="2.5"/><circle cx="96" cy="150" r="2.5"/><circle cx="134" cy="150" r="2.5"/><circle cx="115" cy="98" r="2.5"/></g>
  <circle cx="100" cy="124" r="6" fill="#fff"/><circle cx="130" cy="124" r="6" fill="#fff"/><circle cx="101" cy="125" r="3" fill="#222"/><circle cx="131" cy="125" r="3" fill="#222"/><path d="M104 140Q115 152 126 140" stroke="#7a2a1a" stroke-width="3.5" fill="none" stroke-linecap="round"/></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['paLv']); const all = $('#paAll'), lv = $('#paLv'); gsap.set(all, { svgOrigin: '115 186' });
    tl.call(() => A('c-boing'), null, .3).to(lv, { rotation: 10, duration: .2, repeat: 11, yoyo: true, ease: 'sine.inOut' }, .2);
    [0, 1, 2].forEach(i => tl.to(all, { y: -22, rotation: i % 2 ? 6 : -6, duration: .22, ease: 'power2.out' }, .3 + i * .8).to(all, { y: 0, rotation: 0, duration: .2, ease: 'power2.in' }, .52 + i * .8).to(all, { scaleY: .9, scaleX: 1.07, duration: .08, yoyo: true, repeat: 1 }, .72 + i * .8));
    puffs(root, tl, 2.8, 115, 120, '#ffd23f', 7, 60, 30); sparkles(root, tl, 2.8, 115, 120, 4, '#fff', 60); tl.call(() => A('c-sparkle'), null, 2.8); return tl; }
};
// POTATO / بطاطس: a peeler removes the brown skin in curly strips
W.potato = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><clipPath id="ptCl"><rect id="ptCr" x="40" y="60" width="150" height="130"/></clipPath></defs>${SHW(78)}
  <path d="M42 120Q40 76 100 72Q168 66 188 112Q196 160 140 176Q70 188 42 120Z" fill="#f4dc7a" stroke="#c8a22a" stroke-width="3.5"/>
  <g clip-path="url(#ptCl)"><path d="M42 120Q40 76 100 72Q168 66 188 112Q196 160 140 176Q70 188 42 120Z" fill="#b87a3a" stroke="#7a4a1a" stroke-width="3.5"/><g fill="#7a4a1a"><circle cx="86" cy="108" r="4"/><circle cx="130" cy="94" r="3.5"/><circle cx="150" cy="140" r="4"/><circle cx="96" cy="150" r="3.5"/></g></g>
  <g id="ptPl" opacity="0"><rect x="-4" y="-34" width="10" height="38" rx="3" fill="#7a4a24"/><path d="M-12 4H14V16H-12Z" fill="#cfd8e4" stroke="#6a7a8e" stroke-width="2.5"/></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); const cr = $('#ptCr'), pl = $('#ptPl'); gsap.set(pl, { x: 36, y: 86, opacity: 0 });
    tl.set(pl, { opacity: 1 }, .3).call(() => A('s-slice'), null, .4).to(pl, { x: 190, duration: 2, ease: 'none' }, .4).to(cr, { attr: { x: 190, width: 0 }, duration: 2, ease: 'none' }, .4).to(pl, { opacity: 0, duration: .2 }, 2.5);
    for (let i = 0; i < 5; i++) { const p = mk(root, 'path', { d: 'M0 0Q8 -10 16 0Q24 10 30 0', fill: 'none', stroke: '#b87a3a', 'stroke-width': 4, 'stroke-linecap': 'round', opacity: 0 }); gsap.set(p, { x: 50 + i * 28, y: 70 }); tl.set(p, { opacity: 1 }, .6 + i * .35).to(p, { y: '+=110', x: '+=' + (i % 2 ? 24 : -14), rotation: 120, duration: .9, ease: 'power1.in' }, .6 + i * .35).to(p, { opacity: 0, duration: .2 }, 1.3 + i * .35); }
    sparkles(root, tl, 2.6, 115, 120, 4, '#fff6b0', 40); tl.call(() => A('c-sparkle2'), null, 2.6); return tl; }
};
// TENT / خيمة: the door flap opens, warm light inside, stars twinkle, pennant waves
W.tent = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible">${SHW(100)}
  <g id="tnAll"><path d="M20 184L115 40L210 184Z" fill="#e8743a" stroke="#8a3a0a" stroke-width="3.5" stroke-linejoin="round"/><path d="M115 40L150 184H210Z" fill="#d05a22"/>
  <path d="M115 40V16" stroke="#6a4a2a" stroke-width="4"/>${part('tnFg', 115, 20, '<path d="M115 18L142 26L115 34Z" fill="#ffd23f" stroke="#a8700a" stroke-width="2.5" stroke-linejoin="round"/>')}
  <path d="M115 184L92 110Q115 96 138 110Z" fill="#ffd96a" id="tnIn"/>
  ${part('tnDl', 92, 110, '<path d="M92 110Q115 96 115 96L115 184H72Z" fill="#c24a14" stroke="#8a3a0a" stroke-width="3"/>')}${part('tnDr', 138, 110, '<path d="M138 110Q115 96 115 96L115 184H158Z" fill="#c24a14" stroke="#8a3a0a" stroke-width="3"/>')}
  <path d="M30 184H200" stroke="#8a3a0a" stroke-width="3"/></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['tnFg', 'tnDl', 'tnDr']); const fg = $('#tnFg'), dl = $('#tnDl'), dr = $('#tnDr'), inn = $('#tnIn'); gsap.set(inn, { opacity: .2 });
    tl.to(fg, { rotation: 14, duration: .25, repeat: 15, yoyo: true, ease: 'sine.inOut' }, 0).call(() => A('b-whoosh'), null, .5).to(dl, { scaleX: .15, duration: .5, ease: 'power2.inOut' }, .6).to(dr, { scaleX: .15, duration: .5, ease: 'power2.inOut' }, .6).to(inn, { opacity: 1, duration: .5 }, .7)
      .to([dl, dr], { scaleX: 1, duration: .5, ease: 'power2.inOut' }, 3).to(inn, { opacity: .2, duration: .5 }, 3.1);
    sparkles(root, tl, 1.3, 115, 150, 5, '#fff3a0', 26); tl.call(() => A('c-sparkle'), null, 1.3); return tl; }
};
// TAP / صنبور: the handle turns, water pours into the basin and fills it, then the tap closes
W.tap = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><clipPath id="tpCl"><rect x="56" y="136" width="118" height="50" rx="10"/></clipPath></defs>
  <path d="M56 136H174V160Q174 186 115 186Q56 186 56 160Z" fill="#e8eef5" stroke="#7a8aa0" stroke-width="3.5"/>
  <g clip-path="url(#tpCl)"><rect id="tpWt" x="40" y="190" width="150" height="60" fill="#5ab4f0" opacity=".85"/></g>
  <rect x="96" y="40" width="30" height="40" rx="6" fill="#b8c4d4" stroke="#6a7a8e" stroke-width="3.5"/><path d="M110 40V26Q110 18 130 18H150Q158 18 158 26V44H142V32H116V40Z" fill="#b8c4d4" stroke="#6a7a8e" stroke-width="3.5" stroke-linejoin="round" transform="translate(-10 10)"/>
  <rect x="136" y="46" width="26" height="14" rx="4" fill="#b8c4d4" stroke="#6a7a8e" stroke-width="3"/>
  ${part('tpHd', 108, 36, '<rect x="96" y="30" width="24" height="8" rx="3" fill="#e84a3a" stroke="#8a1a0a" stroke-width="2.5"/><rect x="84" y="24" width="48" height="8" rx="4" fill="#e84a3a" stroke="#8a1a0a" stroke-width="2.5"/>')}
  <rect id="tpSt" x="143" y="64" width="9" height="0" fill="#7ac8f6"/></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['tpHd']); const hd = $('#tpHd'), st = $('#tpSt'), wt = $('#tpWt');
    tl.to(hd, { rotation: 90, duration: .35 }, .3).call(() => A('c-water'), null, .55).to(st, { attr: { height: 94 }, duration: .25, ease: 'power1.in' }, .6).to(wt, { attr: { y: 148 }, duration: 2.1, ease: 'none' }, .85)
      .to(hd, { rotation: 0, duration: .35 }, 3.1).to(st, { attr: { y: 158, height: 0 }, duration: .3 }, 3.1);
    for (let i = 0; i < 5; i++) { const c = mk(root, 'circle', { r: 3, cx: 147, cy: 150, fill: '#9adaff', opacity: 0 }); tl.set(c, { opacity: 1 }, 1 + i * .35).to(c, { x: (i % 2 ? 1 : -1) * 18, y: '-=18', duration: .25, ease: 'power1.out' }, 1 + i * .35).to(c, { opacity: 0, duration: .15 }, 1.2 + i * .35); } return tl; }
};
// CACTUS / صبار: arms lift, a pink flower blooms on top, sparkles on the spines
W.cactus = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible">${SHW(66)}
  <path d="M62 186L68 150H162L168 186Z" fill="#c8683a" stroke="#7a3a14" stroke-width="3.5" stroke-linejoin="round"/><rect x="58" y="142" width="114" height="14" rx="5" fill="#d8784a" stroke="#7a3a14" stroke-width="3.5"/>
  <g id="caAll">${part('caL', 98, 118, '<path d="M98 120H70Q56 120 56 104V84" stroke="#3f9a4a" stroke-width="18" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M98 120H70Q56 120 56 104V84" stroke="#2a6a30" stroke-width="3" fill="none" opacity=".4"/>')}
  ${part('caR', 132, 108, '<path d="M132 110H160Q174 110 174 94V72" stroke="#3f9a4a" stroke-width="18" fill="none" stroke-linecap="round" stroke-linejoin="round"/>')}
  <rect x="96" y="40" width="38" height="108" rx="19" fill="#4aaa56" stroke="#1f5a2a" stroke-width="3.5"/><path d="M108 52V140M122 52V140" stroke="#2a7a36" stroke-width="3" opacity=".6"/>
  <g stroke="#f4f0d0" stroke-width="2.5" stroke-linecap="round"><path d="M100 70L92 66M130 84L138 80M102 104L94 108M128 120L136 124"/></g>
  ${part('caFl', 115, 40, '<g fill="#ff7aa8" stroke="#a82a5a" stroke-width="2.5"><circle cx="115" cy="26" r="9"/><circle cx="104" cy="34" r="9"/><circle cx="126" cy="34" r="9"/><circle cx="108" cy="46" r="9"/><circle cx="122" cy="46" r="9"/></g><circle cx="115" cy="36" r="7" fill="#ffd23f" stroke="#a8700a" stroke-width="2.5"/>')}</g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['caL', 'caR', 'caFl']); const l = $('#caL'), r = $('#caR'), fl = $('#caFl'); gsap.set(fl, { scale: 0 });
    tl.to(l, { rotation: -14, duration: .4, repeat: 3, yoyo: true }, .3).to(r, { rotation: 14, duration: .4, repeat: 3, yoyo: true }, .3).call(() => A('c-sparkle'), null, 1.2).to(fl, { scale: 1, duration: .6, ease: 'back.out(2)' }, 1.2).to(fl, { rotation: 10, duration: .3, repeat: 5, yoyo: true }, 1.9);
    sparkles(root, tl, 1.8, 115, 40, 5, '#ffd0e0', 32); return tl; }
};
// SPIDER / عنكبوت: lowers itself on its thread, legs wiggling, then climbs back up
W.spider = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible">
  <line id="spTh" x1="115" y1="0" x2="115" y2="70" stroke="#9aa4b4" stroke-width="2.5"/>
  <g id="spAll"><g id="spLg" stroke="#2a2a32" stroke-width="5" stroke-linecap="round" fill="none">${[0, 1, 2, 3].map(i => `<path class="lgL" d="M100 ${90 + i * 8}Q${76 - i * 3} ${78 + i * 12} ${64 - i * 2} ${104 + i * 14}"/><path class="lgR" d="M130 ${90 + i * 8}Q${154 + i * 3} ${78 + i * 12} ${166 + i * 2} ${104 + i * 14}"/>`).join('')}</g>
  <ellipse cx="115" cy="112" rx="24" ry="28" fill="#4a3a6a" stroke="#1a1228" stroke-width="3.5"/><path d="M104 108L115 124L126 108" stroke="#c84a4a" stroke-width="4" fill="none"/><circle cx="115" cy="82" r="14" fill="#5a4a7a" stroke="#1a1228" stroke-width="3.5"/><circle cx="109" cy="80" r="4.5" fill="#fff"/><circle cx="121" cy="80" r="4.5" fill="#fff"/><circle cx="110" cy="81" r="2.2" fill="#111"/><circle cx="120" cy="81" r="2.2" fill="#111"/></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); const all = $('#spAll'), th = $('#spTh'); const L = [...root.querySelectorAll('.lgL')], R = [...root.querySelectorAll('.lgR')];
    gsap.set(all, { y: -30 }); gsap.set(th, { attr: { y2: 38 } });
    tl.call(() => A('b-squeak'), null, .3).to(all, { y: 20, duration: 1, ease: 'sine.inOut' }, .3).to(th, { attr: { y2: 88 } }, .3).to(all, { y: -30, duration: 1.2, ease: 'sine.inOut' }, 2.2).to(th, { attr: { y2: 38 }, duration: 1.2, ease: 'sine.inOut' }, 2.2);
    L.forEach((p, i) => { gsap.set(p, { transformOrigin: '100px 100px' }); tl.to(p, { rotation: i % 2 ? 12 : -12, duration: .15, repeat: 21, yoyo: true }, .3); }); R.forEach((p, i) => { gsap.set(p, { transformOrigin: '130px 100px' }); tl.to(p, { rotation: i % 2 ? -12 : 12, duration: .15, repeat: 21, yoyo: true }, .3); });
    return tl; }
};
// FLY / ذبابة: buzzes around in loops, wings flapping fast
W.fly = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible">
  <g id="flAll">${part('flW1', 112, 80, '<ellipse cx="102" cy="64" rx="20" ry="10" fill="#cfe8ff" fill-opacity=".8" stroke="#6a8ab0" stroke-width="2.5" transform="rotate(-30 102 64)"/>')}${part('flW2', 124, 80, '<ellipse cx="136" cy="64" rx="20" ry="10" fill="#cfe8ff" fill-opacity=".8" stroke="#6a8ab0" stroke-width="2.5" transform="rotate(30 136 64)"/>')}
  <path d="M104 100L94 116M115 102V120M126 100L136 116" stroke="#2a2a32" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="115" cy="92" rx="18" ry="20" fill="#3a3a44" stroke="#111" stroke-width="3"/><path d="M105 86Q115 80 125 86" stroke="#6a6a7a" stroke-width="3" fill="none"/><circle cx="115" cy="66" r="14" fill="#4a4a56" stroke="#111" stroke-width="3"/><circle cx="108" cy="62" r="7" fill="#d8402a"/><circle cx="122" cy="62" r="7" fill="#d8402a"/><circle cx="106" cy="60" r="2" fill="#fff"/><circle cx="120" cy="60" r="2" fill="#fff"/></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['flW1', 'flW2']); const all = $('#flAll'), w1 = $('#flW1'), w2 = $('#flW2'); const o = { t: 0 };
    tl.call(() => A('b-buzz'), null, .2).to(w1, { rotation: -26, duration: .05, repeat: 79, yoyo: true }, .2).to(w2, { rotation: 26, duration: .05, repeat: 79, yoyo: true }, .2);
    tl.to(o, { t: 1, duration: 4, ease: 'sine.inOut', onUpdate() { const a = o.t * Math.PI * 4; gsap.set(all, { x: Math.sin(a) * 60, y: Math.sin(a * 2) * 30, rotation: Math.cos(a) * 14 }); } }, .2); return tl; }
};
// SHIELD / درع: a sword strikes the shield, sparks fly, the shield holds with a clang
W.shield = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible">${SHW(60)}
  <g id="shdAll"><path d="M115 30Q150 46 176 44Q176 120 115 176Q54 120 54 44Q80 46 115 30Z" fill="#3a6fd8" stroke="#1f3f8a" stroke-width="4" stroke-linejoin="round"/><path d="M115 30V176" stroke="#1f3f8a" stroke-width="3"/><path d="M115 30Q150 46 176 44Q176 80 160 110H115Z" fill="#e8483a" opacity=".9"/><path d="M115 30Q80 46 54 44Q54 80 70 110H115Z" fill="#ffd23f" opacity=".95"/><path d="M115 110H160Q146 140 115 176Z" fill="#ffd23f" opacity=".95"/><path d="M115 110H70Q84 140 115 176Z" fill="#e8483a" opacity=".9"/><path d="M115 30Q150 46 176 44Q176 120 115 176Q54 120 54 44Q80 46 115 30Z" fill="none" stroke="#1f3f8a" stroke-width="4"/><circle cx="115" cy="108" r="14" fill="#c8d0dc" stroke="#6a7a8e" stroke-width="3.5"/></g>
  <g id="shdSw" opacity="0"><rect x="-4" y="-120" width="8" height="90" fill="#e9eff6" stroke="#6a7a8e" stroke-width="2.5"/><rect x="-16" y="-30" width="32" height="8" rx="3" fill="#ffd23f" stroke="#a8700a" stroke-width="2.5"/><rect x="-4" y="-22" width="8" height="26" fill="#7a4a24"/></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); const all = $('#shdAll'), sw = $('#shdSw'); gsap.set(all, { svgOrigin: '115 176' }); gsap.set(sw, { x: 30, y: 60, rotation: 70, opacity: 0, svgOrigin: '30 60' });
    [0, 1].forEach(i => { const t = .4 + i * 1.3; tl.set(sw, { opacity: 1, rotation: 70 + 0, x: 30, y: 60 }, t - .05).to(sw, { rotation: 120, x: 76, y: 80, duration: .15, ease: 'power3.in' }, t).call(() => A('c-clang'), null, t + .14).to(all, { x: 6, rotation: 4, duration: .06, repeat: 3, yoyo: true }, t + .15).to(sw, { rotation: 30, x: 20, y: 40, opacity: 0, duration: .35 }, t + .3); sparkles(root, tl, t + .14, 74, 80, 5, '#fff3a0', 18); });
    tl.set(sw, { opacity: 0 }, 3); return tl; }
};
// PEARL / لؤلؤة: the oyster opens, the pearl shines, then it closes again
W.pearl = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible">${SHW(72)}
  <g id="plAll"><path d="M40 170Q40 130 115 124Q190 130 190 170Q150 186 115 186Q80 186 40 170Z" fill="#d89ab0" stroke="#8a3a5a" stroke-width="3.5"/><ellipse cx="115" cy="150" rx="62" ry="16" fill="#f4d4e0"/>
  <circle id="plPr" cx="115" cy="140" r="17" fill="#fff" stroke="#c8c8dc" stroke-width="2.5"/><circle cx="109" cy="134" r="5" fill="#fff" opacity=".9"/><circle cx="121" cy="146" r="3" fill="#e0e0f4"/>
  ${part('plTp', 115, 128, '<path d="M40 128Q40 84 115 78Q190 84 190 128Q150 140 115 140Q80 140 40 128Z" fill="#c8789a" stroke="#8a3a5a" stroke-width="3.5"/><path d="M70 120Q74 96 115 92M115 92V134M160 120Q156 96 115 92" stroke="#8a3a5a" stroke-width="2.5" fill="none" opacity=".6"/>')}</g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['plTp']); const tp = $('#plTp'), pr = $('#plPr'); gsap.set(tp, { rotation: 0 }); gsap.set(pr, { svgOrigin: '115 140', scale: .6, opacity: .4 });
    tl.call(() => A('b-bubble'), null, .3).to(tp, { rotation: -42, duration: .8, ease: 'power2.out' }, .4).to(pr, { scale: 1, opacity: 1, duration: .6 }, .9).call(() => A('c-sparkle'), null, 1.2).to(pr, { y: '-=6', duration: .4, repeat: 3, yoyo: true, ease: 'sine.inOut' }, 1.3).to(tp, { rotation: 0, duration: .6, ease: 'power2.in' }, 3.1).to(pr, { opacity: .4, scale: .6, duration: .5 }, 3);
    sparkles(root, tl, 1.2, 115, 124, 6, '#fff', 40); return tl; }
};
// SAILBOAT / شراع: the boat rocks on the waves, the sail fills and the boat sails across
W.sail = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><rect x="-300" y="150" width="830" height="90" fill="#5ab4f0"/>
  <g id="saAll"><path d="M52 150H178L160 176H70Z" fill="#a8683a" stroke="#5a3010" stroke-width="3.5" stroke-linejoin="round"/><rect x="112" y="46" width="5" height="106" fill="#5a3010"/>${part('saSl', 114, 50, '<path d="M120 50Q168 96 172 144H120Z" fill="#fff" stroke="#9aa8ba" stroke-width="3"/><path d="M110 56Q70 100 66 144H110Z" fill="#ffe08a" stroke="#c89a2a" stroke-width="3"/>')}<path d="M117 46L136 54L117 62Z" fill="#e8483a"/></g>
  <path d="M-300 156Q-285 148 -270 156T-240 156T-210 156T-180 156T-150 156T-120 156T-90 156T-60 156T-30 156T0 156T30 156T60 156T90 156T120 156T150 156T180 156T210 156T240 156T270 156T300 156T330 156T360 156T390 156T420 156T450 156T480 156T510 156V200H-300Z" fill="#7ac8f6"/></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['saSl']); const all = $('#saAll'), sl = $('#saSl'); gsap.set(all, { svgOrigin: '115 170' });
    tl.call(() => A('b-breeze'), null, .2).to(all, { rotation: 5, duration: .5, repeat: 9, yoyo: true, ease: 'sine.inOut' }, .2).to(sl, { scaleX: 1.12, duration: .4, repeat: 9, yoyo: true }, .2).to(all, { x: '+=40', duration: 5, ease: 'sine.inOut' }, .2);
    bubbles(root, tl, 1.6, 70, 168, 3, '#fff'); return tl; }
};
// MOUNTAIN / جبل: the sun rises behind the snowy peak, a cloud drifts by, a bird glides, the flag waves
W.mountain = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible">
  <circle id="mtSun" cx="150" cy="150" r="22" fill="#ffd23f" stroke="#e8a010" stroke-width="3"/>
  <g id="mtCl"><ellipse cx="60" cy="50" rx="22" ry="10" fill="#fff"/><ellipse cx="76" cy="44" rx="16" ry="10" fill="#fff"/><ellipse cx="46" cy="46" rx="12" ry="8" fill="#fff"/></g>
  <path d="M10 186L100 40L136 100L160 70L226 186Z" fill="#7a8aa4" stroke="#3a4a64" stroke-width="3.5" stroke-linejoin="round"/><path d="M100 40L76 82L92 74L102 90L116 76L124 84Z" fill="#fff" stroke="#9aa8ba" stroke-width="2.5" stroke-linejoin="round"/><path d="M160 70L146 94L158 90L168 100L176 84Z" fill="#fff"/>
  <path d="M100 40V22" stroke="#4a3a2a" stroke-width="3"/>${part('mtFg', 100, 24, '<path d="M100 22L122 28L100 36Z" fill="#e8483a" stroke="#8a1a0a" stroke-width="2.5" stroke-linejoin="round"/>')}
  <path id="mtBd" d="M0 0Q6 -8 12 0Q18 -8 24 0" stroke="#2a2a32" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['mtFg']); const sun = $('#mtSun'), cl = $('#mtCl'), bd = $('#mtBd'), fg = $('#mtFg'); gsap.set(sun, { y: 50 }); gsap.set(bd, { x: 190, y: 30 });
    tl.to(sun, { y: -62, duration: 2.6, ease: 'sine.out' }, .2).to(cl, { x: 120, duration: 4.4, ease: 'none' }, 0).to(fg, { rotation: 14, duration: .25, repeat: 13, yoyo: true }, .2).call(() => A('b-eagle'), null, 1.4).to(bd, { x: 20, y: 22, duration: 3, ease: 'sine.inOut' }, 1).to(bd, { scaleY: .5, duration: .18, repeat: 15, yoyo: true }, 1);
    sparkles(root, tl, 2.6, 100, 44, 4, '#fff', 20); return tl; }
};
// ===================== ROUND 3 FIXES (Ahmed notes on g14) =====================
// DONKEY: real hee-haw bray sound (c-donkey), head lifts on "hee" and drops on "haw", mouth opens wide
{ const o = W.donkey; W.donkey = { svg: o.svg, build(root, A) {
  const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['dkTl', 'dkHd', 'dkEr']); const hd = $('#dkHd'), er = $('#dkEr'), tail = $('#dkTl'), mo = $('#dkMo');
  tl.to(tail, { rotation: 18, duration: .3, repeat: 13, yoyo: true, ease: 'sine.inOut' }, 0).call(() => A('c-donkey'), null, .4);
  [0, 1].forEach(k => { const t = .4 + k * 1.36;
    tl.to(hd, { rotation: -18, duration: .4, ease: 'power2.out' }, t).to(mo, { attr: { r: 8 }, duration: .15 }, t).to(er, { rotation: -12, duration: .3 }, t)
      .to(hd, { rotation: -4, duration: .55, ease: 'sine.inOut' }, t + .55).to(mo, { attr: { r: 6 }, duration: .2 }, t + .55).to(er, { rotation: 18, duration: .3, repeat: 1, yoyo: true }, t + .6)
      .to(mo, { attr: { r: 0 }, duration: .12 }, t + 1.24).to(hd, { rotation: 0, duration: .1 }, t + 1.28); });
  waves(root, tl, .6, 212, 100, 1, '#7f8da3'); waves(root, tl, 1.96, 212, 100, 1, '#7f8da3'); return tl; } }; }
// CUCUMBER: nicer picture (gradient, highlight, bumps, flower end), cut face appears, slices with seeds stack on the plate
W.cucumber = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="cuG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7ad45a"/><stop offset=".55" stop-color="#3f9a3a"/><stop offset="1" stop-color="#256a28"/></linearGradient><clipPath id="cuCl"><rect id="cuCr" x="0" y="100" width="158" height="90"/></clipPath></defs>${SHW(96)}
  <ellipse cx="170" cy="180" rx="52" ry="9" fill="#e8eef5" stroke="#9aa8ba" stroke-width="3"/><ellipse cx="170" cy="177" rx="40" ry="6" fill="#fff" opacity=".7"/>
  <g clip-path="url(#cuCl)"><path id="cuB" d="M22 150Q20 124 46 122H128Q152 122 152 148Q152 174 128 174H46Q20 176 22 150Z" fill="url(#cuG)" stroke="#1f5a22" stroke-width="3.5"/>
   <path d="M38 134Q90 126 138 134" stroke="#b6f08a" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/><path d="M36 160Q90 168 140 160" stroke="#1f6a22" stroke-width="3" fill="none" stroke-linecap="round" opacity=".5"/>
   <g fill="#215f24" opacity=".7"><circle cx="54" cy="146" r="2"/><circle cx="76" cy="156" r="2"/><circle cx="98" cy="144" r="2"/><circle cx="118" cy="154" r="2"/><circle cx="64" cy="164" r="2"/><circle cx="108" cy="166" r="2"/><circle cx="132" cy="144" r="2"/></g>
   <path d="M22 150Q14 148 12 142" stroke="#6a8a2a" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="140" cy="148" r="0"/></g>
  <ellipse id="cuFc" cx="150" cy="148" rx="9" ry="26" fill="#d8f0b0" stroke="#3f9a3a" stroke-width="3" opacity="0"/>
  <g id="cuSl">${[0, 1, 2, 3].map(i => `<g class="sl" opacity="0"><ellipse cx="170" cy="${172 - i * 11}" rx="26" ry="9" fill="#3f9a3a"/><ellipse cx="170" cy="${171 - i * 11}" rx="24" ry="8" fill="#dff3b8" stroke="#6ab84a" stroke-width="2"/><ellipse cx="170" cy="${171 - i * 11}" rx="10" ry="3.5" fill="#bfe08a"/><g fill="#f4fadc"><ellipse cx="160" cy="${171 - i * 11}" rx="2" ry="1.2"/><ellipse cx="170" cy="${169.5 - i * 11}" rx="2" ry="1.2"/><ellipse cx="180" cy="${171 - i * 11}" rx="2" ry="1.2"/><ellipse cx="170" cy="${173 - i * 11}" rx="2" ry="1.2"/></g></g>`).join('')}</g>
  <g id="cuKn" opacity="0"><rect x="126" y="52" width="8" height="52" rx="3" fill="#7a4a24"/><path d="M122 104H138L136 150H124Z" fill="#e9eff6" stroke="#6a7a8e" stroke-width="3"/></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); const cr = $('#cuCr'), fc = $('#cuFc'), kn = $('#cuKn'), sl = [...root.querySelectorAll('.sl')];
    sl.forEach((s, i) => { const t = .4 + i * .75, edge = 150 - 12 * (i + 1); tl.set(kn, { opacity: 1, x: edge - 130 + 6 }, t - .1).to(kn, { y: 24, duration: .12, ease: 'power2.in' }, t).call(() => A('s-slice'), null, t + .02).to(cr, { attr: { width: edge }, duration: .1 }, t + .02).set(fc, { opacity: 1, attr: { cx: edge } }, t + .02).to(kn, { y: 0, duration: .15 }, t + .12).fromTo(s, { y: -40, opacity: 0 }, { y: 0, opacity: 1, duration: .3, ease: 'bounce.out', immediateRender: false }, t + .12); });
    tl.set(kn, { opacity: 0 }, 3.6); sparkles(root, tl, 3.4, 170, 130, 4, '#dff3b8', 30); tl.call(() => A('c-sparkle2'), null, 3.4); return tl; }
};
// ONION: the knife lies HORIZONTAL and slices a piece off the top (the cap falls away), then the eyes water
{ const o = W.onion; W.onion = { svg: o.svg, build(root, A) {
  const tl = o.build(root, A), svg = root.querySelector('svg'), all = root.querySelector('#onAll');
  ['#onKn', '#onCut'].forEach(s => { const e = root.querySelector(s); if (e) e.setAttribute('display', 'none'); });
  const defs = mk(root, 'defs', {}, svg); mk(root, 'clipPath', { id: 'onClT' }, defs).appendChild(Object.assign(document.createElementNS(NS, 'rect'), {})); const rT = defs.querySelector('#onClT rect'); [['x', -60], ['y', -80], ['width', 360], ['height', 166]].forEach(([k, v]) => rT.setAttribute(k, v));
  const cB = mk(root, 'clipPath', { id: 'onClB' }, defs), rB = document.createElementNS(NS, 'rect'); [['x', -60], ['y', 86], ['width', 360], ['height', 200]].forEach(([k, v]) => rB.setAttribute(k, v)); cB.appendChild(rB);
  const cap = all.cloneNode(true); cap.removeAttribute('id'); cap.querySelectorAll('[id]').forEach(e => e.removeAttribute('id')); cap.setAttribute('clip-path', 'url(#onClT)'); cap.setAttribute('opacity', 0); all.parentNode.insertBefore(cap, all.nextSibling); gsap.set(cap, { svgOrigin: '115 86' });
  const kn = mk(root, 'g', { opacity: 0 }, svg); mk(root, 'path', { d: 'M-80 0L-62 -8V8Z', fill: '#e9eff6', stroke: '#6a7a8e', 'stroke-width': 3, 'stroke-linejoin': 'round' }, kn); mk(root, 'rect', { x: -64, y: -8, width: 64, height: 16, fill: '#e9eff6', stroke: '#6a7a8e', 'stroke-width': 3 }, kn); mk(root, 'rect', { x: 0, y: -7, width: 40, height: 14, rx: 4, fill: '#7a4a24' }, kn); gsap.set(kn, { x: 270, y: 86 });
  tl.set(kn, { opacity: 1 }, .45).call(() => A('s-slice'), null, .5).to(kn, { x: 120, duration: .6, ease: 'power2.inOut' }, .5).set(all, { attr: { 'clip-path': 'url(#onClB)' } }, .6).set(cap, { opacity: 1 }, .6)
    .to(kn, { x: 280, duration: .35, ease: 'power2.in' }, 1.15).set(kn, { opacity: 0 }, 1.5)
    .to(cap, { x: 34, y: -16, rotation: 24, duration: .3, ease: 'power2.out' }, 1.0).to(cap, { x: 70, y: 90, rotation: 55, opacity: 0, duration: .5, ease: 'power2.in' }, 1.3);
  tl.set(all, { attr: { 'clip-path': 'none' } }, tl.duration() - .05).set(cap, { opacity: 0 }, tl.duration() - .05);
  return tl; } }; }
// PEARL: the lid hinges at the BACK edge and opens wide, the big pearl sits on the shell and shines
W.pearl = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible">${SHW(72)}<g id="plW">
  ${part('plTp', 48, 132, '<path d="M40 132Q40 84 115 76Q190 84 190 132Q150 144 115 144Q80 144 40 132Z" fill="#c8789a" stroke="#8a3a5a" stroke-width="3.5"/><path d="M70 122Q74 98 115 92M115 92V138M160 122Q156 98 115 92" stroke="#8a3a5a" stroke-width="2.5" fill="none" opacity=".6"/>')}
  <g id="plAll"><path d="M40 170Q40 132 115 126Q190 132 190 170Q150 186 115 186Q80 186 40 170Z" fill="#d89ab0" stroke="#8a3a5a" stroke-width="3.5"/><ellipse cx="115" cy="152" rx="62" ry="16" fill="#f4d4e0"/>
  <g id="plPr"><circle cx="115" cy="130" r="24" fill="#fff" stroke="#c8c8dc" stroke-width="3"/><circle cx="106" cy="121" r="7" fill="#fff"/><circle cx="125" cy="140" r="4" fill="#e0e0f4"/></g></g>
  </g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['plTp']); const tp = $('#plTp'), pr = $('#plPr'); gsap.set($('#plW'), { svgOrigin: '115 186', scale: .8 }); gsap.set(pr, { svgOrigin: '115 150', scale: .5, opacity: 0 });
    tl.call(() => A('b-bubble'), null, .3).to(tp, { rotation: -78, duration: .9, ease: 'power2.out' }, .4).to(pr, { scale: 1, opacity: 1, duration: .6, ease: 'back.out(1.6)' }, 1).call(() => A('c-sparkle'), null, 1.3).to(pr, { y: '-=6', duration: .4, repeat: 3, yoyo: true, ease: 'sine.inOut' }, 1.5).to(tp, { rotation: 0, duration: .7, ease: 'power2.in' }, 3.1).to(pr, { opacity: 0, scale: .5, duration: .4 }, 3);
    sparkles(root, tl, 1.4, 115, 112, 6, '#fff', 44); return tl; }
};
// SAIL / شراع: the SAIL is the star: big sail, small strip of water; the sail billows in the wind, the flag flutters, wind lines blow past (the boat only rocks a little)
W.sail = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible">
  <g id="saAll"><path d="M70 160H170L156 182H84Z" fill="#a8683a" stroke="#5a3010" stroke-width="3.5" stroke-linejoin="round"/><rect x="113" y="12" width="6" height="150" rx="2" fill="#5a3010"/>
  ${part('saSl', 116, 20, '<path d="M122 22Q196 76 202 156H122Z" fill="#fff" stroke="#9aa8ba" stroke-width="3.5" stroke-linejoin="round"/><path d="M132 60Q166 92 176 150M132 100Q156 122 164 150" stroke="#c8d2de" stroke-width="2.5" fill="none"/>')}
  ${part('saJb', 110, 24, '<path d="M107 28Q56 84 40 152H107Z" fill="#ffe08a" stroke="#c89a2a" stroke-width="3.5" stroke-linejoin="round"/>')}
  ${part('saFg', 116, 14, '<path d="M116 4L146 14L116 24Z" fill="#e8483a" stroke="#8a1a0a" stroke-width="2.5" stroke-linejoin="round"/>')}</g>
  <path d="M-20 184Q-5 176 10 184T40 184T70 184T100 184T130 184T160 184T190 184T220 184T250 184V210H-20Z" fill="#7ac8f6"/><path id="saWv" d="M-20 192Q-5 186 10 192T40 192T70 192T100 192T130 192T160 192T190 192T220 192T250 192" stroke="#bfe6ff" stroke-width="3" fill="none"/></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['saSl', 'saJb', 'saFg']); const all = $('#saAll'), sl = $('#saSl'), jb = $('#saJb'), fg = $('#saFg'), wv = $('#saWv'); gsap.set(all, { svgOrigin: '115 184' });
    tl.call(() => A('b-breeze'), null, .2).to(sl, { scaleX: 1.16, rotation: 3, duration: .55, repeat: 7, yoyo: true, ease: 'sine.inOut' }, .2).to(jb, { scaleX: 1.12, rotation: -3, duration: .55, repeat: 7, yoyo: true, ease: 'sine.inOut' }, .35).to(fg, { rotation: 16, duration: .2, repeat: 21, yoyo: true }, .2)
      .to(all, { rotation: 2, duration: .8, repeat: 5, yoyo: true, ease: 'sine.inOut' }, .2).to(wv, { x: '-=30', duration: 4.4, ease: 'none' }, 0);
    for (let i = 0; i < 4; i++) { const l = mk(root, 'path', { d: 'M0 0H30', stroke: '#aab8ca', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: 0 }); gsap.set(l, { x: -30, y: 50 + i * 28 }); tl.set(l, { opacity: .8 }, .3 + i * .5).to(l, { x: '+=250', duration: 1.1, ease: 'none' }, .3 + i * .5).set(l, { opacity: 0 }, 1.4 + i * .5); }
    return tl; }
};
// SPIDER: every leg pivots at its OWN root on the body (no leg separates), legs wiggle in turn while it lowers itself and climbs back
W.spider = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible">
  <line id="spTh" x1="115" y1="0" x2="115" y2="70" stroke="#9aa4b4" stroke-width="2.5"/>
  <g id="spAll"><g stroke="#2a2a32" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none">${[0, 1, 2, 3].map(i => `<g class="lgL" data-y="${96 + i * 7}"><path d="M104 ${96 + i * 7}Q${84 - i * 3} ${80 + i * 10} ${68 - i * 2} ${108 + i * 13}"/></g><g class="lgR" data-y="${96 + i * 7}"><path d="M126 ${96 + i * 7}Q${146 + i * 3} ${80 + i * 10} ${162 + i * 2} ${108 + i * 13}"/></g>`).join('')}</g>
  <ellipse cx="115" cy="112" rx="24" ry="28" fill="#4a3a6a" stroke="#1a1228" stroke-width="3.5"/><path d="M104 108L115 124L126 108" stroke="#c84a4a" stroke-width="4" fill="none"/><circle cx="115" cy="82" r="14" fill="#5a4a7a" stroke="#1a1228" stroke-width="3.5"/><circle cx="109" cy="80" r="4.5" fill="#fff"/><circle cx="121" cy="80" r="4.5" fill="#fff"/><circle cx="110" cy="81" r="2.2" fill="#111"/><circle cx="120" cy="81" r="2.2" fill="#111"/></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); const all = $('#spAll'), th = $('#spTh');
    gsap.set(all, { y: -30 }); gsap.set(th, { attr: { y2: 38 } });
    tl.call(() => A('b-squeak'), null, .3).to(all, { y: 20, duration: 1, ease: 'sine.inOut' }, .3).to(th, { attr: { y2: 88 } }, .3).to(all, { y: -30, duration: 1.2, ease: 'sine.inOut' }, 2.2).to(th, { attr: { y2: 38 }, duration: 1.2, ease: 'sine.inOut' }, 2.2);
    [...root.querySelectorAll('.lgL')].forEach((g, i) => { const y = +g.dataset.y; gsap.set(g, { svgOrigin: `104 ${y}` }); tl.to(g, { rotation: i % 2 ? 10 : -10, duration: .16, repeat: 21, yoyo: true, ease: 'sine.inOut' }, .3); });
    [...root.querySelectorAll('.lgR')].forEach((g, i) => { const y = +g.dataset.y; gsap.set(g, { svgOrigin: `126 ${y}` }); tl.to(g, { rotation: i % 2 ? -10 : 10, duration: .16, repeat: 21, yoyo: true, ease: 'sine.inOut' }, .3); });
    return tl; }
};
// ===================== ROUND 3 NEW ITEMS =====================
// cut-open fruit factory: the knife chops the whole fruit, the two halves open to show the inside, then close again
const CUTFRUIT = p => ({
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><clipPath id="${p.id}CL"><rect x="0" y="-60" width="115" height="300"/></clipPath><clipPath id="${p.id}CR"><rect x="115" y="-60" width="115" height="300"/></clipPath>${p.defs || ''}</defs>${SHW(p.sh || 60)}
  <g id="${p.id}W">${p.whole}</g>
  ${part(p.id + 'L', 115, 186, `<g clip-path="url(#${p.id}CL)">${p.half}</g>`)}${part(p.id + 'R', 115, 186, `<g clip-path="url(#${p.id}CR)">${p.half}</g>`)}${CUT(p.id + 'Cut', p.top || 40, 186)}${KN(p.id + 'Kn')}</svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s), id = p.id; pv(root, [id + 'L', id + 'R']); const L = $('#' + id + 'L'), R = $('#' + id + 'R'), W_ = $('#' + id + 'W'), kn = $('#' + id + 'Kn'), ln = $('#' + id + 'Cut');
    gsap.set([L, R], { opacity: 0 }); gsap.set(kn, { opacity: 0 }); gsap.set(ln, { opacity: 0, scaleY: 0 });
    tl.to(W_, { rotation: 3, svgOrigin: '115 186', duration: .18, repeat: 3, yoyo: true, ease: 'sine.inOut' }, .1);
    const t1 = chop(root, tl, kn, ln, .8, -26, 182, A);
    tl.set(W_, { opacity: 0 }, t1).set([L, R], { opacity: 1 }, t1).set(ln, { opacity: 0 }, t1).to(L, { x: '-=5', rotation: -4, duration: .4, ease: 'back.out(2)' }, t1).to(R, { x: '+=5', rotation: 4, duration: .4, ease: 'back.out(2)' }, t1);
    sparkles(root, tl, t1 + .3, 115, 120, 5, '#fff3a0', 40); tl.call(() => A('c-sparkle'), null, t1 + .3)
      .to(L, { x: '+=5', rotation: 0, duration: .4, ease: 'power2.in' }, t1 + 1.6).to(R, { x: '-=5', rotation: 0, duration: .4, ease: 'power2.in' }, t1 + 1.6).set(W_, { opacity: 1 }, t1 + 2.05).set([L, R], { opacity: 0 }, t1 + 2.05); return tl; }
});
const GV = 'M115 40C70 40 52 90 56 132C60 170 88 186 115 186C142 186 170 170 174 132C178 90 160 40 115 40Z';
W.guava = CUTFRUIT({ id: 'gv', defs: '<linearGradient id="gvS" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d4e86a"/><stop offset="1" stop-color="#7aa82a"/></linearGradient>',
  whole: `<path d="${GV}" fill="url(#gvS)" stroke="#4a6a14" stroke-width="3.5" stroke-linejoin="round"/><path d="M80 80Q64 120 76 156" stroke="#f4ffb0" stroke-width="5" fill="none" stroke-linecap="round" opacity=".6"/><g fill="#5a7a1a" opacity=".6"><circle cx="98" cy="110" r="2"/><circle cx="130" cy="96" r="2"/><circle cx="140" cy="140" r="2"/><circle cx="100" cy="150" r="2"/></g><path d="M104 42L115 54L126 42" stroke="#6a4a1a" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  half: `<path d="${GV}" fill="#e8f2a0" stroke="#4a6a14" stroke-width="3.5"/><path d="${GV}" transform="translate(115 118) scale(.86) translate(-115 -118)" fill="#ff9aae"/><ellipse cx="115" cy="118" rx="26" ry="34" fill="#ffd8c0"/><g fill="#fff3c0">${[[106, 100], [124, 104], [112, 118], [128, 124], [104, 132], [118, 140], [110, 108], [126, 136], [114, 128], [120, 112]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6"/>`).join('')}</g>` });
W.kiwi = CUTFRUIT({ id: 'kw', sh: 64, top: 52, whole: `<ellipse cx="115" cy="122" rx="56" ry="68" fill="#a8784a" stroke="#5a3a1a" stroke-width="3.5"/><g fill="#7a5028" opacity=".6">${[[88, 90], [120, 80], [140, 110], [96, 130], [128, 150], [106, 168], [150, 140], [82, 156], [116, 108]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4"/>`).join('')}</g><path d="M84 84Q70 120 86 160" stroke="#d8b080" stroke-width="5" fill="none" stroke-linecap="round" opacity=".6"/>`,
  half: `<ellipse cx="115" cy="122" rx="56" ry="68" fill="#a8784a" stroke="#5a3a1a" stroke-width="3.5"/><ellipse cx="115" cy="122" rx="49" ry="61" fill="#8ad04a"/><ellipse cx="115" cy="122" rx="14" ry="22" fill="#f4f8d0"/><g fill="#1a1a14">${Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2; return `<ellipse cx="${115 + Math.cos(a) * 25}" cy="${122 + Math.sin(a) * 36}" rx="2.2" ry="3.2" transform="rotate(${a * 57.3 + 90} ${115 + Math.cos(a) * 25} ${122 + Math.sin(a) * 36})"/>`; }).join('')}</g><g stroke="#b8e878" stroke-width="2" opacity=".7">${Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2; return `<path d="M${115 + Math.cos(a) * 18} ${122 + Math.sin(a) * 28}L${115 + Math.cos(a) * 44} ${122 + Math.sin(a) * 56}"/>`; }).join('')}</g>` });
W.tangerine = CUTFRUIT({ id: 'tg', defs: '<radialGradient id="tgS" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#ffb84a"/><stop offset="1" stop-color="#ee7a12"/></radialGradient>', top: 62,
  whole: `<circle cx="115" cy="128" r="60" fill="url(#tgS)" stroke="#a8520a" stroke-width="3.5"/><path d="M80 100Q70 128 84 156" stroke="#ffe0a0" stroke-width="5" fill="none" stroke-linecap="round" opacity=".6"/><g fill="#c8620a" opacity=".5"><circle cx="100" cy="110" r="1.8"/><circle cx="132" cy="106" r="1.8"/><circle cx="140" cy="146" r="1.8"/><circle cx="96" cy="150" r="1.8"/></g><path d="M115 70V58" stroke="#5a7a2a" stroke-width="5" stroke-linecap="round"/><path d="M115 66Q140 50 156 62Q136 76 115 66Z" fill="#5fb44a" stroke="#3b8a30" stroke-width="2.5"/>`,
  half: `<circle cx="115" cy="128" r="60" fill="#ee7a12" stroke="#a8520a" stroke-width="3.5"/><circle cx="115" cy="128" r="53" fill="#fff0cc"/>${Array.from({ length: 9 }, (_, i) => { const a0 = i / 9 * Math.PI * 2 + .1, a1 = (i + 1) / 9 * Math.PI * 2 - .1; return `<path d="M115 128L${115 + Math.cos(a0) * 48} ${128 + Math.sin(a0) * 48}A48 48 0 0 1 ${115 + Math.cos(a1) * 48} ${128 + Math.sin(a1) * 48}Z" fill="#ffa526" stroke="#ffe0a0" stroke-width="2"/>`; }).join('')}<circle cx="115" cy="128" r="5" fill="#fff0cc"/>` });
// SEA / بحر: waves roll, the sun shines, a fish leaps out of the water in an arc with a splash
W.sea = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="seS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe6ff"/><stop offset="1" stop-color="#e8f6ff"/></linearGradient></defs>
  <rect x="-40" y="-20" width="310" height="140" fill="url(#seS)"/><g id="seSun"><circle cx="186" cy="38" r="20" fill="#ffd23f" stroke="#e8a010" stroke-width="3"/><g stroke="#ffd23f" stroke-width="4" stroke-linecap="round">${Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return `<path d="M${186 + Math.cos(a) * 28} ${38 + Math.sin(a) * 28}L${186 + Math.cos(a) * 36} ${38 + Math.sin(a) * 36}"/>`; }).join('')}</g></g>
  <rect x="-40" y="118" width="310" height="100" fill="#4aa8e8"/><g id="seW1"><path d="M-80 124Q-65 114 -50 124T-20 124T10 124T40 124T70 124T100 124T130 124T160 124T190 124T220 124T250 124T280 124V134H-80Z" fill="#6ac0f4"/></g>
  <g id="seFh" opacity="0"><ellipse cx="0" cy="0" rx="16" ry="8" fill="#ff9a3a" stroke="#a8520a" stroke-width="2.5"/><path d="M-14 0L-26 -9V9Z" fill="#ff9a3a" stroke="#a8520a" stroke-width="2.5" stroke-linejoin="round"/><circle cx="8" cy="-2" r="2" fill="#111"/></g>
  <g id="seW2"><path d="M-80 140Q-65 130 -50 140T-20 140T10 140T40 140T70 140T100 140T130 140T160 140T190 140T220 140T250 140T280 140V220H-80Z" fill="#3a98dc"/><path d="M-80 160Q-65 152 -50 160T-20 160T10 160T40 160T70 160T100 160T130 160T160 160T190 160T220 160T250 160T280 160" stroke="#8ad0ff" stroke-width="3" fill="none"/></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); const w1 = $('#seW1'), w2 = $('#seW2'), fh = $('#seFh'), sun = $('#seSun'); const o = { t: 0 };
    tl.call(() => A('c-water'), null, .1).to(w1, { x: '-=60', duration: 4.2, ease: 'none' }, 0).to(w2, { x: '+=60', duration: 4.2, ease: 'none' }, 0).to(sun, { rotation: 40, svgOrigin: '186 38', duration: 4.2, ease: 'none' }, 0);
    [[.8, 60], [2.5, 140]].forEach(([t0, x0]) => { const ob = { t: 0 }; tl.set(fh, { opacity: 1 }, t0).to(ob, { t: 1, duration: 1.1, ease: 'none', onUpdate() { const u = ob.t; gsap.set(fh, { x: x0 + u * 60, y: 134 - Math.sin(u * Math.PI) * 70, rotation: Math.cos(u * Math.PI) * -50 }); } }, t0).set(fh, { opacity: 0 }, t0 + 1.1).call(() => A('b-bubble'), null, t0 + 1.0); puffs(root, tl, t0 + 1.0, x0 + 60, 130, '#cfeeff', 6, 26, 16); puffs(root, tl, t0, x0, 130, '#cfeeff', 5, 20, 14); });
    return tl; }
};
// LANTERN / فانوس: the Ramadan lantern swings from its hook and its candle glows and flickers, sparkles
W.lantern = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><g id="lnAll">
  <path d="M115 -10V20" stroke="#8a6a2a" stroke-width="4"/><circle cx="115" cy="24" r="7" fill="none" stroke="#c8962a" stroke-width="4"/>
  <circle id="lnGl" cx="115" cy="110" r="72" fill="#ffd23f" opacity=".25"/>
  <path d="M96 40H134L142 56H88Z" fill="#c8962a" stroke="#7a5a0a" stroke-width="3.5" stroke-linejoin="round"/><rect x="104" y="30" width="22" height="12" rx="4" fill="#e8b84a" stroke="#7a5a0a" stroke-width="3"/>
  <path d="M88 56H142L150 150H80Z" fill="#fff2b8" stroke="#7a5a0a" stroke-width="3.5" stroke-linejoin="round"/><path d="M88 56L96 150M142 56L134 150M115 56V150" stroke="#c8962a" stroke-width="3"/>
  <g opacity=".7"><path d="M98 70H112V100H97Z" fill="#e84a3a"/><path d="M118 70H132V100H133Z" fill="#3a8ad8"/><path d="M97 108H112V140H96Z" fill="#3aa85a"/><path d="M118 108H133V140H134Z" fill="#e84a9a"/></g>
  <g id="lnFl"><path d="M115 134Q104 118 115 96Q126 118 115 134Z" fill="#ff9a2a"/><path d="M115 134Q109 122 115 108Q121 122 115 134Z" fill="#fff08a"/></g>
  <path d="M78 150H152L162 166H68Z" fill="#c8962a" stroke="#7a5a0a" stroke-width="3.5" stroke-linejoin="round"/><path d="M115 166V180" stroke="#8a6a2a" stroke-width="4"/><circle cx="115" cy="184" r="5" fill="#c8962a" stroke="#7a5a0a" stroke-width="2.5"/></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); const all = $('#lnAll'), gl = $('#lnGl'), fl = $('#lnFl'); gsap.set(all, { svgOrigin: '115 -10' }); gsap.set(fl, { svgOrigin: '115 134' });
    tl.call(() => A('c-sparkle'), null, .3).to(all, { rotation: 10, duration: .8, ease: 'sine.inOut' }, .2).to(all, { rotation: -10, duration: 1.2, repeat: 2, yoyo: true, ease: 'sine.inOut' }, 1).to(all, { rotation: 0, duration: .8, ease: 'sine.inOut' }, 3.4).to(gl, { opacity: .5, duration: .35, repeat: 11, yoyo: true }, .2).to(fl, { scaleY: 1.2, scaleX: .88, duration: .15, repeat: 27, yoyo: true }, .2);
    sparkles(root, tl, 1.0, 115, 110, 5, '#fff3a0', 56); sparkles(root, tl, 2.8, 115, 110, 5, '#ffd23f', 56); return tl; }
};
// DOVE / حمامة: the dove hovers, flapping its wings with an olive twig in its beak, then glides gently
W.dove = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><g id="dvAll">
  ${part('dvW2', 112, 92, '<path d="M112 92Q92 40 62 34Q74 66 90 104Z" fill="#e8eef6" stroke="#8a9ab4" stroke-width="3" stroke-linejoin="round"/>')}
  <path d="M56 116Q40 128 28 146Q56 142 76 128Z" fill="#fff" stroke="#8a9ab4" stroke-width="3" stroke-linejoin="round"/><ellipse cx="108" cy="114" rx="50" ry="26" fill="#fff" stroke="#8a9ab4" stroke-width="3.5"/><circle cx="154" cy="92" r="17" fill="#fff" stroke="#8a9ab4" stroke-width="3.5"/><path d="M169 90L184 94L169 99Z" fill="#f0a02a" stroke="#a8620a" stroke-width="2.5" stroke-linejoin="round"/><circle cx="158" cy="88" r="3" fill="#111"/>
  <path d="M184 96Q200 100 206 114" stroke="#6a8a2a" stroke-width="3.5" fill="none" stroke-linecap="round"/><g fill="#6fbf4a" stroke="#3b8a30" stroke-width="1.8"><ellipse cx="192" cy="100" rx="7" ry="3.5" transform="rotate(30 192 100)"/><ellipse cx="200" cy="108" rx="7" ry="3.5" transform="rotate(60 200 108)"/><ellipse cx="204" cy="98" rx="7" ry="3.5" transform="rotate(-20 204 98)"/></g>
  ${part('dvW1', 116, 98, '<path d="M116 98Q92 46 56 44Q70 78 94 112Q108 108 116 98Z" fill="#fff" stroke="#8a9ab4" stroke-width="3.5" stroke-linejoin="round"/><path d="M96 78Q82 60 66 56M102 92Q86 76 72 72" stroke="#c8d2de" stroke-width="2.5" fill="none"/>')}</g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['dvW1', 'dvW2']); const all = $('#dvAll'), w1 = $('#dvW1'), w2 = $('#dvW2');
    tl.call(() => A('b-wings'), null, .2).to(w1, { rotation: 40, duration: .22, repeat: 17, yoyo: true, ease: 'sine.inOut' }, .2).to(w2, { rotation: 34, duration: .22, repeat: 17, yoyo: true, ease: 'sine.inOut' }, .2).to(all, { y: -16, duration: .44, repeat: 9, yoyo: true, ease: 'sine.inOut' }, .2).to(all, { rotation: -4, duration: 1.2, repeat: 3, yoyo: true, ease: 'sine.inOut' }, .2);
    sparkles(root, tl, 3.4, 150, 90, 4, '#fff', 34); return tl; }
};
// JELLYFISH / قنديل البحر: the bell pulses, the tentacles wave, it drifts up and down with bubbles
W.jellyfish = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><rect x="-40" y="-20" width="310" height="240" fill="#2a6ab8"/><g opacity=".25" fill="#fff"><circle cx="30" cy="40" r="3"/><circle cx="200" cy="60" r="4"/><circle cx="190" cy="150" r="3"/><circle cx="40" cy="150" r="4"/></g>
  <g id="jfAll">${[0, 1, 2, 3, 4].map(i => part('jfT' + i, 82 + i * 16, 100, `<path d="M${82 + i * 16} 100Q${74 + i * 16} 124 ${82 + i * 16} 144T${82 + i * 16} 184" stroke="#ffb8e0" stroke-width="${i % 2 ? 5 : 7}" fill="none" stroke-linecap="round"/>`)).join('')}
  <g id="jfB"><path d="M54 104Q54 38 115 38Q176 38 176 104Q160 94 145 104Q130 94 115 104Q100 94 85 104Q70 94 54 104Z" fill="#ff9ad0" stroke="#c84a98" stroke-width="3.5" stroke-linejoin="round" fill-opacity=".92"/><path d="M76 78Q80 56 104 50" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".6"/><circle cx="100" cy="82" r="4.5" fill="#111"/><circle cx="130" cy="82" r="4.5" fill="#111"/><path d="M106 92Q115 100 124 92" stroke="#7a1a4a" stroke-width="3" fill="none" stroke-linecap="round"/></g></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, [0, 1, 2, 3, 4].map(i => 'jfT' + i)); const all = $('#jfAll'), b = $('#jfB'); gsap.set(b, { svgOrigin: '115 100' });
    tl.call(() => A('b-bubble'), null, .3).to(b, { scaleY: .82, scaleX: 1.08, duration: .5, repeat: 7, yoyo: true, ease: 'sine.inOut' }, .2).to(all, { y: -24, duration: .5, repeat: 7, yoyo: true, ease: 'sine.out' }, .2);
    [0, 1, 2, 3, 4].forEach(i => tl.to($('#jfT' + i), { rotation: i % 2 ? 10 : -10, duration: .5, repeat: 7, yoyo: true, ease: 'sine.inOut' }, .2 + i * .06)); bubbles(root, tl, 1.0, 115, 40, 4, '#cfeeff'); bubbles(root, tl, 2.6, 130, 40, 4, '#cfeeff'); return tl; }
};
// GUITAR / جيتار: the strings are strummed (they blur and vibrate), the body hums, music notes float out
W.guitar = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><g id="gtAll" transform="rotate(-35 115 110)"><rect x="104" y="-6" width="22" height="30" rx="5" fill="#5a3a1a" stroke="#2a1a0a" stroke-width="3"/><g fill="#e8d8a8" stroke="#8a6a2a" stroke-width="1.5"><circle cx="100" cy="2" r="3.5"/><circle cx="100" cy="14" r="3.5"/><circle cx="130" cy="2" r="3.5"/><circle cx="130" cy="14" r="3.5"/></g>
  <rect x="108" y="22" width="14" height="86" fill="#8a5a2a" stroke="#4a2a0a" stroke-width="3"/><g stroke="#c8b078" stroke-width="2"><path d="M108 38H122M108 54H122M108 70H122M108 86H122"/></g>
  <path d="M115 100C80 96 62 112 64 138C50 142 48 176 76 186C96 192 134 192 154 186C182 176 180 142 166 138C168 112 150 96 115 100Z" fill="#d8883a" stroke="#6a3a0a" stroke-width="3.5" stroke-linejoin="round"/><circle cx="115" cy="146" r="17" fill="#2a1a0a" stroke="#6a3a0a" stroke-width="3"/><rect x="96" y="170" width="38" height="8" rx="3" fill="#4a2a0a"/>
  <g id="gtSt" stroke="#f4f0e0" stroke-width="1.6">${[0, 1, 2, 3, 4, 5].map(i => `<path class="st" d="M${110 + i * 2.1} 24V174"/>`).join('')}</g></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); const all = $('#gtAll'), st = [...root.querySelectorAll('.st')]; gsap.set(all, { svgOrigin: '115 110' });
    [.3, 1.7].forEach(t => { tl.call(() => A('c-guitar'), null, t); st.forEach((s, i) => tl.to(s, { x: i % 2 ? 2 : -2, strokeWidth: 3, duration: .04, repeat: 23, yoyo: true }, t + i * .045).to(s, { strokeWidth: 1.6, x: 0, duration: .15 }, t + 1.2 + i * .02)); tl.to(all, { rotation: '+=3', duration: .08, repeat: 9, yoyo: true }, t); });
    ['♪', '♫', '♪', '♫'].forEach((n, i) => { const e = mk(root, 'text', { 'font-size': 26, fill: i % 2 ? '#e84a9a' : '#3a8ad8', opacity: 0, 'font-family': 'sans-serif' }); e.textContent = n; gsap.set(e, { x: 150 + i * 14, y: 110 }); const t = .5 + i * .45; tl.set(e, { opacity: 1 }, t).to(e, { y: '-=70', x: '+=' + (i % 2 ? 20 : -10), duration: 1.3, ease: 'sine.out' }, t).to(e, { opacity: 0, duration: .4 }, t + .9); }); return tl; }
};
// FAN / مروحة: the blades spin, the head turns slowly left and right, wind lines blow
W.fan = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible">${SHW(52)}
  <ellipse cx="115" cy="180" rx="46" ry="9" fill="#4a5a74" stroke="#2a3548" stroke-width="3.5"/><rect x="106" y="110" width="18" height="70" fill="#8a9ab4" stroke="#4a5a74" stroke-width="3.5"/>
  <g id="fnHd"><circle cx="115" cy="76" r="52" fill="#e8f0fa" fill-opacity=".5" stroke="#4a5a74" stroke-width="3.5"/><g stroke="#4a5a74" stroke-width="2" opacity=".6"><circle cx="115" cy="76" r="34" fill="none"/><circle cx="115" cy="76" r="18" fill="none"/><path d="M115 24V128M63 76H167M78 39L152 113M152 39L78 113"/></g>
  <g id="fnBl">${[0, 120, 240].map(a => `<path d="M115 76Q96 44 115 28Q134 44 115 76Z" fill="#5a9ae8" stroke="#2a5aa0" stroke-width="3" transform="rotate(${a} 115 76)"/>`).join('')}</g><circle cx="115" cy="76" r="9" fill="#c8d4e4" stroke="#4a5a74" stroke-width="3"/></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); const hd = $('#fnHd'), bl = $('#fnBl'); gsap.set(bl, { svgOrigin: '115 76' }); gsap.set(hd, { svgOrigin: '115 120' });
    tl.call(() => A('c-fan'), null, .2).to(bl, { rotation: 360 * 9, duration: 3.4, ease: 'power1.inOut' }, .2).to(hd, { skewX: 8, duration: 1.1, repeat: 3, yoyo: true, ease: 'sine.inOut' }, .3);
    for (let i = 0; i < 5; i++) { const l = mk(root, 'path', { d: 'M0 0H26', stroke: '#9ac4f0', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: 0 }); gsap.set(l, { x: 150, y: 52 + i * 14 }); tl.set(l, { opacity: .85 }, .8 + i * .4).to(l, { x: '+=70', duration: .8, ease: 'none' }, .8 + i * .4).to(l, { opacity: 0, duration: .25 }, 1.35 + i * .4); } return tl; }
};
return W;})());
