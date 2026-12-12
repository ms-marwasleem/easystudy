/* LANDING PAGE (2026-12-12, Ahmed): the first page a logged-out PARENT sees in a normal browser (not in the installed home-screen app).
   Loaded on demand by landingOrWelcome() in js/welcome.js (the welcome / login screen is already open behind it).
   «جرب مجاناً» and «عندي حساب، دخول» both just close this page: the existing welcome page (parent login / new account) is underneath.
   Content = Ahmed's text (rule in docs/RULES.md «Landing page»); parent text in the MASCULINE; one accent colour (css var --pa). */
(function(){
  const W=typeof APP_ID!=='undefined'&&APP_ID==='words';
  const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
  const C=W?{
    name:'EasyWords',
    h1:'حفظ الكلمات من غير زعيق',
    sub:'كلمات منهج الابتدائي في شكل لعبة. طفلك يسمع الكلمة، يسمع المقاطع، ويكتبها بنفسه وهو بيلعب ومبسوط.',
    pain:['يكرر الكلمة خمس مرات ويزهق.','يحفظ الكلمات النهاردة وينساها بعد يومين.','وآخر اليوم صبرك خلص، والمراجعة بتقلب زعيق.'],
    fix:'EasyWords بيحوّل كلمات منهج المدرسة للعبة، فطفلك يحفظ وهو عايز يكمّل.',
    steps:[['يسمع الكلمة','الكلمة بتتقري بصوت واضح، ومعاها صورتها.'],['يسمع المقاطع','كل مقطع بيتنطق لوحده ويتنوّر وهو بيتقري.'],['يكتبها بنفسه','يكتب الكلمة على الكيبورد، ونجوم واحتفال مع كل كلمة صح.']],
    subj:['عربي','English','رياضيات','English AL (لغات)'],
    subjNote:'الكلمات بتتوزّع حسب منهج طفلك: عام · تجريبي · لغات.'
  }:{
    name:'EasyStudy',
    h1:'مذاكرة من غير زعيق',
    sub:'منهج ابتدائي في شكل لعبة. طفلك يسمع الدرس، يحفظ الكلمات، ويحل أسئلة كتابه وهو بيلعب ومبسوط.',
    pain:['يقعد خمس دقايق ويزهق من الكتاب.','يحفظ الكلمات النهاردة وينساها بعد يومين.','وآخر اليوم صبرك خلص، والمذاكرة بتقلب زعيق.'],
    fix:'EasyStudy بيحوّل نفس منهج المدرسة للعبة، فطفلك يذاكر وهو عايز يكمّل.',
    steps:[['يسمع الدرس','الدرس بيتقري بصوت واضح، وكل كلمة بتنوّر وهي بتتقري.'],['يحفظ الكلمات','يسمع الكلمة وأصوات المقاطع، ويكتبها بنفسه على الكيبورد.'],['يحل أسئلة كتابه','نفس أسئلة الكتاب بس لعبة، نجوم واحتفال مع كل إجابة صح.']],
    subj:['عربي','رياضيات','English','Math','English AL','German'],
    subjNote:'المناهج: عام · تجريبي · لغات.'
  };
  const faq=[
    ['لسنة كام؟','أولى ابتدائي دلوقتي، وباقي السنين تباعاً.'],
    ['فيه مواد إيه؟','اشتراك واحد بيشملهم كلهم.'],
    ['لازم أنزّل تطبيق؟','لأ، ده موقع بيفتح من المتصفح، وتقدر تنزّله على الصفحة الرئيسية في موبايلك كأنه تطبيق.'],
    ['طفلي محتاج حد جنبه؟','دقيقتين في الأول، وبعد كده يكمّل لوحده.'],
    ['تقدّمه بيتحفظ؟','أيوه، على حسابك ومن أي جهاز.'],
    ['بدفع إزاي؟','إنستاباي وصورة الإيصال، والاشتراك بيتفعّل لطفلك.'],
    ['عندي أكتر من طفل؟','اشتراك لكل طفل، وتقدّم كل طفل بيتحفظ لوحده.'],
    ['بدخل إزاي؟','بإيميلك أو رقم موبايلك من غير كود.'],
    ['الاشتراك لحد امتى؟','لحد 31 أغسطس من السنة الدراسية الحالية.']
  ];
  const cta='<button type="button" class="lp-btn main" data-go>جرب مجاناً</button><button type="button" class="lp-btn" data-go>عندي حساب، دخول</button>';
  window.landingOpen=function(){
    if(document.getElementById('landing')) return;
    const d=document.createElement('div'); d.id='landing'; d.setAttribute('role','main');
    d.innerHTML=`<div class="lp-wrap">
      <div class="lp-top"><span class="lp-logo">${C.name}</span><button type="button" class="lp-btn" data-go>دخول</button></div>
      <section class="lp-card"><h1>${esc(C.h1)}</h1><p class="lp-sub">${esc(C.sub)}</p>
        <div class="lp-pic"><img src="landing/sofa.webp" width="950" height="550" alt="" decoding="async"></div>${cta}</section>
      <section class="lp-card"><h2>نفس الحكاية كل يوم؟</h2><ul class="lp-pts">${C.pain.map(t=>`<li>${esc(t)}</li>`).join('')}</ul><div class="lp-note">${esc(C.fix)}</div></section>
      <section class="lp-card"><h2>إزاي بيشتغل؟ تلات خطوات</h2>${C.steps.map((s,i)=>`<div class="lp-step"><i class="lp-n">${'١٢٣'[i]}</i><div><b>${esc(s[0])}</b><span>${esc(s[1])}</span></div></div>`).join('')}</section>
      <section class="lp-card"><h2>متاح دلوقتي</h2><p class="lp-now">أولى ابتدائي</p><div class="lp-chips">${C.subj.map(s=>`<i>${esc(s)}</i>`).join('')}</div><p>${esc(C.subjNote)}</p>${cta}</section>
      <section class="lp-card"><h2>أسئلة بتتسأل كتير</h2>${faq.map(q=>`<details><summary>${esc(q[0])}</summary><p>${esc(q[1])}</p></details>`).join('')}</section>
      <section class="lp-card">${cta}</section></div>`;
    d.addEventListener('click',e=>{ if(e.target.closest('[data-go]')){ d.remove(); window.scrollTo(0,0); } });
    document.body.appendChild(d);
  };
})();
