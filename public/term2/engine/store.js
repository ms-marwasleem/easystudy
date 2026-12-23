// الطبقة الوحيدة اللي بتكلّم localStorage في الترم التاني. كل مفتاح لازم يتسجّل في KEYS ويتخزّن تحت بادئة "t2."
// (تقدّم الطفل في الترم التاني منفصل عن الترم الأول: الاتنين بيتبدلوا مع تغيير الترم في js/terms.js).
export const KEYS = Object.freeze({
  stars:  { name: 'stars',  def: {} },
  opened: { name: 'opened', def: {} },
  last:   { name: 'last',   def: null },
});
const PFX = 't2.';
export function createStore(backend = globalThis.localStorage) {
  const mem = new Map();
  const ok = () => { try { return !!backend; } catch { return false; } };
  const k = (key) => { const d = KEYS[key]; if (!d) throw new Error('store: مفتاح غير مسجّل: ' + key); return d; };
  return {
    get(key) {
      const d = k(key);
      try { const v = ok() ? backend.getItem(PFX + d.name) : mem.get(d.name); return v == null ? structuredClone(d.def) : JSON.parse(v); }
      catch { return structuredClone(d.def); }
    },
    set(key, value) {
      const d = k(key), s = JSON.stringify(value);
      try { ok() ? backend.setItem(PFX + d.name, s) : mem.set(d.name, s); } catch { mem.set(d.name, s); }
      return value;
    },
  };
}
