# VLSI Lab • IP library

[Open Instrument Bench](https://charan14-ops.github.io/instrument-bench/) · [Release evidence](AUDIT.md) · [Engineering contracts](PLAN.md) · [Approved Instrument Bench design](SITE.md)

## Run verification

Start in this directory. On Ubuntu use the [workstation setup](PLAN.md) plus `sudo apt install g++` for Verilator simulation. Use Python 3.10 or newer. The [Actions workflow](../.github/workflows/rtl.yml) runs on relevant pushes to ip-library and main, and on pull requests that touch the library or workflow. It uses a read-only token. No secrets or local installation are needed for CI.

```sh
make verify                 # unit tests and all block reports
CROSS=1 make verify         # Linux, also require both simulators to agree
make -C blocks/pwm_timer wave
gtkwave blocks/pwm_timer/build/window.vcd
```

On native Windows use GNU Make, Git, Python and an activated OSS CAD Suite. Set VERILATOR_ROOT to the suite's share/verilator directory and VERILATOR_EXE to its bin/verilator_bin.exe when the Perl wrapper is unavailable. Run `make verify` in the same terminal. The second simulator build runs on Linux CI.

| Target | What it checks |
|---|---|
| unit | Wave conversion and malformed simulation summaries |
| lint | Verilator --lint-only -Wall on synthesizable RTL |
| sim | Icarus compilation and self-checking testbench |
| cross | Linux Verilator compiled simulation with timing |
| wave | Icarus simulation with a short VCD and website JSON |
| synth | Yosys hierarchy, synth, check -assert and JSON cell counts |
| report | Fresh lint, simulation, waveform and synthesis with versions and revision |

In Actions open the regression job, then download the rtl artifact from the run summary within 14 days. Extract the ZIP to see the logs, window.vcd, stat.json, wave JSON and report JSON. Failed stages stop that block, retain diagnostic logs and withhold its success report. Review uncommitted local edits before relying on a local revision. Use CI artifacts for published evidence.

### Working from an extracted source ZIP

For an archive without Git history, extract a disposable copy, enter `ip-library` and run `make unit lint wave synth`. The wave target runs the self-checking simulations and writes VCDs. To examine the supplied evidence, [audit the matching Actions ZIP](AUDIT.md) **before** regenerating waves. Use a Git checkout for `make report` or `make verify` because report creation reads the commit ID. Reports generated locally replace the checked-in evidence in that copy.

### Adding a block

Copy the [PWM/timer](blocks/pwm_timer/) layout. The folder name must match the top module. Put synthesizable .sv sources in rtl/ and a tb top in tb/. Include ../../tools/block.mk in the Makefile. Adapt synth.ys, write build/stat.json and have the testbench honor +wave, write build/window.vcd and emit the [required check markers](PLAN.md). All direct subdirectories of blocks/ enter the regression automatically.

## Verified blocks

The [nine-design regression](https://github.com/charan14-ops/vlsi-lab/actions/runs/50862961015) passed 450 named checks per simulator. Each block links to its own measured report. The SoC reuses the UART and PWM sources. All nine designs have interactive browser demos.

| Design | Checks per simulator | Exercise |
|---|---:|---|
| [UART](blocks/uart/) | 46 | [Lab](labs/uart.md) |
| [SPI master and slave](blocks/spi/) | 53 | [Lab](labs/spi.md) |
| [I²C controller](blocks/i2c/) | 47 | [Lab](labs/i2c.md) |
| [Asynchronous FIFO](blocks/async_fifo/) | 13 | [Lab](labs/async_fifo.md) |
| [PWM and timer](blocks/pwm_timer/) | 85 | [Lab](labs/pwm_timer.md) |
| [CRC-16 and CRC-32](blocks/crc/) | 37 | [Lab](labs/crc.md) |
| [Synchronized debouncer](blocks/debounce/) | 55 | [Lab](labs/debounce.md) |
| [ALU and register file](blocks/alu_rf/) | 72 | [Lab](labs/alu_rf.md) |
| [Tiny SoC](blocks/soc/) | 42 | [Lab](labs/soc.md) |

To review the captured signals, follow the [Instrument Bench instructions](site/README.md). The standalone preview works offline.

## December 19–25, 2026 • original schedule

The lab went live on December 21 in a separate [Pages repository](https://github.com/charan14-ops/instrument-bench). The [release audit](AUDIT.md) records the checks and remaining device tests. The schedule below shows the original targets.

| Date | Engineering | Website and teaching |
|---|---|---|
| Dec 19 | Finish PWM, WSL2, OpenLane and SKY130 | Publish the PWM lab, layout and proof. Prepare the Instrument Bench shell for review |
| Dec 20 | UART and asynchronous FIFO | Shell review, waveform viewer and labs |
| Dec 21 | SPI master and slave, I2C | Viewer review, reference models and labs |
| Dec 22 | CRC, debounce, ALU and register file | Remaining peripheral demos and labs |
| Dec 23 | APB-style SoC and full regression | SoC demo, model tests and demo review |
| Dec 24 | Physical rerun, report audit and negative tests | Learn, Proof, search, tour and pack review. Finish 10 labs, viva, interview material and workshop |
| Dec 25 | Clean checkout regression, triage and release audit | Accessibility, performance, browsers, QA and deployment handoff |

[Verified PWM block](blocks/pwm_timer/) · [SKY130 evidence](physical/pwm_timer/) · [First lab](labs/pwm_timer.md)

## Delivery rules

- Start physical design early so tool installation and layout fixes can overlap RTL work. Escalate missing compute or PDK access on day 2.
- Apply the [per-block checks](PLAN.md) as each design lands. Record seeds, revisions and failed checks. A browser model cannot substitute for a simulation.
- Stop at each website review. Continue independent engineering and teaching work while waiting. Preserve the existing live site.
- Keep paid content out of this public branch. Track any untested devices, missing reports or pending reviews explicitly.
