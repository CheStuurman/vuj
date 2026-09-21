#!/bin/zsh
# Re-render the plan: markdown -> HTML -> DOCX -> PDF.
# Usage: ./render.sh [07-business-plan.md]
set -e
cd "$(dirname "$0")"
MD="${1:-07-business-plan.md}"
BASE="${2:-FORMS-CLOTHING-business-plan}"

python3 _md2html.py "$MD" "export/$BASE.html"
textutil -convert docx -output "export/$BASE.docx" "export/$BASE.html"
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
# Chrome headless does not always exit on its own — bound the wait.
if [ -x "$CHROME" ]; then
  "$CHROME" --headless=new --disable-gpu --no-first-run \
    --user-data-dir=/tmp/cpdf-render-$$ --virtual-time-budget=8000 \
    --no-pdf-header-footer \
    --print-to-pdf="$PWD/export/$BASE.pdf" \
    "file://$PWD/export/$BASE.html" >/dev/null 2>&1 &
  CHROME_PID=$!
  sleep 35
  kill "$CHROME_PID" 2>/dev/null || true
else
  echo "Chrome not installed — using the built-in PDF writer."
fi

# Fallback: no Chrome, or Chrome left no fresh PDF behind.
if [ ! -s "export/$BASE.pdf" ] || [ "export/$BASE.pdf" -ot "export/$BASE.html" ]; then
  python3 _md2pdf.py "$MD" "export/$BASE.pdf"
fi

ls -la "export/$BASE.html" "export/$BASE.docx" "export/$BASE.pdf"
echo "Rendered. Refresh the Chrome tab to see the changes."
