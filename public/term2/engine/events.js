// نقاط امتداد معلنة (hooks): التطبيق التاني (Easy Words) بيشترك هنا بدل ما يعيد تعريف دوال المحرك.
export const HOOKS = Object.freeze(['beforeRender', 'afterRender', 'onStop', 'onTabSwitch', 'onScreenShow', 'onAnswer', 'onLessonDone']);
export function createHooks() {
  const subs = Object.fromEntries(HOOKS.map((h) => [h, []]));
  const chk = (n) => { if (!subs[n]) throw new Error('hooks: اسم غير معلن: ' + n); };
  return {
    on(name, fn) { chk(name); subs[name].push(fn); return () => { const i = subs[name].indexOf(fn); if (i >= 0) subs[name].splice(i, 1); }; },
    emit(name, payload) { chk(name); for (const fn of [...subs[name]]) fn(payload); },
  };
}
