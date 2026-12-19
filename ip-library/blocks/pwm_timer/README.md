# PWM and periodic timer

A counter turns a clock into a pulse train. For example, period 4 and duty 2 produce a 50% duty cycle. The tick output can signal a timer interrupt.

| Port | Direction | Width | Meaning |
|---|---|---:|---|
| clk | in | 1 | Rising edge clock |
| rst_n | in | 1 | Asynchronous active-low reset. Release synchronously |
| enable | in | 1 | Low clears the counter and outputs on the next edge |
| period | in | WIDTH | Cycles per period, zero stops counting |
| duty | in | WIDTH | High cycles per period, capped by period |
| pwm | out | 1 | High during the first duty cycles |
| tick | out | 1 | High on each rollover |

WIDTH defaults to 16 and must be positive. Supply synchronous control inputs. While idle the timer samples the settings on the next enabled rising edge. Once running, it loads both settings together on rollover. Changing period to zero lets the active period finish. Use enable to interrupt a period.

```text
After edge     0 1 2 3 4 5 6 7 8
enable         1 1 1 1 1 1 1 1 1
period         4 4 4 4 4 4 4 4 4
duty           2 2 2 2 2 2 2 2 2
count          0 1 2 3 0 1 2 3 0
pwm            1 1 0 0 1 1 0 0 1
tick           0 0 0 0 1 0 0 0 1
```

## Reproduce

From this directory run `make lint`, `make sim`, `make wave`, `make synth` or `make report`. Open `build/window.vcd` in GTKWave. For a second simulator on Linux use `make cross` or `CROSS=1 make report`.

[First regression](https://github.com/charan14-ops/vlsi-lab/actions/runs/50317154062) used Icarus 12.0, Verilator 5.020 and Yosys 0.33. Each simulator passed 10 directed checks and 64 seeded cases. The bench checks every sampled cycle for two periods against a modulo reference. Seed 0x1a2b3c4d reproduces the same stream. Directed checks cover asynchronous reset, enable, rollover, changing settings and limits. Random periods span a subset of 0–95. The extended suite runs **85 checks**. Eleven additional cases cover a 65,535-cycle period with one low cycle, concurrent 1-, 4- and 8-bit instances, reset while high, stopping at rollover, resuming and disabling mid-pulse. The tests sample after the clock edge. They do not exhaust all input sequences or model analog transitions, metastability or reset recovery timing.

[Try the lab](../../labs/pwm_timer.md) · [Physical flow](../../physical/pwm_timer/) · [Website metadata](../../docs/blocks/pwm_timer.json)

The default configuration synthesized to 333 generic cells, including 49 flip-flops. The count depends on synthesis settings and does not measure SKY130 area.

## Common mistakes

- Compare against period minus one to avoid an extra count.
- Updating duty halfway through a period can cause a second rising edge. Buffer settings until rollover.
- Expect a tick on every cycle for period one. Count high cycles, not just rising edges.
