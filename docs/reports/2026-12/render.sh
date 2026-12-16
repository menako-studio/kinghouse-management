#!/bin/sh
# HTML -> PDF with headless Chrome (needs network for Google Fonts).
cd "$(dirname "$0")"
C="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
for f in 01-laporan-progres-reizky 02-laporan-seo-villa-jagakarsa; do
  "$C" --headless=new --disable-gpu --no-pdf-header-footer --virtual-time-budget=15000 \
    --print-to-pdf="$f.pdf" "file://$PWD/$f.html" 2>/dev/null
done
