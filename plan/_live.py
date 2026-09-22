#!/usr/bin/env python3
"""Live preview for the plan — renders on save, reloads the browser.

Run:        python3 plan/_live.py
Then open:  http://127.0.0.1:8765/            (landing page)
            http://127.0.0.1:8765/edit        (live editor)
            http://127.0.0.1:8765/FORMS-CLOTHING-business-plan.html  (preview)

Every time 07-business-plan.md is saved the HTML is rebuilt and the page
refreshes itself (it polls /__version about once a second). Stop with Ctrl+C.
"""
import http.server
import mimetypes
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

INDEX = """<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>LIVE — FORMS CLOTHING</title>
<style>
  body { margin: 0; padding: 48px; background: #f4fbf7; color: #0b3d22;
         font-family: -apple-system, Helvetica, sans-serif; }
  h1 { font-size: 20px; letter-spacing: .06em; text-transform: uppercase; }
  a { display: block; margin: 14px 0; padding: 16px 20px; max-width: 560px;
      background: #14663c; color: #ffffff; text-decoration: none;
      border-radius: 8px; font-weight: 600; }
  a.alt { background: #e3f5ea; color: #0b3d22; }
  code { font-size: 13px; }
  p { max-width: 560px; color: #3d6b52; }
</style></head><body>
<h1>FORMS CLOTHING — live</h1>
<a href="/edit">Editor — write into 07-business-plan.md and save</a>
<a class="alt" href="%s">Preview — the rendered plan</a>
<a class="alt" href="/loan">Loan breakdown and terms — the standalone page</a>
<a class="alt" href="/funding-proposal/index.html">The funding proposal — /funding-proposal/index.html, the whole bundle behind it</a>
<p>Both pages reload themselves as the files change. Keep this tab open.
The editor is <code>/edit</code>; the preview is <code>%s</code>; the loan page is <code>/loan</code>;
the package is <code>/dist/</code>.</p>
</body></html>""" % (PAGE, PAGE)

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


