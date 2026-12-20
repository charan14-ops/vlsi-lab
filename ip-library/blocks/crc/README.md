# CRC-16 and CRC-32

A receiver can recompute a compact check value over the same ordered bytes. The width selects a complete CRC profile, including bit order and final inversion. Reset asserts asynchronously. Synchronize reset release to clk.

## Interface

**WIDTH** defaults to 16. 16 for CCITT-FALSE or 32 for ISO-HDLC.

| Port | Direction | Default bits | Function |
|---|---|---:|---|
| clk | input | 1 | Rising-edge clock |
| rst_n | input | 1 | Active-low asynchronous reset |
| clear | input | 1 | Restart before the next byte |
| valid | input | 1 | Accept data unless clear is high |
| data | input | 8 | Byte to fold |
| crc_out | output | 16 | Current finalized remainder |

## Timing and operation

One byte per rising edge. Clear takes priority over valid. Both profiles start with all ones. CCITT-FALSE uses polynomial 0x1021 with no reflection or final XOR. ISO-HDLC uses the reflected polynomial 0xEDB88320 and inverts the final remainder. The result is visible after the accepting edge. Read it before clearing.

```text
edge          1    2    3       4..10      11      12
clear         0    0    0       0          0       1
valid         1    1    0       1          0       1
data         '1'  '2'   -      '3'..'9'    -       -
crc16        C782 3DBA hold     ...29B1    29B1    FFFF
```

The diagram inserts a pause after byte two. The recorded trace puts its pause after byte nine.

## Verification and resources

Both widths run together. A serial reference compares each state across 32 streams of 40 randomized valid/data cycles. Fixed checks cover the empty message, ASCII 123456789, a stall and simultaneous valid and clear. Other polynomials and packet framing are outside scope. The xorshift32 seed is 0x20DEC026.

[CI run](https://github.com/charan14-ops/vlsi-lab/actions/runs/50583144634) passed 37 checks in each simulator. Default Yosys synthesis produced 57 generic cells. These counts depend on the tool version. See the [report](../../docs/blocks/crc.report.json) for the cell breakdown and versions.

Run `make lint`, `make sim`, `make synth` and `make wave` here. Open build/window.vcd in GTKWave. On Linux use `CROSS=1 make report` for both simulators.

## Common mistakes

- Including a newline after the check string.
- Inverting the internal state after every byte.
- Sending a byte on the clear edge.

[Lab and viva](../../labs/crc.md)
