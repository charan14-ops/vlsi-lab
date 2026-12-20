# Button debouncer

A switch can cross its threshold repeatedly during one press. Two flops sample the input before a consecutive-sample filter accepts a new level. Reset asserts asynchronously. Synchronize reset release to clk.

## Interface

**STABLE** defaults to 8. Positive number of consecutive differing samples.

| Port | Direction | Default bits | Function |
|---|---|---:|---|
| clk | input | 1 | Rising-edge clock |
| rst_n | input | 1 | Active-low asynchronous reset |
| raw | input | 1 | Asynchronous active-high input |
| synced | output | 1 | Second synchronizer stage |
| clean | output | 1 | Qualified button level |
| rise | output | 1 | Pulse on accepted press |

## Timing and operation

If the first high is captured on edge 1, the second stage is high after edge 2. Qualification starts at edge 3. Choose STABLE from measured switch bounce. For 10 ms at 50 MHz use 500000. Preserve both flops during implementation and review synchronizer placement.

```text
edge          1   2   3 ... 9  10  11
raw           1   1   1     1   1   1
synced        0   1   1     1   1   1
clean         0   0   0     0   1   1
rise          0   0   0     0   1   0
```

## Verification and resources

The window scoreboard checks STABLE 1 and 8 on every cycle. Includes short presses, short releases, held levels, exact thresholds and 48 groups of 16 random runs lasting 1–16 clocks. Digital simulation excludes analog bounce and metastability. The xorshift32 seed is 0x20DEC026.

[CI run](https://github.com/charan14-ops/vlsi-lab/actions/runs/50583144634) passed 55 checks in each simulator. Default Yosys synthesis produced 20 generic cells. These counts depend on the tool version. See the [report](../../docs/blocks/debounce.report.json) for the cell breakdown and versions.

Run `make lint`, `make sim`, `make synth` and `make wave` here. Open build/window.vcd in GTKWave. On Linux use `CROSS=1 make report` for both simulators.

## Common mistakes

- Using raw as a clock.
- Counting nonconsecutive samples.
- Relying on simulation for metastability guarantees.

[Lab and viva](../../labs/debounce.md)
