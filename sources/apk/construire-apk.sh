#!/bin/bash
# Fabrique Jojos_Party_Quest.apk à partir du dossier web. Outils : aapt, dalvik-exchange, zipalign, apksigner, libandroid-23-java, un JDK.
set -e
cd "$(dirname "$0")";JEU="${1:-../web}";JAR=/usr/lib/android-sdk/platforms/android-23/android.jar;CLE="${CLE:-/home/claude/cle-jojo.jks}";SO=/tmp/apk
rm -rf "$SO";mkdir -p "$SO/classes" "$SO/assets/jeu"
cp -r "$JEU"/. "$SO/assets/jeu/";rm -f "$SO"/assets/jeu/essai*
javac -nowarn -source 8 -target 8 -encoding UTF-8 -bootclasspath $JAR -d "$SO/classes" java/fr/jojo/party/*.java 2>&1 | grep -v "warning\|JAVA_TOOL" || true
(cd "$SO/classes"&&dalvik-exchange --dex --min-sdk-version=24 --output="$SO/classes.dex" .)
aapt package -f -0 "" -M AndroidManifest.xml -S res -A "$SO/assets" -I $JAR -F "$SO/brut.apk"
(cd "$SO"&&aapt add brut.apk classes.dex>/dev/null);zipalign -f 4 "$SO/brut.apk" "$SO/aligne.apk"
[ -f "$CLE" ]||keytool -genkeypair -keystore "$CLE" -storepass jojo-party -keypass jojo-party -alias jojo -keyalg RSA -keysize 2048 -validity 12000 -dname "CN=Jojos Party"
apksigner sign --ks "$CLE" --ks-pass pass:jojo-party --out "$SO/Jojos_Party_Quest.apk" "$SO/aligne.apk"
apksigner verify --print-certs --min-sdk-version 24 "$SO/Jojos_Party_Quest.apk"|head -1;ls -la "$SO/Jojos_Party_Quest.apk"
