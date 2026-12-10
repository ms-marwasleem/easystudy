/* GERMAN DIALOG STORY (type "dstory", Ahmed 2026-12-08): the book's dialog comic told as a real animated story. ONE page, several scenes; each scene is drawn live in SVG
   (the girl and the little dinosaur of the book, kitchen / room backgrounds, props), the lines appear INSIDE speech bubbles in the scene, the speaker's mouth moves while the line (Conrad) is read,
   then the next scene slides in by itself. Rail: Listen/Pause + Again. Swipe = previous / next scene (q.sl, same pager as the Q&A slides).
   set: {type:"dstory", task, taskAudio, book:"lesson", page, grp, items:[scene]}; scene: {bg:"fridge"|"room", girl:{x,pose:"hold"|"down"|"point",prop?:"salad|ice|choc|pizza",flip?,mood?},
   dino:{x,flip?,mood?,prop?,sit?}, table:{pizza:1}?, beats:[{who:"girl"|"dino", t:"text", a:"audio", at:[cx%,cy%], w?:max width %, m?:{girl:mood,dino:mood}}]}
   moods: happy (default) | sad | eek.  Characters are drawn only here: one look for the whole book. */
const DS_NS='http://www.w3.org/2000/svg';
const dsGirl=()=>`<g class="dsg">
 <g class="dsbody">
  <rect x="-25" y="-90" width="22" height="86" rx="6" fill="#2f6f6c"/><rect x="3" y="-90" width="22" height="86" rx="6" fill="#2a6461"/>
  <rect x="-27" y="-8" width="26" height="9" rx="4" fill="#5b3a2a"/><rect x="2" y="-8" width="26" height="9" rx="4" fill="#5b3a2a"/>
  <path d="M-31,-84 L-36,-142 Q0,-158 36,-142 L31,-84 Z" fill="#86bd45"/><path d="M-3,-118 l6,-10 6,10z" fill="#5f9a2d" transform="translate(-3,0)"/>
  <rect x="-8" y="-158" width="16" height="16" rx="6" fill="#f0bd92"/>
  <g class="dsarmB"><path d="M-30,-138 Q-46,-118 -40,-100" stroke="#86bd45" stroke-width="15" fill="none" stroke-linecap="round"/><circle cx="-39" cy="-96" r="7" fill="#f6cfa6"/></g>
  <g class="dsarmF"><path d="M28,-138 Q44,-130 62,-120" stroke="#86bd45" stroke-width="15" fill="none" stroke-linecap="round"/><path d="M52,-124 L66,-118" stroke="#f6cfa6" stroke-width="11" stroke-linecap="round"/><circle cx="70" cy="-117" r="7.5" fill="#f6cfa6"/></g>
  <path class="dsarmD" d="M28,-138 Q42,-110 36,-92" stroke="#86bd45" stroke-width="15" fill="none" stroke-linecap="round"/><circle class="dsarmD" cx="36" cy="-88" r="7" fill="#f6cfa6"/>
 </g>
 <g class="dshead">
  <ellipse cx="-38" cy="-198" rx="10" ry="22" transform="rotate(28 -38 -198)" fill="#2a1d1d"/><rect x="-36" y="-214" width="9" height="7" rx="3" fill="#d9436e" transform="rotate(28 -32 -210)"/>
  <circle cx="0" cy="-180" r="30" fill="#f6cfa6"/><ellipse cx="-3" cy="-174" rx="3" ry="3" fill="none"/>
  <path d="M-32,-182 Q-34,-216 0,-214 Q34,-216 32,-182 Q26,-202 8,-205 Q-14,-196 -32,-182Z" fill="#2a1d1d"/>
  <g class="dseyes"><ellipse cx="-11" cy="-180" rx="6" ry="7.5" fill="#fff"/><ellipse cx="11" cy="-180" rx="6" ry="7.5" fill="#fff"/>
   <circle class="dsp" cx="-9" cy="-179" r="3.8" fill="#2f6fa8"/><circle class="dsp" cx="13" cy="-179" r="3.8" fill="#2f6fa8"/><circle cx="-8" cy="-181" r="1.3" fill="#fff"/><circle cx="14" cy="-181" r="1.3" fill="#fff"/></g>
  <path class="dsbr" d="M-17,-191 Q-11,-195 -5,-191 M5,-191 Q11,-195 17,-191" stroke="#2a1d1d" stroke-width="2.2" fill="none" stroke-linecap="round"/>
  <circle cx="-19" cy="-168" r="5" fill="#f19a96" opacity=".55"/><circle cx="19" cy="-168" r="5" fill="#f19a96" opacity=".55"/>
  <g class="dsm" transform="translate(0,-164)"><path class="mc" d="M-8,0 Q0,8 8,0" stroke="#a5382f" stroke-width="2.6" fill="none" stroke-linecap="round"/>
   <path class="mf" d="M-7,4 Q0,-3 7,4" stroke="#a5382f" stroke-width="2.6" fill="none" stroke-linecap="round"/>
   <path class="mw" d="M-9,3 Q-5,-2 0,3 T9,3" stroke="#a5382f" stroke-width="2.6" fill="none" stroke-linecap="round"/>
   <ellipse class="mo" cx="0" cy="3" rx="6" ry="5.5" fill="#a5382f"/><ellipse class="mo" cx="0" cy="6.5" rx="3.2" ry="2" fill="#e8776f"/></g>
 </g></g>`;
