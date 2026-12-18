# VLSI Lab

[Open the digital design lab](https://charan14-ops.github.io/vlsi-lab/)

Explore seven gates with live inputs and truth tables. Practice binary arithmetic, multiplexing, clocked storage and parity with eight quizzes. The four calculators assume positive inputs and ideal components. Lesson completion stays in local browser storage and can be cleared with site data.

## Try a design

Open [Projects](https://charan14-ops.github.io/vlsi-lab/#projects) and download the full adder module and its testbench into the same folder. With Icarus Verilog installed, run these commands there.

```sh
iverilog -g2012 -s tb -o full_adder.vvp full_adder.v full_adder_tb.sv
vvp full_adder.vvp
```

The testbench compares all eight input combinations with the expected sum and carry. Look for `PASS full_adder`. Each project includes its own commands and expected outputs.

The browser playground evaluates one assignment to y using bits a and b, constants 0 and 1, parentheses and the bitwise operators ~, &, ^ and |. Use Icarus for complete modules and testbenches. These examples demonstrate functional logic only. They do not model timing or verify physical hardware.

## Development

Open index.html directly or run `python -m http.server 8000 --bind 127.0.0.1` and visit http://127.0.0.1:8000/. No build step is required.

Run `node test.mjs` to check the gates, parser and calculators. The [verification workflow](.github/workflows/verify.yml) runs these checks and simulates all six downloadable modules with Icarus. Its production job tests the public Pages URL at four viewport widths. Pages publishes independently, so check the deployment revision before interpreting production results.
