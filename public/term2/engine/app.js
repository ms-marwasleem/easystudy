// نقطة التشغيل الوحيدة للترم التاني: بتجمّع الطبقات من غير متغيرات عامة.
import { createStore } from './store.js';
import { createState } from './state.js';
import { createHooks } from './events.js';
import { createRegistry } from './registry.js';
import { loadSubjects } from './subjects.js';
import { createLessons } from './lessons.js';
export async function boot({ fetchJson = (u) => fetch(u).then((r) => r.json()), backend } = {}) {
  const store = createStore(backend), state = createState(store), hooks = createHooks(), registry = createRegistry();
  const subjects = loadSubjects((await fetchJson('term2/data/subjects.json')).subjects);
  const lessons = createLessons(registry, fetchJson);
  return Object.freeze({ store, state, hooks, registry, subjects, lessons });
}
