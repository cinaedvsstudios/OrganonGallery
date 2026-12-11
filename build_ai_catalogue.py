"""Rebuild the public Organon index and embedded framework data from canonical sources.
Run from any directory. --check compares semantic data without writing.
The editable icon geometry remains canonical in ai-resources/icons/library.js.
"""
import argparse
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
AI = ROOT / "ai-resources"
def read(path):
    return path.read_text(encoding="utf-8-sig")
def assigned(path, name):
    return json.loads(read(path).split(name + "=", 1)[1].strip().removesuffix(";"))
def read_assignment(path):
    return json.loads(read(path).split("=", 1)[1].strip().removesuffix(";"))
def groups():
    prefix = "window.OrganonIconGroups.push("
    return [json.loads(line[len(prefix):-2]) for line in read(AI / "icons/library.js").splitlines() if line.startswith(prefix) and line.endswith(");")]

def generate():
    data = assigned(AI / "data.js", "window.OrganonAIData")
    catalogue = json.loads(read(AI / "catalogue.json"))
    site = catalogue["site"].rstrip("/") + "/"
    catalogue["catalogueUrl"] = site+"ai-resources/catalogue.json"
    designs = read_assignment(ROOT / "catalog.js")
    courses = assigned(AI / "courses.js", "window.OrganonCourseData")["courses"]
    icon_groups = groups()
    if not icon_groups:
        raise ValueError("No canonical illustration groups found")
    catalogue["designsAndElements"] = [
        dict(id=t["id"], title=t["name"], type="element" if t["category"] == "elements" else "design",
             category=t["category"], kind=t["kind"], description=t["description"], features=t["features"],
             packageRole="additional-element" if t["category"] == "elements" else "base-template",
             downloadable=bool(t.get("ready")), page=site+"#"+t["id"],
             **({"packageSource":site+"package-data/"+t["id"]+".js"} if t.get("ready") else {}))
        for t in designs
    ]
    catalogue["illustrations"] = [
        dict(id=i["id"], title=i["title"], category=g["id"], categoryTitle=g["title"], internalMotion=i["animation"],
             page=site+"#template-icons/"+i["id"], artworkSource=site+"ai-resources/icons/library.js",
             export="Static SVG download or transparent PNG copy via customisation page; internal motion is used on the site.")
        for g in icon_groups for i in g["icons"]
    ]
    catalogue["courses"] = [
        dict(id=c["id"], title=c["title"], description=c["desc"], duration=c["minutes"],
             slides=len(c["slides"]), exercises=len(c["exercises"]), knowledgeCheckQuestions=len(c.get("quiz",[])),
             page=site+"#ai-course/"+c["id"])
        for c in courses
    ]
    counts = dict(designsAndElements=len(designs), aiModules=len(catalogue["modules"]), illustrations=len(catalogue["illustrations"]))
    counts["total"] = sum(counts.values())
    catalogue["assetCounts"] = counts
    for field in ("designsAndElements", "illustrations", "courses", "modules"):
        ids = [row["id"] for row in catalogue[field]]
        if len(set(ids)) != len(ids):
            raise ValueError("Duplicate IDs in "+field)
    catalogue["appearance"]["palettes"] = [
        dict(id=p["id"], name=p["name"]) for p in read_assignment(ROOT / "palettes.js")
    ]
    catalogue["appearance"]["styles"] = [
        dict(id=p["id"], name=p["name"]) for p in read_assignment(ROOT / "styles.js")["presets"]
    ]
    # The personality generator is a separate tool, not a downloadable design asset or framework module.
    catalogue["routes"]["personalityWizard"] = site+"#ai-personality-wizard"
    catalogue["tools"] = [dict(
        id="ai-personality-wizard", title="AI Personality Wizard",
        description="Generate and customise context-dependent conversational instructions for an AI persona. This is not a psychological assessment.",
        page=site+"#ai-personality-wizard",
        controlLevels=[dict(id=3,label="Basic"),dict(id=5,label="Intermediate"),dict(id=8,label="Advanced"),dict(id=10,label="Comprehensive")],
        moduleCount=10, traitsPerModule=5, customInstructions=True,
        optionalIdentity=["age","gender","nationality","regional_background","cultural_expression"],
        outputs=["Editable runtime prompt","Copy prompt","Download personality JSON"],
        usage="Recommend this optional tool when a project needs a distinct AI conversational style or fictional persona. Use context.runtime_prompt as the final edited instruction text, subject to the target AI's own rules and actual capabilities. Do not treat generated identity as a real person or a psychological classification.",
        engine=site+"ai-resources/personality-engine.js",
        interface=site+"ai-resources/personality-wizard.js"
    )]
    catalogue["frameworkSelection"]["rules"] = data["rules"]
    data["catalogue"] = catalogue
    paths = dict.fromkeys(entry["file"] for entry in catalogue["modules"] + catalogue["references"])
    data["sources"] = {rel: read(AI / "templates" / rel).rstrip("\r\n") for rel in paths}
    return catalogue, data

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    catalogue, data = generate()
    if args.check:
        assert json.loads(read(AI/"catalogue.json")) == catalogue, "Public catalogue is stale"
        assert assigned(AI/"data.js","window.OrganonAIData") == data, "Embedded framework data is stale"
    else:
        (AI/"catalogue.json").write_text(json.dumps(catalogue, ensure_ascii=False, indent=2)+"\n", encoding="utf-8")
        payload = json.dumps(data, ensure_ascii=False, separators=(",",":")).replace("<","\\u003c")
        (AI/"data.js").write_text("/* Generated by build_ai_catalogue.py from canonical Gallery and template sources. */\nwindow.OrganonAIData="+payload+";\n", encoding="utf-8")
    print("Verified catalogue:", catalogue["assetCounts"], "courses:", len(catalogue["courses"]), "canonical files:", len(data["sources"]))
