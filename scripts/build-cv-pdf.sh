#!/usr/bin/env bash
# Regenerate assets/files/cv.pdf by printing the /cv/ page with headless Chrome.
# The print styles live in _sass/cv.scss. Usage: scripts/build-cv-pdf.sh
set -euo pipefail
cd "$(dirname "$0")/.."

chrome="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
port="${PORT:-4123}"
tmp="$(mktemp -d)"
server=""
trap '[ -n "$server" ] && { kill "$server"; wait "$server"; } 2>/dev/null; rm -rf "$tmp"' EXIT

# A production build makes absolute_url point at the live site, so PDF links work.
JEKYLL_ENV=production bundle exec jekyll build --quiet --destination "$tmp/site"
python3 -m http.server "$port" --bind 127.0.0.1 --directory "$tmp/site" >/dev/null 2>&1 &
server=$!
sleep 1

"$chrome" --headless=new --disable-gpu --no-pdf-header-footer \
  --virtual-time-budget=10000 --print-to-pdf="$tmp/cv.pdf" \
  "http://127.0.0.1:$port/cv/" 2>/dev/null
mv "$tmp/cv.pdf" assets/files/cv.pdf
echo "Wrote assets/files/cv.pdf"
