# Lab · CRC-16 and CRC-32

From ip-library run `make -C blocks/crc wave`. Load blocks/crc/build/window.vcd in GTKWave. Compare with the [timing contract](../blocks/crc/README.md).

Find the ninth accepted byte in the capture. Record both checksums before and after the idle cycle. Then find the cycle where clear and valid coincide. In a scratch copy change 0x30 to 0x31 in the digit generator. Predict which independent checks should fail before rerunning simulation.

## Viva and answers

- **What values confirm the original message?** The nine ASCII digits give 29B1 and CBF43926.
- **Why does the serial scoreboard still agree after the edit?** It receives the changed bytes too. The fixed expected values catch the change in message.
- **What does a stall do?** The register holds both values even when data changes.
- **What happens on simultaneous clear and valid?** The byte is discarded and the outputs return to FFFF and 00000000.

Submit an annotated capture, your predicted failure and the observed diagnostic. Restore the original in your scratch copy and confirm that `make sim` passes.
