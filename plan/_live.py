#!/usr/bin/env python3
"""Live preview for the plan — renders on save, reloads the browser.

Run:        python3 plan/_live.py
Then open:  http://127.0.0.1:8765/FORMS-CLOTHING-business-plan.html

Every time 07-business-plan.md is saved the HTML is rebuilt and the page
refreshes itself (it polls /__version about once a second). Stop with Ctrl+C.
"""
import http.server
import pathlib
import subprocess
import sys
import threading
import time

PLAN = pathlib.Path(__file__).resolve().parent
SOURCE = PLAN / "07-business-plan.md"
TARGET = PLAN / "export" / "FORMS-CLOTHING-business-plan.html"
PAGE = "/FORMS-CLOTHING-business-plan.html"
PORT = 8765

INJECT = """<script>
(function () {
  var seen = null;
  setInterval(function () {
    fetch('/__version', {cache: 'no-store'}).then(function (r) { return r.text(); })
      .then(function (v) {
        if (seen === null) { seen = v; } else if (v !== seen) { location.reload(); }
      }).catch(function () {});
  }, 800);
})();
</script>
</body>"""


def rebuild():
    result = subprocess.run(
        [sys.executable, str(PLAN / "_md2html.py"), str(SOURCE), str(TARGET)],
        capture_output=True, text=True)
    if result.returncode != 0:
        print("render failed:", result.stderr.strip())
    else:
        print(time.strftime("%H:%M:%S"), "rebuilt", TARGET.name)
    sys.stdout.flush()


def watch():
    last = None
    while True:
        try:
            stamp = SOURCE.stat().st_mtime
        except FileNotFoundError:
            stamp = None
        if stamp != last:
            if last is not None:
                rebuild()
            last = stamp
        time.sleep(0.6)


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(TARGET.parent), **kwargs)

    def do_GET(self):
        if self.path.startswith("/__version"):
            try:
                body = str(TARGET.stat().st_mtime_ns).encode()
            except FileNotFoundError:
                body = b"0"
            self.send_response(200)
            self.send_header("Content-Type", "text/plain")
            self.send_header("Cache-Control", "no-store")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        if self.path.startswith(PAGE):
            try:
                html = TARGET.read_text(encoding="utf-8")
            except FileNotFoundError:
                self.send_error(404)
                return
            body = html.replace("</body>", INJECT).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Cache-Control", "no-store")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        super().do_GET()

    def log_message(self, *args):
        pass


def main():
    chosen = None
    for port in range(PORT, PORT + 5):
        try:
            server = http.server.ThreadingHTTPServer(("127.0.0.1", port), Handler)
            chosen = port
            break
        except OSError:
            continue
    if chosen is None:
        raise SystemExit("no free port")
    rebuild()
    threading.Thread(target=watch, daemon=True).start()
    print("live at http://127.0.0.1:%d%s" % (chosen, PAGE))
    print("watching %s — save it and the browser reloads" % SOURCE.name)
    sys.stdout.flush()
    server.serve_forever()


if __name__ == "__main__":
    main()
