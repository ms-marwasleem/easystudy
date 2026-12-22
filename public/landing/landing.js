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
    steps:[['يسمع الكلمة','الكلمة بتتقري بصوت واضح، ومعاها صورتها.'],['يسمع المقاطع','كل مقطع بيتنطق لوحده ويتنوّر وهو بيتقري.'],['يكتبها بنفسه','يكتب الكلمة على الكيبورد، ونجوم واحتفال مع كل كلمة صح.']]
  }:{
    name:'EasyStudy',
    h1:'مذاكرة من غير زعيق',
    sub:'منهج ابتدائي في شكل لعبة. طفلك يسمع الدرس، يحفظ الكلمات، ويحل أسئلة كتابه وهو بيلعب ومبسوط.',
    steps:[['يسمع الدرس','الدرس بيتقري بصوت واضح، وكل كلمة بتنوّر وهي بتتقري.'],['يحفظ الكلمات','يسمع الكلمة وأصوات المقاطع، ويكتبها بنفسه على الكيبورد.'],['يحل أسئلة كتابه','نفس أسئلة الكتاب بس لعبة، نجوم واحتفال مع كل إجابة صح.'],['مراجعات واختبارات','مراجعات على الأجزاء والدروس، واختبارات عامة على المواد، بأشكال ألعاب تفاعلية وبشكل ورقة الامتحان التفاعلية، من غير تصوير ورق ولا تكاليف.']]
  };
  const faq=[
    ['لسنة كام؟','أولى ابتدائي دلوقتي، وباقي السنين تباعاً.'],
    ['مناسب لمنهج إيه؟','متوافق مع المنهج المصري: عام · تجريبي · لغات.'],
    ['لازم أنزّل تطبيق؟','لا، ممكن تستخدمه كموقع على أي متصفح. وتقدر تنزّله على الصفحة الرئيسية في موبايلك كأنه تطبيق.'],
    ['طفلي محتاج حد جنبه؟','دقيقتين في الأول، وبعد كده يكمّل لوحده.'],
    ['تقدّمه بيتحفظ؟','أيوه، على حسابك ومن أي جهاز.'],
    ['بدفع إزاي؟','إنستاباي وصورة الإيصال، والاشتراك بيتفعّل لطفلك.'],
    ['عندي أكتر من طفل؟','اشتراك لكل طفل، وتقدّم كل طفل بيتحفظ لوحده.'],
    ['الاشتراك لحد امتى؟','اشتراك كل ترم لوحده شغال لحد 31 أغسطس من السنة الدراسية الحالية، عشان لو عايز تراجع قبل السنة الجديدة.']
  ];
  const FA=["ابنى في أولى ابتدائي ربنا يبارك بس العلاقات بينا كانت بتدهور جدا فى المذاكرة بصراحة 🤢 شدة أعصاب وزعيق والأمر ممكن يتطور 😊", "لقيت الموضوع كدة مش نافع خالص فقلت أتصرف 😂😂"];
  const FB=["عملت برنامج بيذاكرله وانا قاعدة اتفرج وأشرب القهوة 😈", "بيقرأله الدروس ويعيدها زى مايحب", "ويحفظه الكلمات لحد ما يكتبها من دماغه صح", "ويحل معاه الاسئلة والتدريبات اللى في كتب المدرسة", "بنجوم بقي واحتفالات وأشكال بتتحرك لما يحفظ الكلمة ويكتبها صح وحركات 😜", "", "عارفة ان امهات وآباء كتير مزنوقين الزنقة ديه هم كمان 😅", "", "عشان كدة قررت اعمله تطبيق وانشره 👏", "وعملت تطبيق EasyStudy وكمان EasyWords واحد بيجمع كل المنهج شرح وكلمات وتدريبات واختبارات وواحد متخصص في تحفيظ الكلمات والتدريب عليها 🤩", "", "اه نسيت اقولكوا انى عملت مراجعات وامتحانات بشكل أوراق الامتحان بس الاولاد يقدروا يحلوا جواها على طول بدل تصوير الورق والتكاليف.", "", "مستنية التعليقات والاراء بصراحة 😊", "", "ويشرفنى تشيروا الموقع عشان نفيد اولاد وأولياء أمور أكتر ❤️"];
  const para=a=>a.map(t=>t?`<p>${esc(t)}</p>`:'').join('');
  const cta='<button type="button" class="lp-btn main" data-go>جرب مجاناً</button><button type="button" class="lp-btn" data-go>عندي حساب، دخول</button>';
  window.landingOpen=function(){
    if(document.getElementById('landing')) return;
    const d=document.createElement('div'); d.id='landing'; d.setAttribute('role','main');
    d.innerHTML=`<div class="lp-wrap">
      <div class="lp-top"><span class="lp-logo">${C.name}</span><button type="button" class="lp-btn" data-go>دخول</button></div>
      <section class="lp-card"><h1>${esc(C.h1)}</h1>
        <div class="lp-founder"><h3>رسالة المؤسس</h3>${para(FA)}<div class="lp-more" id="lp-more" hidden>${para(FB)}</div>
          <button type="button" class="lp-readmore" id="lp-rm" aria-expanded="false">اقرأ المزيد</button></div>
        <div class="lp-pic"><img src="landing/sofa.webp" width="950" height="550" alt="" decoding="async"></div></section>
      <section class="lp-card"><h2>إزاي بيشتغل؟ ${W?'تلات':'أربع'} خطوات</h2>${C.steps.map((s,i)=>`<div class="lp-step"><i class="lp-n">${'١٢٣٤'[i]}</i><div><b>${esc(s[0])}</b><span>${esc(s[1])}</span></div></div>`).join('')}</section>
      <section class="lp-card"><h2>أسئلة بتتسأل كتير</h2>${faq.map(q=>`<details><summary>${esc(q[0])}</summary><p>${esc(q[1])}</p></details>`).join('')}</section>
      <section class="lp-card"><p class="lp-sub">${esc(C.sub)}</p>${cta}</section></div>`;
    d.addEventListener('click',e=>{
      const rm=e.target.closest('#lp-rm');
      if(rm){ const m=d.querySelector('#lp-more'); const open=m.hidden; m.hidden=!open; rm.textContent=open?'اقرأ أقل':'اقرأ المزيد'; rm.setAttribute('aria-expanded',open); return; }
      if(e.target.closest('[data-go]')){ d.remove(); window.scrollTo(0,0); }
    });
    document.body.appendChild(d);
  };
})();
