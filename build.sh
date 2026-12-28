# Checks the app and copies it to site/, which is what gets published
set -e
for f in app/*.js; do node --check "$f"; done
rm -rf site && cp -r app site
