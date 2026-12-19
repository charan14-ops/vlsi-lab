# VLSI Lab

[Open the digital design lab](https://charan14-ops.github.io/vlsi-lab/)

Explore seven gates with live inputs and truth tables. Practice binary arithmetic, multiplexing, clocked storage and parity with eight quizzes. The four calculators assume positive inputs and ideal components. Lesson completion stays in local browser storage and can be cleared with site data.

## Interactive experiments

- [Karnaugh map](https://charan14-ops.github.io/vlsi-lab/#kmap) cycles each cell through 0, 1 and X. X means either output is acceptable. Select a term to see its group. The three-input solver minimizes product terms first and total literals second. Other equally short solutions may exist. Download the design as Verilog.
- [8-bit adder](https://charan14-ops.github.io/vlsi-lab/#adder) adds two bytes with no carry-in. Compare 127 + 1 with 255 + 1. Choose bit 0 and follow the **In** row toward bit 7. Each column sends its carry to the next column. Select bit 7 to see why the two examples differ. The XOR of the carries into and out of the sign bit detects signed overflow. The first example overflows signed two’s complement and the second sets unsigned carry.

## Maintaining the page

After editing the inline script, run `node scripts/hash.mjs` to refresh the script hash in index.html. Run `node scripts/hash.mjs --check` and `node test.mjs` before publishing. Tests cover all 6,561 three-input maps and 65,536 byte pairs.

## Student dashboard and portfolio

[My progress](https://charan14-ops.github.io/vlsi-lab/#progress) resumes the next lesson. Choose **Save project** on any circuit to add it to the dashboard. Export a JSON backup before changing devices. Importing a backup merges saved projects and lesson results.

[Project portfolio](https://charan14-ops.github.io/vlsi-lab/#portfolio) includes selected designs, reference code, expected results and your own notes. Choose **Print or save PDF** and select a PDF destination in the print dialog. Notes and the optional display name are stored on this browser only. They are excluded from the progress backup. On a shared computer, clear those fields before leaving.

## Clocked logic

[Try the D flip-flop](https://charan14-ops.github.io/vlsi-lab/#timing). Set D high and raise the clock. Set D low while the clock stays high. Q holds 1 until the next rising edge. Lower and raise the clock to sample 0. This is a discrete teaching model with a known initial state and ideal edges.

## Interactive controls

Select a truth-table row to set the inputs, or use **Auto cycle** to visit each combination. The A and B keys toggle input signals. Open **Practice mode** for a five-question round with hints. The score stays in the current session.

Press **/** to search the catalog, use the up and down keys to choose a result, and press Enter to open it. In Verilog, select a gate example or edit the assignment and run it with Ctrl+Enter or Command+Enter.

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

## Supabase rollout

VLSI Lab has a dedicated Mumbai Supabase project. Its URL and browser publishable key are in projectConfig. The deployed database uses [owner-only progress policies](database/schema.sql) and private administrator membership. The [database workflow](.github/workflows/database.yml) verifies permissions against a disposable database. Never run the permissions fixture against a real service.

## Signing in

Open [Account and sync](https://charan14-ops.github.io/vlsi-lab/#account) and request a one-time email code. To resume after a reload, type the same address and select **I already have a code**. Enter the code only on the VLSI Lab account page. Authentication is handled by Supabase with Brevo SMTP. Reloading or closing the page clears the in-memory session.

Use **Merge progress** on a personal device to combine completed lessons and bookmarks in both directions. Removed bookmarks may return. Signing out leaves local data on the device. Names and portfolio drafts remain local.

## Operational checks

- Keep delivery credentials in Supabase only. The emailReady flag controls the website UI. It does not modify server-side authentication settings.
- Both signup and returning-user templates must include the numeric [email code](https://supabase.com/docs/guides/auth/auth-email-passwordless). Monitor delivery and rate limits before expanding access.
- The [browser test](tests/account.cjs) uses simulated provider responses. VERIFY production sign-in, sign-out and cross-device merge with real accounts separately.
- Provision the verified owner by Supabase user ID through the private administrator allowlist. Ordinary learners must never have access to aggregate reports.

## Ask AI

Choose the floating **Ask AI** button on the right of any lab. Ask one complete digital design question at a time. Try “When does XOR output 1?” or “What causes signed overflow?” Close with Escape or the × button. Clear removes the chat and stops the worker.

The browser runs [FLAN-T5-small](https://huggingface.co/Xenova/flan-t5-small) through [Transformers.js](https://huggingface.co/docs/transformers.js/en/index) in a dedicated worker. Allow about 120 MB for the initial download. The browser may cache model files. No API key or student login is needed. Serve index.html and tutor.mjs together over HTTPS or localhost. Opening the HTML file directly will not work for inference.

The model generates a short answer from a matching lab note and optional English Wikipedia excerpt. If a free response cannot be matched, a second pass restricts generation to complete sentences from the sources. The panel shows generated wording only when it occurs in a source. Otherwise it labels a source excerpt separately. Matching text can still be irrelevant or incomplete. Check the linked material before relying on an answer. This is a study tool for standalone questions, without conversation memory or general web browsing.

Questions stay in memory on this page. With **Search Wikipedia too** checked, Wikipedia receives search terms derived from your question, which may include the whole question. Avoid personal information. Excerpts link to their [Wikipedia contributors and licensing terms](https://en.wikipedia.org/wiki/Wikipedia:Copyrights). The model host and runtime CDN receive asset requests. Closing the panel cancels active generation. Reloading clears the chat.

Run `node tests/tutor.cjs` with Playwright and Chromium installed for isolated UI checks. Run `node tests/inference.cjs` to exercise the live model download. Include `[check model]` in the release commit message to run this network-dependent check in Actions.
