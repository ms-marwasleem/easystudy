/* group 30 German words */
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
// ===== group 30 (German Kursbuch words, drawn from layered SVG parts) =====
const SK = '#ffdcb8', SK2 = '#f0b78a', INK = '#2a1710';
const ground = (y = 186, x0 = 10, x1 = 220) => `<path d="M${x0} ${y}H${x1}" stroke="#d9c7a8" stroke-width="5" stroke-linecap="round"/>`;
// ----- front-view kid, parts: head, torso, arms, legs (hip at y=122) -----
const FRONT = (p, o) => {
  const shirt = o.shirt || '#ff8a3d', pants = o.pants || '#4a78c8', hair = o.hair || '#5a3a24', shoe = o.shoe || '#e0524a';
  const arm = (id, px, s) => part(id, px, 80, `<rect x="${px - 5}" y="76" width="10" height="38" rx="5" fill="${SK}"/><circle cx="${px}" cy="116" r="6.5" fill="${SK}"/><rect x="${px - 6.5}" y="76" width="13" height="22" rx="6" fill="${shirt}"/>`);
  const leg = (id, px, s) => part(id, px, 122, `<rect x="${px - 7}" y="118" width="14" height="52" rx="6" fill="${pants}"/><ellipse cx="${px + s * 2}" cy="172" rx="11" ry="6.5" fill="${shoe}"/>`);
  return {
    shadow: `<ellipse id="${p}Sh" cx="115" cy="184" rx="34" ry="5" fill="#000" opacity=".12"/>`,
    legL: leg(p + 'LL', 106, -1), legR: leg(p + 'LR', 124, 1),
    torso: `<rect x="96" y="72" width="38" height="56" rx="15" fill="${shirt}"/><rect x="96" y="116" width="38" height="12" rx="6" fill="${pants}"/>`,
    armL: arm(p + 'AL', 96), armR: arm(p + 'AR', 134),
    head: part(p + 'Hd', 115, 74, `<path d="M88 56C80 14 150 14 142 56C140 70 138 60 136 52L94 52C92 60 90 70 88 56Z" fill="${hair}"/><circle cx="91" cy="52" r="5" fill="${SK}"/><circle cx="139" cy="52" r="5" fill="${SK}"/><circle cx="115" cy="50" r="24" fill="${SK}"/><path d="M90 52C86 22 144 22 140 52C136 40 126 33 115 33C104 33 94 40 90 52Z" fill="${hair}"/><path d="M92 48C100 38 128 34 140 46L140 40C130 24 100 24 90 40Z" fill="${hair}"/><ellipse cx="106" cy="52" rx="2.6" ry="3.6" fill="${INK}"/><ellipse cx="124" cy="52" rx="2.6" ry="3.6" fill="${INK}"/><circle cx="100" cy="60" r="4" fill="#ff9a8a" opacity=".5"/><circle cx="130" cy="60" r="4" fill="#ff9a8a" opacity=".5"/><path id="${p}Sm" d="M107 61Q115 69 123 61" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/><ellipse id="${p}Mo" cx="115" cy="64" rx="5.5" ry="4.5" fill="#7a2a2a" opacity="0"/>`),
    all: () => ''
  };
};
// ----- side-view sitter (facing right), hip at 0,0; thigh forward, shin (nested) down; torso up; arm forward -----
const SIDE = (p, o, shinLen = 30) => {
  const shirt = o.shirt || '#ff8a3d', pants = o.pants || '#4a78c8', hair = o.hair || '#5a3a24', shoe = o.shoe || '#e0524a';
  return {
    torso: `<rect x="-11" y="-40" width="24" height="44" rx="11" fill="${shirt}"/>`,
    head: part(p + 'Hd', 0, -38, `<circle cx="-6" cy="-58" r="4" fill="${hair}"/><circle cx="2" cy="-56" r="19" fill="${SK}"/><path d="M-17 -58C-16 -80 18 -80 20 -62C12 -66 -2 -66 -8 -58Z" fill="${hair}"/><ellipse cx="11" cy="-56" rx="2.4" ry="3.4" fill="${INK}"/><path id="${p}Sm" d="M9 -46Q15 -41 20 -47" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round"/><ellipse id="${p}Mo" cx="15" cy="-46" rx="4" ry="4.5" fill="#7a2a2a" opacity="0"/>`),
    arm: part(p + 'Ar', 0, -30, `<rect x="-5" y="-33" width="10" height="34" rx="5" fill="${SK}"/><rect x="-6" y="-33" width="12" height="18" rx="6" fill="${shirt}"/><circle cx="0" cy="3" r="6" fill="${SK}"/>`),
    thigh: part(p + 'Th', 0, 0, `<rect x="-8" y="-8" width="${34 + 8}" height="16" rx="8" fill="${pants}"/>` + part(p + 'Sn', 34, 0, `<rect x="27" y="-6" width="14" height="${shinLen + 8}" rx="6" fill="${pants}"/><ellipse cx="38" cy="${shinLen + 4}" rx="13" ry="6" fill="${shoe}"/>`))
  };
};
const mouthOpen = (tl, root, p, t0, t1) => { const $ = s => root.querySelector(s); const sm = $('#' + p + 'Sm'), mo = $('#' + p + 'Mo'); tl.set(sm, { opacity: 0 }, t0).set(mo, { opacity: 1 }, t0).to(mo, { scaleY: .5, svgOrigin: mo.getAttribute('cx') + ' ' + mo.getAttribute('cy'), duration: .14, yoyo: true, repeat: Math.max(1, Math.round((t1 - t0) / .14)) - 1 }, t0).set(mo, { opacity: 0 }, t1).set(sm, { opacity: 1 }, t1); };
const svgWrap = (defs, body) => `<svg viewBox="0 0 230 200" overflow="visible"><defs>${defs || ''}</defs>${body}</svg>`;

