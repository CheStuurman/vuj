#!/bin/zsh
# Re-render the plan: markdown -> HTML -> DOCX -> PDF.
# Usage: ./render.sh [07-business-plan.md]
set -e
cd "$(dirname "$0")"
MD="${1:-07-business-plan.md}"
BASE="${MD%.md}"

python3 _md2html.py "$MD" "export/$BASE.html"
textutil -convert docx -output "export/$BASE.docx" "export/$BASE.html"
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  --headless=new --disable-gpu --no-first-run \
  --user-data-dir=/tmp/cpdf-render --virtual-time-budget=8000 \
  --no-pdf-header-footer \
  --print-to-pdf="$PWD/export/$BASE.pdf" \
  "file://$PWD/export/$BASE.html" >/dev/null 2>&1

ls -la "export/$BASE".html "export/$BASE".docx "export/$BASE".pdf
echo "Rendered. Refresh the Chrome tab to see the changes."