const dsDino=()=>`<g class="dsd">
 <g class="dsbody">
  <path d="M-22,-30 Q-70,-12 -80,-34 Q-62,-24 -34,-44Z" fill="#e57d2e"/><path d="M-44,-30 Q-60,-22 -76,-30" stroke="#c9601a" stroke-width="3" fill="none"/>
  <ellipse cx="0" cy="-48" rx="36" ry="46" fill="#e8822f"/><ellipse cx="9" cy="-40" rx="21" ry="34" fill="#f8c978"/>
  <g fill="#c9601a" opacity=".85"><circle cx="-18" cy="-70" r="5"/><circle cx="-24" cy="-48" r="4.5"/><circle cx="-14" cy="-28" r="4"/><circle cx="-6" cy="-60" r="3.6"/></g>
  <g fill="#cf6a1d"><path d="M-30,-82 l-8,-12 l14,2z"/><path d="M-36,-62 l-12,-8 l14,-4z"/><path d="M-38,-42 l-13,-4 l12,-8z"/></g>
  <path d="M22,-34 Q40,-30 44,-16" stroke="#e8822f" stroke-width="11" fill="none" stroke-linecap="round" class="dsarmD"/>
  <g class="dsarmF"><path d="M22,-52 Q44,-62 58,-76" stroke="#e8822f" stroke-width="11" fill="none" stroke-linecap="round"/><circle cx="60" cy="-78" r="7" fill="#e8822f"/></g>
  <ellipse cx="12" cy="-4" rx="24" ry="7" fill="#d46f22"/>
 </g>
 <g class="dshead">
  <g fill="#cf6a1d"><path d="M-14,-132 l-4,-14 l12,6z"/><path d="M-2,-136 l0,-16 l10,10z"/></g>
  <ellipse cx="6" cy="-108" rx="32" ry="27" fill="#e8822f"/><ellipse cx="38" cy="-98" rx="25" ry="16" fill="#ee8c36"/>
  <circle cx="-6" cy="-116" r="4.4" fill="#c9601a" opacity=".9"/><circle cx="-14" cy="-102" r="3.6" fill="#c9601a" opacity=".9"/><circle cx="8" cy="-128" r="3.4" fill="#c9601a" opacity=".9"/>
  <ellipse cx="55" cy="-104" rx="2.6" ry="1.8" fill="#8a3d10"/>
  <g class="dseyes"><circle cx="20" cy="-116" r="10" fill="#fff"/><circle class="dsp" cx="23" cy="-115" r="5.2" fill="#2a1d1d"/><circle cx="25" cy="-117" r="1.8" fill="#fff"/></g>
  <path class="dsbr" d="M12,-130 Q20,-135 29,-130" stroke="#8a3d10" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <g class="dsm" transform="translate(40,-90)"><path class="mc" d="M-16,0 Q-4,8 14,-2" stroke="#8a3d10" stroke-width="2.6" fill="none" stroke-linecap="round"/>
   <path class="mf" d="M-14,4 Q-2,-4 14,3" stroke="#8a3d10" stroke-width="2.6" fill="none" stroke-linecap="round"/>
   <path class="mw" d="M-16,3 Q-10,-3 -4,3 T8,3 T16,2" stroke="#8a3d10" stroke-width="2.6" fill="none" stroke-linecap="round"/>
   <path class="mo" d="M-15,-1 Q0,16 15,-1Z" fill="#8a3d10"/><ellipse class="mo" cx="0" cy="7" rx="6" ry="3" fill="#e8776f"/></g>
 </g></g>`;
