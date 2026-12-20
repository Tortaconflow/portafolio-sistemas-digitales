#!/bin/sh
# Responsive web exports from the two unchanged supplied sprite sheets (stored outside public/ so raw masters are excluded from dist/).
set -eu
MASTERS="$(pwd)/scripts/brand/masters/aero"
cd public/brand/aero
convert "$MASTERS/cidiks.png" -crop 780x780+255+8 +repage -resize 192x192 -quality 95 simbolo.webp
convert "$MASTERS/cidiks.png" -crop 840x266+220+894 +repage -resize 368x -quality 97 nombre.webp
convert "$MASTERS/cidiks.png" -resize 528x -quality 96 firma.webp
convert "$MASTERS/cidiks.png" -crop 780x780+255+8 +repage -resize 64x64 icon.png
convert "$MASTERS/iconos.png" -resize 450x -quality 94 iconos.webp