// 1. flamingo (der Flamingo): stands on one leg, neck sways, dips the head into the water, lifts it and honks
W.flamingo = (() => {
  const pk = '#ff7fa3', pk2 = '#f2557f';
  return { svg: () => svgWrap('', `<ellipse cx="135" cy="184" rx="88" ry="8" fill="#8fd3f4" opacity=".7"/><g id="flAll">${part('flNk', 136, 96, `<path d="M136 96C172 92 174 62 150 56C126 50 140 24 166 28" stroke="${pk}" stroke-width="12" fill="none" stroke-linecap="round"/><circle cx="168" cy="28" r="10" fill="${pk}"/><path d="M175 24C188 24 192 34 188 42C184 36 178 34 174 34Z" fill="#2a1d1d"/><path d="M174 22C180 20 184 22 185 27" stroke="#ffd1de" stroke-width="3" fill="none"/><circle cx="168" cy="25" r="2.6" fill="#2a1710"/><circle cx="169" cy="24" r=".9" fill="#fff"/>`)}<path id="flLg" d="M112 124V182" stroke="${pk2}" stroke-width="5" stroke-linecap="round"/><path d="M104 183H122" stroke="${pk2}" stroke-width="5" stroke-linecap="round"/><path id="flLg2" d="M124 126L146 140L116 142" stroke="${pk2}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M70 100C60 88 48 92 40 98C50 100 52 108 60 112C66 124 96 134 120 126C146 120 152 96 138 90C120 82 88 84 70 100Z" fill="${pk}"/><path d="M80 98C96 92 124 94 132 108C118 120 92 120 80 98Z" fill="${pk2}" opacity=".75"/><path d="M42 98L30 106L48 104Z" fill="${pk2}"/></g>`),
    build(root, A) { const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['flNk']); const nk = $('#flNk'), all = $('#flAll'), lg2 = $('#flLg2');
      tl.to(nk, { rotation: 7, duration: .55, yoyo: true, repeat: 3, ease: 'sine.inOut' }, 0);
      tl.to(lg2, { y: '-=3', duration: .5, yoyo: true, repeat: 3, ease: 'sine.inOut' }, 0);
      tl.to(nk, { rotation: 104, duration: .7, ease: 'power2.inOut' }, 2.1).to(nk, { rotation: 108, duration: .25, yoyo: true, repeat: 3, ease: 'sine.inOut' }, 2.8);
      const g = fx2(root.querySelector('svg')); [0, 1].forEach(i => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse'); e.setAttribute('cx', 188); e.setAttribute('cy', 184); e.setAttribute('rx', 8); e.setAttribute('ry', 2.5); e.setAttribute('fill', 'none'); e.setAttribute('stroke', '#fff'); e.setAttribute('stroke-width', 2); e.setAttribute('opacity', 0); g.appendChild(e); tl.set(e, { opacity: 1, scale: .6, svgOrigin: '188 184' }, 2.9 + i * .35).to(e, { scale: 2.4, opacity: 0, duration: .6 }, 2.9 + i * .35); });
      tl.call(() => A('b-bubble'), null, 2.9);
      tl.to(nk, { rotation: -6, duration: .6, ease: 'power2.inOut' }, 3.9).call(() => A('b-honk'), null, 4.55);
      waves(root, tl, 4.55, 196, 36, 1, '#e0527a', 1.1);
      tl.to(nk, { rotation: -14, duration: .2, yoyo: true, repeat: 1 }, 4.55).to(nk, { rotation: 0, duration: .5 }, 5.2);
      return tl; } }; })();

// 2. Robbe (the seal): claps its flippers, balances a ball on its nose, the ball bounces up and lands again
W.robbe = (() => {
  const g1 = '#8c96a8', g2 = '#6f7a8e', bl = '#f4f6fa';
  const fl = (id, px, s) => part(id, px, 108, `<path d="M${px} 104C${px + s * 14} 110 ${px + s * 26} 132 ${px + s * 22} 150C${px + s * 14} 150 ${px + s * 4} 128 ${px - s * 2} 116Z" fill="${g2}"/>`);
  return { svg: () => svgWrap('', `<ellipse cx="115" cy="186" rx="60" ry="6" fill="#000" opacity=".1"/><g id="rbAll"><path d="M72 180C58 182 50 176 46 168C56 164 66 168 78 172Z" fill="${g2}"/><path d="M158 180C172 182 180 176 184 168C174 164 164 168 152 172Z" fill="${g2}"/>
    <path d="M115 70C68 88 58 150 76 182C100 194 130 194 154 182C172 150 162 88 115 70Z" fill="${g1}"/><ellipse cx="115" cy="140" rx="30" ry="40" fill="${bl}" opacity=".85"/>${fl('rbFL', 90, -1)}${fl('rbFR', 140, 1)}
    ${part('rbHd', 115, 80, `<circle cx="115" cy="62" r="28" fill="${g1}"/><ellipse cx="115" cy="74" rx="17" ry="12" fill="${bl}"/><ellipse cx="115" cy="68" rx="6" ry="4.5" fill="#2a2a33"/><ellipse cx="104" cy="56" rx="3.2" ry="4" fill="#1a1a22"/><ellipse cx="126" cy="56" rx="3.2" ry="4" fill="#1a1a22"/><circle cx="105" cy="55" r="1.1" fill="#fff"/><circle cx="127" cy="55" r="1.1" fill="#fff"/><path d="M104 74L82 70M104 77L82 78M126 74L148 70M126 77L148 78" stroke="#fff" stroke-width="1.6" stroke-linecap="round" fill="none"/><path d="M107 80Q115 86 123 80" stroke="#2a2a33" stroke-width="2" fill="none" stroke-linecap="round"/>`)}
    ${part('rbBall', 115, 34, `<circle cx="115" cy="22" r="15" fill="#fff"/><path d="M115 7A15 15 0 0 1 130 22L115 22Z" fill="#e0524a"/><path d="M115 37A15 15 0 0 1 100 22L115 22Z" fill="#3d86d6"/><path d="M100 22A15 15 0 0 1 115 7L115 22Z" fill="#ffd23f"/><path d="M130 22A15 15 0 0 1 115 37L115 22Z" fill="#4cc17a"/><circle cx="115" cy="22" r="15" fill="none" stroke="#2a2a33" stroke-opacity=".25" stroke-width="1.4"/>`)}</g>`),
    build(root, A) { const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['rbFL', 'rbFR', 'rbHd', 'rbBall']); const fl = $('#rbFL'), fr = $('#rbFR'), hd = $('#rbHd'), ball = $('#rbBall');
      // ball starts on the nose (travels with the head), then bounces high and lands again
      tl.to(hd, { rotation: 4, duration: .5, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 0).to(ball, { rotation: 4, duration: .5, yoyo: true, repeat: 1 }, 0);
      [.6, 1.0, 1.4].forEach(t => { tl.call(() => A('b-clap'), null, t + .13).to(fl, { rotation: -62, duration: .13, ease: 'power2.in' }, t).to(fr, { rotation: 62, duration: .13, ease: 'power2.in' }, t).to(fl, { rotation: 0, duration: .2 }, t + .15).to(fr, { rotation: 0, duration: .2 }, t + .15); });
      tl.to(hd, { rotation: -8, duration: .2, ease: 'power2.out' }, 2.0).to(ball, { y: '-=60', rotation: 200, duration: .45, ease: 'power2.out' }, 2.0).to(hd, { rotation: 0, duration: .3 }, 2.25).to(ball, { y: '+=60', rotation: 360, duration: .45, ease: 'power2.in' }, 2.45).call(() => A('c-bounce'), null, 2.9);
      tl.to(ball, { y: '-=14', duration: .16, yoyo: true, repeat: 1, ease: 'sine.out' }, 2.9).to(hd, { y: '+=3', duration: .12, yoyo: true, repeat: 1 }, 2.9);
      [3.3, 3.7].forEach(t => tl.to(fl, { rotation: -30, duration: .18, yoyo: true, repeat: 1 }, t).to(fr, { rotation: 30, duration: .18, yoyo: true, repeat: 1 }, t));
      sparkles(root, tl, 2.95, 115, 20, 4, '#ffd23f', 24);
      return tl; } }; })();