const dsDog=()=>`<g class="dsdg"><g class="dsbody">
  <g class="dswag"><path d="M-30,-44 Q-48,-62 -40,-80" stroke="#f4f1ea" stroke-width="9" fill="none" stroke-linecap="round"/></g>
  <rect x="-24" y="-24" width="9" height="24" rx="4" fill="#f4f1ea"/><rect x="14" y="-24" width="9" height="24" rx="4" fill="#f4f1ea"/>
  <ellipse cx="0" cy="-38" rx="34" ry="19" fill="#f4f1ea"/><ellipse cx="-12" cy="-44" rx="9" ry="7" fill="#26211f"/><ellipse cx="8" cy="-30" rx="7" ry="5" fill="#26211f"/><ellipse cx="-24" cy="-34" rx="5" ry="4" fill="#26211f"/></g>
 <g class="dshead"><circle cx="36" cy="-54" r="17" fill="#f4f1ea"/><ellipse cx="28" cy="-52" rx="7" ry="14" fill="#26211f" transform="rotate(12 28 -52)"/><ellipse cx="52" cy="-48" rx="11" ry="8" fill="#f4f1ea"/>
  <circle cx="60" cy="-50" r="3.4" fill="#26211f"/><circle cx="40" cy="-60" r="5.5" fill="#fff"/><circle cx="41" cy="-60" r="3" fill="#26211f"/><ellipse class="mo" cx="55" cy="-38" rx="5" ry="6" fill="#e8776f"/></g></g>`;
