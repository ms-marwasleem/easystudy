/* group 31 */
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
// ===== drawn kids (hello / goodbye / friends): flat style like girl/boy, own parts so each can move =====
const KID = (p, o) => { const gr = (id, a, b) => `<linearGradient id="${p}${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const defs = gr('S', o.skin, o.skin2) + gr('H', o.hair, o.hair2) + gr('D', o.shirt, o.shirt2) + gr('P', o.pants, o.pants2);
  const arm = (id, px, py, dx, dy) => part(id, px, py, `<path d="M${px} ${py}L${px + dx * .35} ${py + dy * .35}" stroke="url(#${p}D)" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M${px + dx * .3} ${py + dy * .3}L${px + dx} ${py + dy}" stroke="${o.skin}" stroke-width="11" fill="none" stroke-linecap="round"/><circle cx="${px + dx}" cy="${py + dy + 2}" r="7.4" fill="${o.skin}"/>`);
  const hairBack = o.style === 'short' ? `<path d="M82 58C79 8 151 8 148 58Z" fill="url(#${p}H)"/>` : o.style === 'curly' ? [-170, -150, -130, -110, -90, -70, -50, -30, -10, 170].map(a => `<circle cx="${(115 + 37 * Math.cos(a * Math.PI / 180)).toFixed(1)}" cy="${(60 + 35 * Math.sin(a * Math.PI / 180)).toFixed(1)}" r="13" fill="url(#${p}H)"/>`).join('') + `<ellipse cx="78" cy="78" rx="10" ry="14" fill="url(#${p}H)"/><ellipse cx="152" cy="78" rx="10" ry="14" fill="url(#${p}H)"/>` : '';
  const hairFront = o.style === 'curly' ? `<path d="M83 58C84 36 146 36 147 58C140 46 126 42 114 46C104 42 92 46 83 58Z" fill="url(#${p}H)"/>` : `<path d="M82 62C82 30 148 30 148 62C140 46 124 42 114 46C104 42 90 48 82 62Z" fill="url(#${p}H)"/><path d="M118 40Q128 36 136 42" stroke="${o.hair2}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".5"/>`;
  return { defs,
    low: `${o.noShadow ? '' : '<ellipse cx="115" cy="180" rx="48" ry="5" fill="#000" opacity=".12"/>'}${o.bag ? `<rect x="70" y="96" width="90" height="60" rx="14" fill="${o.bag}"/><rect x="100" y="88" width="30" height="12" rx="6" fill="${o.bag}"/>` : ''}<rect x="97" y="146" width="13" height="30" rx="5" fill="url(#${p}P)"/><rect x="120" y="146" width="13" height="30" rx="5" fill="url(#${p}P)"/><ellipse cx="102" cy="177" rx="12" ry="5.4" fill="${o.shoe}"/><ellipse cx="128" cy="177" rx="12" ry="5.4" fill="${o.shoe}"/><path d="M84 102Q115 96 146 102L150 152Q115 160 80 152Z" fill="url(#${p}D)"/><path d="M80 148Q115 158 150 148L151 156Q115 164 79 156Z" fill="url(#${p}P)"/>${o.detail || ''}${o.bag ? `<path d="M96 100L92 150M134 100L138 150" stroke="${o.strap}" stroke-width="5" fill="none" stroke-linecap="round"/>` : ''}`,
    armL: arm(p + 'AL', 84, 104, -9, 40), armR: o.armLong ? arm(p + 'AR', 146, 104, 62, 3) : o.upR ? arm(p + 'AR', 146, 104, 15, -42) : arm(p + 'AR', 146, 104, 9, 40),
    head: part(p + 'Hd', 115, 98, `${hairBack}<circle cx="82" cy="66" r="6" fill="${o.skin}"/><circle cx="148" cy="66" r="6" fill="${o.skin}"/><circle cx="115" cy="62" r="33" fill="url(#${p}S)"/>${hairFront}<ellipse cx="102" cy="70" rx="3.8" ry="5" fill="#2a1710"/><ellipse cx="128" cy="70" rx="3.8" ry="5" fill="#2a1710"/><circle cx="103.4" cy="68" r="1.4" fill="#fff"/><circle cx="129.4" cy="68" r="1.4" fill="#fff"/><ellipse cx="94" cy="80" rx="6.4" ry="4" fill="#ff8a9a" opacity=".6"/><ellipse cx="136" cy="80" rx="6.4" ry="4" fill="#ff8a9a" opacity=".6"/><path d="M96 60Q102 56 108 60M122 60Q128 56 134 60" stroke="#4a2a14" stroke-width="2" fill="none" stroke-linecap="round"/><path id="${p}Sm" d="M104 82Q115 92 126 82" stroke="#a03a4a" stroke-width="2.6" fill="none" stroke-linecap="round"/><g id="${p}Mo" opacity="0"><path d="M104 80Q115 78 126 80Q124 96 115 96Q106 96 104 80Z" fill="#7d1f2a"/><ellipse cx="115" cy="92" rx="6" ry="3" fill="#e0606e"/></g>`) };
};
const KA = { upR: 1, skin: '#ffdcb8', skin2: '#f0b78a', hair: '#5a3a24', hair2: '#3a2414', shirt: '#ffd23f', shirt2: '#f0a81e', pants: '#4a78c8', pants2: '#34589a', shoe: '#e0524a', style: 'curly', detail: '<circle cx="115" cy="124" r="3.2" fill="#fff" opacity=".8"/><circle cx="115" cy="138" r="3.2" fill="#fff" opacity=".8"/>' };
const KB = { upR: 1, skin: '#f4c79c', skin2: '#e0a574', hair: '#2a1d1d', hair2: '#15100f', shirt: '#3d86d6', shirt2: '#2a64ab', pants: '#6b4a32', pants2: '#4e3322', shoe: '#f2f2f2', style: 'short', bag: '#e0524a', strap: '#b83a34', detail: '' };
const KC = { noShadow: 1, armLong: 1, skin: '#ffdcb8', skin2: '#f0b78a', hair: '#7a4a2a', hair2: '#573119', shirt: '#4cc17a', shirt2: '#2f9a5a', pants: '#c8a46a', pants2: '#a08040', shoe: '#2f6fb5', style: 'short', detail: '' };
const talk = (tl, p, root, t0, t1) => { const $ = s => root.querySelector(s); tl.set($('#' + p + 'Sm'), { opacity: 0 }, t0).set($('#' + p + 'Mo'), { opacity: 1 }, t0).to($('#' + p + 'Mo'), { scaleY: .55, svgOrigin: '115 86', duration: .14, yoyo: true, repeat: Math.round((t1 - t0) / .14) - 1 }, t0).set($('#' + p + 'Mo'), { opacity: 0 }, t1).set($('#' + p + 'Sm'), { opacity: 1 }, t1); };
// ===== group 31 =====  A: counted numbers two..ten (English OL), each object popped in one by one
const NOTE = (root, tl, t, x, y, col = '#5a3a7a') => { const g = fx2(root.querySelector('svg')), n = document.createElementNS('http://www.w3.org/2000/svg', 'g'); n.setAttribute('opacity', 0); n.setAttribute('transform', `translate(${x} ${y})`);
  n.innerHTML = `<ellipse cx="0" cy="0" rx="5.5" ry="4" fill="${col}" transform="rotate(-20)"/><path d="M4.5 -1V-17Q10 -14 10 -8" stroke="${col}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`; g.appendChild(n);
  tl.set(n, { opacity: 1 }, t).to(n, { y: '-=34', x: '+=' + (x > 115 ? 8 : -8), duration: .9, ease: 'sine.out' }, t).to(n, { opacity: 0, duration: .3 }, t + .6); };
