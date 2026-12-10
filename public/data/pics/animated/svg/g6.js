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
// FROG / ضفدع: croaks twice (throat bubble swells), then hops twice with a real crouch, jump and landing
W.frog = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><radialGradient id="frgG" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#8fe05a"/><stop offset="1" stop-color="#2f9e2a"/></radialGradient></defs>
  <ellipse id="frgSh" cx="115" cy="177" rx="62" ry="5" fill="#000" opacity=".14"/>
  <g id="frgAll">
  ${part('frgBL', 80, 128, '<ellipse cx="66" cy="136" rx="24" ry="30" fill="url(#frgG)" transform="rotate(20 66 136)"/><path d="M34 172Q40 162 58 168L80 172Q84 178 70 178L40 178Z" fill="#43b83a"/><circle cx="38" cy="176" r="4" fill="#43b83a"/><circle cx="50" cy="177" r="4" fill="#43b83a"/>')}
  ${part('frgBR', 150, 128, '<ellipse cx="164" cy="136" rx="24" ry="30" fill="url(#frgG)" transform="rotate(-20 164 136)"/><path d="M196 172Q190 162 172 168L150 172Q146 178 160 178L190 178Z" fill="#43b83a"/><circle cx="192" cy="176" r="4" fill="#43b83a"/><circle cx="180" cy="177" r="4" fill="#43b83a"/>')}
  <ellipse cx="115" cy="130" rx="46" ry="42" fill="url(#frgG)"/><ellipse cx="115" cy="146" rx="28" ry="26" fill="#e6f58a"/><ellipse cx="115" cy="104" rx="44" ry="30" fill="url(#frgG)"/>
  <circle cx="92" cy="118" r="5" fill="#2a8a24" opacity=".6"/><circle cx="140" cy="122" r="6" fill="#2a8a24" opacity=".6"/><circle cx="82" cy="138" r="4" fill="#2a8a24" opacity=".6"/><circle cx="150" cy="142" r="4" fill="#2a8a24" opacity=".6"/>
  <path d="M96 168Q92 176 100 177L108 177L106 168Z" fill="#43b83a"/><path d="M134 168Q138 176 130 177L122 177L124 168Z" fill="#43b83a"/>
  ${part('frgSc', 115, 114, '<ellipse cx="115" cy="122" rx="22" ry="15" fill="#f4f08a" stroke="#d9d45a" stroke-width="2"/>')}
  <path d="M84 110Q115 128 146 110" fill="none" stroke="#1f6a1c" stroke-width="3" stroke-linecap="round"/>
  <circle cx="93" cy="78" r="18" fill="url(#frgG)"/><circle cx="137" cy="78" r="18" fill="url(#frgG)"/><circle cx="93" cy="78" r="13.5" fill="#fff"/><circle cx="137" cy="78" r="13.5" fill="#fff"/><circle cx="95" cy="80" r="8" fill="#2a1a10"/><circle cx="135" cy="80" r="8" fill="#2a1a10"/><circle cx="97.5" cy="77" r="2.6" fill="#fff"/><circle cx="137.5" cy="77" r="2.6" fill="#fff"/>
  <circle cx="110" cy="100" r="1.6" fill="#1f6a1c"/><circle cx="120" cy="100" r="1.6" fill="#1f6a1c"/>
  </g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['frgBL', 'frgBR', 'frgSc']);
    const all = $('#frgAll'), sh = $('#frgSh'), sc = $('#frgSc'); gsap.set(all, { svgOrigin: '115 176' }); gsap.set(sc, { scale: 0 });
    [.3, .95].forEach(t => { tl.call(() => A('b-croak'), null, t).to(sc, { scale: 1, duration: .18, ease: 'power2.out' }, t).to(all, { scaleY: 1.03, duration: .18 }, t).to(sc, { scale: 0, duration: .3, ease: 'power1.in' }, t + .5).to(all, { scaleY: 1, duration: .25 }, t + .5); });
    const hop = (t, dx) => {
      tl.call(() => A('c-boing'), null, t + .17).to(all, { scaleY: .82, scaleX: 1.08, duration: .17, ease: 'power1.in' }, t)
        .to(all, { scaleY: 1.12, scaleX: .94, y: -48, x: '+=' + dx / 2, duration: .3, ease: 'power2.out' }, t + .17).to([$('#frgBL'), $('#frgBR')], { rotation: (i) => i ? -22 : 22, duration: .3 }, t + .17)
        .to(sh, { scaleX: .6, scaleY: .6, opacity: .06, x: '+=' + dx / 2, svgOrigin: '115 177', duration: .3, ease: 'power2.out' }, t + .17)
        .to(all, { y: 0, x: '+=' + dx / 2, scaleY: .88, scaleX: 1.06, duration: .27, ease: 'power2.in' }, t + .47).to([$('#frgBL'), $('#frgBR')], { rotation: 0, duration: .3 }, t + .47)
        .to(sh, { scaleX: 1, scaleY: 1, opacity: .14, x: '+=' + dx / 2, duration: .27, ease: 'power2.in' }, t + .47).call(() => A('thud'), null, t + .74)
        .to(all, { scaleY: 1, scaleX: 1, duration: .18, ease: 'back.out(2)' }, t + .74); };
    hop(1.75, 22); hop(2.85, 22);
    return tl; }
};
// =====================================================================================================================
// GRASS / عشب: the blades sway, a gust bends them all over (wind streaks), then they spring back; a ladybug strolls through
W.grass = {
  svg: () => { const B = [[56, 84, -6], [70, 112, -10], [84, 74, 4], [96, 126, -5], [110, 96, 8], [122, 138, 3], [136, 86, -8], [148, 118, 10], [162, 92, 6], [176, 70, -3]], cs = ['#4fbf45', '#2f9e3a', '#79d957'];
    return `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="grsG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fe068"/><stop offset="1" stop-color="#2f9e3a"/></linearGradient></defs>
  <ellipse cx="116" cy="178" rx="82" ry="6" fill="#000" opacity=".12"/><g id="grsAll">
  ${B.map(([x, h, d], i) => part('grsB' + i, x, 176, `<path d="M${x - 5} 177C${x - 5} ${176 - h * .5} ${x + d * .4} ${176 - h * .8} ${x + d} ${176 - h}C${x + 5 + d * .3} ${176 - h * .7} ${x + 5} ${176 - h * .4} ${x + 5} 177Z" fill="${i % 3 === 1 ? 'url(#grsG)' : cs[i % 3]}"/><path d="M${x} 176C${x} ${176 - h * .5} ${x + d * .5} ${176 - h * .8} ${x + d} ${176 - h}" fill="none" stroke="#1f7a2c" stroke-opacity=".45" stroke-width="1.6"/>`)).join('')}
  </g><ellipse cx="116" cy="178" rx="78" ry="5" fill="#2f8a35"/>
  <g id="grsLb"><ellipse cx="0" cy="0" rx="8" ry="6.5" fill="#e5352f" transform="translate(66 169)"/><path d="M66 163V175" stroke="#2a1a10" stroke-width="1.5"/><circle cx="62" cy="167" r="1.8" fill="#2a1a10"/><circle cx="70" cy="171" r="1.8" fill="#2a1a10"/><circle cx="74" cy="168" r="3" fill="#2a1a10"/></g>
  <g id="grsWd" opacity="0" fill="none" stroke="#a9d6e8" stroke-width="3" stroke-linecap="round"><path d="M20 60Q60 48 100 60T170 60"/><path d="M10 90Q60 76 110 90T190 88"/><path d="M30 118Q70 106 110 118T180 116"/></g></svg>`; },
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s), ids = [...Array(10)].map((_, i) => 'grsB' + i); pv(root, ids); const bl = ids.map(i => $('#' + i)), lb = $('#grsLb'), wd = $('#grsWd');
    tl.call(() => A('b-leaves'), null, .15); bl.forEach((b, i) => tl.to(b, { rotation: (i % 2 ? 5 : -5), duration: .4 + (i % 3) * .08, repeat: 1, yoyo: true, ease: 'sine.inOut' }, .15 + i * .04));
    tl.call(() => A('b-breeze'), null, 1.5).set(wd, { opacity: .85 }, 1.5).to(wd, { x: 70, opacity: 0, duration: 1.1, ease: 'power1.in' }, 1.5);
    bl.forEach((b, i) => tl.to(b, { rotation: 16 + (i % 3) * 3, duration: .5, ease: 'power2.out' }, 1.55 + i * .04).to(b, { rotation: 0, duration: .9, ease: 'elastic.out(1,.35)' }, 2.5 + i * .02));
    tl.to(lb, { x: 90, duration: 3.3, ease: 'none' }, .2).to(lb, { y: -2.5, duration: .22, repeat: 14, yoyo: true, ease: 'sine.inOut' }, .2);
    return tl; }
};
// =====================================================================================================================
// HAIR / شعر: a comb glides down the long lock, the waves smooth out and shine; sparkles of glossy hair
W.hair = (() => {
  const S = [[80, 112], [92, 128], [104, 140], [115, 150], [126, 140], [138, 128], [150, 112]], cols = ['#5a3418', '#6e4222', '#7d4c28', '#8c5a30', '#7d4c28', '#6e4222', '#5a3418'];
  const geo = o => S.map(([x0, L], i) => { let d = ''; for (let j = 0; j <= 20; j++) { const u = j / 20, y = 52 + u * L, k = y > o.comb ? 1 : .25, x = x0 + (115 - x0) * u * .12 + o.amp * k * u * Math.sin(u * 6 + o.ph + i * .55); d += (j ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); } return d; });
  return {
    svg: () => { const g = geo({ amp: 5, ph: 0, comb: 300 }); return `<svg viewBox="0 0 230 200" overflow="visible"><defs><radialGradient id="haiSk" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#ffd9bd"/><stop offset="1" stop-color="#e8a47c"/></radialGradient><radialGradient id="haiDm" cx=".4" cy=".25" r=".9"><stop offset="0" stop-color="#8c5a30"/><stop offset="1" stop-color="#4a2a12"/></radialGradient></defs><ellipse cx="115" cy="178" rx="50" ry="4" fill="#000" opacity=".1"/>
  <ellipse cx="66" cy="74" rx="8" ry="12" fill="url(#haiSk)"/><ellipse cx="164" cy="74" rx="8" ry="12" fill="url(#haiSk)"/><rect x="100" y="88" width="30" height="40" rx="8" fill="url(#haiSk)"/>
  ${S.map((s, i) => `<path id="haiS${i}" d="${g[i]}" fill="none" stroke="${cols[i]}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}
  ${S.map((s, i) => `<path id="haiH${i}" d="${g[i]}" fill="none" stroke="#c98a56" stroke-opacity=".5" stroke-width="3" stroke-linecap="round" transform="translate(-2 0)"/>`).join('')}
  <path d="M64 78C60 34 84 10 115 10C146 10 170 34 166 78C150 62 130 52 115 52C100 52 80 62 64 78Z" fill="url(#haiDm)"/><path d="M115 12Q111 30 108 44" stroke="#3a1f0c" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".7"/><path d="M82 30Q96 16 114 15" stroke="#e0a770" stroke-width="4" fill="none" stroke-linecap="round" opacity=".55"/><path d="M128 20Q144 26 152 40" stroke="#e0a770" stroke-width="3" fill="none" stroke-linecap="round" opacity=".35"/>
  <rect x="132" y="38" width="30" height="12" rx="6" fill="#ff7aa8" transform="rotate(-24 147 44)"/><circle cx="150" cy="40" r="6" fill="#ffd23f"/>
  <g id="haiCb" opacity="0" transform="translate(0 0)"><rect x="62" y="42" width="106" height="12" rx="5" fill="#9b5de5"/>${[...Array(14)].map((_, i) => `<rect x="${66 + i * 7.4}" y="52" width="4" height="16" rx="2" fill="#7b3fc4"/>`).join('')}<rect x="66" y="44" width="98" height="3" rx="1.5" fill="#fff" opacity=".4"/></g></svg>`; },
    build(root, A) {
      const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s), o = { amp: 9, ph: 0, comb: 50 }, cb = $('#haiCb');
      const draw = () => { const g = geo(o); S.forEach((s, i) => { $('#haiS' + i).setAttribute('d', g[i]); $('#haiH' + i).setAttribute('d', g[i]); }); cb.setAttribute('transform', `translate(0 ${o.comb - 50})`); };
      draw(); tl.eventCallback('onUpdate', draw);
      tl.to(o, { ph: 14, duration: 4, ease: 'none' }, 0).set(cb, { opacity: 1 }, .35).call(() => A('b-whoosh'), null, .4).to(o, { comb: 176, duration: 1.4, ease: 'sine.inOut' }, .4).to(o, { amp: 3, duration: 1.4, ease: 'power1.out' }, .4)
        .set(cb, { opacity: 0 }, 1.8).call(() => A('c-sparkle2'), null, 1.85);
      sparkles(root, tl, 1.85, 100, 90, 3, '#fff3a8', 22); sparkles(root, tl, 2.15, 132, 130, 3, '#fff3a8', 22);
      return tl; }
  };
})();
// =====================================================================================================================
// ICE / ثلج: shivers and glints, then slowly melts: drops fall and a puddle spreads, the cube shrinks a little
W.ice = (() => {
  const cube = id => `<g id="${id}" transform="translate(0 0)"><g transform="scale(.78)"><path d="M-16 -10H12V18H-16Z" fill="url(#icgF)" stroke="#8ec9ea" stroke-width="2.4" stroke-linejoin="round"/><path d="M-16 -10L-10 -17H18L12 -10Z" fill="url(#icgT)" stroke="#8ec9ea" stroke-width="2.4" stroke-linejoin="round"/><path d="M12 -10L18 -17V11L12 18Z" fill="url(#icgS)" stroke="#8ec9ea" stroke-width="2.4" stroke-linejoin="round"/><path d="M-11 -4L-3 -4M-11 3L-11 12M2 -3L8 -9" stroke="#fff" stroke-width="2.8" stroke-linecap="round" opacity=".85"/><circle cx="2" cy="8" r="2.4" fill="#fff" opacity=".6"/><path id="${id}G" d="M-30 -20L-20 -20L-6 30L-16 30Z" fill="#fff" opacity="0"/></g></g>`;
  return {
    // still = ONE big ice cube (as before); when the motion starts it is replaced by an empty glass and two small cubes fall in
    svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="icgF" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f2fbff"/><stop offset="1" stop-color="#a9d9f2"/></linearGradient><linearGradient id="icgT" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d4effc"/></linearGradient><linearGradient id="icgS" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8ec9ea"/><stop offset="1" stop-color="#5ba4d4"/></linearGradient></defs>
  <ellipse cx="116" cy="176" rx="64" ry="5" fill="#000" opacity=".12"/>
  <g id="icgBig"><path d="M64 88H148V170H64Z" fill="url(#icgF)" stroke="#8ec9ea" stroke-width="2.5" stroke-linejoin="round"/><path d="M64 88L84 66H168L148 88Z" fill="url(#icgT)" stroke="#8ec9ea" stroke-width="2.5" stroke-linejoin="round"/><path d="M148 88L168 66V148L148 170Z" fill="url(#icgS)" stroke="#8ec9ea" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M74 98L92 98M72 110L72 150M96 126L124 98M104 152L134 120" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".85"/><circle cx="118" cy="140" r="4" fill="#fff" opacity=".6"/><circle cx="100" cy="112" r="2.5" fill="#fff" opacity=".7"/><circle cx="128" cy="116" r="3" fill="#fff" opacity=".5"/><path d="M110 106L122 118L116 132" fill="none" stroke="#8ec9ea" stroke-width="1.8" opacity=".7"/></g>
  <g id="icgGl" opacity="0"><ellipse cx="115" cy="46" rx="50" ry="9" fill="#e6f5fc" fill-opacity=".45" stroke="#b9d9ea" stroke-width="2.5"/>
  <g id="icgA" transform="translate(96 154) rotate(-6)">${cube('icgC1')}</g><g id="icgB" transform="translate(130 154) rotate(7)">${cube('icgC2')}</g>
  <path d="M65 46L80 168Q115 180 150 168L165 46Q115 58 65 46Z" fill="#eaf7fd" fill-opacity=".28" stroke="#b9d9ea" stroke-width="3" stroke-linejoin="round"/><ellipse cx="115" cy="46" rx="50" ry="9" fill="none" stroke="#c9e4f1" stroke-width="3"/><path d="M76 62L84 150" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/><path d="M92 66L96 90" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".5"/><path d="M80 168Q115 180 150 168" fill="none" stroke="#9ccbe0" stroke-width="4" stroke-linecap="round"/></g></svg>`,
    build(root, A) {
      const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s), a = $('#icgA'), b = $('#icgB'), g1 = $('#icgC1G'), g2 = $('#icgC2G');
      tl.set($('#icgBig'), { opacity: 0 }, 0).set($('#icgGl'), { opacity: 1 }, 0);
      gsap.set(a, { x: 96, y: -40, rotation: 20 }); gsap.set(b, { x: 130, y: -40, rotation: -18 });
      tl.set(a, { opacity: 0 }, 0).set(b, { opacity: 0 }, 0);
      const seat = (el, rot, t) => {   // falls, hits the glass bottom (clink), rebounds a little (second clink), settles
        tl.set(el, { opacity: 1 }, t).to(el, { y: 154, rotation: rot, duration: .5, ease: 'power2.in' }, t).call(() => A('de-clink'), null, t + .48)
          .to(el, { y: 140, rotation: rot * .4, duration: .16, ease: 'power2.out' }, t + .5).to(el, { y: 154, rotation: rot, duration: .16, ease: 'power2.in' }, t + .66).call(() => A('click'), null, t + .8); };
      seat(a, -6, .25); seat(b, 7, 1.15);
      tl.to(a, { x: 95, duration: .06, repeat: 5, yoyo: true }, 1.65).to(b, { x: 131, duration: .06, repeat: 5, yoyo: true }, 2.0)
        .call(() => A('c-sparkle'), null, 2.5).set(g1, { opacity: .75 }, 2.5).to(g1, { x: 40, duration: .6, ease: 'power1.inOut' }, 2.5).set(g1, { opacity: 0 }, 3.1).set(g2, { opacity: .75 }, 2.75).to(g2, { x: 40, duration: .6, ease: 'power1.inOut' }, 2.75).set(g2, { opacity: 0 }, 3.35);
      sparkles(root, tl, 2.55, 96, 134, 3, '#ffffff', 16); sparkles(root, tl, 2.8, 130, 132, 3, '#bfe9ff', 16);
      return tl; }
  };
})();
// =====================================================================================================================
// MEAT / لحم: steam rises from the steak, the knife saws through, a slice slides off, yum hearts
W.meat = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="mttG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b5532b"/><stop offset="1" stop-color="#6e2a14"/></linearGradient><linearGradient id="mttK" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f7fa"/><stop offset="1" stop-color="#aab6c3"/></linearGradient></defs>
  <ellipse cx="112" cy="178" rx="94" ry="5" fill="#000" opacity=".12"/><ellipse cx="112" cy="164" rx="92" ry="20" fill="#fff" stroke="#dfe6ee" stroke-width="3"/><ellipse cx="112" cy="162" rx="70" ry="13" fill="#eef3f8"/>
  <path d="M45 144C46 104 98 88 148 94C157 110 160 130 156 152C120 162 80 162 45 144Z" fill="url(#mttG)"/><path d="M48 138C60 112 100 100 148 100" fill="none" stroke="#f3d9c4" stroke-width="5" stroke-linecap="round" opacity=".9"/><path d="M70 136L96 118M92 146L122 124M120 150L146 128" stroke="#4a1a0c" stroke-width="4" stroke-linecap="round" opacity=".55"/>
  ${part('mttSl', 170, 122, '<path d="M148 94C185 100 197 127 182 146C176 150 166 152 156 152C160 130 157 110 148 94Z" fill="url(#mttG)"/><path d="M150 100C176 106 188 124 180 140" fill="none" stroke="#f3d9c4" stroke-width="4" stroke-linecap="round" opacity=".85"/><path d="M162 126L176 134" stroke="#4a1a0c" stroke-width="3.5" stroke-linecap="round" opacity=".5"/>')}
  <g id="mttKw" opacity="0">${part('mttKn', 150, 60, '<rect x="143" y="-8" width="14" height="40" rx="6" fill="#7a4a24"/><rect x="146" y="-4" width="3" height="30" rx="1.5" fill="#a8693a"/><rect x="141" y="30" width="18" height="6" rx="2" fill="#8795a5"/><path d="M143 36H157V106L143 94Z" fill="url(#mttK)" stroke="#8795a5" stroke-width="2" stroke-linejoin="round"/><path d="M155 40V100" stroke="#fff" stroke-width="2" opacity=".7"/>')}</g>
  <g id="mttSt" fill="none" stroke="#aab6c3" stroke-width="4" stroke-linecap="round" opacity="0"><path d="M80 80Q72 66 80 52T80 26"/><path d="M112 76Q104 62 112 48T112 22"/><path d="M140 80Q132 66 140 52T140 26"/></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['mttKn', 'mttSl']); const kn = $('#mttKn'), sl = $('#mttSl'), st = $('#mttSt'), kx = gsap.getProperty(kn, 'x'), ky = gsap.getProperty(kn, 'y'), sx = gsap.getProperty(sl, 'x'), sy = gsap.getProperty(sl, 'y');
    gsap.set(kn, { x: kx + 34, y: ky - 56, rotation: 14 }); gsap.set($('#mttKw'), { opacity: 1 });
    tl.call(() => A('b-hiss'), null, .1).set(st, { opacity: .75 }, .1).to(st, { y: -12, duration: 1.2, repeat: 1, ease: 'sine.out' }, .1).to(st, { opacity: 0, duration: .5 }, 2.0)
      .to(kn, { x: kx, y: ky - 18, rotation: 0, duration: .5, ease: 'power2.out' }, .5);
    [.95, 1.4, 1.85].forEach(t => tl.call(() => A('s-slice'), null, t).to(kn, { x: kx - 4, y: ky + 22, duration: .2, ease: 'power1.in' }, t).to(kn, { x: kx + 4, y: ky + 8, duration: .22 }, t + .2));
    tl.to(kn, { y: ky - 60, x: kx + 30, rotation: 14, duration: .4 }, 2.3).to(sl, { x: sx + 22, y: sy + 3, rotation: 14, duration: .45, ease: 'back.out(2)' }, 2.3);
    hearts(root, tl, 2.7, 112, 70, 3); tl.call(() => A('de-yum'), null, 2.7);
    return tl; }
};
// =====================================================================================================================
// MOTHER / أمّ: the REAL picture cut into layers (base, head, baby head): she rocks the baby, leans in and kisses, hearts float, the baby giggles
W.mother = (() => {
  const S = .355, X0 = 53.5, Y0 = 5, ast = n => (window.ANIM_DATA && window.ANIM_DATA[n]) || ('data/pics/animated/' + n), im = (n, bx, by, bw, bh) => `<image href="${ast('g-mother/' + n + '.png')}" x="${(X0 + bx * S).toFixed(2)}" y="${(Y0 + by * S).toFixed(2)}" width="${(bw * S).toFixed(2)}" height="${(bh * S).toFixed(2)}"/>`;
  const hx = X0 + 120 * S, hy = Y0 + 268 * S, bx = X0 + 262 * S, by = Y0 + 342 * S;
  return {
    svg: () => { ['base', 'head', 'baby'].forEach(n => { try { new Image().src = ast('g-mother/' + n + '.png'); } catch (e) {} });
      return `<svg viewBox="0 0 230 200" overflow="visible"><ellipse cx="115" cy="176" rx="54" ry="5" fill="#000" opacity=".1"/><g id="momAll">${im('base', 0, 0, 347, 480)}${part('momBb', bx, by, im('baby', 203, 227, 144, 127))}${part('momHd', hx, hy, im('head', 0, 0, 209, 267))}</g></svg>`; },
    build(root, A) {
      const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['momHd', 'momBb']); const all = $('#momAll'), hd = $('#momHd'), bb = $('#momBb'), hX = gsap.getProperty(hd, 'x'), hY = gsap.getProperty(hd, 'y'), bY = gsap.getProperty(bb, 'y');
      gsap.set(all, { svgOrigin: '115 176' });
      tl.call(() => A('de-lullaby'), null, .1).to(all, { rotation: 2, duration: .7, repeat: 3, yoyo: true, ease: 'sine.inOut' }, .1)
        .to(hd, { rotation: 11, x: hX + 11, y: hY + 5, duration: .55, ease: 'power2.inOut' }, 1.5).call(() => A('c-kiss'), null, 2.05).to(hd, { rotation: 0, x: hX, y: hY, duration: .5, ease: 'power2.inOut' }, 2.5);
      hearts(root, tl, 2.05, 150, 70, 3); hearts(root, tl, 2.35, 140, 66, 2);
      tl.call(() => A('b-giggle'), null, 2.7).to(bb, { rotation: 5, y: bY - 3, duration: .14, repeat: 7, yoyo: true, ease: 'sine.inOut' }, 2.7);
      return tl; }
  };
})();
// =====================================================================================================================
// MOUTH / فم: talks (the lower lip opens and closes), smiles, then puckers a kiss and a heart flies out
W.mouth = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="mthR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff4f67"/><stop offset="1" stop-color="#d11f45"/></linearGradient></defs>
  <g id="mthAll">
  <path d="M50 100C58 144 172 144 180 100Z" fill="#6e0f18"/>
  ${part('mthL', 115, 100, '<ellipse cx="115" cy="130" rx="28" ry="9" fill="#ff8a9a"/><path d="M46 100C76 110 154 110 184 100C174 134 130 150 115 150C100 150 56 134 46 100Z" fill="url(#mthR)"/><path d="M80 126Q115 142 150 126" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="5" stroke-linecap="round"/>')}
  <path d="M62 101H168C162 116 72 116 62 101Z" fill="#fff"/>
  <path d="M42 100C56 72 92 64 115 80C138 64 174 72 188 100C160 110 70 110 42 100Z" fill="url(#mthR)"/><path d="M62 90Q82 78 104 84" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="5" stroke-linecap="round"/>
  </g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['mthL']); const lp = $('#mthL'), all = $('#mthAll'), ly = gsap.getProperty(lp, 'y'); gsap.set(all, { svgOrigin: '115 104' });
    [.2, .75, 1.3].forEach(t => tl.call(() => A('de-yum'), null, t).to(lp, { y: ly + 20, duration: .2, ease: 'power2.out' }, t).to(lp, { y: ly, duration: .2, ease: 'power2.in' }, t + .25));
    tl.to(all, { scaleX: 1.08, duration: .2 }, 1.9).to(all, { scaleX: .55, scaleY: 1.12, duration: .25, ease: 'power2.inOut' }, 2.2).call(() => A('c-kiss'), null, 2.5);
    hearts(root, tl, 2.5, 150, 80, 3); tl.to(all, { scaleX: 1, scaleY: 1, duration: .3 }, 3.3);
    return tl; }
};
// =====================================================================================================================
// NECKLACE / عِقْد - سلسلة: swings like a pendulum from its hook, the ruby glints and sparkles
W.necklace = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="nklG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe27a"/><stop offset=".5" stop-color="#f5b82a"/><stop offset="1" stop-color="#c88a10"/></linearGradient><radialGradient id="nklR" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ff9ab0"/><stop offset="1" stop-color="#c8102e"/></radialGradient></defs>
  <circle cx="115" cy="14" r="6" fill="#9aa4b0"/><circle cx="113.5" cy="12.5" r="2" fill="#fff" opacity=".7"/>
  <g id="nklAll">
  <path d="M112 16C58 32 40 84 72 112C90 130 108 132 115 132C122 132 140 130 158 112C190 84 172 32 118 16" fill="none" stroke="url(#nklG)" stroke-width="13" stroke-linecap="round"/><path d="M112 16C58 32 40 84 72 112C90 130 108 132 115 132C122 132 140 130 158 112C190 84 172 32 118 16" fill="none" stroke="#a8700a" stroke-width="13" stroke-dasharray="2 8" opacity=".35"/>
  ${[[58, 56], [64, 86], [82, 112], [148, 112], [166, 86], [172, 56]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6.5" fill="url(#nklG)" stroke="#c88a10" stroke-width="1.5"/>`).join('')}
  ${part('nklRb', 115, 150, '<path d="M115 128L100 150Q115 182 130 150Z" fill="url(#nklG)" stroke="#c88a10" stroke-width="2"/><path d="M115 138L106 152Q115 172 124 152Z" fill="url(#nklR)"/><path d="M110 148Q113 142 117 143" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".85"/>')}
  </g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['nklRb']); const all = $('#nklAll'), rb = $('#nklRb'); gsap.set(all, { svgOrigin: '115 14' });
    tl.to(all, { rotation: 9, duration: .5, ease: 'sine.out' }, .2).to(all, { rotation: -8, duration: .8, ease: 'sine.inOut' }, .7).to(all, { rotation: 5, duration: .7, ease: 'sine.inOut' }, 1.5).to(all, { rotation: -3, duration: .6, ease: 'sine.inOut' }, 2.2).to(all, { rotation: 0, duration: .5, ease: 'sine.out' }, 2.8)
      .call(() => A('de-glitter'), null, .25).to(rb, { scale: 1.18, duration: .2, repeat: 3, yoyo: true }, 1.2).call(() => A('c-sparkle2'), null, 1.2);
    sparkles(root, tl, 1.2, 115, 160, 5, '#ffffff', 26); sparkles(root, tl, 2.1, 78, 96, 3, '#ffd23f', 18); sparkles(root, tl, 2.3, 152, 96, 3, '#ffd23f', 18);
    return tl; }
};
// =====================================================================================================================
// OCTOPUS / أخطبوط: waves its arms, blinks, bobs happily and blows a few bubbles
W.octopus = (() => {
  const T = [...Array(8)].map((_, i) => { const bx = 66 + i * 14, sg = i % 2 ? 1 : -1, o = (i - 3.5) * 8; return [bx, 108, bx + o * .5 + sg * 16, 128, bx + o * 1.1 - sg * 14, 150, bx + o * 1.5 + sg * 12, 170]; });
  const q = (p, t) => { const a = 1 - t, A = a * a * a, B = 3 * a * a * t, C = 3 * a * t * t, D = t * t * t; return [A * p[0] + B * p[2] + C * p[4] + D * p[6], A * p[1] + B * p[3] + C * p[5] + D * p[7]]; };
  return {
    svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><radialGradient id="octG" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#ffc37a"/><stop offset="1" stop-color="#f27d1f"/></radialGradient></defs>
  <ellipse id="octSh" cx="115" cy="178" rx="64" ry="5" fill="#000" opacity=".12"/><g id="octAll">
  ${T.map((p, i) => part('octT' + i, p[0], 108, `<path d="M${p[0]} ${p[1]}C${p[2]} ${p[3]} ${p[4]} ${p[5]} ${p[6]} ${p[7]}" fill="none" stroke="#f27d1f" stroke-width="14" stroke-linecap="round"/><path d="M${p[0]} ${p[1]}C${p[2]} ${p[3]} ${p[4]} ${p[5]} ${p[6]} ${p[7]}" fill="none" stroke="#ffb35c" stroke-width="5" stroke-linecap="round" transform="translate(-2 0)"/>` + [.35, .6, .85].map(t => { const [x, y] = q(p, t); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.3" fill="#ffe1b8" stroke="#d9690f" stroke-width="1"/>`; }).join(''))).join('')}
  <ellipse cx="115" cy="84" rx="48" ry="44" fill="url(#octG)"/><ellipse cx="96" cy="58" rx="14" ry="8" fill="#fff" opacity=".35" transform="rotate(-30 96 58)"/>
  <g id="octEy"><circle cx="97" cy="84" r="13" fill="#fff"/><circle cx="133" cy="84" r="13" fill="#fff"/><circle cx="99" cy="86" r="7.5" fill="#2a1a10"/><circle cx="131" cy="86" r="7.5" fill="#2a1a10"/><circle cx="101.5" cy="83" r="2.6" fill="#fff"/><circle cx="133.5" cy="83" r="2.6" fill="#fff"/></g>
  <ellipse cx="80" cy="100" rx="8" ry="5" fill="#ff7a8a" opacity=".6"/><ellipse cx="150" cy="100" rx="8" ry="5" fill="#ff7a8a" opacity=".6"/><path d="M104 104Q115 118 126 104" fill="#7a2a14" stroke="#7a2a14" stroke-width="2" stroke-linejoin="round"/></g></svg>`,
    build(root, A) {
      const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s), ids = T.map((_, i) => 'octT' + i); pv(root, ids); const ts = ids.map(i => $('#' + i)), all = $('#octAll'), ey = $('#octEy'), sh = $('#octSh'); gsap.set(ey, { svgOrigin: '115 85' });
      ts.forEach((t, i) => tl.to(t, { rotation: (i % 2 ? 10 : -10), duration: .35, repeat: 7, yoyo: true, ease: 'sine.inOut' }, .1 + i * .03));
      tl.to(all, { y: -8, duration: .5, repeat: 5, yoyo: true, ease: 'sine.inOut' }, .1).to(sh, { scaleX: .9, duration: .5, repeat: 5, yoyo: true, svgOrigin: '115 178' }, .1)
        .to(ey, { scaleY: .1, duration: .08, repeat: 1, yoyo: true }, .9).to(ey, { scaleY: .1, duration: .08, repeat: 1, yoyo: true }, 2.4)
        .to([ts[0], ts[1]], { rotation: -34, duration: .22, repeat: 5, yoyo: true, ease: 'sine.inOut' }, 1.2);
      tl.call(() => A('b-bubble'), null, 1.0); bubbles(root, tl, 1.0, 115, 40, 4); tl.call(() => A('b-bubble'), null, 2.1); bubbles(root, tl, 2.1, 120, 40, 4);
      return tl; }
  };
})();
// =====================================================================================================================
// POLICE / شرطي: blows his whistle (sound waves), then raises his palm in a stop sign
W.police = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><radialGradient id="polS" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#ffd9bd"/><stop offset="1" stop-color="#e8a47c"/></radialGradient></defs>
  <ellipse cx="115" cy="177" rx="54" ry="5" fill="#000" opacity=".13"/><g id="polAll">
  <rect x="94" y="128" width="18" height="44" rx="4" fill="#1f2f52"/><rect x="118" y="128" width="18" height="44" rx="4" fill="#1f2f52"/><ellipse cx="103" cy="173" rx="15" ry="6" fill="#16161a"/><ellipse cx="127" cy="173" rx="15" ry="6" fill="#16161a"/>
  <path d="M80 134L80 98C80 84 92 78 115 78C138 78 150 84 150 98L150 134Z" fill="#4b8fd9"/><rect x="80" y="124" width="70" height="10" fill="#1a1a1a"/><rect x="107" y="124" width="16" height="10" rx="2" fill="#f5b82a"/><path d="M105 80L115 98L125 80Z" fill="#e9f2fb"/><path d="M112 88L115 120L118 88Z" fill="#1a2a4a"/><circle cx="92" cy="96" r="4" fill="#f5b82a"/><rect x="132" y="94" width="12" height="9" rx="2" fill="#3a78c4"/>
  <path d="M84 92L72 124" stroke="#4b8fd9" stroke-width="14" stroke-linecap="round"/><circle cx="71" cy="127" r="7.5" fill="url(#polS)"/>
  ${part('polUa', 146, 92, '<path d="M146 92L160 120" stroke="#4b8fd9" stroke-width="14" stroke-linecap="round"/>' + part('polFa', 160, 120, '<path d="M160 120L152 138" stroke="#4b8fd9" stroke-width="13" stroke-linecap="round"/><circle cx="151" cy="141" r="7.5" fill="url(#polS)"/><circle cx="153" cy="148" r="5" fill="#d9d9de" stroke="#8a8a96" stroke-width="1.5"/>'))}
  <g id="polHd"><circle cx="115" cy="54" r="24" fill="url(#polS)"/><ellipse cx="104" cy="56" rx="11" ry="8" fill="#1a1a1a"/><ellipse cx="126" cy="56" rx="11" ry="8" fill="#1a1a1a"/><path d="M114 55H116" stroke="#1a1a1a" stroke-width="3"/><path d="M97 53Q101 51 106 52M119 53Q123 51 128 52" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".5"/><path d="M98 66Q115 62 132 66Q125 76 115 70Q105 76 98 66Z" fill="#2a1a10"/><path d="M106 78Q115 83 124 78" fill="none" stroke="#b5654a" stroke-width="2.5" stroke-linecap="round"/>
  <path d="M86 40C86 22 98 16 115 16C132 16 144 22 144 40Z" fill="#1f2f52"/><rect x="82" y="38" width="66" height="9" rx="4" fill="#16161a"/><path d="M108 24L115 18L122 24L120 34H110Z" fill="#f5b82a"/></g></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['polUa', 'polFa']); const ua = $('#polUa'), fa = $('#polFa'), hd = $('#polHd'); gsap.set(hd, { svgOrigin: '115 78' });
    tl.to(ua, { rotation: -133, duration: .4, ease: 'power2.out' }, .2).to(fa, { rotation: 175, duration: .4, ease: 'power2.out' }, .2);
    [.75, 1.45].forEach(t => { tl.call(() => A('b-police'), null, t).to(hd, { rotation: -4, y: -1, duration: .1, repeat: 3, yoyo: true }, t); waves(root, tl, t, 142, 72, 1, '#7f8da3', 1); });
    tl.to(ua, { rotation: -150, duration: .4, ease: 'power2.inOut' }, 2.3).to(fa, { rotation: 8, duration: .4, ease: 'power2.inOut' }, 2.3).to(hd, { rotation: 0, duration: .2 }, 2.2)
      .call(() => A('b-car'), null, 2.6).call(() => A('b-carhorn'), null, 3.1).to(ua, { rotation: -156, duration: .15, repeat: 3, yoyo: true }, 2.7).to(ua, { rotation: 0, duration: .45 }, 3.4).to(fa, { rotation: 0, duration: .45 }, 3.4);
    return tl; }
};
// =====================================================================================================================
// PYRAMID / هرم: built layer by layer from the bottom (each layer drops in with a thud), then the tip shines
W.pyramid = (() => {
  const apex = [115, 34], baseY = 176, hwAt = y => (y - apex[1]) * 82 / 142, N = 6, ys = [...Array(N + 1)].map((_, k) => apex[1] + k * (baseY - apex[1]) / N);
  return {
    svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="pyrL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd58a"/><stop offset="1" stop-color="#f0a844"/></linearGradient><linearGradient id="pyrR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6a04c"/><stop offset="1" stop-color="#c07a28"/></linearGradient></defs>
  <ellipse cx="115" cy="177" rx="96" ry="6" fill="#000" opacity=".12"/>
  ${ys.slice(0, N).map((yt, k) => { const yb = ys[k + 1], ht = hwAt(yt), hb = hwAt(yb), j = k % 2 ? 14 : 5;
    return part('pyrB' + k, 115, yb, `<path d="M${115 - ht} ${yt}H115V${yb}H${115 - hb}Z" fill="${k === 0 ? '#ffe9b8' : 'url(#pyrL)'}"/><path d="M${115 + ht} ${yt}H115V${yb}H${115 + hb}Z" fill="${k === 0 ? '#f6c98a' : 'url(#pyrR)'}"/><path d="M${115 - ht} ${yt}H${115 + ht}M${115 - hb} ${yb}H${115 + hb}" stroke="#b9772a" stroke-opacity=".5" stroke-width="2"/><path d="M${115 - hb * .6 + j} ${yt + 4}V${yb - 3}M${115 - hb * .2 + j} ${yt + 4}V${yb - 3}M${115 + hb * .35 - j} ${yt + 4}V${yb - 3}M${115 + hb * .7 - j} ${yt + 4}V${yb - 3}" stroke="#b9772a" stroke-opacity=".3" stroke-width="1.6" transform="scale(1)"/>`); }).join('')}
  </svg>`,
    build(root, A) {
      const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); const ids = [...Array(N)].map((_, k) => 'pyrB' + k); pv(root, ids); const bs = ids.map(i => $('#' + i)), y0 = bs.map(b => gsap.getProperty(b, 'y'));
      bs.forEach((b, i) => gsap.set(b, { y: y0[i] - 70, opacity: 0 }));
      for (let k = N - 1; k >= 0; k--) { const t = .2 + (N - 1 - k) * .42, i = k; tl.set(bs[i], { opacity: 1 }, t).to(bs[i], { y: y0[i], duration: .3, ease: 'power2.in' }, t).call(() => A('thud'), null, t + .28).to(bs[i], { scaleY: .94, duration: .06, yoyo: true, repeat: 1 }, t + .3); }
      tl.call(() => A('c-sparkle2'), null, 2.85); sparkles(root, tl, 2.85, 115, 44, 5, '#fff3a8', 20); sparkles(root, tl, 3.2, 128, 70, 3, '#ffffff', 16);
      return tl; }
  };
})();
// =====================================================================================================================
// ROPE / حبل: a coiled rope; its loose end wriggles like a wave, then a strong flick travels along it
W.rope = (() => {
  const LX = 62, RX = 168, HY = 118, Y0 = o => 82 + 108 * Math.cos(o.th), path = o => `M${LX} ${HY}C${LX - 14} ${Y0(o)} ${RX + 14} ${Y0(o)} ${RX} ${HY}`;
  return {
    svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="ropG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8bd72"/><stop offset="1" stop-color="#b3813a"/></linearGradient><linearGradient id="ropH" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e5483c"/><stop offset=".5" stop-color="#ff7a5c"/><stop offset="1" stop-color="#c0352c"/></linearGradient></defs>
  <rect x="50" y="8" width="130" height="2" opacity=".001"/><ellipse cx="115" cy="178" rx="70" ry="5" fill="#000" opacity=".12"/>
  <path id="ropT" d="${path({ th: Math.PI })}" fill="none" stroke="#7a4f1a" stroke-width="9" stroke-linecap="round"/><path id="ropT1" d="${path({ th: Math.PI })}" fill="none" stroke="url(#ropG)" stroke-width="7" stroke-linecap="round"/><path id="ropT2" d="${path({ th: Math.PI })}" fill="none" stroke="#7a4f1a" stroke-width="7" stroke-dasharray="2.5 4.5" opacity=".5"/>
  <rect x="${LX - 8}" y="${HY - 28}" width="16" height="44" rx="8" fill="url(#ropH)" stroke="#8c2a22" stroke-width="2"/><rect x="${RX - 8}" y="${HY - 28}" width="16" height="44" rx="8" fill="url(#ropH)" stroke="#8c2a22" stroke-width="2"/>
  <rect x="${LX - 8}" y="${HY - 12}" width="16" height="5" fill="#ffd23f" opacity=".8"/><rect x="${RX - 8}" y="${HY - 12}" width="16" height="5" fill="#ffd23f" opacity=".8"/>
  <circle cx="${LX}" cy="${HY + 18}" r="9" fill="#ffd9bd" stroke="#e8a47c" stroke-width="2"/><circle cx="${RX}" cy="${HY + 18}" r="9" fill="#ffd9bd" stroke="#e8a47c" stroke-width="2"/></svg>`,
    build(root, A) {
      const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s), o = { th: Math.PI }, ps = ['#ropT', '#ropT1', '#ropT2'].map($);
      const draw = () => { const d = path(o); ps.forEach(p => p.setAttribute('d', d)); }; draw(); tl.eventCallback('onUpdate', draw);
      tl.to(o, { th: 7 * Math.PI, duration: 3.6, ease: 'none' }, 0).to(o, { th: 8 * Math.PI, duration: .5, ease: 'power2.in' }, 3.6);
      [1.2, 2.4].forEach(t => tl.call(() => A('b-whoosh'), null, t - .15));
      [.6, 1.8, 3.0].forEach(t => tl.call(() => A('thud'), null, t)); tl.call(() => A('thud'), null, 4.05);
      return tl; }
  };
})();
// =====================================================================================================================
// SCISSORS / مقص: snips and moves forward, cutting a slit through a paper card, little paper bits fall
W.scissors = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="sciG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f7fa"/><stop offset="1" stop-color="#aab6c3"/></linearGradient></defs>
  ${[0, 1, 2, 3, 4].map(k => part('sciPt' + k, 176 + k * 11, 100, `<rect x="${170 + k * 11}" y="46" width="11.4" height="54" fill="#fff8e6" stroke="#e6d2a0" stroke-width="1.5"/>`)).join('')}
  ${[0, 1, 2, 3, 4].map(k => part('sciPb' + k, 176 + k * 11, 100, `<rect x="${170 + k * 11}" y="100" width="11.4" height="54" fill="#fff8e6" stroke="#e6d2a0" stroke-width="1.5"/>`)).join('')}
  <path d="M176 70H214M176 128H214" stroke="#ff9db4" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 7" opacity=".8"/>
  <g id="sciAll">
  ${part('sciA', 70, 100, '<path d="M60 97L160 101L60 106Z" fill="url(#sciG)" stroke="#8795a5" stroke-width="1.5" stroke-linejoin="round"/><path d="M60 100L62 108L26 112" fill="none" stroke="#9b5de5" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="22" cy="114" rx="18" ry="14" fill="none" stroke="#9b5de5" stroke-width="9"/>')}
  ${part('sciB', 70, 100, '<path d="M60 103L160 99L60 94Z" fill="url(#sciG)" stroke="#8795a5" stroke-width="1.5" stroke-linejoin="round"/><path d="M60 100L62 92L26 88" fill="none" stroke="#7b3fc4" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="22" cy="86" rx="18" ry="14" fill="none" stroke="#7b3fc4" stroke-width="9"/>')}
  <circle cx="70" cy="100" r="5" fill="#e5e9ee" stroke="#8795a5" stroke-width="2"/><circle cx="70" cy="100" r="1.6" fill="#8795a5"/></g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); const pids = ['sciA', 'sciB', ...[0, 1, 2, 3, 4].flatMap(k => ['sciPt' + k, 'sciPb' + k])]; pv(root, ['sciA', 'sciB']);
    const a = $('#sciA'), b = $('#sciB'), all = $('#sciAll'), pt = [0, 1, 2, 3, 4].map(k => $('#sciPt' + k)), pb = [0, 1, 2, 3, 4].map(k => $('#sciPb' + k));
    gsap.set(a, { rotation: 16 }); gsap.set(b, { rotation: -16 }); gsap.set(all, { x: -4 });
    tl.call(() => A('b-paper'), null, .15);
    for (let s = 0; s < 6; s++) { const t = .35 + s * .5, dx = s * 14; tl.to(a, { rotation: 2, duration: .12, ease: 'power2.in' }, t).to(b, { rotation: -2, duration: .12, ease: 'power2.in' }, t).call(() => A('de-snap'), null, t + .1).to(a, { rotation: 16, duration: .18 }, t + .14).to(b, { rotation: -16, duration: .18 }, t + .14).to(all, { x: -4 + (s + 1) * 12, duration: .22, ease: 'power1.inOut' }, t + .1);
      if (s >= 1 && s <= 5) tl.to(pt[s - 1], { y: '-=3', duration: .12 }, t + .12).to(pb[s - 1], { y: '+=3', duration: .12 }, t + .12); }
    tl.to(all, { x: -4, duration: .6, ease: 'power2.inOut' }, 3.5);
    return tl; }
};
return W;})());
