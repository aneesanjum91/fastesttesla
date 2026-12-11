"""Module 8: media uploads."""
from helpers import *

G = "media"
ctx = bootstrap(); author = ctx["author"]; anon = client()
PNG = bytes.fromhex("89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d49444154789c6360000002000001e221bc330000000049454e44ae426082")

def up(fname, ctype, content, **fields):
    b = "----ftb"; fields = {"alt": "test", **fields}
    out = f'--{b}\r\nContent-Disposition: form-data; name="_payload"\r\n\r\n{json.dumps(fields)}\r\n'.encode()
    out += f'--{b}\r\nContent-Disposition: form-data; name="file"; filename="{fname}"\r\nContent-Type: {ctype}\r\n\r\n'.encode() + content + f"\r\n--{b}--\r\n".encode()
    return req(author, "POST", "/api/media", out, raw=True, headers={"Content-Type": f"multipart/form-data; boundary={b}"})

s, js, t, _ = up("t.png", "image/png", PNG); check(G, "author can upload a PNG", s == 201, t[:200])
if s == 201:
    url = js["doc"]["url"]; check(G, "uploaded file is publicly reachable", req(anon, "GET", url)[0] == 200, url)
    check(G, "default source is 'upload'", js["doc"]["source"] == "upload")
check(G, "alt text required", up("t2.png", "image/png", PNG, alt="")[0] in (400, 422))
check(G, "HTML upload refused", up("evil.html", "text/html", b"<script>alert(1)</script>")[0] in (400, 415, 422))
check(G, "SVG with <script> refused", up("x.svg", "image/svg+xml", b"<svg xmlns='http://www.w3.org/2000/svg'><script>alert(1)</script></svg>")[0] in (400, 415, 422))
check(G, ".js / .exe disguised as image refused", up("a.exe", "image/png", b"MZ" + b"\0" * 100)[0] in (400, 415, 422), "no mimeTypes allow-list on the Media collection")
s, js, t, _ = up("../../evil.png", "image/png", PNG); check(G, "path traversal in filename sanitised", s != 201 or (".." not in js["doc"]["filename"] and "/" not in js["doc"]["filename"]), t[:150])
s, js, t, _ = up("big.png", "image/png", PNG + b"\0" * (30 * 1024 * 1024)); check(G, "30 MB upload refused", s in (400, 413), s)
s, js, t, _ = up("t3.png", "image/png", PNG, source="import")
if s == 201: check(G, "author cannot set the read-only 'source' field", js["doc"]["source"] == "upload", f"source={js['doc']['source']} (readOnly is UI only)")
check(G, "author cannot delete media", req(author, "DELETE", f"/api/media/{ctx['ids']['author']}")[0] in (401, 403, 404))
sys.exit(summary())