EDITOR = """<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>LIVE — FORMS CLOTHING plan editor</title>
<style>
  html, body { margin: 0; height: 100%; font-family: -apple-system, Helvetica, sans-serif; }
  #wrap { display: grid; grid-template-columns: 1fr 1fr; height: 100%; }
  #left { display: flex; flex-direction: column; border-right: 1px solid #ccc; min-width: 0; }
  #bar { padding: 7px 10px; background: #f4f4f4; border-bottom: 1px solid #ddd; font-size: 12px; color: #333; }
  #status { float: right; color: #666; }
  button { font-size: 12px; margin-left: 8px; }
  textarea { flex: 1; border: 0; padding: 12px; font: 12.5px/1.55 ui-monospace, Menlo, monospace;
             resize: none; outline: none; white-space: pre-wrap; overflow-wrap: break-word;
             overflow-y: auto; overflow-x: hidden; }
  iframe { border: 0; width: 100%; height: 100%; }
</style></head>
<body>
<div id="wrap">
  <div id="left">
    <div id="bar">
      <button id="build">Build DOCX + PDF</button>
      <span id="status"></span>
      <div style="margin-top:4px"><b>LIVE</b> · <b>LEFT — type here</b> (07-business-plan.md) · it saves itself · <b>RIGHT — the live plan</b></div>
    </div>
    <textarea id="editor" spellcheck="false"></textarea>
  </div>
  <iframe id="preview" src="/FORMS-CLOTHING-business-plan.html"></iframe>
</div>
<script>
var editor = document.getElementById('editor');
var status = document.getElementById('status');
var timer = null;
var dirty = false;

function stamp(text) { if (status) { status.textContent = text; } }

function save() {
  if (!dirty) { return; }
  var text = editor.value;
  if (!text.trim()) { stamp('not saved: the editor is empty'); return; }
  dirty = false;
  stamp('saving...');
  fetch('/__save?base=' + encodeURIComponent(baseVersion || ''), {method: 'POST', body: text})
    .then(function (r) { return r.text(); })
    .then(function (result) {
      if (result === 'stale') {
        stamp('not saved: the file changed elsewhere - reloading this pane');
        sourceSeen = null;
        reloadFromDisk();
        return;
      }
      stamp('saved ' + new Date().toLocaleTimeString() + ' - preview follows');
      fetch('/__sourceversion', {cache: 'no-store'}).then(function (r) { return r.text(); })
        .then(function (v) { sourceSeen = v; baseVersion = v; });
      setTimeout(function () {
        try { preview.contentWindow.location.reload(); } catch (e) {}
      }, 900);
    })
    .catch(function () { dirty = true; stamp('save failed - is the server still running?'); });
}

editor.addEventListener('input', function () {
  dirty = true;
  clearTimeout(timer);
  timer = setTimeout(save, 700);
});

document.addEventListener('keydown', function (event) {
  if ((event.metaKey || event.ctrlKey) && event.key === 's') {
    event.preventDefault();
    clearTimeout(timer);
    save();
  }
});

var build = document.getElementById('build');
if (build) {
  build.addEventListener('click', function () {
    stamp('building DOCX and PDF, about 20 seconds...');
    fetch('/__render', {method: 'POST'})
      .then(function (r) { return r.text(); })
      .then(function (t) { stamp('build ' + t + ' at ' + new Date().toLocaleTimeString()); })
      .catch(function () { stamp('build failed'); });
  });
}

var preview = document.getElementById('preview');
var syncing = false;

function proportions() {
  var max = editor.scrollHeight - editor.clientHeight;
  var win = null;
  try { win = preview.contentWindow; } catch (e) { win = null; }
  if (!win || !win.document || !win.document.documentElement) { return null; }
  var winMax = win.document.documentElement.scrollHeight - win.innerHeight;
  if (max <= 0 || winMax <= 0) { return null; }
  return { max: max, winMax: winMax, win: win };
}

editor.addEventListener('scroll', function () {
  var p = proportions();
  if (!p || syncing) { return; }
  syncing = true;
  p.win.scrollTo(0, (editor.scrollTop / p.max) * p.winMax);
  setTimeout(function () { syncing = false; }, 120);
});

function followPreview() {
  var p = proportions();
  if (!p) { return; }
  p.win.scrollTo(0, (editor.scrollTop / p.max) * p.winMax);
  p.win.addEventListener('scroll', function () {
    if (syncing) { return; }
    syncing = true;
    editor.scrollTop = (p.win.scrollY / p.winMax) * p.max;
    setTimeout(function () { syncing = false; }, 120);
  });
}

preview.addEventListener('load', followPreview);

function reloadFromDisk() {
  fetch('/__source', {cache: 'no-store'}).then(function (r) { return r.text(); }).then(function (text) {
    if (dirty) { return; }
    var caret = editor.selectionStart;
    editor.value = text;
    try { editor.setSelectionRange(caret, caret); } catch (e) {}
    fetch('/__sourceversion', {cache: 'no-store'}).then(function (r) { return r.text(); })
      .then(function (v) { sourceSeen = v; baseVersion = v; });
    stamp('reloaded from disk ' + new Date().toLocaleTimeString() + ' (' + text.length + ' characters)');
  }).catch(function () {});
}

var sourceSeen = null;
var baseVersion = null;
setInterval(function () {
  fetch('/__sourceversion', {cache: 'no-store'}).then(function (r) { return r.text(); }).then(function (v) {
    if (sourceSeen === null) { sourceSeen = v; return; }
    if (v === sourceSeen) { return; }
    if (dirty) { stamp('the file changed on disk - your typing is kept; Cmd+S overwrites it'); return; }
    sourceSeen = v;
    reloadFromDisk();
  }).catch(function () {});
}, 1200);

fetch('/__source', {cache: 'no-store'})
  .then(function (r) { return r.text(); })
  .then(function (text) {
    if (!editor.value) { editor.value = text; }
    stamp('loaded ' + text.length + ' characters');
    fetch('/__sourceversion', {cache: 'no-store'}).then(function (r) { return r.text(); })
      .then(function (v) { sourceSeen = v; baseVersion = v; });
  })
  .catch(function () { stamp('could not load the source file'); });
</script>
</body></html>"""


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
        if self.path.rstrip("/") in ("/funding-proposal", "/funding-proposal/index"):
            self.send_response(301)
            self.send_header("Location", "/funding-proposal/index.html")
            self.send_header("Content-Length", "0")
            self.end_headers()
            return
        if self.path.startswith("/funding-proposal"):
            self.path = "/dist/funding-proposal/index.html"
        if self.path.startswith("/dist"):
            rel = self.path.split("?", 1)[0]
            if rel in ("/dist", "/dist/"):
                rel = "/dist/index.html"
            target = (PLAN / rel.lstrip("/")).resolve()
            if str(target).startswith(str(PLAN / "dist")) and target.is_file():
                payload = target.read_bytes()
                self.send_response(200)
                self.send_header("Content-Type",
                                 mimetypes.guess_type(str(target))[0]
                                 or "application/octet-stream")
                self.send_header("Cache-Control", "no-store")
                self.send_header("Content-Length", str(len(payload)))
                self.end_headers()
                self.wfile.write(payload)
                return
            self.send_error(404)
            return
        # Anything else that exists in the package is served from it, so the pages
        # inside dist/ can be viewed at the root while the plan is being edited.
        if not self.path.startswith(("/edit", "/loan", "/__")):
            candidate = (PLAN / "dist" / self.path.split("?", 1)[0].lstrip("/")).resolve()
            if str(candidate).startswith(str(PLAN / "dist")) and candidate.is_file():
                payload = candidate.read_bytes()
                self.send_response(200)
                self.send_header("Content-Type",
                                 mimetypes.guess_type(str(candidate))[0]
                                 or "application/octet-stream")
                self.send_header("Cache-Control", "no-store")
                self.send_header("Content-Length", str(len(payload)))
                self.end_headers()
                self.wfile.write(payload)
                return
        if self.path.startswith("/loan"):
            try:
                sys.path.insert(0, str(PLAN))
                from _pack import loan_html
                page = loan_html()
            except Exception as exc:
                page = ("<!DOCTYPE html><html><body style=\"font-family:Helvetica;padding:40px\">"
                        "<h2>Loan page unavailable</h2><p>%s</p></body></html>" % exc)
            body = page.encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Cache-Control", "no-store")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        if self.path.startswith("/edit"):
            body = EDITOR.encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Cache-Control", "no-store")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        if self.path == "/__source":
            body = SOURCE.read_text(encoding="utf-8").encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "text/plain; charset=utf-8")
            self.send_header("Cache-Control", "no-store")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        if self.path.startswith("/__sourceversion"):
            try:
                body = str(SOURCE.stat().st_mtime_ns).encode()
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
        if self.path in ("/", "/index.html"):
            body = INDEX.encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Cache-Control", "no-store")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        super().do_GET()

    def do_POST(self):
        if self.path.startswith("/__save"):
            length = int(self.headers.get("Content-Length", 0))
            content = self.rfile.read(length)
            base = ""
            if "?" in self.path:
                query = self.path.split("?", 1)[1]
                if "base=" in query:
                    base = query.split("base=", 1)[1]
            if base and base != str(SOURCE.stat().st_mtime_ns):
                print("rejected stale save: base=%s current=%s" % (base, SOURCE.stat().st_mtime_ns))
                sys.stdout.flush()
                body = b"stale"
            else:
                SOURCE.write_bytes(content)
                body = b"ok"
            self.send_response(200)
            self.send_header("Content-Type", "text/plain")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        if self.path.startswith("/__render"):
            result = subprocess.run([str(PLAN / "render.sh")], capture_output=True, text=True)
            body = ("ok" if result.returncode == 0 else "failed").encode()
            self.send_response(200)
            self.send_header("Content-Type", "text/plain")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        self.send_error(404)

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
