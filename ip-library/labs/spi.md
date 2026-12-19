# Lab • SPI edge selection

Run `make -C blocks/spi wave` inside ip-library. Open build/window.vcd from the SPI directory, or open SPI → Signals on the website.

1. Find the first falling edge of cs_n and read the idle value of sclk.
2. Pin the first rising edge of sclk. Read mosi and miso. Step across each rising edge and write down the two bytes.
3. Compare the last sampling edge with done and slave_done.
4. In a scratch copy, change the dump scope from modes[0] to modes[3], rebuild and repeat.

## Viva and answers

- **What bytes crossed?** MOSI sent 10100101 and MISO sent 00111100. In hexadecimal these are A5 and 3C.
- **Why are modes 0 and 3 different if both sample rising edges?** Mode 0 idles low and preloads the first bit. Mode 3 idles high and launches the first bit on a falling edge.
- **Why can done arrive later?** The slave reports its synchronized final sample. The master also finishes the clock cycle and select hold interval.
- **Why gate MISO?** A deselected slave must release the shared wire so another device can use it.
