# ALU and register file

Two asynchronous read ports feed a combinational ALU. A separate write port updates one register on a clock edge. Register zero always reads zero. Reset asserts asynchronously. Synchronize reset release to clk.

## Interface

**WIDTH** defaults to 32. Power-of-two word width of at least 2 bits.

| Port | Direction | Default bits | Function |
|---|---|---:|---|
| clk | input | 1 | Rising-edge clock |
| rst_n | input | 1 | Active-low asynchronous reset |
| ra | input | 4 | Left source index |
| rb | input | 4 | Right source index |
| wa | input | 4 | Write destination |
| wd | input | 32 | Write value |
| we | input | 1 | Write enable |
| op | input | 3 | Operation code |
| a | output | 32 | Left operand |
| b | output | 32 | Right operand |
| result | output | 32 | ALU output |
| zero | output | 1 | Result equals zero |
| negative | output | 1 | Result sign bit |
| carry | output | 1 | Add carry or subtract no-borrow |
| overflow | output | 1 | Signed arithmetic overflow |

## Timing and operation

Registers 1–15 reset to zero. Writes require we and a nonzero wa. A same-index read sees the previous value before the edge and the new value after the register updates. The result has no automatic writeback.

| op | Operation |
|---|---|
| 0 | Add |
| 1 | Subtract a minus b |
| 2, 3, 4 | AND, OR, XOR |
| 5, 6 | Logical left, logical right |
| 7 | Signed less than, returning 0 or 1 |

Carry and overflow clear on operations 2–7. Subtraction sets carry when a is at least b as unsigned words.

```text
ra=1 rb=2 op=0     before     edge 1      edge 2
write                -       r1=7FFFFFFF  r2=1
result after         0       7FFFFFFF     80000000
overflow             0           0            1
carry                0           0            0
```

## Verification and resources

The register scoreboard checks reads before and after writes and compares all flags. Covers r0, signed extrema, disabled write, borrow, wrap, masked shifts and 2048 randomized instructions grouped in 64 checks. Simulation uses WIDTH 32. No propagation delays or exhaustive operand pairs are modeled. The xorshift32 seed is 0x20DEC026.

[CI run](https://github.com/charan14-ops/vlsi-lab/actions/runs/50583144634) passed 72 checks in each simulator. Default Yosys synthesis produced 4007 generic cells. These counts depend on the tool version. See the [report](../../docs/blocks/alu_rf.report.json) for the cell breakdown and versions.

Run `make lint`, `make sim`, `make synth` and `make wave` here. Open build/window.vcd in GTKWave. On Linux use `CROSS=1 make report` for both simulators.

## Common mistakes

- Writing r0 and expecting a stored value.
- Interpreting subtraction carry as borrow.
- Comparing signed values as unsigned.

[Lab and viva](../../labs/alu_rf.md)