// 3. Zebra: trots in place (diagonal legs, head bobs, stripes), then raises its head and neighs
W.zebra = (() => {
  const st = `<pattern id="zbSt" patternUnits="userSpaceOnUse" width="14" height="14" patternTransform="rotate(-18)"><rect width="14" height="14" fill="#fff"/><rect width="6.5" height="14" fill="#23232b"/></pattern><pattern id="zbLg" patternUnits="userSpaceOnUse" width="20" height="16"><rect width="20" height="16" fill="#fff"/><rect y="0" width="20" height="7" fill="#23232b"/></pattern>`;
  const leg = (id, px, sh) => part(id, px, 128, `<rect x="${px - 6}" y="124" width="12" height="52" rx="5" fill="url(#zbLg)" stroke="#23232b" stroke-width="1.2"/><rect x="${px - 7}" y="168" width="14" height="10" rx="4" fill="#23232b"/>`);
  const ground0 = `<clipPath id="zbClip"><rect x="4" y="176" width="222" height="20"/></clipPath><g clip-path="url(#zbClip)"><g id="zbGr" stroke="#d9c7a8" stroke-width="5" stroke-linecap="round">${[12, 70, 128, 186].map(x => `<path d="M${x} 184H${x + 28}"/>`).join('')}</g></g>`;
  return { svg: () => svgWrap(st, `${ground0}<g id="zbAll">${leg('zbL1', 68)}${leg('zbL3', 142)}
    ${part('zbTl', 62, 98, `<path d="M62 98C44 100 40 124 46 140" stroke="#23232b" stroke-width="6" fill="none" stroke-linecap="round"/>`)}
    <rect x="58" y="86" width="104" height="48" rx="22" fill="url(#zbSt)" stroke="#23232b" stroke-width="1.4"/>
    ${part('zbNk', 150, 98, `<path d="M146 112L152 76L176 44L196 60L170 112Z" fill="url(#zbSt)" stroke="#23232b" stroke-width="1.4" stroke-linejoin="round"/><path d="M152 76L176 44" stroke="#23232b" stroke-width="7" stroke-linecap="round"/><path d="M176 44C190 34 214 44 220 62C222 72 210 76 198 70C188 66 180 60 176 44Z" fill="url(#zbSt)" stroke="#23232b" stroke-width="1.4"/><path d="M204 52C216 56 224 70 214 76C206 78 200 70 204 52Z" fill="#23232b"/><ellipse cx="217" cy="68" rx="2" ry="2.6" fill="#fff" opacity=".5"/><circle cx="196" cy="53" r="3" fill="#1a1010"/><circle cx="197" cy="52" r="1" fill="#fff"/><path d="M174 46L170 30L184 38Z" fill="#23232b"/><path id="zbMo" d="M206 74Q214 80 222 72" stroke="#7a2a2a" stroke-width="3" fill="none" stroke-linecap="round" opacity="0"/>`)}
    ${leg('zbL2', 84)}${leg('zbL4', 158)}</g>`),
    build(root, A) { const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['zbL1', 'zbL2', 'zbL3', 'zbL4', 'zbNk', 'zbTl']); [244, 302].forEach(x => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', `M${x} 184H${x + 28}`); $('#zbGr').appendChild(p); }); const q = s => $('#' + s), all = q('zbAll'), nk = q('zbNk');
      // trot 0 -> 2.4 : diagonal pairs (back-left with front-right) swing together
      const T = .3, n = 8;
      tl.call(() => A('b-hooves'), null, .05);
      [['zbL1', 1], ['zbL4', 1], ['zbL2', -1], ['zbL3', -1]].forEach(([id, ph]) => tl.fromTo(q(id), { rotation: ph * 24 }, { rotation: -ph * 24, immediateRender: false, duration: T, repeat: n - 1, yoyo: true, ease: 'sine.inOut' }, 0));
      tl.to(all, { y: '-=3', duration: T / 2, repeat: n * 2 - 1, yoyo: true, ease: 'sine.inOut' }, 0).to(nk, { rotation: 5, duration: T, repeat: n - 1, yoyo: true, ease: 'sine.inOut' }, 0).to(q('zbTl'), { rotation: 9, duration: .3, repeat: 7, yoyo: true }, 0);
      tl.to(q('zbGr'), { x: '-=60', duration: 2.4, ease: 'none' }, 0);
      tl.to([q('zbL1'), q('zbL2'), q('zbL3'), q('zbL4')], { rotation: 0, duration: .3 }, 2.4).to(nk, { rotation: -22, duration: .4, ease: 'power2.out' }, 2.5);
      tl.call(() => A('c-donkey'), null, 2.75).set(q('zbMo'), { opacity: 1 }, 2.75).to(nk, { rotation: -26, duration: .15, repeat: 5, yoyo: true }, 2.8).set(q('zbMo'), { opacity: 0 }, 3.85);
      waves(root, tl, 2.8, 236, 56, 1, '#7f8da3', 1.1);
      tl.to(q('zbL3'), { rotation: -20, duration: .2, yoyo: true, repeat: 1 }, 3.0).to(nk, { rotation: 0, duration: .5 }, 4.0);
      return tl; } }; })();