const OBJ = {
  tree: { w: 70, h: 104, svg: id => `<ellipse cx="0" cy="-1" rx="22" ry="4" fill="#000" opacity=".12"/><rect x="-6" y="-44" width="12" height="44" rx="4" fill="#8a5a2b"/><rect x="-2" y="-44" width="4" height="40" fill="#a8743c" opacity=".7"/><circle cx="-16" cy="-58" r="20" fill="#3fa655"/><circle cx="16" cy="-58" r="20" fill="#3fa655"/><circle cx="0" cy="-78" r="24" fill="#4cbd63"/><circle cx="-6" cy="-60" r="22" fill="#4cbd63"/><circle cx="-8" cy="-84" r="6" fill="#7ad98a" opacity=".6"/>`, pop: 'sway' },
  bird: { w: 66, h: 46, svg: id => `<ellipse cx="0" cy="-1" rx="17" ry="3.5" fill="#000" opacity=".12"/><path d="M-18 -26L-30 -34L-27 -22L-31 -16Z" fill="#2f6fb5"/><rect x="-7" y="-10" width="2.6" height="10" fill="#e08a2e"/><rect x="5" y="-10" width="2.6" height="10" fill="#e08a2e"/><ellipse cx="0" cy="-24" rx="19" ry="16" fill="#4a9ae0"/><ellipse cx="1" cy="-18" rx="11" ry="8" fill="#bfe3ff"/><ellipse cx="-4" cy="-26" rx="9" ry="6" fill="#2f6fb5"/><circle cx="12" cy="-32" r="10" fill="#4a9ae0"/><path d="M21 -32L30 -29L21 -26Z" fill="#ffb02e"/><circle cx="14" cy="-34" r="2.4" fill="#222"/><circle cx="14.8" cy="-34.8" r=".8" fill="#fff"/>`, pop: 'hop' },
  flower: { w: 32, h: 72, svg: id => `<ellipse cx="0" cy="-1" rx="10" ry="2.6" fill="#000" opacity=".12"/><rect x="-1.8" y="-46" width="3.6" height="46" rx="1.8" fill="#3fa655"/><path d="M0 -14Q-16 -16 -16 -28Q-2 -26 0 -14Z" fill="#4cbd63"/><path d="M0 -22Q14 -22 15 -33Q2 -33 0 -22Z" fill="#4cbd63"/>${[0, 72, 144, 216, 288].map(a => `<ellipse cx="${(Math.cos((a - 90) * Math.PI / 180) * 11).toFixed(1)}" cy="${(-56 + Math.sin((a - 90) * Math.PI / 180) * 11).toFixed(1)}" rx="8" ry="9" fill="#ff7aa8" transform="rotate(${a} ${(Math.cos((a - 90) * Math.PI / 180) * 11).toFixed(1)} ${(-56 + Math.sin((a - 90) * Math.PI / 180) * 11).toFixed(1)})"/>`).join('')}<circle cx="0" cy="-56" r="7" fill="#ffd23f"/>`, pop: 'sway' },
  apple: { w: 42, h: 46, svg: id => `<ellipse cx="0" cy="-1" rx="15" ry="3.4" fill="#000" opacity=".12"/><path d="M0 -34C-6 -42 -22 -38 -21 -22C-20 -8 -10 -1 0 -4C10 -1 20 -8 21 -22C22 -38 6 -42 0 -34Z" fill="#e0382e"/><path d="M-12 -30C-17 -26 -17 -16 -13 -11" stroke="#ff8a7a" stroke-width="3.2" fill="none" stroke-linecap="round" opacity=".7"/><path d="M0 -34Q1 -42 5 -46" stroke="#6b4a2a" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M3 -40Q14 -48 20 -40Q10 -34 3 -40Z" fill="#4cbd63"/>`, pop: 'hop' },
  strawberry: { w: 36, h: 44, svg: id => `<ellipse cx="0" cy="-1" rx="13" ry="3" fill="#000" opacity=".12"/><path d="M0 -2C-10 -6 -18 -16 -17 -28C-16 -36 -8 -38 0 -35C8 -38 16 -36 17 -28C18 -16 10 -6 0 -2Z" fill="#e8344a"/><path d="M-8 -30C-12 -24 -11 -16 -7 -12" stroke="#ff8b98" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".7"/>${[[-7, -26], [4, -28], [-1, -19], [8, -20], [-8, -14], [3, -11], [-1, -6]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.3" ry="2" fill="#ffe9a8"/>`).join('')}<path d="M-12 -36Q-8 -43 0 -39Q8 -43 12 -36Q6 -34 0 -37Q-6 -34 -12 -36Z" fill="#3fa655"/><path d="M0 -39L0 -45" stroke="#3fa655" stroke-width="3" stroke-linecap="round"/>`, pop: 'wob' }
};
const COUNT = (key, obj, n, snd) => { const O = OBJ[obj], rows = n <= 3 ? 1 : 2, cols = Math.ceil(n / rows), cw = 206 / cols, ch = 176 / rows, s = Math.min(cw / O.w, ch / O.h, 1.5) * .92;
  const pos = []; for (let i = 0; i < n; i++) { const r = rows === 1 ? 0 : (i < cols ? 0 : 1), inRow = rows === 1 ? n : (r === 0 ? cols : n - cols), c = rows === 1 ? i : (r === 0 ? i : i - cols), x0 = 115 - (inRow - 1) * cw / 2; pos.push([x0 + c * cw, rows === 1 ? 100 + O.h * s / 2 : (r === 0 ? 96 : 182), r]); }
  // two-row pictures: the back row sits a little higher (already by ch); one fewer in a row is centred
  return { svg: () => `<svg viewBox="0 0 230 200" overflow="visible">${pos.map(([x, y], i) => `<g id="${key}o${i}"><g transform="translate(${x.toFixed(1)} ${(y - 4).toFixed(1)}) scale(${s.toFixed(3)})">${O.svg(key + i)}</g></g>`).join('')}</svg>`,
    build(root, A) { const tl = gsap.timeline({ paused: true }), $ = q => root.querySelector(q);
      pos.forEach(([x, y], i) => { const el = $(`#${key}o${i}`), t = .25 + i * .32; tl.fromTo(el, { scale: 0, opacity: 0, svgOrigin: `${x} ${y}` }, { scale: 1, opacity: 1, duration: .3, ease: 'back.out(2.6)', immediateRender: true }, t).call(() => A('s-pop'), null, t);
        if (O.pop === 'sway') tl.to(el, { rotation: 5, svgOrigin: `${x} ${y}`, duration: .16, yoyo: true, repeat: 3, ease: 'sine.inOut' }, t + .3).to(el, { rotation: 0, svgOrigin: `${x} ${y}`, duration: .1 }, t + .8); }); 
      const tEnd = .25 + n * .32 + .5; // count again: each one hops in turn
      pos.forEach(([x, y], i) => { const el = $(`#${key}o${i}`); tl.to(el, { y: '-=9', duration: .13, ease: 'power2.out' }, tEnd + i * .17).to(el, { y: '+=9', duration: .17, ease: 'bounce.out' }, tEnd + i * .17 + .13); });
      if (snd) tl.call(() => A(snd), null, tEnd + .1);
      sparkles(root, tl, tEnd + n * .17 + .1, 115, 95, 4, '#ffd23f', 40);
      return tl; } }; };
