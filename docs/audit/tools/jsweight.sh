#!/bin/bash
# usage: jsweight.sh path  -> total gzip KB of <script src> chunks referenced in the HTML
BASE=${BASE:-http://localhost:3100}
curl -s "$BASE$1" | grep -o '/_next/static/[^"]*\.js' | sort -u | while read f; do curl -s --compressed -H 'Accept-Encoding: gzip' "$BASE$f" | gzip -c | wc -c; done | awk '{s+=$1} END {printf "%.1f KB gzip, %d chunks\n", s/1024, NR}'
