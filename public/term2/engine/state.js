// حالة واحدة بدل المتغيرات العامة. القراءة get، والكتابة set فقط؛ والتخزين الدائم عن طريق store.js.
export function createState(store, initial = {}) {
  const data = { subjectId: null, lessonId: null, tab: null, stars: store.get('stars'), opened: store.get('opened'), last: store.get('last'), ...initial };
  const listeners = new Set(), persisted = new Set(['stars', 'opened', 'last']);
  return {
    get: (k) => data[k],
    set(k, v) { if (!(k in data)) throw new Error('state: مفتاح غير معروف: ' + k); data[k] = v; if (persisted.has(k)) store.set(k, v); for (const f of listeners) f(k, v); },
    subscribe(f) { listeners.add(f); return () => listeners.delete(f); },
  };
}
