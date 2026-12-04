#!/usr/bin/env bash
# Xuất ảnh chụp có chữ cho Store từ slides.tsv (cột: tên, ảnh chụp, shift, tiêu đề, dòng phụ).
#   bash store/creative/screens/render.sh          -> out/iphone/*.png (1320x2868) + out/play/*.png (1080x1920)
#   bash store/creative/screens/render.sh 3        -> chỉ dòng thứ 3 của slides.tsv (để soát nhanh)
# PNG đầu ra không có kênh alpha (App Store từ chối ảnh có alpha).
set -euo pipefail
cd "$(dirname "$0")"

CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
only="${1:-}"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
mkdir -p out/iphone out/play

enc() { python3 -I -c 'import sys, urllib.parse; print(urllib.parse.quote(sys.argv[1], safe=""))' "$1"; }

n=0
while IFS=$'\t' read -r name img shift head sub; do
  [[ -z "$name" || "$name" == \#* ]] && continue
  n=$((n + 1))
  [[ -n "$only" && "$only" != "$n" ]] && continue
  query="img=$(enc "$img")&shift=$shift&head=$(enc "$head")&sub=$(enc "$sub")"
  for size in iphone play; do
    if [[ $size == iphone ]]; then win=660,1434; else win=540,960; fi
    "$CHROME" --headless=new --hide-scrollbars --force-device-scale-factor=2 \
      --window-size=$win --virtual-time-budget=3000 \
      --user-data-dir="$tmp/profile" --screenshot="$tmp/raw.png" \
      "file://$PWD/screen.html?$query&size=$size" >/dev/null 2>&1
    swift ../flatten.swift "$tmp/raw.png" "out/$size/$name.png"
  done
  echo "$name: $(sips -g pixelWidth -g pixelHeight out/iphone/$name.png | awk '/pixel/{printf "%s ", $2}')/ $(sips -g pixelWidth -g pixelHeight out/play/$name.png | awk '/pixel/{printf "%s ", $2}')"
done < slides.tsv
