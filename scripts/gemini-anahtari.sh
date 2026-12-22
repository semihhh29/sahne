#!/bin/bash
# Gemini anahtarını uygulama/.env dosyasına ekler. Yazılan ekranda görünmez; dosyadaki diğer satırlar korunur.
set -euo pipefail
cd "$(dirname "$0")/.."
printf 'Gemini anahtarını yapıştırıp Enter tuşuna basın (ekranda görünmez): '
read -rs ANAHTAR; echo
ANAHTAR="$(printf %s "$ANAHTAR" | tr -d '[:space:]')"
if [ "${#ANAHTAR}" -lt 20 ]; then echo 'Anahtar çok kısa; hiçbir şey kaydedilmedi.'; exit 1; fi
umask 077
GECICI="$(mktemp .env.XXXXXX.local)"
trap 'rm -f "$GECICI"' EXIT
if [ -f .env ]; then grep -v '^GEMINI_API_KEY=' .env > "$GECICI" || true; fi
printf 'GEMINI_API_KEY=%s\n' "$ANAHTAR" >> "$GECICI"
mv "$GECICI" .env
echo 'Kaydedildi. Claude'"'"'a "anahtarı ekledim" yazabilirsiniz.'
