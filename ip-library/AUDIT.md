# Evidence audit · 22 December 2026

## Instrument Bench production release

[Open the lab](https://charan14-ops.github.io/instrument-bench/) · [Release source](https://github.com/charan14-ops/vlsi-lab/tree/c091d2415e572edcbd359209631bc4bf3143b857/ip-library) · [Pages files](https://github.com/charan14-ops/instrument-bench/tree/a71d2e749d4258c97b68dbb21ae9ea1be93511a1) · [Deployment](https://github.com/charan14-ops/instrument-bench/actions/runs/50863237089)

The [RTL regression for the release](https://github.com/charan14-ops/vlsi-lab/actions/runs/50862961015) passed 450 named checks in Icarus and the same 450 in Verilator. On December 22 the downloaded artifact matched GitHub’s SHA-256. The audit below reproduced all nine sets of simulator results, waveforms and synthesis counts. It also checked the published GDS digest. The RTL and physical design inputs have not changed since the independent layout rerun.

| Archive | SHA-256 |
|---|---|
| RTL artifact from run 50862961015 | `cb4c122f711607aa00be5be3adc368fb0ae65e0707d6ad45a9aa27d1281902b5` |
| Static ZIP from `site/release.py` | `d4295ed266e596bf55ad6a475d8ebc5dc8458519b37b05d5f7058f312e1e570f` |

A clean source build reproduced the deployment ZIP. All 44 web files served by Pages matched it. The remaining entry is `.nojekyll`. The existing lab and staging kept their original homepages and branch heads.

### Extracted source check on Windows

Running `make unit lint wave synth` on a fresh release ZIP passed 12 tooling tests, lint and synthesis for all nine designs, and 450 Icarus checks. All nine regenerated waveform JSON files matched the CI captures. Generic cell counts differed for seven designs between the toolchains. Compare resource changes using the same version and synthesis script. The site still displays the CI figures.

| Design | Yosys 0.33 on CI | Yosys 0.72+30 on Windows |
|---|---:|---:|
| ALU and register file | 4,007 | 3,680 |
| Asynchronous FIFO | 397 | 383 |
| CRC | 57 | 57 |
| Debouncer | 20 | 20 |
| I²C | 401 | 300 |
| PWM and timer | 333 | 325 |
| SoC | 1,583 | 1,720 |
| SPI | 322 | 294 |
| UART | 1,014 | 1,195 |

### Website checks on December 21

- All 37 site unit tests passed. Chrome, Firefox and WebKit passed the demos, viewer, study and profile tests. Five emulated device profiles passed 70 scenarios. Automated checks of 78 screens found no accessibility or touch-target violations.
- Initial JavaScript and CSS totaled 15,857 bytes gzipped. Mobile Lighthouse measured 100 for performance, accessibility and best practices, 1.05 s largest contentful paint and zero layout shift.
- At 360 CSS pixels, the first PWM Learn tap fell from 352 ms on staging to 56–64 ms in three production runs. With 4× CPU slowdown, 150 ms latency and 1.6 Mbps download, all 72 measured tab taps finished within 72 ms. Two of 12 theme taps reached 112 ms, exceeding the 100 ms target. These click-to-paint measurements exclude downloading the lesson.
- **VERIFY** real iOS Safari, screen readers and Android carrier-network latency using the [manual checklist](site/QA.md#manual-qa-checklist). The emulation runs cannot establish physical-device performance.

## Earlier evidence baseline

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
