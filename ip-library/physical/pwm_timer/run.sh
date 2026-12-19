#!/usr/bin/env bash
# VERIFY with the pinned OpenLane 2.3.10 CLI.
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p source
# Physical tools use delay-free RTL and untimed PDK black boxes.
python3 - <<'PY'
from pathlib import Path
rtl = Path("../../blocks/pwm_timer/rtl/pwm_timer.sv").read_text()
Path("source/pwm_timer.sv").write_text(rtl.removeprefix("`timescale 1ns/1ps\n"))
PY
openlane --version
tag="pwm_$(date -u +%Y%m%d_%H%M%S)"
args=()
if [[ -n "${PWM_PDK_ROOT:-}" ]]; then
    args=(--manual-pdk --pdk-root "$PWM_PDK_ROOT")
fi
openlane "${args[@]}" --pdk sky130A --jobs 2 --run-tag "$tag" config.json
test -s "runs/$tag/final/gds/pwm_timer.gds"
test -s "runs/$tag/final/metrics.json"
python3 - "runs/$tag/final/metrics.json" <<'PY'
import json, math, sys
with open(sys.argv[1]) as stream:
    metrics = json.load(stream)
for key in ("design__instance__area", "design__die__area", "timing__setup__ws", "timing__hold__ws"):
    value = metrics[key]
    print(key, value)
    if not math.isfinite(value) or value < 0:
        sys.exit("Invalid area or negative slack: " + key)
for key in ("design__max_fanout_violation__count", "design__max_cap_violation__count",
            "design__max_slew_violation__count", "antenna__violating__nets",
            "magic__drc_error__count", "klayout__drc_error__count",
            "route__drc_errors", "design__lvs_error__count", "design__lint_error__count"):
    print(key, metrics[key])
    if metrics[key] != 0:
        sys.exit("Physical verification failed: " + key)
PY
