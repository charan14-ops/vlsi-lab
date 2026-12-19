# SPI master and slave

Use spi_master and spi_slave independently. The spi wrapper exposes both sets of pins without connecting them internally. For the loopback used in the bench, connect sclk, cs_n and mosi to the corresponding slave inputs and return slave_miso to miso. Drive the external pad only while miso_oe is high.

Pulse start once while idle. The master latches the word and ignores starts while busy. It clocks one MSB-first word and holds select for one more half-period before raising done for one clk cycle. The slave pulses slave_done at the last sampled bit. Deasserting select before that bit discards the partial word. Deselect between words. Reset asserts asynchronously and must release synchronously.

| MODE | Idle | Sample | Shift |
|---|---|---|---|
| 0 | Low | Rising | Falling |
| 1 | Low | Falling | Rising |
| 2 | High | Falling | Rising |
| 3 | High | Rising | Falling |

```text
Mode 0       select   rise  fall  rise  fall   ...   rise  fall  release
CS_n            0       0     0     0     0            0     0       1
MOSI           D7      D7    D6    D6    D5           D0    D0       -
sample                  ^           ^                  ^
```

SCLK is clk/(2 × DIV). Use at least four slave system clocks for each half-cycle, select setup, select hold and high gap. Hold slave_tx stable before select until the synchronized select is recognized. The slave observes the three pins through two-stage synchronizers. Check I/O delays, synchronizer placement and usable timing margin before using a real device.

### Verification

Both simulators passed 53 named checks. Each transaction exercises all four modes, compares both sampled wires against the original words, measures half-cycle lengths and checks the completion pulses. Includes early deselect, attempted restart while busy and 48 deterministic random pairs. The captured window shows mode 0. Default synthesis of the flattened pair used 322 generic Yosys cells. Local lint also exercised widths 2, 7, 8 and 16 in every mode. Non-default widths were linted only. Independent jitter and board-level timings were not simulated.

## Interfaces

| Signal | Direction | Default bits | Meaning |
|---|---|---:|---|
| clk | input | 1 | System clock for each endpoint |
| rst_n | input | 1 | Active-low reset |
| start | input | 1 | One-cycle master request when idle |
| tx_data | input | 8 | Master word, MSB first |
| miso | input | 1 | Master serial input |
| mosi | output | 1 | Master serial output |
| sclk | output | 1 | Master serial clock |
| cs_n | output | 1 | Active-low master select |
| busy | output | 1 | Transfer in progress |
| done | output | 1 | One-cycle master completion |
| rx_data | output | 8 | Completed master result |
| slave_cs_n | input | 1 | Slave select input |
| slave_sclk | input | 1 | External clock input |
| slave_mosi | input | 1 | External serial data input |
| slave_tx | input | 8 | Slave word for next selection |
| slave_miso | output | 1 | Slave serial response |
| miso_oe | output | 1 | MISO pad drive enable |
| slave_done | output | 1 | One-cycle slave completion |
| slave_rx | output | 8 | Last completed slave word |

- **WIDTH** defaults to 8. Bits per frame, at least 2.
- **DIV** defaults to 4. Master half-period in system clocks, at least 4.
- **MODE** defaults to 0. 0–3, high bit CPOL and low bit CPHA.

## Reproduce

Run `make lint`, `make sim`, `make wave`, `make synth` or `make report` from this directory. Use `CROSS=1 make report` on Linux to require both simulators. Open `build/window.vcd` in GTKWave.

## Common mistakes

- Leaving MISO driven when deselected.
- Sampling on the launch edge.
- Changing slave_tx during select synchronization.

[Lab](../../labs/spi.md) · [Measured results](../../docs/blocks/spi.report.json) · [CI run](https://github.com/charan14-ops/vlsi-lab/actions/runs/50497509077)
