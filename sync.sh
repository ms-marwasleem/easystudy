#!/bin/sh
# Copy the latest app from the project folder into ./public (run from repo root), then commit and push.
SRC=/mnt/project-files/easystudy/app
python3 /mnt/project-files/easystudy/tools/build-app.py || exit 1   # joins css/js into css/app.css, js/app-first.js, js/app-rest.js
python3 /mnt/project-files/easystudy/tools/build-words.py || exit 1   # joins css/words-app.css, js/words-app.js (Easy Words)
python3 /mnt/project-files/easystudy/tools/build-admin.py || exit 1   # admin-words.html is made from admin.html: both dashboards run the same page + admin.js
cp /mnt/project-files/easystudy/server/src/index.js src/index.js   # the Worker code (accounts, credits, subscriptions, dashboard API) is one file shared by EasyStudy and Easy Words
rm -rf public && mkdir public
(cd "$SRC" && tar cf - --exclude=./docs --exclude='bundle.*' .) | tar xf - -C public
# list of sounds/pictures with a short fingerprint each: the app kept on the device downloads again only the ones that changed (app/sw.js)
python3 -c "
import os,hashlib,json
out={}
for d,_,fs in os.walk('public'):
  for f in fs:
    if f.rsplit('.',1)[-1].lower() in ('mp3','wav','ogg','m4a','png','jpg','jpeg','webp','gif','svg','woff','woff2','ttf'):
      p=os.path.join(d,f); out[os.path.relpath(p,'public').replace(os.sep,'/')]=hashlib.md5(open(p,'rb').read()).hexdigest()[:8]
json.dump(out,open('public/media.json','w'),separators=(',',':'),sort_keys=True)
"
# every file of the app with a short fingerprint (files.json): sw.js keeps ALL of it on the device for no-internet use and, after each publish, downloads only what changed
python3 -c "
import os,hashlib,json
out={}
SKIP=('docs/','admin/','admin.html','admin-words.html','sw.js','version.json','files.json')
for d,_,fs in os.walk('public'):
  for f in fs:
    p=os.path.join(d,f); r=os.path.relpath(p,'public').replace(os.sep,'/')
    if r.startswith(SKIP) or r in SKIP: continue
    out[r]=hashlib.md5(open(p,'rb').read()).hexdigest()[:8]
json.dump(out,open('public/files.json','w'),separators=(',',':'),sort_keys=True)
"
# app version: hash of code/text files (media.json among them, so a changed sound/picture is a new version too); index.html carries it, version.json holds the newest
V=$(cd public && find . -type f \( -name '*.js' -o -name '*.css' -o -name '*.json' -o -name '*.html' \) ! -name version.json -print0 | sort -z | xargs -0 cat | sha1sum | cut -c1-12)
sed -i "s|<head>|<head><script>window.APP_V='$V'</script>|" public/index.html
sed -i "s|<head>|<head><script>window.APP_V='$V'</script>|" public/words.html   # Easy Words: same update check
echo "{\"v\":\"$V\"}" > public/version.json
git add -A && git commit -m "Sync app" && git push
