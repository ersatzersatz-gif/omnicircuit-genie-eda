#!/usr/bin/env python3
"""Bundles OmniCircuit Genie into a single zero-dependency USB-portable HTML file."""
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def build():
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    css = (ROOT / "styles.css").read_text(encoding="utf-8")
    html = html.replace('<link rel="manifest" href="manifest.webmanifest" />', "")
    html = html.replace('<link rel="stylesheet" href="styles.css" />', f"<style>\n{css}\n</style>")
    for js in ["components.js", "genie.js", "eda_renderer.js", "manufacturing.js", "app.js"]:
        code = (ROOT / js).read_text(encoding="utf-8")
        html = html.replace(f'<script src="{js}"></script>', f"<script>\n{code}\n</script>")
    out = ROOT / "omnicircuit-portable.html"
    out.write_text(html, encoding="utf-8")
    print(f"Built {out.name} ({out.stat().st_size} bytes)")


if __name__ == "__main__":
    build()
