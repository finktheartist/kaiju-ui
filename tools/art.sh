#!/usr/bin/env bash
# Rebuild art/ (what the controls carry) from a folder of full-quality plates laid out the same way.
#   tools/art.sh RAWDIR        e.g. tools/art.sh ../kaiju-plates
# Each WebP is re-encoded once at a lower quality and the smaller of the two files is kept; everything
# else (the two MP3s) is copied. Then run `node tools/build.mjs` to stamp the result into the controls.
# The full-quality plates are not in the repo. Needs ImageMagick 7 (`magick`).
set -eu
raw="${1:?usage: tools/art.sh RAWDIR}"
cd "$(dirname "$0")/.."
rm -rf art; mkdir -p art
( cd "$raw" && find . -type f ) | while read -r f; do
  to="art/${f#./}"; mkdir -p "$(dirname "$to")"
  case "$f" in
    *.webp) magick "$raw/$f" -quality "${Q:-80}" -define webp:alpha-quality=92 -define webp:method=6 "$to"
            [ "$(wc -c < "$to")" -lt "$(wc -c < "$raw/$f")" ] || cp "$raw/$f" "$to" ;;
    *) cp "$raw/$f" "$to" ;;
  esac
done
du -sh art
