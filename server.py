#!/usr/bin/env python3
"""
OmniCircuit Genie Cross-Platform Local & Off-Grid LAN Server
Co-Created by Nathanial Andrew Pierson & Gemini
Zero external dependencies — runs on Windows, macOS, Linux, Raspberry Pi, & Crostini.
"""

import argparse
import http.server
import json
import socketserver
import sys
import webbrowser
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent


class OmniCircuitHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT_DIR), **kwargs)

    def do_GET(self):
        if self.path.startswith("/api/health"):
            payload = json.dumps({"status": "ok", "suite": "omnicircuit-genie"}).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(payload)))
            self.end_headers()
            self.wfile.write(payload)
            return
        return super().do_GET()


def run_self_test():
    required = [
        "index.html",
        "styles.css",
        "manifest.webmanifest",
        "sw.js",
        "LICENSE",
        "CITATION.cff",
        "components.js",
        "genie.js",
        "eda_renderer.js",
        "manufacturing.js",
        "app.js",
    ]
    missing = [f for f in required if not (ROOT_DIR / f).exists()]
    if missing:
        print("SELF-TEST FAILED — Missing:", missing)
        sys.exit(1)
    print("SELF-TEST PASSED — All 11 OmniCircuit Genie modules verified.")


def main():
    parser = argparse.ArgumentParser(description="OmniCircuit Genie Local & LAN EDA Hub")
    parser.add_argument("--port", type=int, default=8775)
    parser.add_argument("--host", type=str, default="127.0.0.1")
    parser.add_argument("--no-browser", action="store_true")
    parser.add_argument("--self-test", action="store_true")
    args = parser.parse_args()

    if args.self_test:
        run_self_test()
        return

    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer((args.host, args.port), OmniCircuitHandler) as httpd:
        url = f"http://{args.host}:{args.port}/index.html"
        print(f"OmniCircuit Genie running at {url}")
        if not args.no_browser:
            try:
                webbrowser.open(url)
            except Exception:
                pass
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nShutting down.")


if __name__ == "__main__":
    main()