['two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'].forEach((w, i) => { const n = i + 2, obj = n === 2 ? 'tree' : n === 3 ? 'bird' : n === 4 ? 'flower' : n === 5 ? 'apple' : 'strawberry'; W['cnt' + n] = COUNT('cn' + n, obj, n, n === 3 ? 'b-chirp' : null); });
// ===== B: friends (hug), clocks (o'clock / half past) =====
W.friends = (() => { const KA2 = Object.assign({}, KA, { upR: 0 }), KC2 = Object.assign({}, KC, { armLong: 0 }), a = KID('fa', KA2), b = KID('fb', KC2), SC = .8, XA = -9, XB = 53, TY = 14;
  const G = (id, x, inner) => `<g id="${id}" transform="translate(${x} ${TY}) scale(${SC})">${inner}</g>`;
  // order: B body, A body, then the arms that go OVER the other's back, then both heads
  return { svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs>${a.defs}${b.defs}</defs><g id="frAll">${G('frB', XB, b.low)}${G('frA', XA, a.low)}${G('frBL', XB, b.armL)}${G('frAR', XA, a.armR)}${G('frAL', XA, a.armL)}${G('frBR', XB, b.armR)}${G('frHB', XB, b.head)}${G('frHA', XA, a.head)}</g></svg>`,
    build(root, A) { const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['faAL', 'faAR', 'faHd', 'fbAL', 'fbAR', 'fbHd']);
      const aR = $('#faAR'), aL = $('#faAL'), bL = $('#fbAL'), bR = $('#fbAR'), hA = $('#faHd'), hB = $('#fbHd'), gA = ['#frA', '#frAR', '#frAL', '#frHA'].map($), gB = ['#frB', '#frBL', '#frBR', '#frHB'].map($);
      // hug pose (= the still)
      const HUG = { aR: -68, bL: 68, aL: 8, bR: -8, hA: 9, hB: -9 };
      tl.set(aR, { rotation: HUG.aR }, 0).set(bL, { rotation: HUG.bL }, 0).set(aL, { rotation: HUG.aL }, 0).set(bR, { rotation: HUG.bR }, 0).set(hA, { rotation: HUG.hA }, 0).set(hB, { rotation: HUG.hB }, 0);
      // 1) they step apart and wave arms open
      tl.to(gA, { x: '-=22', duration: .35, ease: 'power2.inOut' }, .1).to(gB, { x: '+=22', duration: .35, ease: 'power2.inOut' }, .1)
        .to([aR, bL], { rotation: 0, duration: .3 }, .1).to(hA, { rotation: 0, duration: .3 }, .1).to(hB, { rotation: 0, duration: .3 }, .1)
        .to(aR, { rotation: -75, duration: .3 }, .55).to(bL, { rotation: 75, duration: .3 }, .55).call(() => A('b-giggle'), null, .5);
      // 2) run back together, arms close around the back
      tl.to(gA, { x: '+=22', duration: .3, ease: 'power2.in' }, 1.0).to(gB, { x: '-=22', duration: .3, ease: 'power2.in' }, 1.0)
        .to(aR, { rotation: HUG.aR, duration: .3, ease: 'power2.out' }, 1.15).to(bL, { rotation: HUG.bL, duration: .3, ease: 'power2.out' }, 1.15)
        .to(hA, { rotation: HUG.hA, duration: .25 }, 1.2).to(hB, { rotation: HUG.hB, duration: .25 }, 1.2).call(() => A('c-sparkle2'), null, 1.3);
      // 3) squeeze + sway, hearts
      [1.5, 2.0].forEach((t, i) => { tl.to('#frAll', { rotation: i ? 3 : -3, svgOrigin: '115 178', duration: .25, ease: 'sine.inOut' }, t); });
      tl.to('#frAll', { rotation: 0, svgOrigin: '115 178', duration: .25 }, 2.5); hearts(root, tl, 1.5, 100, 24, 3, '#ff4f7b'); hearts(root, tl, 1.8, 136, 30, 2, '#ff6f9c');
      return tl; } }; })();
// CLOCK FACE (shared): r=82 at (115,100); hour hand (short, thick) and minute hand (long) are separate parts with the pivot at the centre
const CLK = (p, hh, mm, extra) => { const cx = 115, cy = 100, r = 80, ticks = Array.from({ length: 60 }, (_, i) => { const a = i * 6 * Math.PI / 180, big = i % 5 === 0, r1 = r - (big ? 10 : 5), r2 = r - 1; return `<path d="M${(cx + Math.sin(a) * r1).toFixed(1)} ${(cy - Math.cos(a) * r1).toFixed(1)}L${(cx + Math.sin(a) * r2).toFixed(1)} ${(cy - Math.cos(a) * r2).toFixed(1)}" stroke="#444" stroke-width="${big ? 2.6 : 1.1}"/>`; }).join('');
  const nums = Array.from({ length: 12 }, (_, i) => { const n = i + 1, a = n * 30 * Math.PI / 180; return `<text x="${(cx + Math.sin(a) * (r - 22)).toFixed(1)}" y="${(cy - Math.cos(a) * (r - 22) + 5).toFixed(1)}" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="14" fill="#2a2a2a">${n}</text>`; }).join('');
  const hAng = (hh % 12) * 30 + mm / 60 * 30, mAng = mm * 6;
  return { svg: `<ellipse cx="115" cy="188" rx="46" ry="4" fill="#000" opacity=".1"/><circle cx="${cx}" cy="${cy}" r="${r + 5}" fill="#e8a33a"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="#fffdf5" stroke="#8a5a1f" stroke-width="3"/>${extra || ''}${ticks}${nums}`,
    hands: `${part(p + 'H', cx, cy, `<path d="M${cx} ${cy + 8}L${cx} ${cy - 34}" stroke="#1E6FD0" stroke-width="7" stroke-linecap="round"/>`)}${part(p + 'M', cx, cy, `<path d="M${cx} ${cy + 10}L${cx} ${cy - 56}" stroke="#E5352B" stroke-width="4.5" stroke-linecap="round"/>`)}<circle cx="${cx}" cy="${cy}" r="5.5" fill="#444"/>`, hAng, mAng, cx, cy, r }; };
// O'CLOCK: hands whirl round fast then settle at 1:00 and the clock rings
W.clockhour = (() => { const c = CLK('ch', 1, 0);
  return { svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><g id="chAll">${c.svg}${c.hands}</g></svg>`,
    build(root, A) { const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['chH', 'chM']); const H = $('#chH'), M = $('#chM'), all = $('#chAll');
      tl.set(H, { rotation: c.hAng }, 0).set(M, { rotation: c.mAng }, 0);
      tl.call(() => A('b-knock'), null, .1).to(M, { rotation: c.mAng + 720, duration: 1.5, ease: 'power1.inOut' }, .2).to(H, { rotation: c.hAng + 60, duration: 1.5, ease: 'power1.inOut' }, .2);
      // ring: the whole clock shakes, little bell lines at both sides
      tl.call(() => A('c-ring'), null, 1.8); for (let i = 0; i < 8; i++) tl.to(all, { rotation: i % 2 ? 4 : -4, svgOrigin: '115 100', duration: .07 }, 1.8 + i * .07); tl.to(all, { rotation: 0, svgOrigin: '115 100', duration: .08 }, 2.4);
      waves(root, tl, 1.8, 36, 100, -1, '#e8a33a', 1.3, 3); waves(root, tl, 1.8, 194, 100, 1, '#e8a33a', 1.3, 3);
      return tl; } }; })();
