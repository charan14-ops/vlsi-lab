# VLSI Lab

[Open the digital design lab](https://charan14-ops.github.io/vlsi-lab/)

Explore seven gates with live inputs and truth tables. Practice binary arithmetic, multiplexing, clocked storage and parity with eight quizzes. The four calculators assume positive inputs and ideal components. Lesson completion stays in local browser storage and can be cleared with site data.

## Student dashboard and portfolio

[My progress](https://charan14-ops.github.io/vlsi-lab/#progress) resumes the next lesson. Choose **Save project** on any circuit to add it to the dashboard. Export a JSON backup before changing devices. Importing a backup merges saved projects and lesson results.

[Project portfolio](https://charan14-ops.github.io/vlsi-lab/#portfolio) includes selected designs, reference code, expected results and your own notes. Choose **Print or save PDF** and select a PDF destination in the print dialog. Notes and the optional display name are stored on this browser only. They are excluded from the progress backup. On a shared computer, clear those fields before leaving.

## Clocked logic

[Try the D flip-flop](https://charan14-ops.github.io/vlsi-lab/#timing). Set D high and raise the clock. Set D low while the clock stays high. Q holds 1 until the next rising edge. Lower and raise the clock to sample 0. This is a discrete teaching model with a known initial state and ideal edges.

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

Run `node test.mjs` to check the gates, timing transitions, parser, calculators, circuit models and data validation. The [verification workflow](.github/workflows/verify.yml) runs these checks and simulates all six downloadable modules with Icarus. Its production job tests the public Pages URL at four viewport widths. Pages publishes independently, so check the deployment revision before interpreting production results.

## Database preparation

The public site currently uses local storage. The optional PostgreSQL schema in [schema.sql](database/schema.sql) has no active connection to the browser. Its access policies restrict records to their owners. A separate allowlist permits aggregate reporting. The [database workflow](.github/workflows/database.yml) runs against a disposable PostgreSQL instance using test identities. Never run the permissions fixture against a real service.

## Optional account rollout

Account UI is disabled while `cloud` in index.html is null. Guest mode has no remote account dependency. The [account browser test](tests/account.cjs) intercepts network requests and uses synthetic data. It cannot establish that a deployed identity provider, email delivery or live policies work.

1. Use a dedicated Supabase project. Apply database/schema.sql once and review the resulting permissions. Follow the [row security documentation](https://supabase.com/docs/guides/database/postgres/row-level-security).
2. Configure the email template for numeric codes following [Supabase email OTP guidance](https://supabase.com/docs/guides/auth/auth-email-passwordless). VERIFY delivery to authorized test recipients, sender configuration and rate limits before enabling public registration.
3. In an isolated preview set `cloud` to an object with the project HTTPS URL in `url` and the browser publishable key in `key`. Never embed a secret key, service role key or administrator credential. The browser uses the pinned SDK only when opening the account screen.
4. VERIFY with two independent accounts that merge is explicit, preserves existing data and never returns another account's rows. The merge adds missing lessons and bookmarks in both directions. It does not propagate deletions. Reload clears the in-memory session. Browser progress, portfolio drafts and notes remain local after sign-out.
5. Provision an administrator through the private database allowlist using the verified owner's user ID. VERIFY the owner sees only aggregate reporting and an ordinary learner cannot request it. Enable accounts in production only after these checks succeed.
