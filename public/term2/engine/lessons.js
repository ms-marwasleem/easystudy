// الدروس بيانات JSON متحقق منها بعقد القوالب. شكل الدرس: { id, subject, title, tabs:[{ id, kind, template, items:[{type,...}] }] }
// الملفات كلها بتتنزّل على الجهاز للشغل أوفلاين (sw.js)، فمفيش تحميل كسول هنا: load بيقرا من اللي على الجهاز.
export function createLessons(registry, fetchJson) {
  const cache = new Map();
  return {
    validate(lesson) {
      const errs = [];
      for (const f of ['id', 'subject', 'title', 'tabs']) if (lesson[f] === undefined) errs.push('الدرس ناقصه ' + f);
      for (const tab of lesson.tabs || []) {
        const kind = tab.kind === 'questions' ? 'question' : tab.kind;
        for (const item of tab.items || []) {
          const name = item.type || tab.template;
          if (!registry.has(kind, name)) { errs.push(`${lesson.id}/${tab.id}: قالب غير مسجّل ${kind}:${name}`); continue; }
          errs.push(...registry.validate(kind, name, item).map((e) => `${lesson.id}/${tab.id}: ${e}`));
        }
      }
      return errs;
    },
    async load(subject, id) {   // الملف تحت فولدر المادة علشان التحميل أوفلاين يتبع المنهج (تحميل المواد المختارة بس)
      const key = subject + '/' + id;
      if (cache.has(key)) return cache.get(key);
      const lesson = await fetchJson(`term2/data/${subject}/${id}.json`);
      const errs = this.validate(lesson);
      if (errs.length) throw new Error('lessons: ' + errs.join(' | '));
      cache.set(key, lesson); return lesson;
    },
  };
}