// 4. Bein (leg): a leg in shorts swings back, kicks a ball, the ball flies away and bounces
W.bein = (() => {
  const sk = SK;
  return { svg: () => svgWrap('', `${ground(184, 6, 224)}<g id="bnAll">
    <g><rect x="88" y="30" width="56" height="36" rx="10" fill="#4a78c8"/><rect x="96" y="60" width="18" height="118" rx="8" fill="${sk}"/><rect x="95" y="128" width="20" height="30" rx="4" fill="#fff"/><rect x="95" y="140" width="20" height="6" fill="#e0524a"/><path d="M92 170C92 160 118 160 120 170C132 172 134 184 122 184H94C88 184 88 174 92 170Z" fill="#e0524a"/></g>
    ${part('bnTh', 128, 62, `<rect x="114" y="30" width="30" height="48" rx="12" fill="#4a78c8"/><rect x="117" y="56" width="22" height="46" rx="10" fill="${sk}"/>` + part('bnSh', 128, 98, `<rect x="118" y="90" width="20" height="62" rx="9" fill="${sk}"/><rect x="117" y="128" width="22" height="26" rx="4" fill="#fff"/><rect x="117" y="138" width="22" height="6" fill="#e0524a"/><path d="M116 152C116 144 138 144 140 152C156 154 160 170 142 172H118C110 172 110 156 116 152Z" fill="#e0524a"/><path d="M122 164H150" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>`))}
    </g>${part('bnBall', 182, 168, `<circle cx="182" cy="168" r="13" fill="#fff" stroke="#2a2a33" stroke-width="1.6"/><path d="M182 160L188 165L186 172H178L176 169Z" fill="#2a2a33"/><path d="M170 164L176 169M194 164L188 165M178 172L176 180M186 172L188 180" stroke="#2a2a33" stroke-width="1.4"/>`)}`),
    build(root, A) { const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['bnTh', 'bnSh', 'bnBall']); const th = $('#bnTh'), sh = $('#bnSh'), ball = $('#bnBall');
      tl.to(th, { rotation: 26, duration: .6, ease: 'power2.inOut' }, .3).to(sh, { rotation: 42, duration: .6, ease: 'power2.inOut' }, .3);
      tl.call(() => A('b-whoosh'), null, 1.02).to(th, { rotation: -30, duration: .2, ease: 'power3.in' }, 1.0).to(sh, { rotation: -8, duration: .2, ease: 'power3.in' }, 1.0);
      tl.to(ball, { x: '+=150', rotation: 560, duration: 1.4, ease: 'none' }, 1.2).to(ball, { y: '-=95', duration: .55, ease: 'power2.out' }, 1.2).to(ball, { y: '+=95', duration: .55, ease: 'power2.in' }, 1.75).call(() => A('c-bounce'), null, 2.3).to(ball, { y: '-=26', duration: .22, ease: 'power2.out' }, 2.3).to(ball, { y: '+=26', duration: .22, ease: 'power2.in' }, 2.52).to(ball, { opacity: 0, duration: .25 }, 2.5);
      tl.to(th, { rotation: 0, duration: .6, ease: 'power2.inOut' }, 1.6).to(sh, { rotation: 0, duration: .6, ease: 'power2.inOut' }, 1.6);
      puffs(root, tl, 1.2, 188, 184, '#e8d9bf', 5, 24, 10);
      tl.set(ball, { x: 0, y: 0, opacity: 1, rotation: 0 }, 3.2);
      return tl; } }; })();

// 5. Finger: a fist with the INDEX finger up (thumb folded across, middle/ring/little fingers curled); the index wags side to side, then taps forward with a knock
W.finger = (() => {
  const sk = '#f6c9a0', sk2 = '#e3a574';
  return { svg: () => svgWrap('', `<ellipse cx="115" cy="188" rx="54" ry="5" fill="#000" opacity=".1"/><g id="fiAll">
    <path d="M82 128C80 112 84 104 96 104H140C152 104 156 114 154 128C154 152 144 176 124 184H104C90 176 82 152 82 128Z" fill="${sk}"/>
    <rect x="128" y="104" width="26" height="26" rx="13" fill="${sk}" stroke="${sk2}" stroke-width="1.6"/><rect x="112" y="102" width="26" height="30" rx="13" fill="${sk}" stroke="${sk2}" stroke-width="1.6"/><rect x="96" y="104" width="24" height="30" rx="12" fill="${sk}" stroke="${sk2}" stroke-width="1.6"/>
    <path d="M104 134Q122 142 148 134M110 120H124M130 118H142" stroke="${sk2}" stroke-width="2" fill="none" stroke-linecap="round"/>
    ${part('fiIx', 90, 114, `<rect x="80" y="26" width="22" height="96" rx="11" fill="${sk}" stroke="${sk2}" stroke-width="1.6"/><path d="M84 38C84 30 98 30 98 38V46H84Z" fill="#fff" opacity=".65"/><path d="M84 68H98M84 88H98" stroke="${sk2}" stroke-width="2.2" stroke-linecap="round"/>`)}
    <path d="M76 138C66 132 62 148 72 158C84 170 108 170 118 160C126 150 110 142 98 146C90 148 82 146 76 138Z" fill="${sk}" stroke="${sk2}" stroke-width="1.6"/><path d="M80 150C88 158 100 160 108 156" stroke="${sk2}" stroke-width="2" fill="none" stroke-linecap="round"/>
    <rect x="88" y="168" width="68" height="28" rx="8" fill="#4a78c8"/></g>`),
    build(root, A) { const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['fiIx']); const ix = $('#fiIx');
      tl.to(ix, { rotation: 22, duration: .22, ease: 'sine.out' }, .2).to(ix, { rotation: -22, duration: .4, yoyo: true, repeat: 3, ease: 'sine.inOut' }, .42).to(ix, { rotation: 0, duration: .2 }, 2.1);
      [2.5, 2.95, 3.4].forEach(t => tl.call(() => A('b-knock'), null, t + .12).to(ix, { rotation: 18, duration: .12, ease: 'power2.in' }, t).to(ix, { rotation: 0, duration: .18, ease: 'power2.out' }, t + .14));
      const g = fx2(root.querySelector('svg')); [-1, 1].forEach(s => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', 'M0 0L' + 10 * s + ' -8'); p.setAttribute('stroke', '#f0a81e'); p.setAttribute('stroke-width', 3); p.setAttribute('stroke-linecap', 'round'); p.setAttribute('opacity', 0); p.setAttribute('transform', `translate(${90 + s * 26} 22)`); g.appendChild(p); [2.62, 3.07, 3.52].forEach(t => tl.set(p, { opacity: 1 }, t).to(p, { opacity: 0, duration: .18 }, t + .1)); });
      return tl; } }; })();