// HALF PAST: the minute hand sweeps half the circle, the swept half fills with colour; the hour hand creeps half-way
W.clockhalf = (() => { const mkArc = (cx, cy, r, deg) => { if (deg <= .5) return ''; const a = Math.min(deg, 359.9) * Math.PI / 180; return `M${cx} ${cy}L${cx} ${cy - r}A${r} ${r} 0 ${deg > 180 ? 1 : 0} 1 ${(cx + Math.sin(a) * r).toFixed(2)} ${(cy - Math.cos(a) * r).toFixed(2)}Z`; };
  const c = CLK('cf', 5, 30, `<path id="cfPie" d="${mkArc(115, 100, 79, 180)}" fill="#ffb347" opacity=".45"/>`);
  return { svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><g id="cfAll">${c.svg}${c.hands}</g></svg>`,
    build(root, A) { const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['cfH', 'cfM']); const H = $('#cfH'), M = $('#cfM'), pie = $('#cfPie'), st = { d: 180 };
      const hStart = 5 * 30, hEnd = c.hAng;
      tl.set(M, { rotation: 0 }, 0).set(H, { rotation: hStart }, 0).set(pie, { attr: { d: '' } }, 0);
      tl.call(() => A('b-knock'), null, .2).to(M, { rotation: 180, duration: 1.6, ease: 'none' }, .3).to(H, { rotation: hEnd, duration: 1.6, ease: 'none' }, .3)
        .to(st, { d: 180, duration: 1.6, ease: 'none', onUpdate: () => {} }, .3);
      const o = { d: 0 }; tl.to(o, { d: 180, duration: 1.6, ease: 'none', onUpdate: () => pie.setAttribute('d', mkArc(115, 100, 79, o.d)) }, .3);
      tl.call(() => A('c-sparkle2'), null, 2.0); sparkles(root, tl, 2.0, 150, 100, 4, '#ffd23f', 26);
      tl.to(M, { rotation: '+=3', duration: .1, yoyo: true, repeat: 3 }, 2.1);
      return tl; } }; })();
// ===== C: Arabic scene words (sound / courtyard) =====
// SOUND (صوت): a child calls out loudly with a hand raised, sound waves leave the mouth on both sides, notes drift up
W.sawt = (() => { const k = KID('sw', Object.assign({}, KB, { bag: null, upR: 1 }));
  return { svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs>${k.defs}</defs><g id="swAll">${k.low}${k.armL}${k.head}${k.armR}</g></svg>`,
    build(root, A) { const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['swAL', 'swAR', 'swHd']); const hd = $('#swHd'), ar = $('#swAR');
      [.3, 1.2].forEach((t, i) => { tl.call(() => A('b-giggle'), null, t); talk(tl, 'sw', root, t, t + .8); tl.to(hd, { rotation: -6, duration: .2, ease: 'power2.out' }, t).to(hd, { rotation: 0, duration: .5 }, t + .45).to(ar, { rotation: -10, duration: .2, yoyo: true, repeat: 3 }, t);
        waves(root, tl, t + .1, 148, 70, 1, '#7f8da3', 1.3, 3); waves(root, tl, t + .1, 82, 70, -1, '#7f8da3', 1.3, 3); NOTE(root, tl, t + .2, 175, 50); NOTE(root, tl, t + .4, 56, 54, '#2f6fb5'); });
      return tl; } }; })();
