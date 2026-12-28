set -e
mkdir -p web/donnees; cp build/persos.bin build/persos.json build/anims.glb build/objets.glb web/donnees/
cp build/*.webp web/donnees/ 2>/dev/null || true; cp node_modules/@fontsource/lilita-one/files/lilita-one-latin-400-normal.woff2 web/donnees/lilita.woff2; cp node_modules/@fontsource/fredoka/files/fredoka-latin-600-normal.woff2 web/donnees/fredoka.woff2
for f in "$@"; do npx esbuild src/$f.js --bundle --minify --target=chrome120 --outfile=web/$f.js --log-level=warning; done

# Numéro de version dans l'adresse du script : le navigateur ne garde pas une ancienne version.
V=$(sha256sum web/main.js | cut -c1-10); sed -i -E "s/main\.js(\?v=[0-9a-f]+)?\"/main.js?v=$V\"/" web/index.html
python3 outils/pwa.py
