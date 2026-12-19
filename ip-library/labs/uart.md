# Lab • Decode a UART byte

Run `make -C blocks/uart wave` from ip-library. In GTKWave open blocks/uart/build/window.vcd and add clk, tx, rx_sync, tx_valid, tx_ready, rx_valid and rx_data.

1. Find the low start edge. Measure the width of the first bit. Sample the data at 1.5, 2.5, …, 8.5 bit times after that edge.
2. Decode the eight samples least-significant bit first. Compare the result with rx_data when rx_valid is high.
3. Open build/sim.log. Find the parity corruption, invalid stop, overflow and stalled-read checks. Explain the different flags.
4. Compute the default divisor for a 50 MHz clock. Compare it to the accelerated bench.

## Viva and answers

- **What was sent?** The samples 1,0,0,0,0,0,1,0 give 0x41. One bit in this capture is 160 ns, or 16 cycles at 10 ns per cycle.
- **What does parity detect?** An odd number of bit inversions in the protected data and parity bits. An even number can escape detection.
- **What is a framing error?** The receiver saw low at the stop-bit sampling point. An overrun instead means a completed byte could not be queued.
- **Why 434?** Rounding 50,000,000 divided by 115,200 gives 434 clocks per bit. The resulting bit rate is about 115,207 bits/s.