// 6. hüpfen (to hop): a kid squats, springs up with arms raised and lands, three small hops
W.huepfen = (() => { const k = FRONT('hu', { shirt: '#ffd23f', pants: '#4a78c8' });
  return { svg: () => svgWrap('', `${ground(186, 40, 190)}${k.shadow}<g id="huAll">${k.legL}${k.legR}${k.torso}${k.armL}${k.armR}${k.head}</g>`).replace('viewBox="0 0 230 200"', 'viewBox="0 -30 230 230"'),
    build(root, A) { const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['huLL', 'huLR', 'huAL', 'huAR', 'huHd']); const all = $('#huAll'), sh = $('#huSh'), al = $('#huAL'), ar = $('#huAR'), ll = $('#huLL'), lr = $('#huLR'), hd = $('#huHd');
      for (let i = 0; i < 3; i++) { const t = .2 + i * 1.0;
        tl.to(all, { scaleY: .9, svgOrigin: '115 184', duration: .18, ease: 'power1.in' }, t).to([al, ar], { rotation: (j) => j ? -35 : 35, duration: .18 }, t)
          .call(() => A('c-boing'), null, t + .2).to(all, { scaleY: 1.04, duration: .1 }, t + .2).to(all, { y: '-=46', duration: .3, ease: 'power2.out' }, t + .2).to([al, ar], { rotation: (j) => j ? -150 : 150, duration: .25 }, t + .2).to(ll, { rotation: 18, duration: .25 }, t + .2).to(lr, { rotation: -18, duration: .25 }, t + .2).to(sh, { scaleX: .6, opacity: .07, svgOrigin: '115 184', duration: .3 }, t + .2)
          .to(all, { y: '+=46', scaleY: .94, duration: .3, ease: 'power2.in' }, t + .5).to(sh, { scaleX: 1, opacity: .12, duration: .3 }, t + .5).to(ll, { rotation: 0, duration: .2 }, t + .5).to(lr, { rotation: 0, duration: .2 }, t + .5)
          .call(() => A('b-stomp'), null, t + .8).to(all, { scaleY: 1, duration: .12 }, t + .8).to([al, ar], { rotation: 0, duration: .2 }, t + .8);
        puffs(root, tl, t + .8, 115, 184, '#e8d9bf', 5, 34, 8); }
      mouthOpen(tl, root, 'hu', .4, 3.2);
      return tl; } }; })();

// ---- shared pieces for the playground words ----
const sitter = (p, o, shin) => SIDE(p, o, shin);
const bounce = (el, tl, t, h, d = .2) => tl.to(el, { y: '-=' + h, duration: d, ease: 'power2.out' }, t).to(el, { y: '+=' + h, duration: d, ease: 'power2.in' }, t + d);

// 7. rennen (to run): a kid runs (side view): legs and arms swing, the ground and speed lines rush past
W.rennen = (() => { const sh = '#e0524a', pn = '#4a78c8', top = '#4cc17a', hair = '#5a3a24';
  const leg = (p, c1) => part(p + 'T', 112, 126, `<rect x="104" y="118" width="16" height="34" rx="8" fill="${c1}"/>` + part(p + 'S', 112, 150, `<rect x="105" y="146" width="14" height="32" rx="6" fill="${c1}"/><path d="M104 176C104 170 122 170 124 176C134 176 138 186 128 186H106C100 186 100 178 104 176Z" fill="${sh}"/>`));
  const arm = (p, c) => part(p + 'T', 114, 84, `<rect x="108" y="78" width="13" height="30" rx="6.5" fill="${c}"/>` + part(p + 'F', 114, 106, `<rect x="108" y="100" width="12" height="28" rx="6" fill="${SK}"/><circle cx="114" cy="128" r="7" fill="${SK}"/>`));
  return { svg: () => svgWrap('', `<clipPath id="reClip"><rect x="4" y="180" width="222" height="20"/></clipPath><g clip-path="url(#reClip)"><g id="reGr" stroke="#d9c7a8" stroke-width="5" stroke-linecap="round">${[6, 64, 122, 180].map(x => `<path d="M${x} 188H${x + 28}"/>`).join('')}</g></g><g id="reLn" stroke="#9fb4cc" stroke-width="3.4" stroke-linecap="round"><path d="M20 60H56M6 92H52M26 124H60M10 150H44"/></g><g id="reAll">${leg('reB', '#34589a')}${arm('reBa', '#2f9a5a')}
    <g id="reBody"><rect x="100" y="72" width="30" height="56" rx="14" fill="${top}" transform="rotate(12 115 125)"/><rect x="102" y="116" width="30" height="16" rx="7" fill="${pn}" transform="rotate(12 115 125)"/>
    <circle cx="106" cy="52" r="5" fill="${hair}"/><circle cx="124" cy="52" r="19" fill="${SK}"/><path d="M104 46C104 26 140 26 142 50C134 42 122 38 108 52Z" fill="${hair}"/><ellipse cx="133" cy="52" rx="2.4" ry="3.4" fill="${INK}"/><path d="M129 62Q135 66 140 60" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round"/></g>
    ${leg('reF', pn)}${arm('reFa', top)}</g>`),
    build(root, A) { const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); 
      // arms
      pv(root, ['reBT', 'reFT', 'reBaT', 'reFaT', 'reBS', 'reFS', 'reBaF', 'reFaF']); const q = s => $('#' + s); [238, 296, 354, 412].forEach(x => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', `M${x} 188H${x + 28}`); q('reGr').appendChild(p); });
      const cyc = (thigh, shin, t0, n) => { for (let i = 0; i < n; i++) { const t = t0 + i * .5;
        tl.to(thigh, { rotation: 38, duration: .25, ease: 'sine.inOut' }, t).to(shin, { rotation: 12, duration: .25 }, t)
          .to(thigh, { rotation: -42, duration: .25, ease: 'sine.inOut' }, t + .25).to(shin, { rotation: 82, duration: .12, ease: 'sine.out' }, t + .25).to(shin, { rotation: 6, duration: .13, ease: 'sine.in' }, t + .37); } };
      const N = 5; gsap.set([q('reFT'), q('reBT')], { rotation: -42 });
      cyc(q('reFT'), q('reFS'), 0, N); cyc(q('reBT'), q('reBS'), .25, N);
      // opposite arms: forearm bent, upper arm swings
      [['reFT', 'reBT']].forEach(() => 0);
      const armAnim = (el, t0, a, b) => { for (let i = 0; i < N; i++) tl.to(el, { rotation: a, duration: .25, ease: 'sine.inOut' }, t0 + i * .5).to(el, { rotation: b, duration: .25, ease: 'sine.inOut' }, t0 + i * .5 + .25); };
      armAnim(q('reBaT'), 0, -50, 50); armAnim(q('reFaT'), .25, -50, 50); gsap.set([q('reBaF'), q('reFaF')], { rotation: -80 });
      tl.to(q('reAll'), { y: '-=4', duration: .125, repeat: N * 4 - 1, yoyo: true, ease: 'sine.inOut' }, 0);
      tl.to(q('reGr'), { x: '-=170', duration: N * .5, ease: 'none' }, 0).fromTo(q('reLn'), { x: 0, opacity: .8 }, { x: -22, opacity: .15, duration: .25, repeat: N * 2 - 1, ease: 'none', immediateRender: false }, 0);
      for (let i = 0; i < N * 2; i++) tl.call(() => A('b-stomp'), null, .1 + i * .25);
      return tl; } }; })();

