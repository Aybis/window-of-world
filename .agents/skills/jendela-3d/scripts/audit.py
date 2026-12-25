#!/usr/bin/env python3
"""List transport items lacking a GLB, and files that build shapes from primitives. Run at project root."""
import pathlib, re

root = pathlib.Path.cwd()
slugs = re.findall(r'^    slug: "([a-z0-9-]+)"', (root / "app/transport/data.ts").read_text(), re.M)
catalog = (root / "app/lib/three/core/VehicleGlbCatalog.ts").read_text()
entries = dict(re.findall(r'key: "([^"]+)",\s*url: "([^"]+)"', catalog))
ready = [s for s in slugs if s in entries and (root / "public" / entries[s].lstrip("/")).is_file()]
print(f"Transport with GLB: {len(ready)}/{len(slugs)}: {', '.join(ready)}")
print(f"Assets needed: {', '.join(s for s in slugs if s not in ready)}")

print("\nPrimitive geometry calls per file:")
pattern = re.compile(r"(?:Box|Sphere|Cylinder|Cone|Torus|Capsule)Geometry\(")
counts = [(len(pattern.findall(p.read_text())), p) for p in (root / "app").rglob("*.ts*")]
for n, p in sorted(counts, reverse=True)[:8]:
    if n:
        print(f"  {n:4}  {p.relative_to(root)}")
