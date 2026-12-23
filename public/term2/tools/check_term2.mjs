// فحص الترم التاني: node app/term2/tools/check_term2.mjs (من /mnt/project-files/easystudy). بيشتغل في ثانية.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const R = join(dirname(fileURLToPath(import.meta.url)), '..');
const bad = [];
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
for (const p of walk(R).filter((f) => /\.(js|mjs|css)$/.test(f) && !f.includes('check_term2'))) {
  const t = readFileSync(p, 'utf8'), rel = p.slice(R.length + 1);
  if (t.split('\n').length > 400) bad.push(`${rel}: أكتر من 400 سطر`);
  if (t.split('\n').some((l) => l.length > 200)) bad.push(`${rel}: سطر أطول من 200 حرف`);
  if (/\.css$/.test(p) && /!important/.test(t)) bad.push(`${rel}: ممنوع استخدام قوة الأولوية القسرية`);
  if (/\.js$/.test(p)) {
    if (/localStorage|sessionStorage/.test(t) && !rel.endsWith('engine/store.js')) bad.push(`${rel}: التخزين من store.js بس`);
    if (/\.id\s*===?\s*['"](arabic|math|math-ar|en-ol|en-al|german)['"]/.test(t)) bad.push(`${rel}: شرط على اسم مادة`);
    if (/\b(window|globalThis)\.[A-Za-z_]+\s*=[^=]/.test(t)) bad.push(`${rel}: كتابة متغير عام`);
    if (/^(var|let)\s/m.test(t)) bad.push(`${rel}: var/let على المستوى الأعلى`);
    if (!t.includes('export')) bad.push(`${rel}: مش module`);
  }
}
const { createStore } = await import('../engine/store.js');
const { createRegistry } = await import('../engine/registry.js');
const { createHooks } = await import('../engine/events.js');
const { createState } = await import('../engine/state.js');
const { loadSubjects } = await import('../engine/subjects.js');
const { createLessons } = await import('../engine/lessons.js');
const eq = (c, m) => { if (!c) bad.push('test: ' + m); };
const raises = (f, m) => { try { f(); bad.push('test (لازم يفشل): ' + m); } catch { /* المتوقع */ } };
const fake = (() => { const m = {}; return { getItem: (k) => m[k] ?? null, setItem: (k, v) => { m[k] = v; }, _m: m }; })();
const store = createStore(fake);
store.set('stars', { a: 3 }); eq(fake._m['t2.stars'] === '{"a":3}', 'المفتاح لازم يتخزن بـ t2.'); eq(store.get('last') === null, 'القيمة الافتراضية');
raises(() => store.get('nope'), 'مفتاح غير مسجّل');
const reg = createRegistry(), tpl = { kind: 'question', name: 'demo', version: 1, need: ['word'], optional: ['pic'], render: () => ({ destroy() {} }) };
reg.register(tpl); raises(() => reg.register(tpl), 'تسجيل مكرر'); raises(() => reg.register({ kind: 'question', name: 'x' }), 'عقد ناقص');
eq(reg.validate('question', 'demo', { word: 'a', pic: 'b' }).length === 0, 'عنصر سليم');
eq(reg.validate('question', 'demo', { pic: 'b', zzz: 1 }).length === 2, 'حقل ناقص + حقل غريب');
const h = createHooks(); let n = 0; const off = h.on('onStop', () => n++); h.emit('onStop'); off(); h.emit('onStop'); eq(n === 1, 'hook on/off'); raises(() => h.on('vRender', () => {}), 'hook غير معلن');
const st = createState(store); let seen = 0; st.subscribe(() => seen++); st.set('lessonId', 'x'); st.set('stars', { b: 1 }); eq(seen === 2 && store.get('stars').b === 1, 'state + persist'); raises(() => st.set('bogus', 1), 'مفتاح state غريب');
const subs = loadSubjects(JSON.parse(readFileSync(join(R, 'data/subjects.json'), 'utf8')).subjects); eq(subs.get('arabic').dir === 'rtl', 'قدرات المادة'); raises(() => subs.get('zzz'), 'مادة غير معروفة');
const ls = createLessons(reg, async () => ({}));
eq(ls.validate({ id: 'l', subject: 'math', title: 't', tabs: [{ id: 'q', kind: 'questions', items: [{ type: 'demo', word: 'w' }] }] }).length === 0, 'درس سليم');
eq(ls.validate({ id: 'l', subject: 'math', title: 't', tabs: [{ id: 'q', kind: 'questions', items: [{ type: 'ghost' }] }] }).length === 1, 'قالب غير مسجّل');
const c2 = JSON.parse(readFileSync(join(R, 'data/course.json'), 'utf8'));
eq(c2.term === 'Term 2' && Array.isArray(c2.subjects), 'course.json للترم التاني');
if (bad.length) { console.log('TERM2 CHECK FAILED\n' + bad.join('\n')); process.exit(1); }
console.log('TERM2 CHECK OK');
