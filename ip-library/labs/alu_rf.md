# Lab · ALU and register file

From ip-library run `make -C blocks/alu_rf wave`. Load blocks/alu_rf/build/window.vcd in GTKWave. Compare with the [timing contract](../blocks/alu_rf/README.md).

Pin the addition that produces 80000000. Compare carry and overflow with the later addition that wraps to zero. Find the subtraction with a zero left operand. In a scratch copy replace the logical right shift with a signed arithmetic right shift. Predict the failing vector.

## Viva and answers

- **Why does 7FFFFFFF + 1 overflow?** Two positive operands produce a negative sign bit.
- **Why does FFFFFFFF + 1 set carry only among the arithmetic flags?** The unsigned sum needs a 33rd bit. Signed minus one plus one fits.
- **What indicates a borrow?** Subtraction leaves carry low.
- **Which shift exposes the edit?** FFFFFFFF shifted right by 31 should yield 1. Sign extension leaves all ones.

Submit an annotated capture, your predicted failure and the observed diagnostic. Restore the original in your scratch copy and confirm that `make sim` passes.
