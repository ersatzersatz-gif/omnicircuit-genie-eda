#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"
if command -v python3 >/dev/null 2>&1; then
  python3 server.py
elif command -v xdg-open >/dev/null 2>&1; then
  xdg-open "./index.html"
elif command -v open >/dev/null 2>&1; then
  open "./index.html"
else
  echo "Open $(pwd)/index.html in any browser."
fi
