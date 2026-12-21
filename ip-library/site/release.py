"""Package only the static production output. Run after npm run build."""
from hashlib import sha256
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo
import gzip
import re
import sys

root = Path(__file__).resolve().parent / "dist"
target = Path(sys.argv[1] if len(sys.argv) > 1 else "dist/Instrument-Bench-deploy.zip")
files = {name: (root / name).read_bytes() for name in ("index.html", ".nojekyll")}
for path in sorted((root / "assets").iterdir()):
    if (path.is_symlink() or not path.is_file() or
            not re.fullmatch(r"[A-Za-z0-9_.-]+\.(js|css|png)", path.name)):
        raise SystemExit(f"Review unexpected asset before packaging: {path.name}")
    files["assets/" + path.name] = path.read_bytes()

# Vite emits hashed relative entry URLs, including static module preloads.
html = files["index.html"].decode()
entries = set(re.findall(r'(?:src|href)="([^"]+\.(?:js|css))"', html))
if not all(any(name.endswith(ext) for name in entries) for ext in (".js", ".css")):
    raise SystemExit("Missing entry script or stylesheet")
total = 0
for url in sorted(entries):
    if not url.startswith("./assets/"):
        raise SystemExit("Expected a project-relative entry URL")
    size = len(gzip.compress(files[url[2:]], compresslevel=9, mtime=0))
    print(url, size, "bytes gzip")
    total += size
if total >= 100_000:
    raise SystemExit("Exceeded initial JS + CSS budget")
print("Initial JS + CSS", total, "bytes gzip")

# Fixed timestamps and permissions make archives repeatable on the same toolchain.
with ZipFile(target, "w") as package:
    for name, data in files.items():
        entry = ZipInfo(name)
        entry.create_system = 3
        entry.external_attr = 0o100644 << 16
        package.writestr(entry, data, compress_type=ZIP_DEFLATED, compresslevel=9)
with ZipFile(target) as package:
    if package.testzip() or set(package.namelist()) != set(files):
        raise SystemExit("Invalid release ZIP")
print(target.name, len(files), "files", target.stat().st_size, "bytes")
print("SHA-256", sha256(target.read_bytes()).hexdigest())
