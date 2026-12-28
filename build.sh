# Joins the parts in src/ with static/, fonts and icons into site/
set -e
mkdir -p site
cat src/app.*.js > site/app.js
cat src/fx.*.js > site/fx.js
cat src/style.*.css > site/style.css
cp static/* site/
node --check site/app.js
node --check site/fx.js
npm i --prefix . --no-save --ignore-scripts @fontsource-variable/inter@6.0.1 @fontsource/barlow-condensed@6.0.1
cp node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2 site/inter.woff2
cp node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-[67]00-normal.woff2 site/
for s in 180 192 512; do rsvg-convert -w $s -h $s static/icon.svg -o site/icon-$s.png; done
echo '<svg xmlns="http://www.w3.org/2000/svg" viewBox="150 160 220 190"><path d="M184 256h72M220 220v72M292 214l32-20v126" fill="none" stroke="#fff" stroke-width="28" stroke-linecap="round" stroke-linejoin="round"/></svg>' | rsvg-convert -w 96 -h 96 -a -o site/badge.png