const DS_EX={
 egg:()=>`<g><path d="M-38,-4 Q-44,-40 -22,-50 L-14,-36 L-4,-52 L6,-36 L16,-52 Q40,-40 38,-4 Q0,14 -38,-4Z" fill="#f3efe6" stroke="#b9ad98" stroke-width="2"/><circle cx="-20" cy="-14" r="5" fill="#e98b32"/><circle cx="10" cy="-8" r="5" fill="#e98b32"/><circle cx="26" cy="-24" r="4" fill="#e98b32"/></g>`,
 eggcrack:()=>`<g><path d="M-38,-4 Q-44,-40 -22,-50 L-14,-36 L-4,-52 L6,-36 L16,-52 Q40,-40 38,-4 Q0,14 -38,-4Z" fill="#f3efe6" stroke="#b9ad98" stroke-width="2"/><path d="M-12,-46 L-4,-32 L-14,-24 L-2,-12 L-10,-2" fill="none" stroke="#8a7a60" stroke-width="2.4" stroke-linejoin="round"/><circle cx="-24" cy="-14" r="5" fill="#e98b32"/><circle cx="16" cy="-8" r="5" fill="#e98b32"/><circle cx="28" cy="-24" r="4" fill="#e98b32"/></g>`,
 eggbot:()=>`<g><path d="M-40,-6 Q-46,-22 -32,-28 L-22,-14 L-12,-30 L0,-14 L12,-30 L22,-14 L32,-28 Q46,-22 40,-6 Q0,16 -40,-6Z" fill="#f3efe6" stroke="#b9ad98" stroke-width="2"/><circle cx="-22" cy="-8" r="4.5" fill="#e98b32"/><circle cx="14" cy="-4" r="4.5" fill="#e98b32"/></g>`,
 shells:()=>`<g fill="#f3efe6" stroke="#b9ad98" stroke-width="1.5"><path d="M0,0 l16,-5 l8,7 l-14,5z"/><path d="M60,6 l14,-4 l6,6 l-12,4z"/><path d="M-40,8 l12,-6 l8,6 l-12,4z"/></g>`,
 spider:()=>`<g class="dsspi"><path d="M0,-60 V0" stroke="#555" stroke-width="1.5"/><circle r="5" fill="#222"/><path d="M-4,-2 l-9,-6 M-4,0 l-11,0 M-4,2 l-9,6 M4,-2 l9,-6 M4,0 l11,0 M4,2 l9,6" stroke="#222" stroke-width="1.6" fill="none"/></g>`
};
// Kursbuch Modul 2 (colours): footprint trail (first n paws), rainbow, storm window
const DS_PAWC=['#d9363e','#f2d33a','#3f9a45','#2f7fc4','#ffffff','#f08a2c','#7a45a8','#9aa0a6'];
const dsPaw=(n)=>()=>`<g stroke="#4a3a2a" stroke-width="1.6">`+DS_PAWC.slice(0,n).map((c,i)=>`<g transform="translate(${i*38},${i%2?6:-4})"><ellipse rx="17" ry="7.5" fill="${c}"/><path d="M14,-5 l7,-2 M16,0 l8,0 M14,5 l7,2" fill="none" stroke="${c}" stroke-width="3.2" stroke-linecap="round"/></g>`).join('')+`</g>`;
for(let n=1;n<=8;n++) DS_EX['paws'+n]=dsPaw(n);
DS_EX.rainbow=()=>['#d9363e','#f08a2c','#f2d33a','#3f9a45','#2f7fc4','#7a45a8'].map((c,i)=>`<path d="M${-120+i*10},0 A${120-i*10},${120-i*10} 0 0 1 ${120-i*10},0" fill="none" stroke="${c}" stroke-width="10.5"/>`).join('');
DS_EX.storm=()=>`<g><rect x="150" y="16" width="70" height="80" fill="#3d4478"/><path d="M185,16 v80" stroke="#e8e0cf" stroke-width="3"/><path d="M194,22 l-16,34 h13 l-9,32 l24,-42 h-14 l10,-24z" fill="#f6dc4a"/></g>`;
const DS_PROP={
 shirtyellow:()=>`<g><path d="M-18,-14 L-8,-18 Q0,-12 8,-18 L18,-14 L26,-2 L16,2 L12,-4 V18 H-12 V-4 L-16,2 L-26,-2Z" fill="#f2c82e" stroke="#b8921a" stroke-width="2" stroke-linejoin="round"/></g>`,
 shirtwhite:()=>`<g><path d="M-18,-14 L-8,-18 Q0,-12 8,-18 L18,-14 L26,-2 L16,2 L12,-4 V18 H-12 V-4 L-16,2 L-26,-2Z" fill="#ffffff" stroke="#8a8f96" stroke-width="2" stroke-linejoin="round"/></g>`,
 shirtgrey:()=>`<g><path d="M-18,-14 L-8,-18 Q0,-12 8,-18 L18,-14 L26,-2 L16,2 L12,-4 V18 H-12 V-4 L-16,2 L-26,-2Z" fill="#a7adb3" stroke="#6c7279" stroke-width="2" stroke-linejoin="round"/></g>`,
 shirtorange:()=>`<g><path d="M-18,-14 L-8,-18 Q0,-12 8,-18 L18,-14 L26,-2 L16,2 L12,-4 V18 H-12 V-4 L-16,2 L-26,-2Z" fill="#f08a2c" stroke="#b5601a" stroke-width="2" stroke-linejoin="round"/></g>`,
 shirtred:()=>`<g><path d="M-18,-14 L-8,-18 Q0,-12 8,-18 L18,-14 L26,-2 L16,2 L12,-4 V18 H-12 V-4 L-16,2 L-26,-2Z" fill="#d9363e" stroke="#9c1f26" stroke-width="2" stroke-linejoin="round"/></g>`,
 shirtgreen:()=>`<g><path d="M-18,-14 L-8,-18 Q0,-12 8,-18 L18,-14 L26,-2 L16,2 L12,-4 V18 H-12 V-4 L-16,2 L-26,-2Z" fill="#3f9a45" stroke="#276b2c" stroke-width="2" stroke-linejoin="round"/></g>`,
 yogurt:()=>`<g><path d="M-13,-8 h26 l-3,24 h-20z" fill="#fff" stroke="#9aa" stroke-width="2"/><rect x="-14" y="-12" width="28" height="6" rx="2" fill="#3b7fc4"/><circle cx="0" cy="5" r="5" fill="#f2c94c"/></g>`,
 cheese:()=>`<g transform="rotate(-15)"><path d="M-18,8 L18,8 L18,-6 Z" fill="#f6c93a" stroke="#d9a21f" stroke-width="2" stroke-linejoin="round"/><circle cx="8" cy="3" r="2.4" fill="#d9a21f"/><circle cx="-2" cy="6" r="1.8" fill="#d9a21f"/></g>`,
 salad:()=>`<g><circle r="19" fill="#5f9d34"/><path d="M-14,-4 Q-4,-16 8,-8 M-12,6 Q0,-4 14,4 M-4,14 Q4,6 12,14" stroke="#9fd16a" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M0,-18 L0,16" stroke="#8cc257" stroke-width="2"/></g>`,
 ice:()=>`<g><path d="M-5,8 h10 l2,13 h-14z" fill="#e0a82e"/><path d="M-16,-6 h32 q-2,16 -16,16 q-14,0 -16,-16z" fill="#f0c54a"/><circle cx="-6" cy="-12" r="11" fill="#e98ab0"/><circle cx="7" cy="-13" r="11" fill="#6b3b2a"/><ellipse cx="0" cy="22" rx="14" ry="3.5" fill="#e0a82e"/></g>`,
 choc:()=>`<g transform="rotate(-18)"><rect x="-17" y="-12" width="34" height="24" rx="3" fill="#6a3b25"/><path d="M-17,-2 h34" stroke="#4a2616" stroke-width="2"/><path d="M-17,6 h34 M-6,-12 v24 M5,-12 v24" stroke="#4a2616" stroke-width="1.6"/><path d="M-17,0 L-8,12 L-17,12Z" fill="#f08a2c"/></g>`,
 pizza:()=>`<g transform="rotate(-20)"><path d="M-18,-14 L22,-8 L-6,24Z" fill="#f5c344" stroke="#d98f3a" stroke-width="3" stroke-linejoin="round"/><circle cx="2" cy="-3" r="3.4" fill="#d9442e"/><circle cx="-6" cy="8" r="3" fill="#d9442e"/><circle cx="9" cy="6" r="2.6" fill="#4d8a2c"/></g>`,
 bowl:()=>`<g><path d="M-18,0 h36 q-3,18 -18,18 q-15,0 -18,-18z" fill="#e0a82e"/><path d="M-4,18 h8 v7 h-8z" fill="#c98f22"/><path d="M-18,25 h36" stroke="#c98f22" stroke-width="3"/><path d="M-14,0 q14,-22 28,0z" fill="#8dbf4f"/></g>`,
 chocbit:()=>`<g><rect x="-8" y="-7" width="16" height="14" rx="2" fill="#5a3320"/></g>`
};
const DS_BG={
 bedroom:()=>`<rect width="400" height="240" fill="#bfe3ee"/><rect y="150" width="400" height="90" fill="#e6a85a"/><rect y="146" width="400" height="6" fill="#c98842"/>
  <rect x="150" y="16" width="70" height="80" fill="#a9d8f0" stroke="#e8e0cf" stroke-width="5"/><path d="M185,16 v80" stroke="#e8e0cf" stroke-width="3"/><path d="M128,10 h26 v92 h-26z M216,10 h26 v92 h-26z" fill="#7fbf4a"/><g fill="#a8dd75"><circle cx="141" cy="30" r="5"/><circle cx="141" cy="62" r="5"/><circle cx="229" cy="40" r="5"/><circle cx="229" cy="76" r="5"/></g>
  <rect x="2" y="104" width="130" height="86" rx="6" fill="#2f6fc0"/><rect x="2" y="88" width="130" height="38" rx="8" fill="#b02838"/><ellipse cx="30" cy="84" rx="26" ry="10" fill="#f2c94c"/>
  <rect x="318" y="8" width="82" height="150" fill="#c58a45"/><g fill="#e8b868"><rect x="324" y="58" width="70" height="5"/><rect x="324" y="108" width="70" height="5"/></g><rect x="330" y="30" width="10" height="28" fill="#c0392b"/><rect x="343" y="34" width="9" height="24" fill="#3b7fc4"/><rect x="354" y="26" width="10" height="32" fill="#7fbf4a"/><circle cx="378" cy="44" r="10" fill="#f2c94c"/>`,
 meadow:()=>`<rect width="400" height="240" fill="#bfe6f5"/><circle cx="330" cy="40" r="22" fill="#fff3a6"/><ellipse cx="90" cy="46" rx="40" ry="12" fill="#fff"/><ellipse cx="120" cy="40" rx="26" ry="11" fill="#fff"/>
  <ellipse cx="80" cy="130" rx="190" ry="40" fill="#9bd16a"/><rect y="120" width="400" height="120" fill="#86c850"/><g fill="#f2c94c"><circle cx="40" cy="150" r="4"/><circle cx="360" cy="140" r="4"/><circle cx="210" cy="132" r="3.5"/></g><g fill="#fff"><circle cx="100" cy="140" r="3.5"/><circle cx="310" cy="156" r="3.5"/></g>`,
 plain:()=>`<rect width="400" height="240" fill="#f6e3b8"/><rect y="150" width="400" height="90" fill="#dfae62"/><rect y="146" width="400" height="6" fill="#c98842"/><rect x="170" y="22" width="60" height="62" fill="#a9d8f0" stroke="#e8e0cf" stroke-width="5"/><path d="M200,22 v62" stroke="#e8e0cf" stroke-width="3"/>`,
 fridge:()=>`<rect width="400" height="240" fill="#f4d778"/><rect x="0" y="214" width="400" height="26" fill="#e9bf56"/>
  <rect x="36" y="0" width="330" height="240" fill="#4f93c4"/><rect x="46" y="6" width="150" height="228" fill="#9ecbe6"/><rect x="206" y="6" width="152" height="228" fill="#9ecbe6"/>
  <g fill="#e6f3fa"><rect x="46" y="62" width="150" height="7"/><rect x="46" y="120" width="150" height="7"/><rect x="46" y="176" width="150" height="7"/><rect x="206" y="88" width="152" height="7"/><rect x="206" y="160" width="152" height="7"/></g>
  <rect x="62" y="30" width="22" height="32" fill="#f4f8fb"/><rect x="90" y="44" width="14" height="18" fill="#bfe0f2"/><rect x="62" y="148" width="14" height="28" fill="#cfe9f7" rx="3"/><rect x="86" y="150" width="22" height="26" rx="4" fill="#d9772b"/><rect x="86" y="146" width="22" height="7" fill="#7d3d12"/>
  <ellipse cx="270" cy="68" rx="30" ry="13" fill="#f2c94c"/><rect x="242" y="58" width="56" height="13" rx="4" fill="#4a86b5" opacity=".6"/><rect x="318" y="62" width="30" height="24" fill="#e0a45a" opacity=".85"/>
  <ellipse cx="300" cy="142" rx="38" ry="12" fill="#f4f4ee"/><ellipse cx="300" cy="140" rx="31" ry="9" fill="#f0bd4f"/><circle cx="288" cy="139" r="3" fill="#d9442e"/><circle cx="305" cy="141" r="3" fill="#d9442e"/>`,
 room:()=>`<rect width="400" height="240" fill="#f6d97e"/><rect y="118" width="400" height="122" fill="#eab94f"/><rect y="116" width="400" height="5" fill="#d99a3a"/>
  <rect x="22" y="18" width="68" height="74" fill="#9fd0ee" stroke="#e8e0cf" stroke-width="5"/><path d="M56,18 v74 M22,55 h68" stroke="#e8e0cf" stroke-width="3"/><path d="M14,12 h22 v84 h-22z M76,12 h22 v84 h-22z" fill="#e8b23c" opacity=".9"/>
  <rect x="180" y="22" width="42" height="36" fill="#f6efe0" stroke="#8a5a2c" stroke-width="3"/><circle cx="201" cy="40" r="9" fill="#f5b53a"/>
  <rect x="352" y="0" width="48" height="150" fill="#a9cde8"/><rect x="362" y="28" width="22" height="26" fill="#f6efe0"/><circle cx="373" cy="41" r="5" fill="#b85fa8"/>
  <g fill="#a33f3f"><rect x="10" y="108" width="48" height="60" rx="5"/><rect x="342" y="108" width="48" height="60" rx="5"/></g>`
};
const DS_FG={ bedroom:()=>'', meadow:()=>'', plain:()=>'', room:(t)=>`<path d="M-4,166 H404 L414,190 H-14Z" fill="#dc8e9e"/><rect x="-6" y="190" width="412" height="20" fill="#b9505a"/><rect x="14" y="208" width="14" height="34" fill="#a53e4a"/><rect x="372" y="208" width="14" height="34" fill="#a53e4a"/>`+(t&&t.pizza?`<ellipse cx="200" cy="184" rx="68" ry="12" fill="#f5f2ea"/><ellipse cx="200" cy="182" rx="56" ry="9" fill="#f2bf46"/><path d="M200,182 l-40,-3 M200,182 l30,-8 M200,182 l-10,8 M200,182 l40,6" stroke="#d98f3a" stroke-width="1.5"/><circle cx="178" cy="182" r="3" fill="#d9442e"/><circle cx="214" cy="180" r="3" fill="#d9442e"/><circle cx="226" cy="185" r="3" fill="#d9442e"/>`:''), fridge:()=>'' };
// a character's mouth in scene units (for the bubble's tail)
const dsMouth=(who,c)=>{ const sc=c.s||(who==='girl'?.9:who==='dog'?1.1:1.05), fx=c.flip?-1:1, lm=who==='girl'?[0,-163]:who==='dog'?[52,-46]:[40,-90]; return [c.x+fx*lm[0]*sc, c.fy+lm[1]*sc]; };
function dsChar(who,c){ const sc=c.s||(who==='girl'?.9:who==='dog'?1.1:1.05); c.fy=c.fy||(c.sit?274:290);
  const g=document.createElementNS(DS_NS,'g'); g.setAttribute('class','dsch dsc-'+who+' pose-'+(c.pose||'down')+' m-'+(c.mood||'happy'));
  g.setAttribute('transform',`translate(${c.x},${c.fy}) scale(${(c.flip?-1:1)*sc},${sc})`); g.innerHTML=who==='girl'?dsGirl():who==='dog'?dsDog():dsDino();
  const body=g.querySelector('.dsbody');
  if(c.prop&&DS_PROP[c.prop]){ const p=document.createElementNS(DS_NS,'g'); const at=c.propAt||(who==='girl'?[72,-124]:[62,-84]); p.setAttribute('transform',`translate(${at[0]},${at[1]}) scale(.78)`); p.innerHTML=DS_PROP[c.prop](); (body.querySelector('.dsarmF')||body).append(p); }   // the held thing moves with the arm
  return g; }
