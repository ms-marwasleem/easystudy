// سجل القوالب: كل قالب (سؤال/كلمات/درس/شرح) بيتسجّل مرة واحدة بعقد صريح ومينفعش يتكتب فوقه.
// العقد: { kind, name, version, need:[...], optional:[...], caps:{}, render(ctx, data) → { destroy() } }
export const KINDS = Object.freeze(['question', 'vocab', 'lesson', 'explain']);
export function createRegistry() {
  const map = new Map(), id = (kind, name) => kind + ':' + name;
  return {
    register(def) {
      for (const f of ['kind', 'name', 'version', 'need', 'render']) if (!(f in def)) throw new Error('registry: القالب ناقصه ' + f);
      if (!KINDS.includes(def.kind)) throw new Error('registry: نوع غير معروف ' + def.kind);
      if (!Array.isArray(def.need) || typeof def.render !== 'function') throw new Error('registry: need لازم مصفوفة و render دالة');
      const key = id(def.kind, def.name);
      if (map.has(key)) throw new Error('registry: القالب مسجّل قبل كده ' + key);
      map.set(key, Object.freeze({ optional: [], caps: {}, ...def }));
    },
    get(kind, name) { const t = map.get(id(kind, name)); if (!t) throw new Error('registry: قالب غير موجود ' + id(kind, name)); return t; },
    has: (kind, name) => map.has(id(kind, name)),
    list: (kind) => [...map.values()].filter((t) => !kind || t.kind === kind).map((t) => t.name),
    validate(kind, name, item) {
      const t = this.get(kind, name), errs = [], ok = new Set([...t.need, ...t.optional, 'type']);
      for (const f of t.need) if (item[f] === undefined) errs.push(`${name}: ناقص الحقل ${f}`);
      for (const f of Object.keys(item)) if (!ok.has(f)) errs.push(`${name}: حقل غير معروف ${f}`);
      return errs;
    },
  };
}
