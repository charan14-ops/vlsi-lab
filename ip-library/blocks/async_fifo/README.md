# Asynchronous FIFO

Push on wclk when push is high and full is low. Pop on rclk when pop is high and empty is low. Rejected operations leave pointers unchanged. dout updates after an accepted edge and otherwise holds its previous value.

The local binary counter addresses the array. The extra bit records wrap. Register the Gray code before crossing domains. Matching next-read and synchronized write pointers indicate empty. Inverting the two highest synchronized read Gray bits gives the full comparison target.

```text
Example after a write, assuming setup before R1
wclk            W1
push             1
rclk                   R1   R2   R3   R4
write Gray at meta      1    1    1    1
write Gray at sync      0    1    1    1
empty after edge        1    1    0    1
pop at edge             0    0    0    1
dout after edge         -    -    -    A
```

Assert both resets together, hold requests low, then release each reset synchronously to its local clock before traffic resumes. Reset discards queued words. Memory contents are not reset. Use a dual-port implementation that supports independent clocks.

### CDC integration

Preserve both synchronizer stages, keep the first stage free of other loads, and place them close together. Apply source-to-first-stage Gray bus max delay and skew constraints in both directions within the faster clock period. Check exceptions and actual routing. Synchronization can delay flag release, so full and empty can both appear asserted to different domains. Do not use synchronized flags to derive an exact global occupancy.

### Coverage

Thirteen checks cover fill, rejected access, delayed release, drain, six concurrent phases, repeated wrap and coordinated flush. Two deterministic generators drive traffic at several clock ratios. A scoreboard compares accepted words, retained output and one-bit source-pointer changes. The bench exercises the default geometry. It cannot verify metastability, arbitrary phases, independent reset recovery or a technology-specific dual-port macro.

Linux CI mapped the default array and logic to 397 generic cells, including 128 memory flip-flops. A memory macro can change this significantly.

## Ports and parameters

| Port | Direction | Default bits | Meaning |
|---|---|---:|---|
| wclk | input | 1 | Write clock |
| wrst_n | input | 1 | Active-low write reset |
| push | input | 1 | Write request |
| din | input | 8 | Input word |
| full | output | 1 | Write side cannot accept a word |
| rclk | input | 1 | Read clock |
| rrst_n | input | 1 | Active-low read reset |
| pop | input | 1 | Read request |
| dout | output | 8 | Last accepted read, registered |
| empty | output | 1 | Read side cannot supply a word |

- **WIDTH** defaults to 8. Bits per word, positive integer.
- **DEPTH** defaults to 16. Number of words, a power of two of at least two.

## Reproduce

Run `make lint`, `make sim`, `make wave`, `make synth` or `make report` here. Use `CROSS=1 make report` on Linux to require both simulators. Open `build/window.vcd` in GTKWave.

## Common mistakes

- Synchronizing a binary pointer bit by bit.
- Resetting only one side.
- Treating the flags as instantaneous shared state.
- Ignoring routing skew on Gray buses.

[Lab exercise](../../labs/async_fifo.md) · [Measured report](../../docs/blocks/async_fifo.report.json)
