#!/usr/bin/env bash
# VERIFY with the pinned OpenLane 2.3.10 CLI.
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p source
cp ../../blocks/pwm_timer/rtl/pwm_timer.sv source/
openlane --version
tag="pwm_$(date -u +%Y%m%d_%H%M%S)"
args=()
if [[ -n "${PWM_PDK_ROOT:-}" ]]; then
    args=(--manual-pdk --pdk-root "$PWM_PDK_ROOT")
fi
openlane "${args[@]}" --pdk sky130A --jobs 2 --run-tag "$tag" config.json
test -s "runs/$tag/final/gds/pwm_timer.gds"
test -s "runs/$tag/final/metrics.json"
cat "runs/$tag/final/metrics.json" | grep -E 'design__instance__area|timing__.*__ws|drc_error|lvs_error|fanout_violation|slew_violation|cap_violation|die__area' || true