function qxDStory(box,q,s,run){
  const items=q.items; let i=0, bi=0, tok=0, playing=false, done=false; const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  const wrap=el('div','dsw'); const stageEl=el('div','dsstage'); const dots=el('div','dsdots'); wrap.append(stageEl,dots); box.append(wrap);
  dots.innerHTML=items.map(()=>'<i></i>').join('');
  let cur=null; const live=()=>wrap.isConnected&&qz.list[qz.i]===q&&run===qz.run&&inQ();
  const gest=(sc,who,name)=>{ const g=$('.dsc-'+who,sc.svg); if(!g) return; g.setAttribute('class',g.getAttribute('class').replace(/ g-\w+/g,'')); void g.getBoundingClientRect(); g.setAttribute('class',g.getAttribute('class')+' g-'+name); setTimeout(()=>{ if(g.isConnected) g.setAttribute('class',g.getAttribute('class').replace(/ g-\w+/g,'')); },1700); };   // small gestures that fit the sentence: offer (hand out with the food), nod, shake, hop
  const mood=(sc,who,m)=>{ const g=$('.dsc-'+who,sc.svg); if(g) g.setAttribute('class',g.getAttribute('class').replace(/ m-\w+/,'')+' m-'+m); };
  function tail(sc,b,bub){ const ts=sc.svg.viewBox.baseVal, W=sc.el.clientWidth, H=sc.el.clientHeight; if(!W) return; const k=W/ts.width, br=bub.getBoundingClientRect(), er=sc.el.getBoundingClientRect(), c=sc.d[b.who];
    const [mx,my]=dsMouth(b.who,c), tx=mx*k, ty=my*k, l=br.left-er.left, r=br.right-er.left, t=br.top-er.top, bo=br.bottom-er.top, below=ty>(t+bo)/2;
    const bx=Math.min(Math.max(tx,l+16),r-16), y0=below?bo-3:t+3, ey=below?Math.min(ty-6,y0+46):Math.max(ty+6,y0-46), ex=bx+(tx-bx)*.35;
    const p=document.createElementNS(DS_NS,'path'); p.setAttribute('d',`M${bx-8},${y0} L${ex},${ey} L${bx+8},${y0}Z`); p.setAttribute('class','dstail'); sc.tails.append(p); bub._tail=p; }
  function build(k){ const d=items[k], el0=el('div','dsc'), svg=document.createElementNS(DS_NS,'svg'); svg.setAttribute('viewBox','0 0 400 290'); svg.setAttribute('class','dsvg'); svg.setAttribute('preserveAspectRatio','xMidYMid slice');
    svg.innerHTML=`<rect y="-10" width="400" height="80" fill="${d.bg==='fridge'?'#f4d778':'#f6d97e'}"/><g transform="translate(0,50)">${DS_BG[d.bg]()}</g>`; if(d.girl===undefined) d.girl={x:100}; if(d.dino===undefined) d.dino={x:300};
    const ex=(layer)=>(d.extras||[]).filter(e=>(e.layer||'front')===layer).forEach(e=>{ const x=document.createElementNS(DS_NS,'g'); x.setAttribute('transform',`translate(${e.x},${e.y}) scale(${e.s||1})`); x.innerHTML=DS_EX[e.k](); svg.append(x); });
    ex('back'); ['dog','dino','girl'].forEach(w=>{ if(d[w]) svg.append(dsChar(w,d[w])); }); ex('front'); const fg=document.createElementNS(DS_NS,'g'); fg.setAttribute('transform','translate(0,50)'); fg.innerHTML=DS_FG[d.bg](d.table); svg.append(fg);
    // the dinosaur's own props (held) after the foreground only for the room scenes where it holds food above the table
    el0.append(svg); const tails=document.createElementNS(DS_NS,'svg'); tails.setAttribute('class','dstails'); el0.append(tails);
    const sc={el:el0,svg,tails,d:{girl:d.girl,dino:d.dino,dog:d.dog},bubs:[],item:d}; (d.beats||[]).forEach(b=>{ const bub=el('div','dsb dsb-'+b.who); bub.hidden=true; bub.style.left=b.at[0]+'%'; bub.style.top=b.at[1]+'%'; if(b.w) bub.style.maxWidth=b.w+'%'; const p=el('p','dst'); alToks(p,b.t); bub.append(p); el0.append(bub); sc.bubs.push(bub); { const gs=el('button','qsay dsgs'); gs.type='button'; gs.innerHTML=typeof SAY_LN==='string'?SAY_LN:ICON.sound; gs.onclick=e=>{ e.stopPropagation(); pause(); qSound(R_Q(b.a),b.t); }; p.append(gs); deArLine(bub,b.t,{mode:'in',before:()=>pause(),cls:'deal-b'}); } });
    return sc; }
  const showB=(sc,n,on)=>{ const b=sc.item.beats[n], bub=sc.bubs[n]; sc.item.beats.forEach((o,k)=>{ if(k!==n&&o.who===b.who&&k<n){ sc.bubs[k].hidden=true; if(sc.bubs[k]._tail){ sc.bubs[k]._tail.remove(); sc.bubs[k]._tail=null; } } });   // one speech bubble per speaker at a time (the new line replaces that speaker's old one)
     bub.hidden=false; retail(); if(on){ bub.classList.remove('pop'); void bub.offsetWidth; bub.classList.add('pop'); } };
  function paintDots(){ $$('i',dots).forEach((x,k)=>x.classList.toggle('on',k===i)); }
  function show(k,full){ const old=cur; i=k; const sc=build(k); sc.el.classList.add('in'); stageEl.append(sc.el); cur=sc; if(old){ old.el.classList.add('out'); setTimeout(()=>old.el.remove(),420); } paintDots();
    if(full) sc.item.beats.forEach((_,n)=>showB(sc,n,false)); setTimeout(()=>sc.item.beats.forEach((b,n)=>{ const bb=sc.bubs[n]; if(!bb.hidden&&bb._tail) { bb._tail.remove(); bb._tail=null; tail(sc,b,bb); } }),60); lnavPaint&&lnavPaint(); }
  const talk=(who,on)=>{ if(!cur) return; const g=$('.dsc-'+who,cur.svg); if(g) g.classList.toggle('talk',on); const o=who==='girl'?'dino':'girl', og=$('.dsc-'+o,cur.svg); if(og) og.classList.remove('talk'); };
  const paintRail=()=>{ if(!wrap.isConnected) return; listenRail({on:playing,stop:pause,play:()=>play(),again}); };
  function pause(){ ++tok; vStop(); playing=false; talk('girl',false); talk('dino',false); paintRail(); }
  function again(){ ++tok; vStop(); done=false; bi=0; show(0,false); play(true); }
  async function play(fresh){ const t=++tok; vStop(); playing=true; paintRail(); if(done){ done=false; i=0; bi=0; show(0,false); }
    for(;i<items.length;){ if(!cur||cur.item!==items[i]) show(i,false); const sc=cur, bs=sc.item.beats;
      if(bi===0) await sleep(fresh?500:350); if(t!==tok||!live()) return;
      for(;bi<bs.length;bi++){ const b=bs[bi]; if(b.m) Object.keys(b.m).forEach(w=>mood(sc,w,b.m[w])); if(b.g) Object.keys(b.g).forEach(w=>gest(sc,w,b.g[w])); showB(sc,bi,true); talk(b.who,true);
        await qSound(R_Q(b.a),b.t); talk(b.who,false); if(t!==tok||!live()) return; await sleep(420); if(t!==tok||!live()) return; }
      await sleep(650); if(t!==tok||!live()) return; if(i+1<items.length){ i++; bi=0; } else break; }
    playing=false; done=true; bi=0; paintRail(); q.solved=true; qStar(); }
  q.sl={live:()=>live(),i:()=>i,n:items.length,go:d=>{ pause(); const k=Math.max(0,Math.min(items.length-1,i+d)); bi=0; done=false; show(k,true); }};
  wrap.addEventListener('pointerdown',e=>{ if(e.target.closest('.alw')) return; },true);
  const retail=()=>{ if(!cur) return; const W=cur.el.clientWidth,H=cur.el.clientHeight; if(!W) return; const M=6;   // ONE layout for every bubble: inside the picture from the first frame, never overlapping (Arabic lines make them taller; if they cannot fit, the text shrinks a little)
    const place=()=>{ const placed=[]; cur.bubs.forEach((bb,n)=>{ if(bb.hidden) return; const a=cur.item.beats[n].at, w=bb.offsetWidth, h=bb.offsetHeight; let cx=a[0]/100*W, cy=a[1]/100*H; const clamp=()=>{ cx=Math.min(Math.max(cx,w/2+M),W-w/2-M); cy=Math.min(Math.max(cy,h/2+M),H-h/2-M); }; clamp();
        for(let g=0;g<4;g++) placed.forEach(p=>{ const dx=(w+p.w)/2+M-Math.abs(cx-p.cx), dy=(h+p.h)/2+M-Math.abs(cy-p.cy); if(dx>0&&dy>0){ const ny=cy>=p.cy?p.cy+(p.h+h)/2+M:p.cy-(p.h+h)/2-M, nx=cx>=p.cx?p.cx+(p.w+w)/2+M:p.cx-(p.w+w)/2-M, okY=ny-h/2>=M&&ny+h/2<=H-M, okX=nx-w/2>=M&&nx+w/2<=W-M; if(okY&&(!okX||dy<=dx)) cy=ny; else if(okX) cx=nx; else cy=cy>=p.cy?H-h/2-M:h/2+M; } });
        clamp(); placed.push({cx,cy,w,h}); bb.style.left=cx+'px'; bb.style.top=cy+'px'; bb.style.maxWidth=''; });
      return placed.some((p,i)=>placed.some((o,j)=>j<i&&Math.abs(p.cx-o.cx)<(p.w+o.w)/2&&Math.abs(p.cy-o.cy)<(p.h+o.h)/2)); };
    for(const k of [1,.92,.84,.76,.68,.6]){ cur.el.style.setProperty('--dsk',k); if(!place()) break; }
    cur.bubs.forEach((bb,n)=>{ if(bb._tail){ bb._tail.remove(); bb._tail=null; } if(!bb.hidden) tail(cur,cur.item.beats[n],bb); }); }; new ResizeObserver(retail).observe(stageEl); document.addEventListener('dear',()=>setTimeout(retail,80));
  $('#lesson').classList.add('qrail'); show(0,false); paintRail(); box._after=()=>play(true);
}
QM.dstory={sheet:'box', own:1, noword:1, notsay:1, bulb:0, draw:qxDStory};
