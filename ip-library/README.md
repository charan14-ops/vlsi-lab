# VLSI Lab • IP library

[Engineering contracts](PLAN.md) · [Approved Instrument Bench design](SITE.md)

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

### Adding a block

Copy the [PWM/timer](blocks/pwm_timer/) layout. The folder name must match the top module. Put synthesizable .sv sources in rtl/ and a tb top in tb/. Include ../../tools/block.mk in the Makefile. Adapt synth.ys, write build/stat.json and have the testbench honor +wave, write build/window.vcd and emit the [required check markers](PLAN.md). All direct subdirectories of blocks/ enter the regression automatically.

## Twenty-day delivery plan

18 December 2026 through 6 January 2027 inclusive, IST. These are targets. A merged design or a passing run requires separate evidence.

| Day | Date | Engineering | Website and teaching |
|---|---|---|---|
| 1 | Dec 18 | Interfaces, waveform conversion and tests | Select A and define navigation |
| 2 | Dec 19 | Linux CI, tool versions, shared Makefile and report checks, check OpenLane host and PDK access | Build responsive shell with three fixtures, stop for review |
| 3 | Dec 20 | PWM/timer first to unblock SKY130, synthesis and constraints | Draft PWM lab |
| 4 | Dec 21 | Start physical flow, UART queues and TX | Waveform viewer after shell review |
| 5 | Dec 22 | UART RX, errors, random tests and proof files | Viewer input tests and review, UART lab |
| 6 | Dec 23 | Async FIFO and CDC checks | FIFO lab and demo vectors |
| 7 | Dec 24 | SPI master and slave, four modes | UART and FIFO demos after viewer review |
| 8 | Dec 25 | I2C including NACK and stretching | SPI and I2C labs and models |
| 9 | Dec 26 | CRC and debounce | CRC, PWM and button models and labs |
| 10 | Dec 27 | ALU and register file, regress all eight | ALU lab and model |
| 11 | Dec 28 | APB-style SoC integration | SoC transaction demo and lab |
| 12 | Dec 29 | System sequence, regression and reports | Model parity tests and demo review |
| 13 | Dec 30 | Physical reruns, timing and area | Learn and Proof after demo review |
| 14 | Dec 31 | DRC, LVS, GDS and layout capture | Physical design lab, glossary and search |
| 15 | Jan 1 | Reproduce physical run and document commands | Pack sheet, tour and review |
| 16 | Jan 2 | Parameter sweeps and failure injection | Viva and interview answers |
| 17 | Jan 3 | Clean checkout regression | Workshop, accessibility and mobile checks after review |
| 18 | Jan 4 | Audit all nine reports against sources | Performance, browsers and deployment guides |
| 19 | Jan 5 | Repair failures and rerun affected checks | Check ten labs, links, keyboard and touch |
| 20 | Jan 6 | Final evidence audit and release candidate | Publish completion ledger with remaining gaps |

## Delivery rules

- Start physical design early so tool installation and layout fixes can overlap RTL work. Escalate missing compute or PDK access on day 2.
- Apply the [per-block checks](PLAN.md) as each design lands. Record seeds, revisions and failed checks. A browser model cannot substitute for a simulation.
- Stop at each website review. Continue independent engineering and teaching work while waiting. Preserve the existing live site.
- Keep paid content out of this public branch. Track any untested devices, missing reports or pending reviews explicitly.
