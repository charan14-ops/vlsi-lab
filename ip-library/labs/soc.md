# Lab · One bus, three peripherals

1. Run `make -C blocks/soc wave` in ip-library. Open blocks/soc/build/window.vcd in GTKWave. Find the first setup and access, then read PADDR and PWDATA on the accepting rising edge.
2. Compare the following GPIO transaction with the [register map](../blocks/soc/README.md). Identify when gpio_o changes. Locate the failed read while the serial byte is still in flight.
3. Run `make -C blocks/soc sim` and inspect build/sim.log. Find the interrupt check and the later successful loopback. In a scratch checkout move the dump cutoff after the loopback check to inspect the full exchange.
4. Predict the effect of replacing the clear write with zero, simulate the edit and explain the failure. Restore the original and confirm the pass.

## Viva and answers

- **Why keep PSEL asserted?** Consecutive requests can share selection. PENABLE still drops for each new setup.
- **Which edge queues 0x41?** The rising edge ending a selected, ready, error-free write access at offset 00.
- **Why does the first read fail?** The UART has not received a full frame yet. No byte is consumed.
- **Why can IRQ remain high after disable?** A pending tick stays recorded until a write of one to 2C or reset.
- **What does 0x03 at offset 04 mean?** TX has space and RX has a byte with no reported errors.
