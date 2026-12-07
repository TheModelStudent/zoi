#!/bin/bash
# Renders the app icons from design/icon.svg (rounded tile) and
# design/icon-square.svg (full-bleed, for phones that round it themselves).
# Uses Quick Look and sips, both built into macOS, and Swift (part of the
# Xcode Command Line Tools) to make the rounded tile's corners transparent,
# since Quick Look renders on white.  Run: npm run icons
set -euo pipefail
cd "$(dirname "$0")/.."
TMP="$(mktemp -d)"; trap 'rm -rf -- "$TMP"' EXIT

render() { qlmanage -t -s 1024 -o "$TMP" "$1" >/dev/null 2>&1; mv "$TMP/$(basename "$1").png" "$2"; }
render design/icon.svg "$TMP/tile-white.png"
swift scripts/round-tile.swift "$TMP/tile-white.png" "$TMP/tile.png"
render design/icon-square.svg "$TMP/square.png"

mkdir -p public/icons
sips -z 512 512 "$TMP/tile.png"   --out public/icons/icon-512.png       >/dev/null
sips -z 192 192 "$TMP/tile.png"   --out public/icons/icon-192.png       >/dev/null
sips -z 512 512 "$TMP/square.png" --out public/icons/maskable-512.png   >/dev/null
sips -z 192 192 "$TMP/square.png" --out public/icons/maskable-192.png   >/dev/null
sips -z 180 180 "$TMP/square.png" --out public/icons/apple-touch-icon.png >/dev/null
sips -z 256 256 "$TMP/tile.png"   --out docs/icon.png                   >/dev/null

SET="$TMP/AppIcon.iconset"; mkdir -p "$SET"
for s in 16 32 128 256 512; do
  sips -z $s $s "$TMP/tile.png" --out "$SET/icon_${s}x${s}.png" >/dev/null
  sips -z $((s*2)) $((s*2)) "$TMP/tile.png" --out "$SET/icon_${s}x${s}@2x.png" >/dev/null
done
iconutil -c icns "$SET" -o macos/AppIcon.icns
echo "Icons written: public/icons/, docs/icon.png, macos/AppIcon.icns"
