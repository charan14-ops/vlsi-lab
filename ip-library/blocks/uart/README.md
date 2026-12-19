# Full-duplex UART

At each rising edge, transfer one byte when valid and ready are both high. Hold TX data and valid until accepted. The separate TX and RX queues each store 16 bytes by default. One extra byte can be active in the TX shifter. The RX head, including errors, is stable while stalled. A simultaneous dequeue makes space for an arriving byte. Otherwise a full RX queue drops the newest byte and pulses overrun for one clock.

```text
0x41, 8 data bits, even parity, one stop
field   idle start d0 d1 d2 d3 d4 d5 d6 d7 parity stop
tx         1     0  1  0  0  0  0  0  1  0      0    1
```

Choose parameters at elaboration. Use positive frequencies with CLK_HZ at least 16 times BAUD. The divisor is the nearest integer to CLK_HZ/BAUD. One bit lasts that many clocks. At 50 MHz and 115200 baud, the divisor is 434. Leave a one-clock idle gap between queued frames. Assert reset asynchronously and release it synchronously. RX passes through two synchronizer stages, checks the start at half a bit, then samples once per bit. After a bad stop, the receiver waits for idle high.

### Coverage

The accelerated bench checks 16 and 20 clocks per bit. It includes an independent decoder for 0x41, loopback, an external serial source, parity modes, parity corruption, short start rejection, framing error recovery, stalled error flags, overflow, wrap and 32 seeded random bytes with varying phase. Other queue depths, oscillator drift, jitter, analog thresholds and sustained break duration remain unverified. Check the baud error budget before connecting real hardware.

Linux CI mapped the default design to 1,014 generic cells. The Yosys report measures the default 50 MHz configuration with parity disabled. The accelerated simulation settings do not change the synthesis parameters.

## Ports and parameters

| Port | Direction | Default bits | Meaning |
|---|---|---:|---|
| clk | input | 1 | System clock |
| rst_n | input | 1 | Active low reset |
| tx_data | input | 8 | Byte to enqueue |
| tx_valid | input | 1 | Producer has data |
| tx_ready | output | 1 | TX queue has space |
| tx | output | 1 | Idle high serial output |
| rx | input | 1 | Asynchronous serial input |
| rx_data | output | 8 | Oldest received byte |
| rx_valid | output | 1 | RX queue has data |
| rx_ready | input | 1 | Consumer accepts byte |
| parity_error | output | 1 | Parity mismatch on head byte |
| frame_error | output | 1 | Invalid stop bit on head byte |
| overrun | output | 1 | One cycle pulse on dropped byte |

- **CLK_HZ** defaults to 50000000. Input clock in Hz.
- **BAUD** defaults to 115200. Bits per second, at least 16 clocks per bit.
- **PARITY** defaults to 0. 0 none, 1 even, 2 odd.
- **DEPTH** defaults to 16. Entries per queue, power of two >= 2.

## Reproduce

Run `make lint`, `make sim`, `make wave`, `make synth` or `make report` here. Use `CROSS=1 make report` on Linux to require both simulators. Open `build/window.vcd` in GTKWave.

## Common mistakes

- Sampling the raw RX pin.
- Dropping valid before ready.
- Ignoring divisor rounding.

[Lab exercise](../../labs/uart.md) · [Measured report](../../docs/blocks/uart.report.json)
