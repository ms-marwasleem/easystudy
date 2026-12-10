/* ANIMATED PICTURES, group 1 of the other subjects (Sonnet's own drawings): bird, rabbit, horse, tiger, monkey, fox, snake, cow. */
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

// =====================================================================================================================
// PFERD / horse / حصان: throws its head back and neighs (mouth opens, sound waves, mane flies), then trots off on four moving legs
W.horse = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="hoB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d98a45"/><stop offset="1" stop-color="#a9591f"/></linearGradient><linearGradient id="hoD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c47a38"/><stop offset="1" stop-color="#8f4a18"/></linearGradient><linearGradient id="hoM" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5a3016"/><stop offset="1" stop-color="#2e170a"/></linearGradient></defs>
  <g id="hoAll"><ellipse cx="104" cy="176" rx="72" ry="6" fill="#000" opacity=".12"/>
  ${legP('hoLBF', 74, 112, 62, 13, '#a9591f', '#3a2412')}${legP('hoLFF', 140, 112, 62, 13, '#a9591f', '#3a2412')}
  ${part('hoTail', 52, 92, '<path d="M54 90C30 96 20 124 30 152C36 140 40 130 46 124C44 140 46 152 52 162C58 142 56 118 60 100Z" fill="url(#hoM)"/>')}
  <g id="hoBody"><ellipse cx="104" cy="100" rx="58" ry="29" fill="url(#hoB)"/><ellipse cx="100" cy="116" rx="48" ry="12" fill="#e4a468" opacity=".55"/><path d="M76 78Q104 70 132 78" stroke="#fff" stroke-opacity=".18" stroke-width="6" fill="none" stroke-linecap="round"/></g>
  ${legP('hoLBN', 60, 114, 62, 15, '#c47a38', '#3a2412')}${legP('hoLFN', 128, 114, 62, 15, '#c47a38', '#3a2412')}
  ${part('hoHead', 134, 84, `<path d="M122 86C126 60 140 36 158 28L178 50C166 62 160 80 158 102Z" fill="url(#hoB)"/>
    <path d="M154 22C148 38 136 56 124 80C132 56 138 40 152 26" fill="none"/>
    <path d="M160 24C146 34 134 56 124 82" stroke="#3a1c0a" stroke-width="13" fill="none" stroke-linecap="round" id="hoManeP"/>
    <path d="M154 26C140 40 130 60 124 80M162 26C150 40 138 58 130 82" stroke="#5a3016" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>
    <ellipse cx="177" cy="50" rx="31" ry="15" transform="rotate(52 177 50)" fill="url(#hoB)"/>
    <ellipse cx="194" cy="73" rx="12.5" ry="10" transform="rotate(52 194 73)" fill="#f1c9a2"/>
    <path d="M162 24L158 6L172 18Z" fill="#a9591f"/><path d="M162 22L160 11L168 18Z" fill="#f2a7a0"/>
    <path d="M168 28Q176 14 186 26Q178 34 168 34Z" fill="#3a1c0a"/>
    <ellipse cx="200" cy="77" rx="3.4" ry="2.4" transform="rotate(52 200 77)" fill="#5a3016"/>
    <ellipse cx="177" cy="46" rx="5.5" ry="6.4" fill="#2a1710"/><circle cx="178.8" cy="44" r="2" fill="#fff"/><path d="M170 39Q177 35 184 39" stroke="#3a1c0a" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path id="hoSmile" d="M190 83Q198 86 205 80" stroke="#6b3412" stroke-width="2" fill="none" stroke-linecap="round"/>
    <g id="hoMouth" opacity="0"><path d="M188 80L206 68L212 80L198 92Z" fill="#7d1f2a"/><path d="M190 80L206 70L208 74L194 84Z" fill="#fff"/><ellipse cx="203" cy="82" rx="6" ry="3" transform="rotate(-30 203 82)" fill="#ff8fa0"/></g>`)}
  </g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['hoLBF', 'hoLFF', 'hoLBN', 'hoLFN', 'hoTail', 'hoHead']);
    const head = $('#hoHead'), mouth = $('#hoMouth'), smile = $('#hoSmile'), all = $('#hoAll'), tail = $('#hoTail'), body = $('#hoBody');
    tl.call(() => A('b-neigh'), null, .05);
    // head thrown back, mouth open, twice
    tl.to(head, { rotation: -16, duration: .25, ease: 'power2.out' }, .05).set(smile, { opacity: 0 }, .08).set(mouth, { opacity: 1 }, .08).to(body, { rotation: -2, svgOrigin: '60 110', duration: .25 }, .05)
      .to(head, { rotation: -10, duration: .3, yoyo: true, repeat: 3, ease: 'sine.inOut' }, .35)
      .to(mouth, { scaleY: .6, svgOrigin: '200 80', duration: .3, yoyo: true, repeat: 3, ease: 'sine.inOut' }, .35)
      .to(tail, { rotation: 14, duration: .25, yoyo: true, repeat: 7, ease: 'sine.inOut' }, .1);
    waves(root, tl, .2, 214, 70, 1, '#7f8da3', 1); waves(root, tl, 1.0, 214, 70, 1, '#7f8da3', .8);
    tl.to(head, { rotation: 0, duration: .3, ease: 'power2.inOut' }, 1.9).set(mouth, { opacity: 0 }, 2.0).set(smile, { opacity: 1 }, 2.0).to(body, { rotation: 0, duration: .3 }, 1.9);
    // trots off to the right: diagonal pairs, head nodding, tail swinging
    tl.call(() => A('b-hooves'), null, 2.1);
    walk(tl, 2.1, { all, dist: 340, dur: 2.9, step: .42, amp: 26, legs: [[$('#hoLFN'), 0], [$('#hoLBF'), 0], [$('#hoLFF'), 1], [$('#hoLBN'), 1]], tail, tailAmp: 10 });
    tl.to(head, { rotation: 5, duration: .21, yoyo: true, repeat: 13, ease: 'sine.inOut' }, 2.1); return tl; }
};
// =====================================================================================================================
// HASE / rabbit / أرنب: ears and nose twitch, it nibbles a carrot (crunch) and hops away on three real hops
W.rabbit = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="raB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf7f2"/><stop offset="1" stop-color="#cfc4b6"/></linearGradient><linearGradient id="raH" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#efe7dc"/><stop offset="1" stop-color="#bfb2a2"/></linearGradient><linearGradient id="raC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffa43a"/><stop offset="1" stop-color="#e2681a"/></linearGradient></defs>
  <ellipse id="raSh" cx="108" cy="176" rx="68" ry="6" fill="#000" opacity=".12"/>
  <g id="raAll">
  ${part('raTail', 58, 138, '<circle cx="56" cy="142" r="12" fill="#fff"/><circle cx="52" cy="139" r="7" fill="#f4efe9"/>')}
  <g id="raBody"><ellipse cx="104" cy="128" rx="48" ry="40" fill="url(#raB)"/><ellipse cx="122" cy="148" rx="26" ry="20" fill="#fffdf9" opacity=".9"/></g>
  ${part('raHaunch', 88, 140, '<ellipse cx="88" cy="142" rx="28" ry="26" fill="url(#raH)"/><ellipse cx="94" cy="132" rx="14" ry="10" fill="#fff" opacity=".35"/>')}
  ${part('raFoot', 96, 170, '<ellipse cx="102" cy="168" rx="30" ry="9" fill="#cfc4b6"/><ellipse cx="108" cy="166" rx="22" ry="5" fill="#fbf7f2"/>')}
  ${part('raPaw', 150, 150, '<ellipse cx="146" cy="162" rx="12" ry="8" fill="#e9e0d4"/><ellipse cx="158" cy="162" rx="11" ry="7.5" fill="#f4efe9"/>')}
  ${part('raCarrot', 212, 120, '<path d="M212 112L170 118Q166 120 170 124L212 128Z" fill="url(#raC)"/><path d="M186 116L184 126M196 115L194 127M204 114L203 127" stroke="#c75a10" stroke-width="1.6" stroke-linecap="round"/><path d="M212 120C220 108 226 106 232 108C228 112 224 116 214 122C224 120 230 124 232 130C224 130 218 128 212 124Z" fill="#4fae3a"/>')}
  ${part('raHead', 140, 112, `<ellipse cx="148" cy="96" rx="30" ry="26" fill="url(#raB)"/><ellipse cx="164" cy="108" rx="16" ry="11" fill="#fffdf9"/>
    ${part('raEarB', 134, 76, '<ellipse cx="128" cy="38" rx="10" ry="36" transform="rotate(-8 128 38)" fill="url(#raH)"/><ellipse cx="128" cy="40" rx="5" ry="27" transform="rotate(-8 128 40)" fill="#f4b6c2"/>')}
    ${part('raEarF', 152, 74, '<ellipse cx="156" cy="34" rx="10.5" ry="38" transform="rotate(10 156 34)" fill="url(#raB)"/><ellipse cx="156" cy="36" rx="5.5" ry="29" transform="rotate(10 156 36)" fill="#f9bfca"/>')}
    <ellipse cx="156" cy="90" rx="5" ry="6.4" fill="#2a1d1d"/><circle cx="157.8" cy="88" r="2" fill="#fff"/><ellipse cx="150" cy="104" rx="7" ry="4.4" fill="#f9b3b8" opacity=".7"/>
    ${part('raNose', 174, 102, '<ellipse cx="175" cy="102" rx="4.4" ry="3.4" fill="#ff8fa3"/>')}
    <path d="M175 105L175 110" stroke="#9a6a6a" stroke-width="1.6" stroke-linecap="round"/>
    <path id="raMc" d="M175 110Q170 116 164 112" stroke="#9a6a6a" stroke-width="1.8" fill="none" stroke-linecap="round"/><g id="raMo" opacity="0"><ellipse cx="170" cy="114" rx="5" ry="4" fill="#8a2f40"/><rect x="167" y="110" width="4" height="5" rx="1" fill="#fff"/></g>
    <path d="M178 102L196 98M178 105L197 106M177 107L194 114" stroke="#a89c8e" stroke-width="1.3" stroke-linecap="round"/>`)}
  </g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['raTail', 'raHaunch', 'raFoot', 'raPaw', 'raCarrot', 'raHead', 'raEarB', 'raEarF', 'raNose']);
    const head = $('#raHead'), eb = $('#raEarB'), ef = $('#raEarF'), nose = $('#raNose'), mc = $('#raMc'), mo = $('#raMo'), carrot = $('#raCarrot'), all = $('#raAll'), body = $('#raBody'), haunch = $('#raHaunch'), foot = $('#raFoot'), tail = $('#raTail');
    // 1) sniff: nose twitches, ears turn
    tl.to(nose, { scale: 1.25, duration: .08, yoyo: true, repeat: 9, ease: 'sine.inOut' }, .1).to(ef, { rotation: 9, duration: .18, yoyo: true, repeat: 3 }, .15).to(eb, { rotation: -10, duration: .2, yoyo: true, repeat: 3 }, .25).to(head, { rotation: 3, duration: .2, yoyo: true, repeat: 3 }, .1);
    // 2) nibbles the carrot: three bites, the carrot gets shorter
    [1.0, 1.55, 2.1].forEach((t, i) => { tl.call(() => A('de-bite-crunch'), null, t).set(mc, { opacity: 0 }, t).set(mo, { opacity: 1 }, t).to(head, { rotation: 7, duration: .1, ease: 'power2.out' }, t).to(carrot, { scaleX: 1 - (i + 1) * .2, duration: .1 }, t + .05)
      .set(mo, { opacity: 0 }, t + .22).set(mc, { opacity: 1 }, t + .22).to(head, { rotation: 0, duration: .15 }, t + .2).to(head, { rotation: 5, duration: .1, yoyo: true, repeat: 1 }, t + .3); });
    tl.to(nose, { scale: 1.2, duration: .09, yoyo: true, repeat: 7 }, 1.0);
    // 3) it crouches (the carrot stays in its paws) and hops off: three hops (arc up and down), ears laid back, hind foot kicks
    tl.to(body, { scaleY: .92, svgOrigin: '104 168', duration: .2 }, 2.6).to(ef, { rotation: 22, duration: .25 }, 2.75).to(eb, { rotation: 12, duration: .25 }, 2.75);
    const sh = $('#raSh'), paw = $('#raPaw');
    for (let i = 0; i < 3; i++) { const t = 2.85 + i * .62;
      tl.call(() => A('boing'), null, t).to(all, { x: '+=' + 112, duration: .58, ease: 'none' }, t).to(all, { y: -46, duration: .29, ease: 'power2.out' }, t).to(all, { y: 0, duration: .29, ease: 'power2.in' }, t + .29)
        // the shadow stays on the ground, follows sideways, gets smaller and fainter while the rabbit is high, bigger when it lands
        .to(sh, { x: '+=' + 112, duration: .58, ease: 'none' }, t).to(sh, { scaleX: .6, scaleY: .6, opacity: .06, svgOrigin: '108 176', duration: .29, ease: 'power2.out' }, t).to(sh, { scaleX: 1, scaleY: 1, opacity: .12, svgOrigin: '108 176', duration: .29, ease: 'power2.in' }, t + .29)
        // legs: push off (hind leg + haunch stretch back), trail behind in the air, fold forward to land; front paws tuck up
        .to(haunch, { rotation: 22, svgOrigin: '90 140', duration: .2, ease: 'power2.out' }, t).to(foot, { rotation: 58, svgOrigin: '90 140', duration: .2, ease: 'power2.out' }, t).to(paw, { rotation: -30, svgOrigin: '150 152', duration: .2 }, t)
        .to(haunch, { rotation: 0, svgOrigin: '90 140', duration: .3, ease: 'power2.inOut' }, t + .27).to(foot, { rotation: 0, svgOrigin: '90 140', duration: .3, ease: 'power2.inOut' }, t + .27).to(paw, { rotation: 0, svgOrigin: '150 152', duration: .25 }, t + .3)
        .to(body, { rotation: -8, svgOrigin: '104 150', duration: .25, ease: 'power1.out' }, t).to(body, { rotation: 0, duration: .3 }, t + .3).to(tail, { rotation: 18, duration: .29, yoyo: true, repeat: 1 }, t); }
    return tl; }
};
// =====================================================================================================================
// VOGEL / bird / طائر: sings two cheerful chirps on its twig (beak opens, music notes float up, wing shivers), then flaps up and away
W.bird = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="biB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a06a44"/><stop offset="1" stop-color="#6e4328"/></linearGradient><linearGradient id="biR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffa24d"/><stop offset="1" stop-color="#f06a22"/></linearGradient><linearGradient id="biT" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a6a3c"/><stop offset="1" stop-color="#6b4424"/></linearGradient></defs>
  <g id="biTwig"><path d="M22 160C70 152 150 152 214 146" stroke="url(#biT)" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M170 150C176 138 188 134 198 136C192 144 184 150 172 152Z" fill="#5fb84a"/><path d="M52 156C54 168 66 172 76 170C72 162 64 158 54 156Z" fill="#4fa23c"/></g>
  <ellipse id="biSh" cx="108" cy="154" rx="36" ry="4" fill="#000" opacity=".1"/>
  <g id="biAll">
  ${part('biTail', 84, 116, '<path d="M88 112L36 132L40 142L90 130Z" fill="url(#biB)"/><path d="M40 132L88 118" stroke="#4c2d17" stroke-width="2" opacity=".5"/>')}
  <path d="M100 138L98 152M116 138L118 152" stroke="#c98a3c" stroke-width="3.4" stroke-linecap="round"/><path d="M92 152L106 152M112 152L126 152" stroke="#c98a3c" stroke-width="3" stroke-linecap="round"/>
  <g id="biBody"><ellipse cx="108" cy="110" rx="36" ry="32" transform="rotate(-6 108 110)" fill="url(#biB)"/><path d="M96 118C98 138 128 142 140 118C136 104 120 98 108 102Z" fill="url(#biR)"/></g>
  ${part('biHead', 132, 98, `<circle cx="138" cy="84" r="22" fill="url(#biB)"/><path d="M126 94C134 106 156 104 160 90C150 96 136 98 126 94Z" fill="url(#biR)"/>
    ${part('biBeakU', 158, 82, '<path d="M156 76L176 84L158 85Z" fill="#ffc93a" stroke="#d99a1a" stroke-width="1"/>')}${part('biBeakL', 158, 86, '<path d="M158 86L174 86L158 92Z" fill="#f2b020" stroke="#d99a1a" stroke-width="1"/>')}
    <g id="biMouth" opacity="0"><path d="M158 85L173 85L158 91Z" fill="#8a2f40"/></g>
    <circle cx="146" cy="80" r="4.6" fill="#241a18"/><circle cx="147.6" cy="78.4" r="1.6" fill="#fff"/><ellipse cx="144" cy="92" rx="5.4" ry="3.4" fill="#ff8a8a" opacity=".55"/>`)}
  ${part('biWing', 96, 100, '<path d="M98 98C84 106 66 122 62 140C86 144 114 130 124 112C118 100 108 94 98 98Z" fill="#7a4c2c" stroke="#5a341a" stroke-width="1.2"/><path d="M82 120Q100 118 114 112M76 130Q100 128 116 120" stroke="#a06a44" stroke-width="2" fill="none"/>')}
  </g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['biTail', 'biHead', 'biBeakU', 'biBeakL', 'biWing']);
    const head = $('#biHead'), bu = $('#biBeakU'), bl = $('#biBeakL'), mo = $('#biMouth'), wing = $('#biWing'), tail = $('#biTail'), all = $('#biAll'), body = $('#biBody');
    const note = (t, x) => { const g = fx2(root.querySelector('svg')), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', 'M0 0L0 -16M0 -16Q8 -14 8 -8M0 0C-6 2 -8 8 -2 8C4 8 4 2 0 0Z'); p.setAttribute('fill', '#ff8a3d'); p.setAttribute('stroke', '#ff8a3d'); p.setAttribute('stroke-width', 2.2); p.setAttribute('opacity', 0); p.setAttribute('transform', `translate(${x} 70)`); g.appendChild(p);
      tl.set(p, { opacity: 1, scale: .4, svgOrigin: x + ' 70' }, t).to(p, { scale: 1, y: -30, x: 16, duration: .7, ease: 'power1.out' }, t).to(p, { opacity: 0, duration: .25 }, t + .5); };
    tl.call(() => A('b-chirp'), null, .05);
    [.05, .3].forEach((t, i) => { tl.to(bu, { rotation: -16, duration: .08 }, t).to(bl, { rotation: 20, duration: .08 }, t).set(mo, { opacity: 1 }, t).to(head, { rotation: -8, duration: .08 }, t).to(body, { scaleY: 1.04, svgOrigin: '108 140', duration: .08 }, t)
      .to(bu, { rotation: 0, duration: .1 }, t + .15).to(bl, { rotation: 0, duration: .1 }, t + .15).set(mo, { opacity: 0 }, t + .16).to(head, { rotation: 0, duration: .1 }, t + .15).to(body, { scaleY: 1, duration: .1 }, t + .15); note(t + .05, 186 + i * 14); });
    tl.to(wing, { rotation: -6, duration: .07, yoyo: true, repeat: 7 }, .05);
    // flaps and flies up and away to the right
    tl.call(() => A('b-whoosh'), null, 1.1).to(head, { rotation: -6, duration: .2 }, 1.1).to(tail, { rotation: 8, duration: .2 }, 1.1);
    tl.fromTo(wing, { rotation: 0 }, { rotation: 58, duration: .12, yoyo: true, repeat: 15, ease: 'sine.inOut', immediateRender: false }, 1.1);
    tl.to($('#biSh'), { opacity: 0, scaleX: .5, svgOrigin: '108 154', duration: .35 }, 1.15).to(all, { x: 290, duration: 1.7, ease: 'power1.in' }, 1.15).to(all, { y: -150, duration: 1.7, ease: 'power2.in' }, 1.15).to(all, { rotation: -14, svgOrigin: '110 110', duration: .4 }, 1.15); return tl; }
};
// =====================================================================================================================
// TIGER / نمر: crouches, opens its mouth wide and ROARS (head lifts, fangs, sound waves), then prowls off with tail swishing
W.tiger = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="tgB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffa63d"/><stop offset="1" stop-color="#e8741a"/></linearGradient><linearGradient id="tgD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f09330"/><stop offset="1" stop-color="#cc5f12"/></linearGradient><clipPath id="tgC"><ellipse cx="100" cy="112" rx="58" ry="32"/></clipPath></defs>
  <g id="tgAll"><ellipse cx="106" cy="176" rx="76" ry="6" fill="#000" opacity=".12"/>
  ${legP('tgLBF', 70, 126, 48, 16, '#d8741c', '#fff3dc')}${legP('tgLFF', 136, 126, 48, 16, '#d8741c', '#fff3dc')}
  ${part('tgTail', 46, 108, '<path d="M46 110C18 110 8 84 22 58C28 48 34 46 38 48" stroke="#f09330" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M14 80L28 84M13 70L27 72M17 61L28 62" stroke="#2a1608" stroke-width="4" stroke-linecap="round"/><path d="M26 54Q32 46 40 50" stroke="#2a1608" stroke-width="13" fill="none" stroke-linecap="round"/>')}
  <g id="tgBody"><ellipse cx="100" cy="112" rx="58" ry="32" fill="url(#tgB)"/><ellipse cx="108" cy="134" rx="40" ry="10" fill="#fff3dc" opacity=".85"/><g clip-path="url(#tgC)" stroke="#2a1608" stroke-width="6" stroke-linecap="round" fill="none"><path d="M62 84Q70 104 62 126"/><path d="M80 80Q88 102 80 128"/><path d="M98 78Q106 100 98 128"/><path d="M116 80Q124 100 116 124"/><path d="M134 84Q140 100 134 118"/></g></g>
  ${legP('tgLBN', 58, 128, 48, 17, '#f09330', '#fff3dc')}${legP('tgLFN', 126, 128, 48, 17, '#f09330', '#fff3dc')}
  ${part('tgHead', 138, 104, `<circle cx="150" cy="82" r="31" fill="url(#tgB)"/>
    <circle cx="128" cy="58" r="11" fill="url(#tgD)"/><circle cx="128" cy="58" r="5.5" fill="#fff3dc"/><circle cx="172" cy="58" r="11" fill="url(#tgD)"/><circle cx="172" cy="58" r="5.5" fill="#fff3dc"/>
    <path d="M142 54L146 66M150 52L150 64M158 54L154 66M128 74L136 76M126 84L135 83M172 74L164 76M174 84L165 83" stroke="#2a1608" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="150" cy="96" rx="20" ry="13" fill="#fff3dc"/><path d="M144 86L156 86L150 94Z" fill="#ff7f8f"/><circle cx="138" cy="78" r="5.6" fill="#fff4a8"/><circle cx="162" cy="78" r="5.6" fill="#fff4a8"/><ellipse cx="138" cy="78" rx="2" ry="4.6" fill="#1d1410"/><ellipse cx="162" cy="78" rx="2" ry="4.6" fill="#1d1410"/>
    <path id="tgSm" d="M150 94Q144 102 138 98M150 94Q156 102 162 98" stroke="#7a3a14" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M132 96L112 90M132 99L110 100M168 96L188 90M168 99L190 100" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>
    <g id="tgMo" opacity="0"><path d="M134 96Q150 90 166 96Q164 124 150 126Q136 124 134 96Z" fill="#7d1f2a"/><path d="M138 96L142 106L146 96M154 96L158 106L162 96" fill="#fff"/><ellipse cx="150" cy="118" rx="9" ry="5" fill="#ff8fa0"/></g>`)}
  </g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['tgLBF', 'tgLFF', 'tgLBN', 'tgLFN', 'tgTail', 'tgHead']);
    const head = $('#tgHead'), mo = $('#tgMo'), sm = $('#tgSm'), tail = $('#tgTail'), all = $('#tgAll'), body = $('#tgBody');
    tl.call(() => A('b-tiger'), null, .05);
    tl.to(body, { scaleY: .94, svgOrigin: '100 160', duration: .2 }, 0).to(head, { rotation: -14, duration: .2, ease: 'power2.out' }, .05).set(sm, { opacity: 0 }, .06).set(mo, { opacity: 1 }, .06)
      .fromTo(mo, { scaleY: .3, svgOrigin: '150 96' }, { scaleY: 1, duration: .15, immediateRender: false }, .06).to(head, { rotation: -9, duration: .12, yoyo: true, repeat: 5, ease: 'sine.inOut' }, .3)
      .to(head, { rotation: 0, duration: .25 }, 1.2).set(mo, { opacity: 0 }, 1.25).set(sm, { opacity: 1 }, 1.25).to(body, { scaleY: 1, duration: .2 }, 1.2);
    waves(root, tl, .15, 188, 100, 1, '#c9722a', 1.1); waves(root, tl, .55, 188, 100, 1, '#c9722a', .9);
    tl.to(tail, { rotation: 14, duration: .3, yoyo: true, repeat: 11, ease: 'sine.inOut' }, 0);
    walk(tl, 1.5, { all, dist: 340, dur: 3.2, step: .6, amp: 22, legs: [[$('#tgLFN'), 0], [$('#tgLBF'), 0], [$('#tgLFF'), 1], [$('#tgLBN'), 1]], tail, tailAmp: 8 }); return tl; }
};
// =====================================================================================================================
// MONKEY / قرد: beats its chest with both fists and hoots (mouth open, eyebrows up), then leaps up and swings away
W.monkey = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="moB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a06a40"/><stop offset="1" stop-color="#6e4226"/></linearGradient><linearGradient id="moF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6d9b0"/><stop offset="1" stop-color="#e2b987"/></linearGradient></defs>
  <g id="moBr" opacity="0" transform="translate(0 58)"><path d="M262 52C226 54 178 56 128 64" stroke="#7a4a26" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M262 48C226 50 178 52 128 60" stroke="#a06a3c" stroke-width="3" fill="none" stroke-linecap="round" opacity=".6"/><path d="M196 56C190 42 178 36 168 38C170 48 182 56 194 58Z" fill="#4fae3a"/><path d="M230 52C238 38 250 32 260 34C256 46 244 54 232 56Z" fill="#5fc24a"/><path d="M158 60C150 72 138 76 128 74C132 64 144 58 156 58Z" fill="#4fae3a"/></g>
  <ellipse id="moSh" cx="115" cy="178" rx="62" ry="6" fill="#000" opacity=".12"/>
  <g id="moAll">
  ${part('moTail', 146, 150, '<path d="M146 150C190 156 200 118 176 108C166 104 160 112 168 118" stroke="#7d4e2c" stroke-width="10" fill="none" stroke-linecap="round"/>')}
  ${part('moLegL', 98, 150, '<ellipse cx="96" cy="162" rx="14" ry="20" fill="url(#moB)"/><ellipse cx="92" cy="176" rx="17" ry="8" fill="url(#moF)"/>')}${part('moLegR', 132, 150, '<ellipse cx="134" cy="162" rx="14" ry="20" fill="url(#moB)"/><ellipse cx="138" cy="176" rx="17" ry="8" fill="url(#moF)"/>')}
  <g id="moBody"><ellipse cx="115" cy="122" rx="36" ry="42" fill="url(#moB)"/><ellipse cx="115" cy="130" rx="23" ry="29" fill="url(#moF)"/></g>
  ${part('moArmL', 86, 98, '<path d="M86 98C76 112 76 128 80 142" stroke="url(#moB)" stroke-width="15" fill="none" stroke-linecap="round"/><circle cx="80" cy="146" r="9" fill="url(#moF)"/>')}${part('moArmR', 144, 98, '<path d="M144 98C154 112 154 128 150 142" stroke="url(#moB)" stroke-width="15" fill="none" stroke-linecap="round"/><circle cx="150" cy="146" r="9" fill="url(#moF)"/>')}
  ${part('moHead', 115, 92, `<circle cx="115" cy="62" r="31" fill="url(#moB)"/><circle cx="82" cy="64" r="11" fill="url(#moB)"/><circle cx="82" cy="64" r="6" fill="url(#moF)"/><circle cx="148" cy="64" r="11" fill="url(#moB)"/><circle cx="148" cy="64" r="6" fill="url(#moF)"/>
    <path d="M115 44C100 38 90 50 92 64C94 82 104 94 115 94C126 94 136 82 138 64C140 50 130 38 115 44Z" fill="url(#moF)"/>
    <g id="moEyesO"><circle cx="105" cy="62" r="5.2" fill="#1f1511"/><circle cx="126" cy="62" r="5.2" fill="#1f1511"/><circle cx="106.6" cy="60.2" r="1.7" fill="#fff"/><circle cx="127.6" cy="60.2" r="1.7" fill="#fff"/></g>
    <path id="moBrow" d="M98 53Q105 49 111 53M120 53Q126 49 132 53" stroke="#5a341a" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <ellipse cx="111" cy="76" rx="1.8" ry="2.4" fill="#8a5a3c"/><ellipse cx="119" cy="76" rx="1.8" ry="2.4" fill="#8a5a3c"/>
    <path id="moSm" d="M102 82Q115 92 128 82" stroke="#7a4a28" stroke-width="2.4" fill="none" stroke-linecap="round"/><g id="moMo" opacity="0"><path d="M101 80Q115 78 129 80Q127 100 115 100Q103 100 101 80Z" fill="#7d1f2a"/><ellipse cx="115" cy="94" rx="8" ry="4.4" fill="#ff8fa0"/></g>`)}
  </g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['moTail', 'moLegL', 'moLegR', 'moArmL', 'moArmR', 'moHead']);
    const head = $('#moHead'), mo = $('#moMo'), sm = $('#moSm'), aL = $('#moArmL'), aR = $('#moArmR'), tail = $('#moTail'), all = $('#moAll'), body = $('#moBody'), brow = $('#moBrow');
    tl.call(() => A('b-monkey'), null, .05);
    tl.set(sm, { opacity: 0 }, .05).set(mo, { opacity: 1 }, .05).to(brow, { y: -3, duration: .1 }, .05).to(head, { rotation: -6, duration: .1 }, .05);
    // fists beat the chest: 6 beats
    for (let i = 0; i < 6; i++) { const t = .15 + i * .24; tl.to(aL, { rotation: -42, duration: .09, ease: 'power2.in' }, t).to(aR, { rotation: 42, duration: .09, ease: 'power2.in' }, t).to(body, { scale: .97, svgOrigin: '115 122', duration: .05 }, t + .08).to(aL, { rotation: -14, duration: .12 }, t + .1).to(aR, { rotation: 14, duration: .12 }, t + .1).to(body, { scale: 1, duration: .08 }, t + .13); tl.to(head, { rotation: i % 2 ? 5 : -5, duration: .12 }, t); }
    tl.to(mo, { scaleY: .55, svgOrigin: '115 82', duration: .12, yoyo: true, repeat: 9 }, .2).to(tail, { rotation: 12, duration: .25, yoyo: true, repeat: 7 }, 0);
    tl.set(mo, { opacity: 0 }, 1.75).set(sm, { opacity: 1 }, 1.75).to([aL, aR], { rotation: 0, duration: .2 }, 1.7).to(head, { rotation: 0, duration: .2 }, 1.7).to(brow, { y: 0, duration: .2 }, 1.7);
    // crouch, then jumps up (arc) and lands sitting on the tree branch; the shadow stays on the ground and fades as it rises
    const br = $('#moBr'), sh = $('#moSh'), lL = $('#moLegL'), lR = $('#moLegR');
    tl.to(br, { opacity: 1, x: 0, duration: .3 }, 1.8).fromTo(br, { x: 40 }, { x: 0, duration: .3, immediateRender: false }, 1.8);
    tl.to(body, { scaleY: .92, svgOrigin: '115 170', duration: .25 }, 1.9).to(all, { y: 8, duration: .25 }, 1.9).call(() => A('b-whoosh'), null, 2.15);
    tl.to(body, { scaleY: 1, duration: .1 }, 2.15).to(aL, { rotation: 150, duration: .3 }, 2.15).to(aR, { rotation: -150, duration: .3 }, 2.15).to(lL, { rotation: 22, duration: .3 }, 2.15).to(lR, { rotation: -22, duration: .3 }, 2.15)
      .to(all, { x: 50, duration: .75, ease: 'power1.inOut' }, 2.15).to(all, { y: -92, duration: .45, ease: 'power2.out' }, 2.15).to(all, { y: -74, duration: .3, ease: 'power2.in' }, 2.6).to(all, { scale: .8, svgOrigin: '115 176', duration: .75, ease: 'power1.inOut' }, 2.15)
      .to(sh, { opacity: 0, scaleX: .5, svgOrigin: '115 178', duration: .35 }, 2.2)
      .to([lL, lR], { rotation: 0, duration: .2 }, 2.9).to([aL, aR], { rotation: 20, duration: .2 }, 2.9).to(body, { scaleY: .95, svgOrigin: '115 170', duration: .1, yoyo: true, repeat: 1 }, 2.9)
      .to(tail, { rotation: 18, duration: .25, yoyo: true, repeat: 5 }, 2.9).to(head, { rotation: 6, duration: .25, yoyo: true, repeat: 3 }, 2.95).to([aL, aR], { rotation: 0, duration: .3 }, 3.2); return tl; }
};
// =====================================================================================================================
// FOX / ثعلب: lifts its pointed nose and calls (mouth opens, sound waves, ears turn), bushy tail swishes, then it trots off
W.fox = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="fxB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9a45"/><stop offset="1" stop-color="#e2641a"/></linearGradient></defs>
  <g id="fxAll"><ellipse cx="106" cy="176" rx="68" ry="6" fill="#000" opacity=".12"/>
  ${legP('fxLBF', 76, 134, 40, 11, '#c9531a', '#2a1a14')}${legP('fxLFF', 128, 134, 40, 11, '#c9531a', '#2a1a14')}
  ${part('fxTail', 54, 118, '<path d="M54 120C26 124 8 104 14 78C20 58 40 50 52 62C62 74 62 100 56 114Z" fill="url(#fxB)"/><path d="M14 78C20 58 40 50 52 62C40 60 24 66 20 86C18 80 14 80 14 78Z" fill="#fff6ea"/>')}
  <g id="fxBody"><ellipse cx="102" cy="122" rx="52" ry="26" fill="url(#fxB)"/><ellipse cx="118" cy="136" rx="30" ry="10" fill="#fff6ea"/></g>
  ${legP('fxLBN', 66, 136, 40, 12, '#e2641a', '#2a1a14')}${legP('fxLFN', 138, 136, 40, 12, '#e2641a', '#2a1a14')}
  ${part('fxHead', 138, 104, `<path d="M136 74C140 60 156 58 170 64L204 84C206 90 200 94 190 96C176 104 160 108 148 102C138 96 134 84 136 74Z" fill="url(#fxB)"/>
    <path d="M168 92C180 94 196 94 200 88L190 98C180 106 168 108 158 104Z" fill="#fff6ea"/><circle cx="204" cy="85" r="4.4" fill="#2a1a14"/>
    ${part('fxEar', 148, 66, '<path d="M142 66L140 34L164 56Z" fill="url(#fxB)"/><path d="M146 60L145 44L158 56Z" fill="#2a1a14"/>')}
    <path d="M160 58L172 36L180 62Z" fill="#e2641a"/><path d="M164 58L172 44L176 60Z" fill="#2a1a14"/>
    <ellipse cx="166" cy="78" rx="4.2" ry="4.8" fill="#2a1a14"/><circle cx="167.5" cy="76.4" r="1.5" fill="#fff"/><path d="M158 70Q166 66 174 70" stroke="#7a3410" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path id="fxSm" d="M170 94Q186 100 198 92" stroke="#7a3410" stroke-width="2" fill="none" stroke-linecap="round"/>
    <g id="fxMo" opacity="0"><path d="M170 92L202 88L196 108Q182 108 170 98Z" fill="#7d1f2a"/><path d="M178 92L181 98L184 91M190 91L192 97L195 90" fill="#fff"/><ellipse cx="188" cy="102" rx="6" ry="3" fill="#ff8fa0"/></g>`)}
  </g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['fxLBF', 'fxLFF', 'fxLBN', 'fxLFN', 'fxTail', 'fxHead', 'fxEar']);
    const head = $('#fxHead'), mo = $('#fxMo'), sm = $('#fxSm'), ear = $('#fxEar'), tail = $('#fxTail'), all = $('#fxAll'), body = $('#fxBody');
    tl.call(() => A('b-fox'), null, .05);
    tl.to(head, { rotation: -18, duration: .25, ease: 'power2.out' }, .05).set(sm, { opacity: 0 }, .06).set(mo, { opacity: 1 }, .06).to(body, { rotation: -2, svgOrigin: '70 130', duration: .25 }, .05)
      .to(mo, { scaleY: .5, svgOrigin: '190 92', duration: .22, yoyo: true, repeat: 5, ease: 'sine.inOut' }, .3).to(head, { rotation: -22, duration: .4, yoyo: true, repeat: 3, ease: 'sine.inOut' }, .3).to(ear, { rotation: -10, duration: .15, yoyo: true, repeat: 9 }, .1)
      .to(head, { rotation: 0, duration: .3 }, 1.9).set(mo, { opacity: 0 }, 1.95).set(sm, { opacity: 1 }, 1.95).to(body, { rotation: 0, duration: .3 }, 1.9);
    waves(root, tl, .2, 212, 84, 1, '#c9722a', 1); waves(root, tl, .85, 212, 84, 1, '#c9722a', .85);
    tl.to(tail, { rotation: 20, duration: .3, yoyo: true, repeat: 9, ease: 'sine.inOut' }, 0);
    walk(tl, 2.1, { all, dist: 340, dur: 3.0, step: .45, amp: 26, legs: [[$('#fxLFN'), 0], [$('#fxLBF'), 0], [$('#fxLFF'), 1], [$('#fxLBN'), 1]], tail, tailAmp: 8 }); return tl; }
};
// =====================================================================================================================
// SNAKE / ثعبان: rises from its coil, hisses (mouth open, forked tongue flicks, sound waves), then slithers off to the right
W.snake = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="snB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fd05a"/><stop offset="1" stop-color="#3e9a36"/></linearGradient></defs>
  <g id="snAll"><ellipse cx="112" cy="176" rx="76" ry="7" fill="#000" opacity=".12"/>
  <g id="snCoil"><path d="M40 168C36 148 62 142 112 146C170 150 196 158 184 168C170 178 70 180 40 168Z" fill="url(#snB)"/><path d="M60 156C100 150 150 152 176 160" stroke="#bff0a0" stroke-width="5" fill="none" stroke-linecap="round" opacity=".5"/>
    <g fill="#2f7d2b" opacity=".75"><ellipse cx="64" cy="164" rx="7" ry="4"/><ellipse cx="92" cy="166" rx="7" ry="4"/><ellipse cx="120" cy="167" rx="7" ry="4"/><ellipse cx="148" cy="166" rx="7" ry="4"/><ellipse cx="172" cy="163" rx="6" ry="3.6"/></g></g>
  ${part('snNeck', 112, 150, `<path id="snNeckP" d="M104 152C92 120 96 84 122 70" stroke="url(#snB)" stroke-width="26" fill="none" stroke-linecap="round"/><path d="M104 152C92 120 96 84 122 70" stroke="#bff0a0" stroke-width="5" fill="none" stroke-linecap="round" opacity=".5" transform="translate(-4 0)"/>
    <g fill="#2f7d2b" opacity=".75"><ellipse cx="97" cy="134" rx="6" ry="3.4" transform="rotate(-70 97 134)"/><ellipse cx="96" cy="114" rx="6" ry="3.4" transform="rotate(-80 96 114)"/><ellipse cx="102" cy="94" rx="6" ry="3.4" transform="rotate(-60 102 94)"/></g>
    ${part('snHead', 122, 70, `<ellipse cx="136" cy="62" rx="26" ry="19" fill="url(#snB)"/><ellipse cx="144" cy="68" rx="16" ry="7" fill="#e9f7b8"/>
      <circle cx="142" cy="54" r="6.4" fill="#fff4a8"/><ellipse cx="142" cy="54" rx="1.8" ry="5.4" fill="#1d1410"/><circle cx="130" cy="58" r="1.4" fill="#2f7d2b"/><circle cx="159" cy="62" r="1.4" fill="#2f7d2b"/>
      <g id="snMo" opacity="0"><path d="M130 68L160 66L154 82Q142 84 130 74Z" fill="#7d1f2a"/><path d="M148 68L150 75L153 67" fill="#fff"/></g>
      <path id="snSm" d="M132 70Q148 76 160 68" stroke="#2f7d2b" stroke-width="2" fill="none" stroke-linecap="round"/>
      <g id="snTg"><path d="M158 70L176 70" stroke="#ff4f6a" stroke-width="2.6" stroke-linecap="round"/><path d="M176 70L184 65M176 70L184 75" stroke="#ff4f6a" stroke-width="2.4" stroke-linecap="round"/></g>`)}`)}
  </g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['snNeck', 'snHead']);
    const neck = $('#snNeck'), head = $('#snHead'), mo = $('#snMo'), sm = $('#snSm'), tg = $('#snTg'), all = $('#snAll'), coil = $('#snCoil');
    gsap.set(tg, { opacity: 0 });
    // the neck is the part already standing; it sways and hisses; the tongue flicks
    tl.call(() => A('b-hiss'), null, .05).to(neck, { rotation: -6, duration: .4, yoyo: true, repeat: 5, ease: 'sine.inOut' }, 0).to(head, { rotation: 6, duration: .4, yoyo: true, repeat: 5, ease: 'sine.inOut' }, 0)
      .set(sm, { opacity: 0 }, .05).set(mo, { opacity: 1 }, .05).to(head, { rotation: -12, duration: .15 }, .05).to(mo, { scaleY: .5, svgOrigin: '145 70', duration: .12, yoyo: true, repeat: 3 }, .2)
      .set(mo, { opacity: 0 }, .75).set(sm, { opacity: 1 }, .75).to(head, { rotation: 0, duration: .2 }, .75);
    [.9, 1.25, 1.6].forEach(t => tl.set(tg, { opacity: 1 }, t).fromTo(tg, { scaleX: .2, svgOrigin: '158 70' }, { scaleX: 1, duration: .12, immediateRender: false }, t).set(tg, { opacity: 0 }, t + .2));
    waves(root, tl, .15, 196, 66, 1, '#5aa04a', 1);
    // slithers off: the whole snake wriggles (waves in y) while sliding to the right
    tl.to(all, { x: 340, duration: 2.6, ease: 'power1.in' }, 2.0).to(coil, { scaleY: .85, svgOrigin: '112 168', duration: .2, yoyo: true, repeat: 11 }, 2.0).to(neck, { rotation: 10, duration: .22, yoyo: true, repeat: 11, ease: 'sine.inOut' }, 2.0).call(() => A('b-whoosh'), null, 2.0); return tl; }
};
// =====================================================================================================================
// COW / بقرة: lifts its head and MOOs (mouth opens, sound waves, ear flaps, bell rings), tail swishes, then it plods off
W.cow = {
  svg: () => `<svg viewBox="0 0 230 200" overflow="visible"><defs><linearGradient id="cwB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dfe4ea"/></linearGradient><clipPath id="cwC"><ellipse cx="100" cy="106" rx="64" ry="36"/></clipPath></defs>
  <g id="cwAll"><ellipse cx="106" cy="177" rx="78" ry="6" fill="#000" opacity=".12"/>
  ${legP('cwLBF', 66, 124, 50, 17, '#cfd5dd', '#4a3a30')}${legP('cwLFF', 134, 124, 50, 17, '#cfd5dd', '#4a3a30')}
  ${part('cwTail', 40, 96, '<path d="M40 96C26 100 22 120 26 146" stroke="#2b2b2b" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M22 140Q26 160 32 146Q34 140 22 140Z" fill="#2b2b2b"/>')}
  <g id="cwBody"><ellipse cx="100" cy="106" rx="64" ry="36" fill="url(#cwB)"/><g clip-path="url(#cwC)" fill="#2b2b2b"><path d="M56 80C70 66 92 76 88 96C84 112 60 114 52 100Z"/><path d="M104 118C120 104 148 108 150 128C148 142 112 144 104 132Z"/><path d="M110 70C122 66 138 72 134 86C128 94 112 92 110 70Z"/></g><ellipse cx="82" cy="138" rx="16" ry="9" fill="#f6a9b8"/></g>
  ${legP('cwLBN', 54, 126, 50, 18, '#fff', '#4a3a30')}${legP('cwLFN', 122, 128, 50, 18, '#fff', '#4a3a30')}
  ${part('cwHead', 150, 96, `<path d="M146 76C150 60 170 56 182 64C196 74 200 94 190 108C178 118 156 116 148 104Z" fill="url(#cwB)"/>
    <path d="M168 62C164 52 170 44 178 42" stroke="#e8dcc2" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M150 70C142 62 144 52 152 52" stroke="#e8dcc2" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M156 70C160 60 170 58 178 64C176 72 164 76 156 70Z" fill="#2b2b2b"/>
    ${part('cwEar', 190, 70, '<ellipse cx="196" cy="68" rx="14" ry="7" transform="rotate(-20 196 68)" fill="#2b2b2b"/><ellipse cx="196" cy="68" rx="9" ry="3.6" transform="rotate(-20 196 68)" fill="#f6a9b8"/>')}
    <ellipse cx="184" cy="100" rx="17" ry="13" fill="#f6a9b8"/><ellipse cx="180" cy="98" rx="3.4" ry="4" fill="#b8566a"/><ellipse cx="190" cy="98" rx="3.4" ry="4" fill="#b8566a"/>
    <circle cx="162" cy="78" r="6" fill="#fff"/><circle cx="163" cy="78" r="3.8" fill="#1f1511"/><circle cx="164" cy="76.6" r="1.3" fill="#fff"/><path d="M154 70Q162 66 170 70" stroke="#2b2b2b" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path id="cwSm" d="M174 110Q184 114 192 108" stroke="#8a3a4c" stroke-width="2" fill="none" stroke-linecap="round"/><g id="cwMo" opacity="0"><path d="M172 108L194 104L196 122Q184 126 174 118Z" fill="#7d1f2a"/><ellipse cx="186" cy="118" rx="7" ry="3.4" fill="#ff8fa0"/></g>
    ${part('cwBell', 150, 108, '<path d="M142 106C150 112 160 112 168 106" stroke="#c9531a" stroke-width="5" fill="none"/><path d="M148 112L166 112L164 128L150 128Z" fill="#f2c230"/><circle cx="157" cy="130" r="3" fill="#8a5a10"/>')}`)}
  </g></svg>`,
  build(root, A) {
    const tl = gsap.timeline({ paused: true }), $ = s => root.querySelector(s); pv(root, ['cwLBF', 'cwLFF', 'cwLBN', 'cwLFN', 'cwTail', 'cwHead', 'cwEar', 'cwBell']);
    const head = $('#cwHead'), mo = $('#cwMo'), sm = $('#cwSm'), ear = $('#cwEar'), bell = $('#cwBell'), tail = $('#cwTail'), all = $('#cwAll'), body = $('#cwBody');
    tl.call(() => A('b-moo'), null, .05);
    tl.to(head, { rotation: -14, duration: .3, ease: 'power2.out' }, .05).set(sm, { opacity: 0 }, .06).set(mo, { opacity: 1 }, .06).to(head, { rotation: -9, duration: .5, yoyo: true, repeat: 1, ease: 'sine.inOut' }, .35)
      .to(mo, { scaleY: .55, svgOrigin: '184 108', duration: .4, yoyo: true, repeat: 3, ease: 'sine.inOut' }, .3).to(ear, { rotation: 14, duration: .12, yoyo: true, repeat: 9 }, .1).to(bell, { rotation: 18, duration: .15, yoyo: true, repeat: 11 }, .1)
      .to(head, { rotation: 0, duration: .3 }, 1.7).set(mo, { opacity: 0 }, 1.75).set(sm, { opacity: 1 }, 1.75);
    waves(root, tl, .2, 208, 106, 1, '#7f8da3', 1.1); waves(root, tl, .8, 208, 106, 1, '#7f8da3', .9);
    tl.to(tail, { rotation: 14, duration: .35, yoyo: true, repeat: 9, ease: 'sine.inOut' }, 0);
    walk(tl, 2.0, { all, dist: 340, dur: 3.4, step: .75, amp: 18, legs: [[$('#cwLFN'), 0], [$('#cwLBF'), 0], [$('#cwLFF'), 1], [$('#cwLBN'), 1]], tail, tailAmp: 8 }); tl.to(bell, { rotation: 10, duration: .2, yoyo: true, repeat: 15 }, 2.0); return tl; }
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
W.monkeys = PL(W.monkey, 3);
W.birds = PL(W.bird, 3);
return W;})());