// COURTYARD (فناء): open yard inside a house: the door opens, a hen walks across and pecks, tree sways, sun shines
W.finaa = (() => {
  const tiles = (() => { let s = ''; for (let r = 0; r < 4; r++) for (let c = -6; c < 7; c++) { const y0 = 148 + r * 11, y1 = y0 + 11, k = 1 + r * .14, k0 = 1 + (r - 1) * .14 + (r ? 0 : 0); s += `<path d="M${115 + c * 22 * (r === 0 ? 1 : 1 + (r - 1) * .12) - 0} ${y0}L${115 + (c + 1) * 22 * (r === 0 ? 1 : 1 + (r - 1) * .12)} ${y0}L${115 + (c + 1) * 22 * k} ${y1}L${115 + c * 22 * k} ${y1}Z" fill="${(r + c) % 2 ? '#e9c58a' : '#f2d7a6'}" stroke="#c9a468" stroke-width=".8"/>`; } return s; })();
  const hen = `<g id="fnHen"><g id="fnHenB"><ellipse cx="0" cy="0" rx="17" ry="13" fill="#fff"/><path d="M-17 -4L-27 -14L-24 0L-26 8Z" fill="#f1ede4"/><ellipse cx="-3" cy="2" rx="10" ry="7" fill="#e8dfd0"/>${part('fnHd', 11, -6, `<circle cx="14" cy="-14" r="8" fill="#fff"/><path d="M12 -23Q14 -29 17 -23Q19 -28 21 -22Q18 -19 12 -23Z" fill="#e0382e"/><path d="M21 -14L29 -11L21 -9Z" fill="#ffb02e"/><circle cx="16.5" cy="-15.5" r="1.7" fill="#222"/><path d="M19 -8Q20 -3 17 -3" stroke="#e0382e" stroke-width="2.4" fill="none" stroke-linecap="round"/>`)}</g>${part('fnL1', 0, 12, `<path d="M0 12L0 24M-3 26L4 26" stroke="#e08a2e" stroke-width="2.6" stroke-linecap="round"/>`)}${part('fnL2', 7, 12, `<path d="M7 12L7 24M4 26L11 26" stroke="#e08a2e" stroke-width="2.6" stroke-linecap="round"/>`)}</g>`;
  return { svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><clipPath id="fnClip"><path d="M14 148L216 148L228 196L2 196Z"/></clipPath></defs><path d="M14 60Q14 44 30 44L170 44Q186 44 186 60L186 148L14 148Z" fill="#f3d9b3"/><rect x="10" y="40" width="180" height="10" rx="4" fill="#d9a86a"/>
      <rect x="22" y="76" width="34" height="28" rx="3" fill="#8fd0ff" stroke="#8a5a1f" stroke-width="3"/><path d="M39 76V104M22 90H56" stroke="#8a5a1f" stroke-width="2"/>
      <path d="M72 148V92Q72 74 90 74Q108 74 108 92V148Z" fill="#3b2a1a"/>${part('fnDoor', 72, 100, `<path d="M72 148V92Q72 74 90 74Q108 74 108 92V148Z" fill="#b87333"/><circle cx="102" cy="116" r="2.4" fill="#ffd23f"/><path d="M90 78V148" stroke="#8a5a1f" stroke-width="1.6"/>`)}
      <g clip-path="url(#fnClip)"><rect x="2" y="148" width="226" height="48" fill="#ead2a0"/>${tiles}</g>
      ${part('fnTree', 196, 150, `<rect x="191" y="108" width="10" height="44" rx="3" fill="#8a5a2b"/><circle cx="184" cy="100" r="22" fill="#3fa655"/><circle cx="208" cy="100" r="20" fill="#3fa655"/><circle cx="196" cy="84" r="22" fill="#4cbd63"/><circle cx="190" cy="104" r="18" fill="#4cbd63"/>`)}
      <g id="fnHenAll" transform="translate(130 164)">${hen}</g></svg>`,
    build(root, A) { const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['fnDoor', 'fnTree', 'fnHd', 'fnL1', 'fnL2']);
      const door = $('#fnDoor'), tree = $('#fnTree'), hen = $('#fnHenAll'), hd = $('#fnHd'), l1 = $('#fnL1'), l2 = $('#fnL2');
      
      tl.to(tree, { rotation: 2.4, duration: .6, yoyo: true, repeat: 4, ease: 'sine.inOut' }, 0);
      tl.to(door, { scaleX: .38, duration: .5, ease: 'power2.out' }, .2);
      tl.call(() => A('b-lock'), null, .2);
      // hen walks left, pecks, walks on
      tl.to(hen, { x: '-=44', duration: 1.0, ease: 'none' }, .4); for (let i = 0; i < 4; i++) { tl.to(l1, { rotation: i % 2 ? 20 : -20, duration: .25, ease: 'sine.inOut' }, .4 + i * .25).to(l2, { rotation: i % 2 ? -20 : 20, duration: .25, ease: 'sine.inOut' }, .4 + i * .25); }
      tl.call(() => A('c-cluck'), null, 1.45);
      [1.45, 1.75, 2.05].forEach(t => tl.to(hd, { rotation: 38, duration: .12, ease: 'power2.in' }, t).to(hd, { rotation: 0, duration: .15 }, t + .13));
      tl.to([l1, l2], { rotation: 0, duration: .15 }, 1.45);
      return tl; } }; })();
// ===== D: German words: singen, klatschen, colours (braun/rosa/schwarz), Xylophon, Ohren =====
// SINGEN: a bird opens its beak and sings, chest puffs, notes float up
W.singen = (() => {
  const body = `<path d="M82 118L48 102L56 124L46 140Z" fill="#c96a1e" id="sgTail"/>
    <ellipse cx="112" cy="120" rx="40" ry="32" fill="#f2b233"/><ellipse cx="124" cy="132" rx="26" ry="20" fill="#ffe08a"/>`;
  return { svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><path d="M52 164Q115 150 190 164" stroke="#8a5a2b" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M104 150L104 164M124 150L124 164" stroke="#e08a2e" stroke-width="3.4" stroke-linecap="round"/>
    <g id="sgAll"><g id="sgB">${body}${part('sgWing', 100, 112, `<path d="M100 108Q70 112 74 138Q96 140 118 124Z" fill="#e0861e"/><path d="M82 126Q96 128 110 120" stroke="#f5b25a" stroke-width="2.4" fill="none" stroke-linecap="round"/>`)}
    ${part('sgHd', 138, 104, `<circle cx="146" cy="88" r="25" fill="#f2b233"/><circle cx="140" cy="84" r="3.6" fill="#2a1710"/><circle cx="141" cy="82.8" r="1.1" fill="#fff"/><circle cx="130" cy="96" r="5" fill="#ff9a8a" opacity=".55"/>${part('sgBu', 168, 86, `<path d="M168 82L188 87L168 88Z" fill="#ff9a1e"/>`)}${part('sgBl', 168, 90, `<path d="M168 90L186 94L168 96Z" fill="#e0861e"/>`)}<path d="M138 66Q146 56 156 62" stroke="#c96a1e" stroke-width="3.4" fill="none" stroke-linecap="round"/>`)}</g></g></svg>`,
    build(root, A) { const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['sgWing', 'sgHd', 'sgBu', 'sgBl']); const hd = $('#sgHd'), bu = $('#sgBu'), bl = $('#sgBl'), wing = $('#sgWing'), all = $('#sgB');
      for (let i = 0; i < 4; i++) { const t = .3 + i * .55; tl.call(() => A('b-chirp'), null, t).to(bu, { rotation: -16, duration: .12, yoyo: true, repeat: 1 }, t).to(bl, { rotation: 14, duration: .12, yoyo: true, repeat: 1 }, t).to(hd, { rotation: -8, duration: .15, yoyo: true, repeat: 1 }, t).to(all, { y: '-=3', duration: .12, yoyo: true, repeat: 1 }, t);
        NOTE(root, tl, t + .1, 186 + (i % 2) * 8, 70 - (i % 2) * 6, i % 2 ? '#2f6fb5' : '#5a3a7a'); }
      tl.to(wing, { rotation: -12, duration: .15, yoyo: true, repeat: 7 }, .3); return tl; } }; })();
