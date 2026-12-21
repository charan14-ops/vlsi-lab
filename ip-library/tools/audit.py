"""Compare the published evidence to a complete RTL Actions ZIP without extracting it."""
import argparse
import gzip
import hashlib
import json
from pathlib import Path
import re
from zipfile import ZipFile

from vcd2json import convert
from verify import parse

ROOT = Path(__file__).resolve().parents[1]


def require(ok, reason):
    if not ok:
        raise ValueError(reason)


def audit_block(name, report, published, logs, stat, vcd, wave):
    require(report["id"] == published["id"] == name, "wrong block")
    for item in (report, published):
        require(item.get("fixture") is False, "fixture or missing provenance")
        require(re.fullmatch(r"[0-9a-f]{40}", item["revision"]), "missing revision")
        require(item["lint"] == item["verilator"] == "pass", "incomplete tools")
        require(item["yosys"]["status"] == "pass", "synthesis failed")
    for label, log in logs.items():
        checks, totals = parse(log)
        require(not totals["fail"], label + " failed")
        require(len({t["name"] for t in checks}) == len(checks), "duplicate check name")
        for item in (report, published):
            require((checks, totals) == (item["tests"], item["summary"]),
                    label + " disagrees with report")
    top = stat["modules"]["\\" + name]
    counts = top["num_cells_by_type"]
    require(sum(counts.values()) == top["num_cells"] > 0, "invalid cell counts")
    for item in (report, published):
        require(item["yosys"]["cells"] == top["num_cells"] and
                item["yosys"]["byType"] == counts, "synthesis breakdown changed")
    require(convert(vcd.splitlines()) == wave, "VCD disagrees with capture")
    return report["summary"]["pass"]


def audit(archive):
    total = 0
    revisions = set()
    with ZipFile(archive) as z:
        require(len(set(z.namelist())) == len(z.namelist()), "duplicate ZIP path")
        for block in sorted((ROOT / "blocks").iterdir()):
            if not block.is_dir():
                continue
            name = block.name
            path = "docs/blocks/" + name + ".report.json"
            prefix = "blocks/" + name + "/build/"
            report = json.loads(z.read(path))
            published = json.loads((ROOT / path).read_bytes())
            revisions.add(report["revision"])
            require(published.get("rtlRun"), "missing CI link")
            wave_path = "waves/" + name + ".json"
            wave = json.loads(z.read(wave_path))
            require(wave == json.loads((ROOT / wave_path).read_bytes()), name + " capture changed")
            logs = {stage: z.read(prefix + stage + ".log").decode()
                    for stage in ("sim", "cross")}
            count = audit_block(name, report, published, logs,
                                json.loads(z.read(prefix + "stat.json")),
                                z.read(prefix + "window.vcd").decode(), wave)
            if name == "pwm_timer":
                layout = ROOT / "physical/pwm_timer/pwm_timer.gds.gz"
                digest = hashlib.sha256(gzip.decompress(layout.read_bytes())).hexdigest()
                require(digest == published["openlane"]["gdsSha256"], "layout hash mismatch")
            total += count
            print(name, count, "checks,", report["yosys"]["cells"], "cells")
    require(len(revisions) == 1, "missing or mixed CI revisions")
    print("Artifact revision", revisions.pop())
    print(total, "checks per simulator")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path)
    audit(parser.parse_args().archive)
