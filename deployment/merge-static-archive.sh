#!/usr/bin/env bash
# After extracting a new frontend standalone build on the VPS, merge hashed
# assets into the persistent archive so Clarity can still fetch old CSS/JS.
set -euo pipefail

FRONTEND_STATIC="${1:-/var/www/pregnancy-guide/frontend/fe/.next/static}"
ARCHIVE="${2:-/var/www/pregnancy-guide/static-archive/_next/static}"

mkdir -p "$ARCHIVE"
if [ ! -d "$FRONTEND_STATIC" ]; then
  echo "missing frontend static: $FRONTEND_STATIC" >&2
  exit 1
fi

cp -a "$FRONTEND_STATIC"/. "$ARCHIVE"/
echo "merged $(find "$FRONTEND_STATIC" -type f | wc -l) files into archive ($ARCHIVE)"