// KLATSCHEN: two hands come together in a clap (impact lines), three times
W.klatschen = (() => { const SK = '#ffdcb8', SH = '#3d86d6', hand = (id, ox, s) => { const X = d => (ox + s * d).toFixed(1);
    return part(id, ox, 190, `<path d="M${X(-17)} 200L${X(-15)} 140L${X(15)} 140L${X(17)} 200Z" fill="${SH}"/><rect x="${s > 0 ? ox - 14 : ox - 14}" y="104" width="28" height="42" rx="9" fill="${SK}"/>${[-9, -3, 3, 9].map((d, i) => `<rect x="${ox + d - 3.4}" y="${72 + Math.abs(d) * .3 + (i === 3 || i === 0 ? 4 : 0)}" width="6.8" height="40" rx="3.4" fill="${SK}"/>`).join('')}<path d="M${X(10)} 118Q${X(22)} 112 ${X(21)} 128Q${X(20)} 136 ${X(10)} 134Z" fill="#f4c79c"/><path d="M${ox - 9} 110L${ox - 9} 98M${ox - 3} 110L${ox - 3} 96M${ox + 3} 110L${ox + 3} 96M${ox + 9} 110L${ox + 9} 98" stroke="#e0b088" stroke-width="1.2"/>`); };
  return { svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><g id="klAll">${hand('klL', 101, 1)}${hand('klR', 129, -1)}<g id="klLn" opacity="0" stroke="#ff9a1e" stroke-width="3.2" stroke-linecap="round"><path d="M115 62V46M96 68L88 56M134 68L142 56M84 84L70 80M146 84L160 80"/></g></g></svg>`,
    build(root, A) { const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['klL', 'klR']); const L = $('#klL'), R = $('#klR'), ln = $('#klLn');
      [.3, 1.0, 1.7].forEach(t => { tl.to(L, { rotation: -26, duration: .22, ease: 'power2.out' }, t).to(R, { rotation: 26, duration: .22, ease: 'power2.out' }, t).to(L, { rotation: 0, duration: .12, ease: 'power3.in' }, t + .25).to(R, { rotation: 0, duration: .12, ease: 'power3.in' }, t + .25)
        .call(() => A('b-clap'), null, t + .36).set(ln, { opacity: 1 }, t + .37).to(ln, { opacity: 0, duration: .22 }, t + .4); });
      return tl; } }; })();
// COLOURS: three drops of the colour fall into a glossy pool, ripples spread, the pool wobbles
const SPLAT = (() => { const cx = 115, cy = 104, N = 24, pts = Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2, spike = i % 3 === 0 ? 16 : 0, r = 60 + 5 * Math.sin(a * 2 + 1) + spike; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r * .8]; });
  let d = `M${((pts[N - 1][0] + pts[0][0]) / 2).toFixed(1)} ${((pts[N - 1][1] + pts[0][1]) / 2).toFixed(1)}`; for (let i = 0; i < N; i++) { const p = pts[i], q = pts[(i + 1) % N]; d += `Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${((p[0] + q[0]) / 2).toFixed(1)} ${((p[1] + q[1]) / 2).toFixed(1)}`; } return d + 'Z'; })();
const COLORPOOL = (p, c1, c2, c3) => ({ svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="${p}G" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c3}"/><stop offset="1" stop-color="${c1}"/></linearGradient></defs>
    <g id="${p}All"><path d="${SPLAT}" fill="url(#${p}G)" stroke="${c2}" stroke-width="3.5" stroke-linejoin="round"/><circle cx="26" cy="40" r="7" fill="${c1}" stroke="${c2}" stroke-width="2.4"/><circle cx="206" cy="166" r="8" fill="${c1}" stroke="${c2}" stroke-width="2.4"/><circle cx="208" cy="40" r="5" fill="${c1}" stroke="${c2}" stroke-width="2"/><circle cx="24" cy="164" r="5.5" fill="${c1}" stroke="${c2}" stroke-width="2"/><circle cx="118" cy="14" r="4.5" fill="${c1}" stroke="${c2}" stroke-width="2"/>
    <path d="M66 84C72 68 90 62 106 64" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".5"/><ellipse cx="128" cy="76" rx="8" ry="4" fill="#fff" opacity=".35"/></g></svg>`,
  build(root, A) { const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s), svg = root.querySelector('svg'), fx = fx2(svg), all = $('#' + p + 'All');
    [[100, .25], [132, .8], [114, 1.35]].forEach(([x, t], i) => { const d = document.createElementNS('http://www.w3.org/2000/svg', 'path'); d.setAttribute('d', 'M0 -12C-7 -2 -8 5 0 8C8 5 7 -2 0 -12Z'); d.setAttribute('fill', c1); d.setAttribute('stroke', c2); d.setAttribute('stroke-width', 1.6); d.setAttribute('opacity', 0); d.setAttribute('transform', `translate(${x} 10)`); fx.appendChild(d);
      const rip = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse'); rip.setAttribute('cx', x); rip.setAttribute('cy', 104); rip.setAttribute('rx', 8); rip.setAttribute('ry', 3); rip.setAttribute('fill', 'none'); rip.setAttribute('stroke', '#fff'); rip.setAttribute('stroke-width', 2.6); rip.setAttribute('opacity', 0); fx.appendChild(rip);
      tl.set(d, { opacity: 1 }, t).to(d, { y: 92, duration: .42, ease: 'power2.in' }, t).set(d, { opacity: 0 }, t + .42).call(() => A('c-drop'), null, t + .4)
        .to(all, { scaleY: .94, scaleX: 1.04, svgOrigin: '115 104', duration: .1, yoyo: true, repeat: 1 }, t + .42).set(rip, { opacity: .9 }, t + .42).to(rip, { attr: { rx: 40, ry: 13 }, opacity: 0, duration: .6, ease: 'power1.out' }, t + .42); puffs(root, tl, t + .42, x, 100, c1, 5, 20, 22); });
    tl.to(all, { rotation: 2, svgOrigin: '115 104', duration: .18, yoyo: true, repeat: 5, ease: 'sine.inOut' }, 2.0).to(all, { rotation: 0, svgOrigin: '115 104', duration: .1 }, 3.1); sparkles(root, tl, 2.0, 80, 84, 3, '#fff', 12);
    return tl; } });