// 8. malen (to paint): a kid paints a picture on an easel; the brush moves and the colourful picture appears
W.malen = (() => { const k = FRONT('ml', { shirt: '#b77bd6', pants: '#4a78c8' });
  return { svg: () => svgWrap('', `${ground(186, 8, 222)}<g id="mlEasel"><path d="M44 186L58 40M112 186L98 40M78 186V150" stroke="#b07a42" stroke-width="7" stroke-linecap="round"/><rect x="26" y="36" width="104" height="86" rx="6" fill="#fff" stroke="#b07a42" stroke-width="6"/><rect x="34" y="134" width="88" height="8" rx="3" fill="#b07a42"/>
    <g fill="none" stroke-linecap="round" stroke-linejoin="round"><path id="mlS1" d="M40 106C60 82 92 82 116 106" stroke="#4cc17a" stroke-width="9"/><path id="mlS2" d="M44 60C52 44 72 44 80 56" stroke="#ffd23f" stroke-width="9" opacity="0"/><circle id="mlS3" cx="100" cy="60" r="11" fill="#ffd23f" stroke="none" opacity="0"/><path id="mlS4" d="M52 112C52 98 60 90 66 92" stroke="#e0524a" stroke-width="7"/></g></g>
    <g transform="translate(70 0)" id="mlKid">${k.shadow.replace('cx="115"', 'cx="115"')}${k.legL}${k.legR}${k.torso}${k.armR}${k.head}<g id="mlArmW">${part('mlAL', 96, 80, `<rect x="91" y="76" width="10" height="40" rx="5" fill="${SK}" transform="rotate(0)"/><rect x="89.5" y="76" width="13" height="22" rx="6" fill="#b77bd6"/><circle cx="96" cy="116" r="6.5" fill="${SK}"/><rect x="92" y="112" width="3.4" height="30" rx="1.7" fill="#b07a42"/><path d="M91.5 138C91 154 101 154 100.5 138Z" fill="#e0524a"/>`).replace('translate(96 80)', 'translate(96 80) rotate(98)')}</g></g>`),
    build(root, A) { const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['mlAL', 'mlHd']); const ar = $('#mlAL'), hd = $('#mlHd');
      // arm points left (toward canvas) holding the brush; swing it
      tl.set(ar, { rotation: 98 }, 0); const paths = ['#mlS1', '#mlS4'].map($);
      ['#mlS1', '#mlS2', '#mlS4'].forEach(i => gsap.set($(i), { opacity: 0 })); paths.forEach(p => { const L = p.getTotalLength(); gsap.set(p, { strokeDasharray: L, strokeDashoffset: L }); });
      const L2 = $('#mlS2').getTotalLength(); gsap.set($('#mlS2'), { strokeDasharray: L2, strokeDashoffset: L2, opacity: 0 }); gsap.set($('#mlS3'), { scale: 0, svgOrigin: '100 60', opacity: 0 });
      tl.call(() => A('b-write'), null, .2).set($('#mlS1'), { opacity: 1 }, .2).set($('#mlS4'), { opacity: 1 }, 1.3).set($('#mlS2'), { opacity: 1 }, 1.8);
      tl.to(ar, { rotation: 78, duration: .5, ease: 'sine.inOut' }, .2).to($('#mlS1'), { strokeDashoffset: 0, duration: 1.1, ease: 'sine.inOut' }, .2).to(ar, { rotation: 110, duration: .6, ease: 'sine.inOut' }, .7)
        .to(ar, { rotation: 120, duration: .45, ease: 'sine.inOut' }, 1.3).to($('#mlS4'), { strokeDashoffset: 0, duration: .7 }, 1.3)
        .call(() => A('b-write'), null, 1.8).to(ar, { rotation: 66, duration: .5, ease: 'sine.inOut' }, 1.8).to($('#mlS2'), { strokeDashoffset: 0, duration: .5 }, 1.8)
        .to(ar, { rotation: 62, duration: .4 }, 2.3).set($('#mlS3'), { opacity: 1 }, 2.4).to($('#mlS3'), { scale: 1, duration: .4, ease: 'back.out(2)' }, 2.4).to(ar, { rotation: 98, duration: .5 }, 2.9);
      tl.to(hd, { rotation: -5, duration: .5, yoyo: true, repeat: 3, ease: 'sine.inOut' }, .2);
      sparkles(root, tl, 2.8, 78, 80, 4, '#ffd23f', 40);
      tl.call(() => { /* sparkle chime */ A('c-sparkle2'); }, null, 2.8);
      return tl; } }; })();

