# Lab • I²C acknowledgments and stretching

Run `make -C blocks/i2c wave` inside ip-library. Open the I²C build/window.vcd or use I²C → Signals.

1. Find SDA falling while SCL is high. Read SDA at the next nine rising SCL edges.
2. Separate the address, direction and ACK. Decode the next byte in hex.
3. Compare sda_low and sda_i on each ACK. Which device controls SDA?
4. Find the stretch and NACK cases in build/sim.log. In a scratch copy move the dump window to the stretched read. Measure SCL low time at bit four.

## Viva and answers

- **Why is the first byte A0?** The seven-bit address 50 hex shifts left by one and the write bit is zero. The second byte is A5.
- **What does an ACK look like?** The controller releases SDA and the target holds it low during the ninth clock.
- **Why observe SCL after releasing it?** The target may still be pulling it low. Sampling immediately would read data too soon.
- **Is a NACK always a fault?** No. The master signals the end of a one-byte read by leaving SDA high on its ninth clock.
