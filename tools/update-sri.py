#!/usr/bin/env python3
"""يحدّث بصمات التحقق (SRI) لمكتبات vendor/ ويرفع رقم النسخة.
الاستخدام (من مجلد المشروع):  python3 tools/update-sri.py [رقم_النسخة]
- مكتبة supabase: في index.html   - مكتبة ExcelJS: في js/export.js
- رقم النسخة: يتغير في index.html (?v=) وفي js/log.js (APP_VER) ليتحدّث الكاش عند المستخدمين."""
import base64, hashlib, pathlib, re, sys
root = pathlib.Path(__file__).resolve().parent.parent
def sri(rel):
    return "sha384-" + base64.b64encode(hashlib.sha384((root / rel).read_bytes()).digest()).decode()
def edit(rel, fn):
    p = root / rel; s = p.read_text(encoding="utf-8"); t = fn(s)
    if t != s: p.write_text(t, encoding="utf-8"); print("updated", rel)
integ = lambda h: (lambda s: re.sub(r'integrity="sha384-[A-Za-z0-9+/=]+"', f'integrity="{h}"', s))
edit("index.html", integ(sri("vendor/supabase-2.45.4.js")))
edit("js/export.js", integ(sri("vendor/exceljs-4.4.0.min.js")))
if len(sys.argv) > 1:
    v = sys.argv[1]
    edit("index.html", lambda s: re.sub(r'\?v=[^"\']+', f"?v={v}", s))
    edit("js/log.js", lambda s: re.sub(r'const APP_VER="[^"]*"', f'const APP_VER="{v}"', s))
print("done")
