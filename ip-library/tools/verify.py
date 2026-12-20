"""Run inside blocks/<id>. All outputs are rebuilt for each requested check."""
import argparse
import json
import os
from pathlib import Path
import re
import subprocess

from vcd2json import convert


def parse(text):
    tests = []
    summary = None
    for line in text.splitlines():
        line = line.strip()
        match = re.fullmatch(r"\[(PASS|FAIL)\] (.+)", line)
        if match:
            if summary is not None:
                raise ValueError("check after summary")
            tests.append(dict(name=match[2], status=match[1].lower()))
        elif line.startswith("SUMMARY"):
            counts = re.fullmatch(r"SUMMARY pass=(\d+) fail=(\d+)", line)
            if summary is not None or not counts:
                raise ValueError("bad or repeated summary")
            summary = {"pass": int(counts[1]), "fail": int(counts[2])}
        elif line.startswith(("[PASS", "[FAIL")):
            raise ValueError("invalid test marker")
    n = sum(t["status"] == "pass" for t in tests)
    if not tests or summary != {"pass": n, "fail": len(tests)-n}:
        raise ValueError("missing or inconsistent test totals")
    return tests, summary


def run(stage, args, timeout=120):
    if args[0] == "verilator" and os.getenv("VERILATOR_EXE"):
        args = [os.environ["VERILATOR_EXE"], *args[1:]]
    log = Path("build", stage + ".log")
    print("+", *args, flush=True)
    with log.open("w") as output:
        proc = subprocess.run(args, stdout=output, stderr=subprocess.STDOUT,
                              timeout=timeout)
    result = log.read_text(errors="replace")
    if proc.returncode:
        print(result[-4000:])
        proc.check_returncode()
    return result


def write(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, indent=2) + "\n", encoding="utf8")


def main(action):
    top = Path.cwd().name
    rtl = sorted(str(p) for p in Path("rtl").glob("*.sv"))
    if top == "soc":
        rtl.extend(["../uart/rtl/uart.sv", "../pwm_timer/rtl/pwm_timer.sv"])
    tb = sorted(str(p) for p in Path("tb").glob("*.sv"))
    Path("build").mkdir(exist_ok=True)
    report = Path("../../docs/blocks", top + ".report.json")
    wave = Path("../../waves", top + ".json")
    vcd = Path("build/window.vcd")
    stats = Path("build/stat.json")
    if action == "report":
        # Never let a failed run upload an old proof file or a stale tool log.
        for log in Path("build").glob("*.log"):
            log.unlink()
        stats.unlink(missing_ok=True)
        report.unlink(missing_ok=True)
    if action in ("wave", "report"):
        wave.unlink(missing_ok=True)
        vcd.unlink(missing_ok=True)
    if action in ("lint", "report"):
        run("lint", ["verilator", "--lint-only", "-Wall", "--top-module", top, *rtl])
    if action in ("sim", "wave", "report"):
        run("compile", ["iverilog", "-g2012", "-s", "tb", "-o", "build/tb.vvp", *rtl, *tb])
        args = ["vvp", "build/tb.vvp"]
        if action != "sim":
            args.append("+wave")
        tests, summary = parse(run("sim", args, 30))
        print(summary)
        if summary["fail"]:
            raise ValueError("failed simulation")
        if action != "sim":
            with vcd.open() as stream:
                write(wave, convert(stream))
    if action == "cross" or (action == "report" and os.getenv("CROSS") == "1"):
        run("verilate", ["verilator", "--binary", "--timing", "-j", "2", "--top-module",
                         "tb", "--Mdir", "build/obj", *rtl, *tb], 300)
        other, totals = parse(run("cross", ["build/obj/Vtb"], 30))
        print(totals)
        if totals["fail"] or (action == "report" and other != tests):
            raise ValueError("Verilator failures or simulator disagreement")
    if action in ("synth", "report"):
        stats.unlink(missing_ok=True)
        run("synth", ["yosys", "-s", "synth.ys"])
        design = json.loads(stats.read_text())["modules"]["\\" + top]
        cells = design["num_cells_by_type"]
        if not cells or sum(cells.values()) != design["num_cells"]:
            raise ValueError("invalid synthesis results")
        print(f"{sum(cells.values())} generic cells", cells)
    if action == "report":
        revision = os.getenv("GITHUB_SHA") or run("revision", ["git", "rev-parse", "HEAD"]).strip()
        versions = {tool: run(tool, [tool, arg]).splitlines()[0] for tool, arg in
                    [("iverilog", "-V"), ("verilator", "--version"), ("yosys", "-V")]}
        write(report, dict(id=top, fixture=False, revision=revision, versions=versions,
                           tests=tests, summary=summary, lint="pass",
                           verilator="pass" if os.getenv("CROSS") == "1" else "not_run",
                           yosys=dict(status="pass", cells=sum(cells.values()), byType=cells),
                           openlane=None))
        if os.getenv("GITHUB_STEP_SUMMARY"):
            with open(os.environ["GITHUB_STEP_SUMMARY"], "a", encoding="utf8") as out:
                out.write(f"### {top}\n\n")
                out.write(f"{summary['pass']} checks passed, {summary['fail']} failed. ")
                if os.getenv("CROSS") == "1":
                    out.write("Icarus and Verilator agree on every check. ")
                out.write(f"Yosys counted {sum(cells.values())} generic cells.\n\n")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("action", choices="lint sim wave cross synth report".split())
    main(parser.parse_args().action)