// 9. klettern (to climb): a kid climbs a ladder frame: reaches up with one hand then the other, lifts a foot, pulls up, three times
W.klettern = (() => { const k = FRONT('kl', { shirt: '#ff8a3d', pants: '#4a78c8', shoe: '#2f9a5a' });
  const rungs = Array.from({ length: 7 }, (_, i) => `<rect x="68" y="${35 + 24 * i - 3}" width="98" height="6" rx="3" fill="#c8955a"/>`).join('');
  const A0 = (s, r) => s.replace(/transform="translate\((\d+) (\d+)\)"/, `transform="translate($1 $2) rotate(${r}) scale(1 .93)"`);
  return { svg: () => svgWrap('', `<rect x="62" y="14" width="9" height="174" rx="4" fill="#a8743a"/><rect x="163" y="14" width="9" height="174" rx="4" fill="#a8743a"/>${rungs}${ground(188, 40, 190)}<g id="klAll"><g transform="translate(0 1) translate(115 190) scale(.75) translate(-115 -190)">${k.legL}${k.legR}${k.torso}${A0(k.armL, 165)}${A0(k.armR, -165)}${k.head}</g></g>`),
    build(root, A) { const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['klLL', 'klLR', 'klAL', 'klAR', 'klHd']); const q = s => $('#' + s), all = q('klAll');
      const C = 2.3, N = 2;
      for (let c = 0; c < N; c++) { const t = .3 + c * C;
        tl.to(q('klAR'), { scaleY: 1.8, duration: .35, ease: 'power2.out' }, t).call(() => A('b-knock'), null, t + .35).to(q('klHd'), { rotation: -6, duration: .3 }, t)
          .to(q('klAL'), { scaleY: 1.8, duration: .35, ease: 'power2.out' }, t + .5).call(() => A('b-knock'), null, t + .85)
          .to(q('klLL'), { scaleY: .43, duration: .3 }, t + 1.0).call(() => A('b-knock'), null, t + 1.3).to(q('klLR'), { scaleY: .43, duration: .3 }, t + 1.3).call(() => A('b-knock'), null, t + 1.6)
          .to(q('klHd'), { rotation: 0, duration: .3 }, t + 1.6)
          .to(all, { y: '-=24', duration: .5, ease: 'power1.inOut' }, t + 1.7).to([q('klLL'), q('klLR')], { scaleY: 1, duration: .5, ease: 'power1.inOut' }, t + 1.7).to([q('klAL'), q('klAR')], { scaleY: .93, duration: .5, ease: 'power1.inOut' }, t + 1.7); }
      mouthOpen(tl, root, 'kl', 1.5, 2.2);
      sparkles(root, tl, .3 + N * C - .1, 115, 40, 4, '#ffd23f', 30);
      tl.call(() => A('c-sparkle2'), null, .3 + N * C - .1).to(all, { y: '+=0', duration: .3 }, .3 + N * C + .3);
      return tl; } }; })();

// 10. rutschen (to slide): a kid sits at the top of a slide, pushes off and slides down, lands with arms up
W.rutschen = (() => { const k = sitter('ru', { shirt: '#4cc17a', pants: '#4a78c8' }, 28), S = .62;
  const P0 = [90, 66], P1 = [138, 134], P2 = [184, 172], bz = t => [(1 - t) * (1 - t) * P0[0] + 2 * (1 - t) * t * P1[0] + t * t * P2[0], (1 - t) * (1 - t) * P0[1] + 2 * (1 - t) * t * P1[1] + t * t * P2[1]], tg = t => Math.atan2(2 * (1 - t) * (P1[1] - P0[1]) + 2 * t * (P2[1] - P1[1]), 2 * (1 - t) * (P1[0] - P0[0]) + 2 * t * (P2[0] - P1[0]));
  const ladder = Array.from({ length: 6 }, (_, i) => `<rect x="8" y="${88 + i * 17}" width="24" height="5" rx="2.5" fill="#c8955a"/>`).join('');
  return { svg: () => svgWrap('', `${ground(188, 4, 224)}<rect x="6" y="72" width="6" height="116" rx="3" fill="#a8743a"/><rect x="28" y="72" width="6" height="116" rx="3" fill="#a8743a"/>${ladder}<rect x="38" y="72" width="6" height="116" rx="3" fill="#d9a766"/><rect x="92" y="72" width="6" height="116" rx="3" fill="#d9a766"/>
    <rect x="28" y="66" width="76" height="8" rx="3" fill="#e0524a"/><path d="M90 73Q138 141 187 179" stroke="#2f6fb5" stroke-width="15" fill="none" stroke-linecap="round"/><path d="M90 69Q138 137 183 175" stroke="#8cc8f4" stroke-width="5" fill="none" stroke-linecap="round"/>
    <g id="ruKid" transform="translate(66 56) scale(${S})">${k.thigh}${k.torso}${k.arm}${k.head}</g>`),
    build(root, A) { const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['ruTh', 'ruSn', 'ruAr', 'ruHd']); const kid = $('#ruKid'), th = $('#ruTh'), sn = $('#ruSn'), ar = $('#ruAr'), hd = $('#ruHd'), pr = { t: 0 };
      const place = () => { const [x, y] = bz(pr.t), a = tg(pr.t); const nx = Math.sin(a), ny = -Math.cos(a); kid.setAttribute('transform', `translate(${(x + nx * 8 * S).toFixed(1)} ${(y + ny * 8 * S - 1).toFixed(1)}) rotate(${(a * 180 / Math.PI).toFixed(1)}) scale(${S})`); };
      tl.to(ar, { rotation: -50, duration: .3 }, .2).to(hd, { rotation: -6, duration: .3 }, .2);
      // scoot to the edge, legs straighten, push off
      const sc = { x: 66 }; tl.to(sc, { x: 88, duration: .5, ease: 'power1.inOut', onUpdate: () => kid.setAttribute('transform', `translate(${sc.x.toFixed(1)} ${(66 - 8 * S - 1).toFixed(1)}) scale(${S})`) }, .5).to(sn, { rotation: -88, duration: .4 }, .6).to(ar, { rotation: -150, duration: .3 }, .9);
      tl.call(() => A('b-whoosh'), null, 1.15); mouthOpen(tl, root, 'ru', 1.15, 2.3);
      tl.to(pr, { t: 1, duration: 1.1, ease: 'power2.in', onUpdate: place }, 1.15).to(ar, { rotation: -160, duration: .3 }, 1.2);
      tl.call(() => A('c-bounce'), null, 2.28).to(kid, { y: '-=6', duration: .15, yoyo: true, repeat: 1 }, 2.3);
      puffs(root, tl, 2.28, 190, 186, '#e8d9bf', 5, 28, 8); sparkles(root, tl, 2.4, 172, 130, 3, '#ffd23f', 18);
      tl.to({}, { duration: .5 }, 2.6);
      return tl; } }; })();

