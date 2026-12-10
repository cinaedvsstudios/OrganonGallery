"""Export all canonical Organon icon designs as default static light/dark SVGs.
The website's editable library is authoritative. No geometry is duplicated here.
Usage: python build_icon_variants.py --output path/to/default-variants.zip
Use --check to validate the SVGs and ZIP in memory without writing a file.
"""
import argparse
import io
import json
import re
import zipfile
import xml.etree.ElementTree as ET
from pathlib import Path
from xml.sax.saxutils import escape

from build_ai_catalogue import groups

PALETTES = {
    "light": {"p":"#164b79","a":"#29aad4","n":"#344352","s":"#f4f9fc","w":"#ffffff"},
    "dark": {"p":"#659aca","a":"#54c9e8","n":"#a2afbb","s":"#25394e","w":"#ffffff"}
}

def export():
    ids = set()
    manifest = []
    buffer = io.BytesIO()
    with zipfile.ZipFile(buffer, "w", compression=zipfile.ZIP_DEFLATED) as z:
        for group in groups():
            for item in group["icons"]:
                ident = item["id"]
                assert ident not in ids and re.fullmatch(r"[a-z0-9-]+", ident)
                ids.add(ident)
                record = dict(id=ident, title=item["title"], group=group["title"], trainingMotion=item["animation"], files={})
                for theme, palette in PALETTES.items():
                    body = re.sub(r'var\(--([pansw])\)', lambda m:palette[m[1]], item["body"])
                    body = re.sub(r' data-motion="[^"]+"', "", body)
                    # Match the browser's default corner/stroke rounding and transparent canvas.
                    body = re.sub(r'rx="([\d.]+)"', lambda m:'rx="%.2f"' % min(24, max(0, float(m[1]))), body)
                    body = re.sub(r'stroke-width="([\d.]+)"', lambda m:'stroke-width="%.2f"' % float(m[1]), body)
                    assert "var(--" not in body
                    title = escape(item["title"])
                    label = escape(item["title"], {'"':"&quot;"})
                    svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" role="img" aria-label="'+label+'"><title>'+title+'</title><g transform="translate(64 64) scale(1) translate(-64 -64)">'+body+'</g></svg>\n'
                    ET.fromstring(svg)
                    path = theme+"/"+ident+".svg"
                    z.writestr(path, svg)
                    record["files"][theme] = path
                manifest.append(record)
        assert ids
        z.writestr("manifest.json", json.dumps(manifest, ensure_ascii=False, indent=2))
    with zipfile.ZipFile(buffer) as z:
        assert z.testzip() is None
        assert len([n for n in z.namelist() if n.endswith(".svg")]) == 2*len(ids)
    print("Validated", len(ids), "canonical designs,", 2*len(ids), "static SVGs and ZIP integrity.")
    return buffer.getvalue()

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    if not args.check and args.output is None:
        parser.error("Specify --output or --check")
    result = export()
    if not args.check:
        args.output.write_bytes(result)