W.braun = COLORPOOL('br', '#8a5a2b', '#5a3a1c', '#b07840');
W.rosa = COLORPOOL('ro', '#f08cb4', '#c85c8a', '#ffc2d8');
W.schwarz = COLORPOOL('sc', '#3a3a40', '#1c1c20', '#6a6a72');
// XYLOPHON: two mallets strike the bars one after the other, bars bounce, notes rise (code-made c-xylo)
W.xylophon = (() => { const COLS = ['#8e44ad', '#e74c3c', '#f39c12', '#f7dc3b', '#27ae60', '#3498db', '#2c3e9a'], X = i => 36 + i * 26, bh = i => 88 - i * 6;
  const bars = COLS.map((c, i) => part('xb' + i, X(i), 110, `<rect x="${X(i) - 11}" y="${110 - bh(i) / 2}" width="22" height="${bh(i)}" rx="6" fill="${c}"/><rect x="${X(i) - 11}" y="${110 - bh(i) / 2}" width="22" height="${bh(i)}" rx="6" fill="#fff" opacity=".14"/><circle cx="${X(i)}" cy="${110 - bh(i) / 2 + 9}" r="2.2" fill="#fff" opacity=".8"/><circle cx="${X(i)}" cy="${110 + bh(i) / 2 - 9}" r="2.2" fill="#fff" opacity=".8"/>`)).join('');
  const mallet = (id, x, col) => part(id, x, 60, `<path d="M${x - 26} 150L${x - 2} 66" stroke="#c89a5a" stroke-width="4.4" stroke-linecap="round"/><circle cx="${x}" cy="60" r="8" fill="${col}"/><circle cx="${x - 2.4}" cy="57.6" r="2.4" fill="#fff" opacity=".6"/>`);
  return { svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><rect x="12" y="78" width="206" height="8" rx="4" fill="#8a5a2b"/><rect x="12" y="130" width="206" height="8" rx="4" fill="#8a5a2b"/><rect x="12" y="74" width="9" height="76" rx="3" fill="#6b4a2a"/><rect x="209" y="74" width="9" height="76" rx="3" fill="#6b4a2a"/><ellipse cx="115" cy="152" rx="104" ry="4" fill="#000" opacity=".1"/>${bars}${mallet('xmL', X(0), '#e74c3c')}${mallet('xmR', X(6), '#3498db')}</svg>`,
    build(root, A) { const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); const mL = $('#xmL'), mR = $('#xmR'), bx = [gsap.getProperty(mL, 'x'), gsap.getProperty(mR, 'x')], by = [gsap.getProperty(mL, 'y'), gsap.getProperty(mR, 'y')], t0 = .45;
      tl.call(() => A('c-xylo'), null, .3);
      for (let i = 0; i < 7; i++) { const m = i < 4 ? mL : mR, k = i < 4 ? 0 : 1, t = t0 + i * .22 - .05, dx = X(i) - 36 - (k ? 0 : 0);
        const tx = bx[k] + (i < 4 ? i * 26 : (i - 6) * 26); tl.to(m, { x: tx, y: by[k] - 16, duration: .1, ease: 'power1.out' }, t - .12).to(m, { y: by[k] + 4, duration: .07, ease: 'power2.in' }, t - .02).to(m, { y: by[k] - 6, duration: .08 }, t + .05);
        tl.to($('#xb' + i), { y: '+=3', duration: .06, yoyo: true, repeat: 1 }, t + .03); NOTE(root, tl, t + .06, X(i) + (i % 2 ? 6 : -6), 40, COLS[i]); }
      tl.to(mL, { x: bx[0], y: by[0], duration: .3 }, t0 + 7 * .22 + .1); sparkles(root, tl, t0 + 7 * .22, 115, 60, 4, '#ffd23f', 44);
      return tl; } }; })();
// OHREN: sound waves flow in from both sides, the two ears perk up and wiggle, notes arrive
W.ohren = (() => { const ear = (id, cx, m) => part(id, cx, 150, `<g transform="translate(${cx} 0) scale(${m} 1) translate(${-cx} 0)"><path d="M${cx - 6} 50C${cx + 20} 44 ${cx + 38} 66 ${cx + 32} 94C${cx + 28} 116 ${cx + 14} 128 ${cx + 8} 140C${cx + 4} 152 ${cx - 12} 152 ${cx - 14} 138C${cx - 16} 128 ${cx - 14} 120 ${cx - 20} 108C${cx - 32} 92 ${cx - 28} 66 ${cx - 6} 50Z" fill="#f6b3a8" stroke="#e38d86" stroke-width="3"/><path d="M${cx - 4} 66C${cx + 16} 64 ${cx + 22} 84 ${cx + 17} 100C${cx + 13} 114 ${cx + 5} 122 ${cx + 2} 132" stroke="#e38d86" stroke-width="4.6" fill="none" stroke-linecap="round"/><path d="M${cx - 12} 80C${cx - 6} 88 ${cx - 6} 100 ${cx - 12} 108" stroke="#e38d86" stroke-width="3.6" fill="none" stroke-linecap="round"/><ellipse cx="${cx - 8}" cy="64" rx="5" ry="9" fill="#fff" opacity=".35" transform="rotate(20 ${cx - 8} 64)"/></g>`);
  return { svg: () => `<svg viewBox="0 0 230 200" overflow="visible">${ear('orL', 70, -1)}${ear('orR', 160, 1)}</svg>`,
    build(root, A) { const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s), fx = fx2(root.querySelector('svg')); pv(root, ['orL', 'orR']); const L = $('#orL'), R = $('#orR');
      tl.call(() => A('c-flute'), null, .2);
      [[8, 1, L], [222, -1, R]].forEach(([x0, dir, ear]) => { for (let i = 0; i < 3; i++) { const a = document.createElementNS('http://www.w3.org/2000/svg', 'path'); a.setAttribute('d', 'M0 -14Q9 0 0 14'); a.setAttribute('fill', 'none'); a.setAttribute('stroke', '#7f8da3'); a.setAttribute('stroke-width', 3.4); a.setAttribute('stroke-linecap', 'round'); a.setAttribute('opacity', 0); a.setAttribute('transform', `translate(${x0} 100) scale(${dir} 1)`); fx.appendChild(a);
          const t = .3 + i * .42; tl.set(a, { opacity: 1 }, t).to(a, { x: dir * 44, duration: .7, ease: 'none' }, t).to(a, { opacity: 0, duration: .2 }, t + .5); }
        for (let i = 0; i < 3; i++) { const t = 1.0 + i * .4; tl.to(ear, { rotation: dir * -7, scaleY: 1.06, duration: .12, yoyo: true, repeat: 1 }, t); } });
      NOTE(root, tl, .6, 30, 70, '#5a3a7a'); NOTE(root, tl, .9, 200, 76, '#2f6fb5'); NOTE(root, tl, 1.4, 34, 56, '#2f6fb5'); NOTE(root, tl, 1.7, 198, 60, '#5a3a7a');
      return tl; } }; })();
return W;})());