// 11. schaukeln (to swing): a kid swings on a swing, higher and higher, legs pump
W.schaukeln = (() => { const k = sitter('sw', { shirt: '#e0527a', pants: '#4a78c8' }, 30), S = .7;
  return { svg: () => svgWrap('', `${ground(188, 6, 224)}<g stroke="#a8743a" stroke-width="7" stroke-linecap="round"><path d="M66 22L26 188M66 22L104 188M164 22L126 188M164 22L204 188"/></g><rect x="56" y="16" width="118" height="10" rx="4" fill="#c8955a"/>
    <g id="swAll"><path d="M110 26L106 120M120 26L124 120" stroke="#8a6a44" stroke-width="2.6" stroke-linecap="round"/><rect x="98" y="118" width="34" height="7" rx="3.5" fill="#e0524a"/><g id="swKid" transform="translate(113 118) scale(${S})">${k.thigh}${k.torso}${k.arm}${k.head}</g></g>`),
    build(root, A) { const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['swTh', 'swSn', 'swAr', 'swHd']); const all = $('#swAll'), sn = $('#swSn'), ar = $('#swAr'), th = $('#swTh');
      gsap.set(all, { svgOrigin: '115 22' }); gsap.set(ar, { rotation: -45 });
      const amps = [20, -28, 32, -34, 34, -34]; let t = .2;
      tl.to(all, { rotation: amps[0], duration: .6, ease: 'sine.out' }, t); t += .6;
      amps.slice(1).forEach((a, i) => { const d = 1.0; tl.to(all, { rotation: a, duration: d, ease: 'sine.inOut' }, t);
        const fwd = a < 0; tl.to(sn, { rotation: fwd ? -75 : 18, duration: d * .8, ease: 'sine.inOut' }, t).call(() => A('b-breeze'), null, t + d * .35); if (fwd) mouthOpen(tl, root, 'sw', t + d * .5, t + d * .9); t += d; });
      tl.to(all, { rotation: 0, duration: .8, ease: 'sine.inOut' }, t).to(sn, { rotation: 0, duration: .8 }, t);
      return tl; } }; })();

// 12. wippen (to see-saw): two kids on a see-saw, up and down in turn, each landing with a bump
W.wippen = (() => { const a = sitter('wa', { shirt: '#ffd23f', pants: '#4a78c8' }, 28), b = sitter('wb', { shirt: '#4cc17a', pants: '#b77bd6', hair: '#2a1d1d' }, 28), S = .62, PV = [115, 150], D = 74;
  return { svg: () => svgWrap('', `${ground(188, 6, 224)}<path d="M115 150L88 188H142Z" fill="#a8743a"/><rect id="wpPl" x="20" y="144" width="190" height="9" rx="4.5" fill="#e0524a"/>
    <g id="waK" transform="translate(${PV[0] - D} ${PV[1] - 5}) scale(${S})">${a.thigh}${a.torso}${a.arm}${a.head}</g><g id="wbK" transform="translate(${PV[0] + D} ${PV[1] - 5}) scale(${-S} ${S})">${b.thigh}${b.torso}${b.arm}${b.head}</g><circle cx="115" cy="148" r="4" fill="#fff" opacity=".8"/>`),
    build(root, A) { const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['waSn', 'wbSn', 'waAr', 'wbAr', 'waTh', 'wbTh']); const pl = $('#wpPl'), ka = $('#waK'), kb = $('#wbK'), pr = { a: 0 }; gsap.set([$('#waAr'), $('#wbAr')], { rotation: -40 }); gsap.set([$('#waSn'), $('#wbSn')], { rotation: -60 });
      const upd = () => { const th = pr.a * Math.PI / 180, c = Math.cos(th), s = Math.sin(th), nx = s, ny = -c, off = 5 + 4;
        pl.setAttribute('transform', `rotate(${pr.a} ${PV[0]} ${PV[1] + .5})`);
        ka.setAttribute('transform', `translate(${(PV[0] - D * c + nx * off).toFixed(1)} ${(PV[1] - D * s + ny * off).toFixed(1)}) scale(${S})`);
        kb.setAttribute('transform', `translate(${(PV[0] + D * c + nx * off).toFixed(1)} ${(PV[1] + D * s + ny * off).toFixed(1)}) scale(${-S} ${S})`); };
      upd(); let t = .2; const seq = [14, -14, 14, -14, 14]; const dir = [1, -1, 1, -1, 1];
      tl.to(pr, { a: -12, duration: .4, ease: 'sine.inOut', onUpdate: upd }, t); t += .4; // wind-up: left up, right down
      seq.forEach((a, i) => { const d = .85; tl.to(pr, { a: a, duration: d, ease: 'sine.inOut', onUpdate: upd }, t);
        const leftDown = a > 0; // a>0: right end goes down?  clockwise: right end moves down
        const dKid = leftDown ? 'wb' : 'wa', uKid = leftDown ? 'wa' : 'wb';
        tl.to($('#' + dKid + 'Sn'), { rotation: -88, duration: .25 }, t + d - .25).to($('#' + uKid + 'Sn'), { rotation: 5, duration: .3 }, t + .2);
        tl.call(() => A('c-bounce'), null, t + d).call(() => {}, null, t); puffs(root, tl, t + d, leftDown ? PV[0] + D : PV[0] - D, 188, '#e8d9bf', 4, 22, 8); mouthOpen(tl, root, leftDown ? 'wa' : 'wb', t + .2, t + .7); t += d; });
      tl.to(pr, { a: 0, duration: .5, ease: 'sine.inOut', onUpdate: upd }, t);
      return tl; } }; })();
return W;})());
