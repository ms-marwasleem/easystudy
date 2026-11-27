# EasyStudy recorder
Small separate Cloudflare Worker (name `easystudy-recorder`, root directory `recorder`). Serves the Arabic recording page from `public/` and keeps recordings in a KV namespace (binding `REC`, auto-created on first deploy).
- SIGN-IN (2026-11-26): no shared password any more. The page is blank except username/password. Editors are created by the admin in the dashboard (tab «المحررين», each with allowed libraries ar/en/pics and modes ready/rec); password only as salted PBKDF2 hash (`usr:<name>`), sessions = random token (`x-token`, 30 days, `tok:<sha256>`). The admin signs in as `admin` with the dashboard admin code (checked by asking the app Worker `/api/admin/stats`).
- `public/items.json` = word/question list (tools/ar-library/build_data.py, written with `--worker`); `public/needed.json` = empty slots Claude adds for Ahmed to record (list at the top of the page).
- Pull recordings: `GET /api/export` with header `x-pw: <password>` -> JSON that tools/ar-library/import_recordings.py reads (`audio`/`splits`).
- English library: page `en.html` (items from `public/en-items.json`, built by tools/en-library/build_items.py; rerun it when English lessons change). Recordings use the same KV/password/`/pub/*` live read as Arabic (meta.lang='en'); the "regenerate" button stores a request in KV (`g:` keys, API `/api/regen/<id>`), and `python3 tools/en-library/regen.py` (needs `--setup` once for Kokoro) speaks them and uploads the result. A new sound a lesson needs: `regen.py --text T --path <file under app/data>`.

## Pictures
pics.html = picture library (same password). Worker keeps replaced pictures in KV (`j:`/`i:`), public `/pub/pics` + `/pub/p/<id>`; the app's `sw.js` shows them. Rebuild the list with `python3 tools/pics/build_library.py`.

## Sound libraries (2026-11-26) — index.html (ar) / en.html (en), made from lib-template.html + lib.js + lib.css
- Two tabs: «أصوات مسجلة» (store `rec`, starts empty, word + syllables = one unit, per word/syllables: listen, upload, record, delete-sound) and «أصوات جاهزة» (store `rdy` = the files shipped in the app + uploads over them, no record; delete = mute, ↩ restores).
- KV: ids `rec~<lib>~<slot>` / `rdy~<lib>~<slot>` in `a:`/`m:`, lists `idx:rec-<lib>` / `idx:rdy-<lib>`, public manifests `pub:rec-<lib>` / `pub:rdy-<lib>`. The old recordings stay untouched under the old keys (legacy `/pub/manifest`, used only by apps published before this change).
- THE choice «apps play ready or recorded»: `cfg:src` ({ar,en}), API `GET/PUT /api/source` (admin), public `GET /pub/source`; apps read `GET /pub/active` (merge of the chosen store per library, cached 30 s). The dashboard and the admin's library page both write this one key.
- Splits (Arabic, admin only): `PUT /api/lib/ar/split/<id>` saves, `POST /api/lib/ar/split/apply` = «طبّق التقسيمة» -> `pub:split-ar`, apps read `GET /pub/splits` and re-split the word's syllables (lib.js `libSplitFix`).
- Uploads / recordings / deletes save straight in KV: the apps see them within about a minute, no publish.
- Editors API (admin): `GET /api/users`, `POST /api/users`, `PUT/DELETE /api/users/<name>`.
- Local test: `wrangler dev --var STUDY_ORIGIN:<fake admin check server>`.

## Library v2 (2026-11-27) — local, not published
- Page = store tabs (أصوات مسجلة / جاهزة) > subject tabs (ar: العربي، الرياضيات; en: الإنجليزي، الإنجليزي AL، الرياضيات بالإنجليزي) > two tabs «الكلمات» / «محتوى الدروس». Data: `public/lib-ar.json`, `public/lib-en.json`, built by `python3 tools/lib-data/build_lib_data.py` (rerun when lessons change).
- Words: one alphabetical list, a word never repeats; the same word in several subjects = ONE unit (`subs`), one origin: the other subjects' files are `alt`, which the app already maps to the origin sound. Texts (`محتوى الدروس`): every sentence/reading/chant/story text with its own audio (no question headers/instructions), one field with the full text.
- Editors have `tabs` (words/texts) next to libs/modes; dashboard «المحررين» has the checkboxes; editors saved before get both. (UI-level limit: the sound endpoints do not know which tab a key belongs to.)
- Login: body `{user,pw,lib}`; empty user = admin (dashboard admin code, verified through the STUDY_SVC binding). Errors: 401 `auth` (wrong), 403 `lib` (library not allowed for this editor), 503 `server` (the app Worker did not answer / answered an error). The page prints each with ✗.
- Frame orange = has sound, grey = none. Row buttons from the right edge: سماع، تسجيل (recorded tab only)، رفع، حذف (+ رجوع للأصلي in the ready tab).
