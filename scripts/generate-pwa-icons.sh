#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
# Requires rsvg-convert, recorded in artifacts/FIX-06/README.md.
for size in 192 512; do
  rsvg-convert --width "$size" --height "$size" public/icons/app-icon.svg > "public/icons/app-icon-${size}.png"
done
rsvg-convert --width 512 --height 512 public/icons/app-icon-maskable.svg > public/icons/app-icon-maskable-512.png
rsvg-convert --width 180 --height 180 public/icons/app-icon-maskable.svg > public/icons/apple-touch-icon.png
