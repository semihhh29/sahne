#!/bin/bash
# Pilot APK: release derler, pilot anahtarıyla imzalar, parmak izini doğrular, yedek klasörüne kopyalar.
# Anahtar ve parolası git'te DEĞİL: ~/Documents/Sahne-yedek/anahtar/ (yedeğini ayrıca bir yerde tutun).
# Kullanım: npm run apk            (derle + imzala)
#           npm run apk -- --imzala-yalniz <apk>   (var olan bir APK'yı imzala)
set -euo pipefail
cd "$(dirname "$0")/.."
export JAVA_HOME="${JAVA_HOME:-$HOME/Library/Java/JavaVirtualMachines/jdk-17.0.21.1+2/Contents/Home}"
export ANDROID_HOME="${ANDROID_HOME:-$HOME/Library/Android/sdk}"
BT="$ANDROID_HOME/build-tools/37.0.0"
ANAHTAR="${SAHNE_ANAHTAR:-$HOME/Documents/Sahne-yedek/anahtar}"
BEKLENEN=$(tr -d ' \n' < belgeler/pilot-anahtar-parmakizi.txt)
SURUM=$(node -p "require('./app.json').expo.version")
[ -f "$ANAHTAR/sahne-pilot.jks" ] || { echo "Pilot anahtarı yok: $ANAHTAR/sahne-pilot.jks (yedekten geri yükleyin; yeni anahtar ÜRETMEYİN, kurulu uygulamalar güncellenemez)"; exit 1; }

if [ "${1:-}" = "--imzala-yalniz" ]; then GIRDI="$2"; else
  [ -d android ] || npx expo prebuild --platform android --no-install
  (cd android && ./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a,armeabi-v7a --no-daemon -q)
  GIRDI=android/app/build/outputs/apk/release/app-release.apk
fi
CIKTI="$HOME/Documents/Sahne-yedek/sahne-$SURUM-pilot.apk"
GECICI=$(mktemp -d)
"$BT/zipalign" -f -p 4 "$GIRDI" "$GECICI/hizali.apk"
"$BT/apksigner" sign --ks "$ANAHTAR/sahne-pilot.jks" --ks-key-alias sahne --ks-pass "file:$ANAHTAR/sifre.txt" --out "$CIKTI" "$GECICI/hizali.apk"
rm -rf "$GECICI"
GERCEK=$("$BT/apksigner" verify --print-certs "$CIKTI" | grep -m1 "SHA-256 digest" | awk '{print toupper($NF)}')
if [ "$GERCEK" != "$(echo "$BEKLENEN" | tr -d ':' | tr a-z A-Z)" ]; then echo "PARMAK İZİ UYUŞMUYOR: $GERCEK"; exit 1; fi
echo "İmzalı pilot APK: $CIKTI"
echo "Parmak izi doğrulandı: $GERCEK"
