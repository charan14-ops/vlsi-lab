# VLSI Lab

[Open the digital design lab](https://charan14-ops.github.io/vlsi-lab/)

Explore seven gates with live inputs and truth tables. Practice binary arithmetic, multiplexing, clocked storage and parity with eight quizzes. The four calculators assume positive inputs and ideal components. Lesson completion stays in local browser storage and can be cleared with site data.

## Student dashboard and portfolio

[My progress](https://charan14-ops.github.io/vlsi-lab/#progress) resumes the next lesson. Choose **Save project** on any circuit to add it to the dashboard. Export a JSON backup before changing devices. Importing a backup merges saved projects and lesson results.

[Project portfolio](https://charan14-ops.github.io/vlsi-lab/#portfolio) includes selected designs, reference code, expected results and your own notes. Choose **Print or save PDF** and select a PDF destination in the print dialog. Notes and the optional display name are stored on this browser only. They are excluded from the progress backup. On a shared computer, clear those fields before leaving.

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

## Database preparation

The public site currently uses local storage. The optional PostgreSQL schema in [schema.sql](database/schema.sql) has no active connection to the browser. Its access policies restrict records to their owners. A separate allowlist permits aggregate reporting. The [database workflow](.github/workflows/database.yml) runs against a disposable PostgreSQL instance using test identities. Never run the permissions fixture against a real service.
