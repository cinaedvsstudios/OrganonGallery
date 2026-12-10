"""Rebuild local browser package sources and verify configured export integrity."""
from pathlib import Path
import json
import runpy
import shutil
import subprocess
import sys
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
images = ROOT / "previews" / "demo-images"
expected = {"abstract", "company-logo", "moon-surface", "green-field", "birthday-present", "crystal-ball", "goldfish-bowl", "wine", "coffee-cup"}
assert {p.stem for p in images.glob("*.svg")} == expected
for image in images.glob("*.svg"):
    svg = ET.parse(image).getroot()
    assert svg.tag == "{http://www.w3.org/2000/svg}svg"
    assert svg.get("viewBox") == "0 0 800 500"
print("9 preview SVG assets parsed successfully.", flush=True)

runpy.run_path(str(ROOT / "build_downloads.py"), run_name="__main__")
catalog = json.loads((ROOT / "catalog.js").read_text(encoding="utf-8").split("=", 1)[1].strip().removesuffix(";"))
assert len(catalog) == 46 and all(t["ready"] for t in catalog)
for template in catalog:
    bundle = (ROOT / "package-data" / (template["id"] + ".js")).read_text(encoding="utf-8")
    args = json.loads("[" + bundle.strip()[len("window.ORGANON_PACKAGE_DATA("):-2] + "]")
    slug, files = args
    assert slug == template["id"]
    assert not any("demo-images/" in name or name.endswith("/demo-images.js") for name in files)
    for name, contents in files.items():
        if name.endswith("/index.html"):
            directory = name.rsplit("/", 1)[0] + "/"
            assert directory + "element-config.js" in files
            assert directory + "element-config.css" in files
            assert 'src="./demo-images.js"' not in contents
            assert 'src="./element-config.js"' in contents
            assert 'href="./element-config.css"' in contents
print("46 source bundles passed asset-exclusion and runtime-reference checks.", flush=True)
node = shutil.which("node")
if not node:
    print("Node.js is not installed or available in this local execution environment; JavaScript and browser runtime tests were not run.", flush=True)
else:
    for source in ["app.js", "zip-download.js", "previews/demo-images.js", "previews/element-config.js", "previews/websites.js", "previews/collection.js", "previews/elements.js", "previews/additions-web.js", "previews/additions-tools.js"]:
        subprocess.run([node, "--check", source], cwd=ROOT, check=True)
    subprocess.run([node, "verify/downloads.cjs"], cwd=ROOT, check=True)
    subprocess.run([node, "verify/element-config.cjs"], cwd=ROOT, check=True)
    print("Runtime ZIP tests passed; visual browser acceptance remains separate.", flush=True)
