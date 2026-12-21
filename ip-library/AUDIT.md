# Evidence audit · 21 December 2026

Reviewed the [Phase 4 checkout](https://github.com/charan14-ops/vlsi-lab/tree/5db67bb3b9b32a67fab6034a9abc4e14014c9fc4/ip-library). The [nine-design RTL artifact](https://github.com/charan14-ops/vlsi-lab/actions/runs/50585277611) was built at 3a767d12f77057ad1698dacd5cec820cadd72469. The following commit added the verification reports and website data for the SoC without changing its RTL. Individual reports retain their original revisions.

## Audit a regression ZIP

In a clean checkout, run these commands from ip-library before generating any new reports. Pass the complete downloaded RTL artifact, not the source ZIP. After a toolchain change, investigate a count or trace difference before updating the baseline.

```sh
python3 -m unittest discover -s tools -v
python3 tools/audit.py /path/to/rtl-artifact.zip
```

The audit replays both simulator logs, compares the ordered test names and outcomes, checks per-type and total Yosys counts, regenerates wave data from the raw VCDs and checks the published PWM GDS digest. All nine designs matched, totaling 450 checks per simulator. Four negative cases cover a substituted test with unchanged totals, an altered waveform, a changed cell type and a fixture masquerading as evidence.

The audit checks consistency. Verify the ZIP origin and SHA-256 separately against GitHub Actions. A local rerun can overwrite the published report JSON, so use a separate checkout for experiments.

## Independent SKY130A rerun

A Windows ZIP initially exported CRLF shell scripts and Bash stopped at the pipefail option. A fresh LF export ran all 78 stages in Ubuntu 24.04 on WSL with the pinned OpenLane 2.3.10 container and PDK in the [reproduction guide](physical/pwm_timer/README.md). The subtree now sets LF for shell scripts. Existing checkouts with CRLF may need a fresh export.

| Metric | Rerun |
|---|---:|
| Clock period | 20 ns |
| Instance area | 3,799.89 µm² |
| Die area | 14,672.8 µm² |
| Setup minimum across nine corners | +7.782 ns at max_ss_100C_1v60 |
| Hold minimum across nine corners | +0.114 ns at min_ff_n40C_1v95 |
| Route, antenna, Magic DRC, KLayout DRC and LVS counts | 0 each |
| Slew, fanout, capacitance and lint violations | 0 each |

The rerun GDS was 1,242,056 bytes with SHA-256 `0c35893be448b6c39b40852d9ee911367b34908eb9c41a7e0c255350fe26ebe1`. Masking just the 24 date bytes in each BGNLIB and BGNSTR record gave byte equality with the decompressed published layout. The original GDS and its hash remain unchanged.

The flow warned about intermediate nets without global routes and unsupported LEF58 enclosure rules without a cut class. The long-wire threshold was unset and the IR-drop model lacked package voltage-source locations. These are educational macro results. Revisit those warnings and use the required foundry checks before considering manufacture.
