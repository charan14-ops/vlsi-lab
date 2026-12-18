# IP library • engineering plan

Build in this subtree alongside the existing lab. This is a proposed contract. No hardware results are claimed here.

## Layout

```
ip-library/
  blocks/<id>/{rtl/,tb/,Makefile,synth.ys,README.md}
  docs/blocks/<id>.json
  docs/blocks/<id>.report.json
  waves/<id>.json
  tools/{vcd2json.py,report.py}
  physical/pwm_timer/config.json
  site/
  labs/
```

Each block README includes ports, parameter limits, ASCII timing, coverage gaps, common mistakes and generic Yosys resources. Keep transient VCD and build files out of Git. Keep commercial material separate from the public tree.

## Workstation

On Windows, follow [Microsoft's WSL guide](https://learn.microsoft.com/en-us/windows/wsl/install). In administrator PowerShell run `wsl --install -d Ubuntu`, restart as requested, open Ubuntu and create a Linux user. On Ubuntu or inside WSL use the following setup. VERIFY package availability on your distribution.

```sh
sudo apt update
sudo apt install -y git make python3 iverilog verilator yosys gtkwave
git clone --branch ip-library https://github.com/charan14-ops/vlsi-lab.git
cd vlsi-lab/ip-library
iverilog -V
verilator --version
yosys -V
gtkwave --version
```

Use a graphical Linux session or WSLg for GTKWave. Record tool versions in CI. Physical design has a separate environment. Before running it, check every install and flow command against the current OpenLane documentation and label it VERIFY.

## Interfaces and checks

Default clock clk, active-low rst_n, rising-edge transfers. Valid and ready must both be high to transfer. Hold valid and payload during stalls. Synchronize reset release in each clock domain. Widths below are defaults. Configurations are elaboration parameters unless marked runtime.

| ID | Inputs → outputs | Directed cases and seeded comparison |
|---|---|---|
| uart | See full contract below | Independent serial driver and decoder, loopback, parity modes, bad stop, false start, overflow, stalled reads, random bytes and phase |
| spi | Master start, tx[8], miso → busy, done, rx[8], sclk, cs_n, mosi. Slave sclk, cs_n, mosi, tx[8] → miso, miso_oe, rx[8], done | WIDTH=8, DIV=4 half period, MODE=0..3. Check first and last edges independently, random payloads and aborted selects. Oversampled slave requires ≥8 system clocks per SCLK |
| i2c | start, addr[7], read, wdata[8], scl_i, sda_i → scl_low, sda_low, rdata[8], busy, done, nack | DIV clocks per quarter period. Single controller, single byte, ACK, NACK, final read NACK, stretching and random device response. No arbitration |
| async_fifo | wclk, wrst_n, push, din[8], rclk, rrst_n, pop → full, dout[8], empty | WIDTH=8, DEPTH=16 power of two. Queue scoreboard, simultaneous edges, wrap, rejected requests and random clock ratios. Registered data on accepted pop |
| pwm_timer | enable, period[16], duty[16] → pwm, tick | WIDTH=16. Period zero disables, saturate duty at period, latch changes at rollover. Count high cycles and ticks across random settings |
| crc | clear, valid, data[8] → crc_out[WIDTH] | WIDTH=16 CCITT-FALSE or 32 ISO-HDLC. Check ASCII 123456789 against 29B1 or CBF43926, clear priority, bubbles and random streams against a bit reference |
| debounce | raw → synchronized level, clean, rise | STABLE=8 consecutive samples after two flops. Check threshold ±1, bounce bursts, held button and random toggles |
| alu_rf | ra[4], rb[4], wa[4], wd[32], we, op[3] → a[32], b[32], result[32], zero, carry, overflow, negative | WIDTH=32, 16 registers, asynchronous reads, synchronous writes, r0 fixed zero. Add, subtract, AND, OR, XOR, logical shifts, signed less than. Random reference register array and signed limits |
| soc | psel, penable, pwrite, paddr[8], pwdata[32], rx, gpio_i[8] → prdata[32], pready, pslverr, tx, gpio_o[8], irq | Setup then access. Write GPIO, program timer, send 0x41, read loopback, check IRQ, invalid offsets, random back-to-back accesses |

SoC byte offsets are 0x00 UART data, 0x04 status (bit 0 TX ready, bit 1 RX valid), 0x10 GPIO output, 0x14 input, 0x20 period, 0x24 duty, 0x28 enable, 0x2C pending timer IRQ (write one to clear). Complete on first access cycle. Invalid accesses and unavailable UART transfers return an error without side effects.

For the asynchronous FIFO synchronize registered Gray pointers through two destination flops, compute flags locally and constrain physical skew. Reset both domains together. Simulation cannot establish metastability reliability. Review crossings, reset recovery and physical constraints separately.

## Acceptance

Run from each block directory once implemented. Use synthesizable Verilog or the shared SystemVerilog subset. Lint RTL tops individually with verilator --lint-only -Wall. Run Icarus with -g2012, timeouts, reproducible seeds and nonzero exit on failure. Cross-check with Verilator simulation. Synthesize each top with Yosys hierarchy checks, synth, check -assert and stat -json.

- `make lint`, `make sim`, `make synth` run independent stages.
- `make wave` dumps only a selected window. Convert with standard-library Python and compare transitions to GTKWave.
- `make report` runs fresh checks. Parse one [PASS] or [FAIL] line per named check plus SUMMARY pass=N fail=M. Reject missing or inconsistent totals, zero checks, timeouts and tool errors. Never reuse stale proof.

## UART example

At idle TX is high. Capture 0x41 on a valid/ready edge. With no parity the wire reads as follows, each column lasting round(CLK_HZ / BAUD) clocks.

```
field idle start d0 d1 d2 d3 d4 d5 d6 d7 stop
tx      1    0    1  0  0  0  0  0  1  0   1
```

Insert optional parity before stop. Synchronize RX, validate start at half a bit, then sample every bit interval. Discard incoming bytes when full and pulse overrun.

### docs/blocks/uart.json

IDs match directory names. Width is a positive integer at default settings. Difficulty is beginner, intermediate or advanced. Supply three to five key ideas.

```json
{
  "id": "uart",
  "title": "UART",
  "summary": "Exchange bytes over two serial lines.",
  "difficulty": "intermediate",
  "problem": "A processor moves bytes while a serial link carries one bit at a time. Two queues absorb short bursts when the two sides run at different speeds.",
  "ports": [
    {
      "name": "clk",
      "direction": "input",
      "width": 1,
      "description": "System clock"
    },
    {
      "name": "rst_n",
      "direction": "input",
      "width": 1,
      "description": "Active low reset"
    },
    {
      "name": "tx_data",
      "direction": "input",
      "width": 8,
      "description": "Byte to enqueue"
    },
    {
      "name": "tx_valid",
      "direction": "input",
      "width": 1,
      "description": "Producer has data"
    },
    {
      "name": "tx_ready",
      "direction": "output",
      "width": 1,
      "description": "TX queue has space"
    },
    {
      "name": "tx",
      "direction": "output",
      "width": 1,
      "description": "Idle high serial output"
    },
    {
      "name": "rx",
      "direction": "input",
      "width": 1,
      "description": "Asynchronous serial input"
    },
    {
      "name": "rx_data",
      "direction": "output",
      "width": 8,
      "description": "Oldest received byte"
    },
    {
      "name": "rx_valid",
      "direction": "output",
      "width": 1,
      "description": "RX queue has data"
    },
    {
      "name": "rx_ready",
      "direction": "input",
      "width": 1,
      "description": "Consumer accepts byte"
    },
    {
      "name": "parity_error",
      "direction": "output",
      "width": 1,
      "description": "Parity mismatch on head byte"
    },
    {
      "name": "frame_error",
      "direction": "output",
      "width": 1,
      "description": "Invalid stop bit on head byte"
    },
    {
      "name": "overrun",
      "direction": "output",
      "width": 1,
      "description": "One cycle pulse on dropped byte"
    }
  ],
  "parameters": [
    {
      "name": "CLK_HZ",
      "default": 50000000,
      "meaning": "Input clock in Hz"
    },
    {
      "name": "BAUD",
      "default": 115200,
      "meaning": "Bits per second, at least 16 clocks per bit"
    },
    {
      "name": "PARITY",
      "default": 0,
      "meaning": "0 none, 1 even, 2 odd"
    },
    {
      "name": "DEPTH",
      "default": 16,
      "meaning": "Entries per queue, power of two >= 2"
    }
  ],
  "keyIdeas": [
    "Sample near bit centers",
    "Send bit zero first",
    "Hold the head byte stable while stalled",
    "Store flags alongside each byte"
  ],
  "commonMistakes": [
    "Sampling the raw RX pin",
    "Dropping valid before ready",
    "Ignoring divisor rounding"
  ],
  "related": [
    "async_fifo",
    "soc"
  ]
}
```

### waves/uart.json

Illustrative fixture only. At 100 MHz and 5 Mbaud this cropped frame has 200 ns per bit. Time starts at zero with each signal's initial value. Subsequent ticks increase strictly. Values are fixed-width strings over 0, 1, x and z.

```json
{"timescale":"1ns","signals":[
  {"name":"tx","width":1,"changes":[[0,"1"],[100,"0"],[300,"1"],[500,"0"],[1500,"1"],[1700,"0"],[1900,"1"]]},
  {"name":"tx_data","width":8,"changes":[[0,"01000001"]]},
  {"name":"tx_valid","width":1,"changes":[[0,"1"],[10,"0"]]}
]}
```

### docs/blocks/uart.report.json

Fictional parser fixture only. Never publish fixtures as results. Production reports require the tested source revision and real tool versions. Status is pass, fail or not_run. Missing measurements use null. Optional openlane object holds area in µm², setup and hold slack in ns, DRC count, LVS status and layout path.

```json
{"id":"uart","fixture":true,"revision":null,"tests":[{"name":"send A","status":"pass"},{"name":"bad stop","status":"fail"}],"summary":{"pass":1,"fail":1},"lint":"pass","yosys":{"status":"pass","cells":123,"byType":{"DFF":100,"MUX":23}},"openlane":null}
```

## Milestone order

1. Shared build, report parser, VCD conversion and regression checks.
2. UART, SPI, I2C and asynchronous FIFO.
3. PWM/timer, CRC, debounce and ALU with register file.
4. SoC integration and full regression.
5. PWM/timer SKY130 run with clock constraints, final GDS, timing corners, area, DRC, LVS and layout review. Record failures as failures.
6. Ten labs (one per block plus physical design), viva answers per block, interview practice and a two-day workshop. Website work follows the separate design review.
