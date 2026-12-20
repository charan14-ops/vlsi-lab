# Tiny SoC · UART, GPIO and timer

A single bus master can send a byte, update output pins and acknowledge a timer interrupt using the same two-phase transaction. This peripheral subsystem leaves the processor and bus master external. The serial and timer instances use the same source files as the standalone blocks. The UART has 16 entries per queue, eight data bits, no parity and one stop bit. All logic uses clk. Assert reset asynchronously and release synchronously. Synchronize external GPIO inputs before this wrapper.

| Port | Direction | Bits | Meaning |
|---|---|---:|---|
| clk | input | 1 | System clock |
| rst_n | input | 1 | Active-low asynchronous reset |
| psel | input | 1 | Select the peripheral bus |
| penable | input | 1 | Access phase |
| pwrite | input | 1 | Write when high, read when low |
| paddr | input | 8 | Byte offset |
| pwdata | input | 32 | Write payload |
| rx | input | 1 | UART serial input |
| gpio_i | input | 8 | Synchronous GPIO input |
| prdata | output | 32 | Read payload |
| pready | output | 1 | Complete this access |
| pslverr | output | 1 | Access rejected |
| tx | output | 1 | UART serial output |
| gpio_o | output | 8 | Registered GPIO output |
| pwm | output | 1 | Timer waveform |
| irq | output | 1 | Sticky timer interrupt |

CLK_HZ defaults to 50000000 and BAUD to 115200. Choose at least 16 clocks per bit.

## Bus contract

A setup edge arms exactly one access. Hold PSEL high, raise PENABLE in the next cycle and sample PREADY, PSLVERR and read data at its ending edge. Return to setup for a back-to-back request or deassert select. The wrapper has no wait states or byte strobes. Setup does not latch payloads. Changing them before completion violates the master contract.

```text
phase        setup    access    setup    access
psel            1         1        1         1
penable         0         1        0         1
pwrite          1         1        1         1
paddr          00        00       10        10
pwdata         41        41       A5        A5
pready          0         1        0         1
commit          -     TX 41        -   GPIO A5
```

| Offset | Access | Low bits |
|---|---|---|
| 00 | R/W | Read consumes one RX byte. Write enqueues one TX byte |
| 04 | R | 0 TX ready, 1 RX valid, 2 parity error, 3 frame error, 4 overrun pulse |
| 10 | R/W | GPIO output bits 7..0 |
| 14 | R | GPIO input bits 7..0 |
| 20 | R/W | Period bits 15..0 |
| 24 | R/W | High cycles bits 15..0 |
| 28 | R/W | Timer enable bit 0 |
| 2C | R/W1C | Pending interrupt bit 0 |

Other addresses, writes to read-only registers, reads with empty RX and writes with full TX return an error without a bus side effect. Upper write bits are ignored. Only sample PRDATA on successful reads. UART flags describe the RX head except overrun, which lasts one clock. The timer samples new settings on start or rollover. A registered tick sets irq at the next edge and wins over a simultaneous clear. Reset clears outputs and queues and idles TX high.

## Verification

From this directory run `make lint`, `make sim`, `make wave`, `make synth` or `CROSS=1 make report` on Linux. Open build/window.vcd in GTKWave. The selected window starts with sending 0x41 and exercises GPIO and an empty receive error. The longer simulation uses 100 MHz and 5 Mbaud loopback, checks PWM and IRQ clearing, rejects read-only and invalid accesses, runs 256 seeded back-to-back GPIO/error requests (xorshift32 seed 0x20DEC026), fills TX and resets mid-frame. It omits physical timing, asynchronous GPIO conditioning, exhaustive IRQ collisions and protocol violations by the master.

[Both simulators](https://github.com/charan14-ops/vlsi-lab/actions/runs/50585277611) passed 42 named checks each. [Yosys report](../../docs/blocks/soc.report.json) counted 1,583 generic cells for the default flattened subsystem. This count is independent of the PWM-only physical run.

## Common mistakes

- Repeating a FIFO write in both phases.
- Reading an empty receiver without checking the error.
- Assuming disabling the timer clears its interrupt.

[System lab](../../labs/soc.md)
