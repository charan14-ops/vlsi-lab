# Lab • Crossing clock domains

From ip-library run `make -C blocks/async_fifo wave`. Open blocks/async_fifo/build/window.vcd. Display wclk, rclk, push, pop, wb, wg, wg_meta, wg_sync, rb, rg, full, empty and dout.

1. Find the first accepted write. Count destination edges until empty falls. Mark the two synchronizers and the flag register.
2. Compare binary 15 → 16 with the corresponding five-bit Gray transition. Count changed bits.
3. Locate two rejected writes while full and the first read. Record the first eight returned words. Explain why full stays high briefly.
4. In a scratch copy reverse the starting clock half-periods and run the bench again. Compare transfer counts. A changed latency does not change the required order.

## Viva and answers

- **How many edges?** A clean first sample reaches the synchronizer output on the second destination edge and updates the registered flag on the third. Phase and metastability can add delay.
- **Why Gray code?** Binary 01111 → 10000 changes five bits. Gray 01000 → 11000 changes one. Physical skew still needs constraints.
- **What should the reader see?** Bytes 0 through 7 first. The full flag waits for the synchronized read pointer.
- **How deep should the queue be?** Bound the largest excess of accepted writes over possible reads during bursts and stalls, include reaction latency, then round up to a supported power of two. No finite queue can absorb an indefinitely faster producer without throttling.
