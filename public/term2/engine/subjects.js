// المادة = بيانات قدرات (لغة، اتجاه، لوحة مفاتيح، حركات)، مش شروط على اسم المادة في الكود.
const REQUIRED = ['id', 'lang', 'dir', 'keyboard', 'harakat'];
export function loadSubjects(list) {
  const out = new Map();
  for (const s of list) {
    for (const f of REQUIRED) if (s[f] === undefined) throw new Error(`subjects: ${s.id || '?'} ناقصه ${f}`);
    if (out.has(s.id)) throw new Error('subjects: مادة مكررة ' + s.id);
    out.set(s.id, Object.freeze({ ...s }));
  }
  return { get: (id) => { const s = out.get(id); if (!s) throw new Error('subjects: مادة غير معروفة ' + id); return s; }, all: () => [...out.values()] };
}
