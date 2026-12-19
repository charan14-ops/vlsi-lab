# Lab • PWM and timer rollover

**Goal** Predict duty cycle, observe a buffered setting change and distinguish two ways to stop the timer. Allow 30 minutes.

From the ip-library directory, run `make -C blocks/pwm_timer report`. Confirm 85 passing checks. Open `blocks/pwm_timer/build/window.vcd` in GTKWave. Add clk, count, active_period, active_duty, pwm and tick under tb.dut. Use unsigned decimal for the buses.

1. Zoom to the first complete period after enable goes high. Count clock intervals between PWM rising edges and count how many intervals are high.
2. The bench uses a 10 ns clock. With period 4 and duty 2, predict the PWM frequency before measuring it. Record the start and end of one high pulse.
3. In a scratch checkout, insert `measure(8, 3, "lab setting");` immediately before the half-duty test. Run `make -C blocks/pwm_timer wave` and reload the VCD. The bench now has one extra check. Measure the first two complete periods and undo that edit when finished.
4. Compare the directed stop and disable sequences in the testbench. Which one preserves the rest of the pulse?

## Answer key

1. Four cycles per period and two high. Tick marks the start of each repeated period.
2. 100 MHz divided by 4 gives 25 MHz. The output is high for 20 ns and low for 20 ns.
3. Eight cycles give 12.5 MHz. Three high cycles give 37.5% duty.
4. Writing period zero lets the current period finish and produces one final tick. Clearing enable stops on the next rising edge without a final tick.

## Viva

- **Why buffer duty?** A live comparison could turn the output back on in the middle of a period.
- **Why does duty above period work?** Every possible count is below the threshold, so the output stays high.
- **What happens at period one?** Tick stays high after the first rollover. Treat it as a clock enable.
- **Does a passing simulation prove timing closure?** No. Review setup and hold after routing with the chosen constraints and process corners.
