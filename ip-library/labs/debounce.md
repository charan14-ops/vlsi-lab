# Lab · Button debouncer

From ip-library run `make -C blocks/debounce wave`. Load blocks/debounce/build/window.vcd in GTKWave. Compare with the [timing contract](../blocks/debounce/README.md).

Count the first high run on raw. Compare its width with the following sustained press. Mark the second-stage transition and count clocks to rise. Locate the short low pulse and the final release. In a scratch copy lower STABLE to 7 on the default instance only and predict the first scoreboard mismatch.

## Viva and answers

- **Why is the first press rejected?** It lasts seven samples and the filter needs eight.
- **When does rise occur?** Eight rising edges after synced goes high, assuming it stays high.
- **How long does rise last?** One clock even if the button remains down.
- **Why keep two flops at STABLE 1?** Filtering and asynchronous sampling solve different problems. The second flop gives the first time to settle.

Submit an annotated capture, your predicted failure and the observed diagnostic. Restore the original in your scratch copy and confirm that `make sim` passes.
