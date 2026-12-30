#!/usr/bin/env python3
"""Makes the separate test version: python3 tools/testbuild.py OUT_FOLDER VERSION
Own saves (every storage name starts with 'test.'), no cloud save, own names for pairing two phones. The live game is only read, once, to copy the saved game."""
import re, shutil, sys
from pathlib import Path
root, out, ver = Path(__file__).resolve().parent.parent, Path(sys.argv[1]).resolve(), sys.argv[2]
assert ver.isdigit() and out.name == 'test'
if out.exists(): shutil.rmtree(out)
out.mkdir(parents=True)
for d in ('js', 'lib', 'models', 'audio', 'img', 'icons', 'textures'): shutil.copytree(root / d, out / d)
for f in ('index.html', 'style.css', 'manifest.json'): shutil.copy(root / f, out / f)
def edit(p, pairs):
    s = p.read_text()
    for a, b in pairs:
        assert s.count(a) == 1, (p.name, a, s.count(a)); s = s.replace(a, b)
    p.write_text(s)
SAFE = """<script>
// TEST VERSION: its own saves. Every name gets 'test.' in front, so the real game's saves are never written.
(() => { const P = 'test.', S = Storage.prototype, get = S.getItem, set = S.setItem, del = S.removeItem, MAX = 1500000;
  const used = (s, but) => { let n = 0; for (let i = 0; i < s.length; i++) { const k = s.key(i); if (k.startsWith(P) && k !== but) n += k.length + (get.call(s, k) || '').length; } return n; };
  S.getItem = function (k) { return get.call(this, P + k); }; S.removeItem = function (k) { return del.call(this, P + k); };
  S.setItem = function (k, v) { v = '' + v; if (used(this, P + k) + v.length > MAX) throw new DOMException('test storage is full', 'QuotaExceededError'); return set.call(this, P + k, v); };   // leaves room for the real game
  const D = IDBFactory.prototype, open = D.open; D.open = function (n, v) { return v === undefined ? open.call(this, P + n) : open.call(this, P + n, v); };
  try { if (!get.call(localStorage, P + 'copied')) { for (const k of ['namma.life', 'namma.profile', 'namma.gfx', 'namma.help', 'namma.lang', 'namma.zoom', 'namma.vol', 'namma.mute']) { const v = get.call(localStorage, k); if (v !== null && v.length < 700000) set.call(localStorage, P + k, v); } set.call(localStorage, P + 'copied', '1'); } } catch (e) {}
  addEventListener('DOMContentLoaded', () => { const b = document.createElement('div'); b.textContent = 'TEST'; b.style.cssText = 'position:fixed;left:50%;top:0;transform:translateX(-50%);z-index:99;background:#b3261e;color:#fff;font:700 10px sans-serif;padding:1px 8px;border-radius:0 0 6px 6px;pointer-events:none;opacity:.85'; document.body.appendChild(b); }); })();
</script>
"""
edit(out / 'index.html', [('<head>\n<meta charset="utf-8">\n', '<head>\n<meta charset="utf-8">\n<meta name="robots" content="noindex">\n' + SAFE), ('<title>Namma Ooru</title>', '<title>Namma Ooru TEST</title>')])
m = out / 'manifest.json'; m.write_text(m.read_text().replace('"Namma Ooru"', '"Namma Ooru TEST"'))
edit(out / 'js/net.js', [("PREFIX = 'nammaooru-'", "PREFIX = 'nammaooru-test-'")])
(out / 'js/cloud-config.js').write_text("// the test version never touches the shared cloud save\nexport const CLOUD = { apiKey: '', databaseURL: '' };\n")
n = 0
for p in [out / 'index.html', out / 'style.css', *out.glob('js/**/*.js')]:
    s = p.read_text(); t = re.sub(r'\?v=\d+', '?v=' + ver, s); n += s != t; p.write_text(t)
print('test build', ver, 'files with a new number:', n)
