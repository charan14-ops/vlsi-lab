# PWM to GDS on SKY130A

This is a standalone educational macro at 50 MHz. The result depends on the clock, I/O assumptions, extraction corners, cell library and rule decks. Full-chip pad design, board interfaces, external reset synchronization, package effects and foundry signoff are outside this experiment.

## Reproduce

VERIFY marks commands to recheck against the linked documentation if you change versions. The pinned Ubuntu workflow is [pwm-gds.yml](../../../.github/workflows/pwm-gds.yml). It runs when RTL, scripts, constraints or the physical workflow change on ip-library or main. Download its artifact within 30 days and check the final metrics even for successful jobs.

1. On Windows follow [Microsoft's WSL installation instructions](https://learn.microsoft.com/en-us/windows/wsl/install). Start administrator PowerShell, restart if Windows requests it, then create the Ubuntu user when prompted.

```powershell
wsl --install -d Ubuntu-24.04   # VERIFY
wsl --list --verbose            # VERIFY version 2
wsl -d Ubuntu-24.04             # VERIFY
```

2. Work in the Linux filesystem. The commands below use Podman with the exact Linux amd64 OpenLane container used by Docker in CI. An alternative is the [official Nix environment](https://openlane2.readthedocs.io/en/latest/getting_started/newcomers/index.html). Use the same release in either case.

```bash
sudo apt-get update                                           # VERIFY
sudo apt-get install -y podman git curl ca-certificates zstd  # VERIFY
git clone -b ip-library https://github.com/charan14-ops/vlsi-lab.git  # VERIFY
cd vlsi-lab/ip-library                                       # VERIFY
bash physical/pwm_timer/fetch-pdk.sh "$HOME/pwm-pdk"          # VERIFY
image=ghcr.io/efabless/openlane2@sha256:1c85892f7e745780c4c6bf634205f53761e34e1eab124b057889975cc5908000  # VERIFY
podman pull "$image"                                         # VERIFY
# VERIFY the mounts and working directory before running
podman run --rm --network=none -v "$PWD:/design" -w /design/physical/pwm_timer \
  -v "$HOME/pwm-pdk:/pdk:ro" -e PWM_PDK_ROOT=/pdk "$image" bash run.sh
```

The fetch script checks all four archives against known hashes before extraction. It uses the [open_pdks revision](https://github.com/chipfoundry/openlane2/blob/2.3.10/openlane/open_pdks_rev) shipped with OpenLane 2.3.10. The runner removes only the simulation timescale from the staged RTL so its time units match the untimed library stubs, selects sky130A and uses two workers. Each execution gets a UTC timestamp in runs/. The default WIDTH is 16.

## Interpret the result

- **Clock** The 20 ns period assumes a synchronous interface. The I/O budget is 20% of one cycle for inputs and outputs. Reset asserts asynchronously and should deassert synchronously. Timing assumptions must be revisited during SoC integration.
- **Timing** In final/metrics.json read timing__setup__ws and timing__hold__ws in nanoseconds. Negative slack indicates a violation. Inspect each corner, including slow setup and fast hold. A green workflow alone does not clear electrical violations.
- **Area** design__instance__area reports mapped cell area in square microns. design__die__area includes placement space, margins and routing. Neither metric is the generic Yosys cell count.
- **Routing** Inspect route__drc_errors and antenna__violating__nets, then the Magic and KLayout DRC counts. Check design__lvs_error__count for extracted connectivity differences.
- **Fanout** Search the stage checks.rpt files for VIOLATED. The first layout had four leaf clock buffers driving 12–14 loads with a design limit of 10. The engine skips automatic sink clustering on this 49-sink design. The project SDC supplies the same budget to the buffer master.
- **Layout** Open final/gds/pwm_timer.gds in KLayout. Inspect the top cell pwm_timer. The [layout preview](../../docs/blocks/pwm_timer.layout.png) is drawn from selected GDS polygons. Use the GDS for geometry measurements.

## Measured result

[RTL run](https://github.com/charan14-ops/vlsi-lab/actions/runs/50439694688) and [physical run](https://github.com/charan14-ops/vlsi-lab/actions/runs/50439694682) used revision 861ecfc799e49abfb29ec0eecf5d6dcd69b24ca7. Each simulator passed 85 checks. The final layout measured 115.89 × 126.61 µm, with 3,799.89 µm² of instance area. Worst setup slack was +7.782 ns and worst hold slack +0.114 ns. Fanout, capacitance, slew, antenna, routing, Magic DRC, KLayout DRC and LVS counts were all zero. The job used the default supply model without package voltage-source locations. Recheck power integrity for the target system.

[Compressed GDS](pwm_timer.gds.gz) · [Machine-readable report](../../docs/blocks/pwm_timer.report.json)

The GDS digest in the report applies to the decompressed file. To regenerate the preview with gdstk and Pillow, run the renderer on the decompressed GDS. See its layer palette for the selected layers. The browser asset is a reduced-size indexed PNG.

![Routing preview](../../docs/blocks/pwm_timer.layout.png)
