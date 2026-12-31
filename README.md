# VLSI Lab

[Open the digital design lab](https://saicharan-sangeetha.github.io/vlsi-lab/)

Use **Focus** in any learning page header to hide the animated artwork. Your preference stays in this browser. The site also respects reduced motion settings.

In the simulator, open **Signals** and toggle A or B to compare the last 12 input and output states. Each step represents a state change. The graph does not measure propagation delay. Switching gates starts a fresh trace.

Filter lessons by completion and projects by saved status. On the calculators page, drag the first input slider for quick experiments or type exact values into the number fields. **Reset values** restores the example for that calculator.

- [FIFO buffer](https://saicharan-sangeetha.github.io/vlsi-lab/#fifo) models four byte slots with one operation per clock edge. Fill it, read once, then write again to watch the pointer wrap. The write guard project implements the admission logic.
- [PWM waveform](https://saicharan-sangeetha.github.io/vlsi-lab/#pwm) uses a 1 MHz counter. Compare the high time and repetition frequency at 25% and 75% duty. The LED is an illustration of average drive.
- The DMA bus arbiter and serial parity receiver are simplified combinational building blocks. Try simultaneous requests and two flipped bits in the walkthroughs.

## Explore and practice

Use **Browse labs** beside Practice mode to jump to the activity list. The next-step panel follows the goal and review priorities on My progress. The return link on an activity restores the last selected category during this visit. Choosing Simulator in the header starts with all activities.

Use the category buttons under **Explore the lab** to narrow the homepage to arithmetic, processor, interface or introductory work. Choose **All** to restore every activity.

Open **Ask AI** on a simulator. In a new conversation, **Show a local hint** reveals a worked hint without a network request. **Quiz me on this topic** prepares an editable question for the signed-in tutor. Nothing is submitted until you send it. Suggestions preserve existing drafts and do not include your code, scores, input values or profile. When moving to another simulator with a conversation already open, choose **New chat** to see the new topic. Lab notes also cover clocked projects.

## Release readiness · 23 December 2026

The local browser checks covered simulator navigation and learning paths at 320, 390, 768, 1024 and 1366 pixels. The tutor suite exercised local hints, draft preservation and simulated service responses at 320, 390 and 1280 pixels. The account suite used simulated learner and administrator responses. Before distributing a release, confirm that both jobs for its revision passed in [Actions](https://github.com/saicharan-sangeetha/vlsi-lab/actions), then open the published homepage in a fresh browser.

For a quick smoke test, choose Processors, open Elastic pipeline and select Ask AI. Open the local hint, then draft a practice question. Close the tutor and reopen it to confirm that the draft remains. Return to Simulator and choose All to restore all 20 homepage activities.

Remaining manual checks include a real student's sign-in and provider-backed tutoring with permission, screen-reader testing on a physical phone and board-specific verification before using any RTL on hardware. Assessment certificates are local practice records. Provider availability and email delivery are outside the automated checks.

## Personal learning paths

Choose Foundations, Processor design, Interfaces, Embedded control, Reliability or SoC design on [My progress](https://saicharan-sangeetha.github.io/vlsi-lab/#progress). The dashboard combines passed lesson quizzes with self-reported practice. The next recommendation prioritizes unfinished labs linked to missed questions on the latest completed attempt, then follows the selected path in order. Starting another assessment replaces the previous review.

Ask for a hint opens the tutor with a suggested question. It preserves an existing draft and waits for you to send it. Use Remaining only to hide completed steps. Practice checks are shared by overlapping paths. Goal and practice selections are stored separately by signed-in profile or guest in this browser. They are outside cloud sync and JSON backups. Lesson and bookmark totals still use the browser-wide learning data. Guest selections are shared on this device.

## Assessments and certificates

After submission, expand any missed task and choose **Try a similar problem**. Check your prediction for a worked solution, then choose **Another example** to practice again. These exercises reset when you leave the review. Only a new graded assessment can change your score or earn a certificate.

Open [Design assessment](https://saicharan-sangeetha.github.io/vlsi-lab/#assessment) for ten tasks spanning arithmetic, digital timing, communication and processor execution. Each is worth one point. Submit all ten to see worked answers. Eight correct answers earn a self-assessed practice certificate. Retry with new values to improve the best passing score. The certificate date is the first time that best score was reached.

Attempts and best scores are browser-local and separate for each signed-in profile and the shared guest profile. They are outside progress sync and backup. Clearing browser storage removes them. Enter a name at print time and use Print or Save as PDF. The app does not retain this name. This is a local practice record with no external identity check, accreditation or tamper resistance.

## Clocked RTL projects

- [Windowed watchdog](https://saicharan-sangeetha.github.io/vlsi-lab/#watchdog) accepts heartbeats on rising edges 2 through 4 after reset or service. A first-edge beat faults early. Missing the fourth edge faults late. Reset clears both. The monitor requires a running clock.
- [Digital input filter](https://saicharan-sangeetha.github.io/vlsi-lab/#filter) changes output only after three consecutive synchronized samples disagree with the current output. It models a digital filter after synchronization.

Select a trace, edit any of its 12 samples and step through the result. Edits recompute from reset. The timeline previews future edges. Each self-checking bench tests all 4,096 input sequences. These are educational designs without physical timing or safety qualification.

[Processor studio](https://saicharan-sangeetha.github.io/vlsi-lab/#cpu) is a custom teaching architecture with a 16-word ROM, four byte registers and three rising edges per instruction. Start with the calibration, LED mask and countdown examples. Clock advances one phase. Back reverses one phase. Run stops at HALT or 4,096 clocks. Editing a byte or program requires Load changes. Download program.hex before switching examples to keep your work.

Save lab_cpu.v and lab_cpu_tb.sv beside program.hex. Compile with `iverilog -g2012 -s tb -o cpu.vvp lab_cpu.v lab_cpu_tb.sv`. Run `vvp cpu.vvp` to verify the bundled programs for all 256 inputs or `vvp cpu.vvp +custom +input=37` to run the exported ROM. The processor expects external combinational instruction memory. Timing is modeled in clock edges without physical board delays.

The [8-bit ALU](https://saicharan-sangeetha.github.io/vlsi-lab/#alu) registers its output and four flags on a clock edge. Compare 127 + 1 with 255 + 1 to separate signed overflow from unsigned carry. Inputs are unsigned byte encodings, so enter 255 to represent signed −1. For subtraction, carry means no borrow. Logic operations clear C and V. Shifts move one bit into carry. The testbench checks eight instructions across every byte pair.

- [Booth multiplier](https://saicharan-sangeetha.github.io/vlsi-lab/#booth) scales a signed byte by a signed gain. Start with −13 × 7. Follow the low bit and previous bit to see when the circuit adds, subtracts or shifts. A nine-bit accumulator handles the −128 boundary. The 16-bit product is −91 for the default example.
- [Restoring divider](https://saicharan-sangeetha.github.io/vlsi-lab/#divider) divides an unsigned sample count by the number of samples per packet. For 173 ÷ 12 the quotient is 14 with 5 remaining. The zero-divisor case signals an error on load.

Both arithmetic modules take eight processing clocks after a valid load. Their self-checking testbenches try all 65,536 input pairs per module and check result timing. The project pages include Icarus commands, register histories and example inputs. Editing either input starts a new trace.

- [Round-robin arbiter](https://saicharan-sangeetha.github.io/vlsi-lab/#arbiter) models four devices sharing a bus. A grant completes one transfer on the rising edge. Hold requests until served. Disable the bus and verify that priority does not move. The `rr_bus` bench checks 128 decisions across four starting positions, 16 request masks and both enable values.
- [Elastic pipeline](https://saicharan-sangeetha.github.io/vlsi-lab/#pipeline) moves bytes through three registers. Fill it while the receiver is stalled. Once a valid byte has been blocked, the source must keep offering it. Release the stall and observe simultaneous output and input transfers. The `elastic3` bench checks all eight occupancy patterns with four combinations of source valid and receiver ready, then verifies output order.

Each project includes an explanation, a Verilog module, a self-checking testbench and Icarus commands. Both simulations show the next transfer before the edge. **Undo** restores the inputs and state immediately before the previous edge, up to 128 clocks. The five most recent edges appear in the log. These are teaching designs with synchronous reset and a single clock domain.

In the [1011 sequence detector](https://saicharan-sangeetha.github.io/vlsi-lab/#fsm), finish the default stream to find markers ending at clocks 4 and 7. Disable overlap to keep only the first. Change any bit to recompute the trace up to the current clock. The table highlights the current state and shows both possible next states. The Verilog module uses a synchronous active-high reset and a registered match pulse. Set the OVERLAP parameter to zero for non-overlapping detection.

Save both files from the lab and run the self-checking test with Icarus Verilog.

```sh
iverilog -g2012 -s tb -o marker.vvp marker1011.v marker1011_tb.sv
vvp marker.vvp
```

Start with the [UART transmitter](https://saicharan-sangeetha.github.io/vlsi-lab/#uart) and compare it with the [SPI display byte writer](https://saicharan-sangeetha.github.io/vlsi-lab/#spi). Try 0x96 and flip D3. Both receivers should reconstruct 0x9E. Select **Finish**, then **Inspect D3 error** to pause at the exact sample. The UART sample falls at tick 5 and the SPI sample at tick 10. Compare the sender and wire levels, then use the slider or arrow keys to explore adjacent ticks.

On screens up to 620 pixels wide, **Zoom trace** starts enabled. The five-tick window follows playback. Toggle it to see the entire frame.

Each project page offers a Verilog module, SystemVerilog testbench and commands for Icarus Verilog. The browser models an ideal receiver. The downloadable transmitter requires an external synchronous tick enable. No board-specific constraints or display initialization are included.

The UART exercise uses [8N1 framing](https://www.analog.com/en/resources/analog-dialogue/articles/2020/11/24/18/10/uart-a-hardware-communication-protocol.html). The SPI exercise uses [mode 0](https://onlinedocs.microchip.com/oxy/GUID-22527069-B4D6-49B9-BACC-3AF1C52EB48C-en-US-21/GUID-0E901CC4-8D8D-458D-8FF5-8898F0C41259.html).

## Logic practice

Explore seven gates with live inputs and truth tables. Practice binary arithmetic, multiplexing, clocked storage and parity with twelve quizzes. The four calculators assume positive inputs and ideal components. Lesson completion stays in local browser storage and can be cleared with site data.

## Interactive experiments

- [Karnaugh map](https://saicharan-sangeetha.github.io/vlsi-lab/#kmap) cycles each cell through 0, 1 and X. X means either output is acceptable. Select a term to see its group. The three-input solver minimizes product terms first and total literals second. Other equally short solutions may exist. Download the design as Verilog.
- [8-bit adder](https://saicharan-sangeetha.github.io/vlsi-lab/#adder) adds two bytes with no carry-in. Compare 127 + 1 with 255 + 1. Choose bit 0 and follow the **In** row toward bit 7. Each column sends its carry to the next column. Select bit 7 to see why the two examples differ. The XOR of the carries into and out of the sign bit detects signed overflow. The first example overflows signed two’s complement and the second sets unsigned carry.

## Maintaining the page

After editing the inline script, run `node scripts/hash.mjs` to refresh the script hash in index.html. Run `node scripts/hash.mjs --check` and `node test.mjs` before publishing. Tests cover all 6,561 three-input maps and 65,536 byte pairs.

## Student dashboard and portfolio

[My progress](https://saicharan-sangeetha.github.io/vlsi-lab/#progress) resumes the next lesson. Choose **Save project** on any circuit to add it to the dashboard. Export a JSON backup before changing devices. Importing a backup merges saved projects and lesson results.

[Project portfolio](https://saicharan-sangeetha.github.io/vlsi-lab/#portfolio) includes selected designs, reference code, expected results and your own notes. Choose **Print or save PDF** and select a PDF destination in the print dialog. Notes and the optional display name are stored on this browser only. They are excluded from the progress backup. On a shared computer, clear those fields before leaving.

## Clocked logic

[Try the D flip-flop](https://saicharan-sangeetha.github.io/vlsi-lab/#timing). Set D high and raise the clock. Set D low while the clock stays high. Q holds 1 until the next rising edge. Lower and raise the clock to sample 0. This is a discrete teaching model with a known initial state and ideal edges.

## Interactive controls

Select a truth-table row to set the inputs, or use **Auto cycle** to visit each combination. The A and B keys toggle input signals. Open **Practice mode** for a five-question round with hints. The score stays in the current session.

Press **/** to search the catalog, use the up and down keys to choose a result, and press Enter to open it. In Verilog, select a gate example or edit the assignment and run it with Ctrl+Enter or Command+Enter.

## Try a design

Open [Projects](https://saicharan-sangeetha.github.io/vlsi-lab/#projects) and download the full adder module and its testbench into the same folder. With Icarus Verilog installed, run these commands there.

```sh
iverilog -g2012 -s tb -o full_adder.vvp full_adder.v full_adder_tb.sv
vvp full_adder.vvp
```

The testbench compares all eight input combinations with the expected sum and carry. Look for `PASS full_adder`. Each project includes its own commands and expected outputs.

The browser playground evaluates one assignment to y using bits a and b, constants 0 and 1, parentheses and the bitwise operators ~, &, ^ and |. Use Icarus for complete modules and testbenches. These examples demonstrate functional logic only. They do not model timing or verify physical hardware.

## Development

Open index.html directly or run `python -m http.server 8000 --bind 127.0.0.1` and visit http://127.0.0.1:8000/. No build step is required.

Run `node test.mjs` to check the gates, timing transitions, parser, calculators, circuit models and data validation. The [verification workflow](.github/workflows/verify.yml) runs these checks and simulates all 24 downloadable modules with Icarus. Its production job tests the public Pages URL at four viewport widths. Pages publishes independently, so check the deployment revision before interpreting production results.

## Supabase rollout

VLSI Lab has a dedicated Mumbai Supabase project. Its URL and browser publishable key are in projectConfig. The deployed database uses [owner-only progress policies](database/schema.sql) and private administrator membership. The [database workflow](.github/workflows/database.yml) verifies permissions against a disposable database. Never run the permissions fixture against a real service.

## Signing in

Open [Account and sync](https://saicharan-sangeetha.github.io/vlsi-lab/#account) and request a one-time email code. To resume after a reload, type the same address and select **I already have a code**. Enter the code only on the VLSI Lab account page. Authentication is handled by Supabase with Brevo SMTP. On a personal device, check **Keep me signed in and remember my email** before requesting the code. This stores the Supabase session and verified address in browser storage. A valid refresh token allows the session to resume. If verification is required again, the address will be filled in. Signing out ends the session and retains the address until you choose **Forget email**. Leave the box unchecked on shared computers. Browser progress stays local after sign-out.

For an existing installation with the original eight lessons, run `database/catalog-expansion.sql` once to allow the new IDs in progress sync. New installations use the updated schema.

Use **Merge progress** on a personal device to combine completed lessons and bookmarks in both directions. Removed bookmarks may return. Signing out leaves local data on the device. Names and portfolio drafts remain local.

## Operational checks

- Keep delivery credentials in Supabase only. The emailReady flag controls the website UI. It does not modify server-side authentication settings.
- Both signup and returning-user templates must include the numeric [email code](https://supabase.com/docs/guides/auth/auth-email-passwordless). Monitor delivery and rate limits before expanding access.
- The [browser test](tests/account.cjs) uses simulated provider responses. VERIFY production sign-in, sign-out and cross-device merge with real accounts separately.
- Provision the verified owner by Supabase user ID through the private administrator allowlist. Ordinary learners must never have access to aggregate reports.

## Ask AI

Open **Ask AI** and [sign in](https://saicharan-sangeetha.github.io/vlsi-lab/#account) to use the **AI tutor**. It replies conversationally and searches the web automatically for changing facts, specific references and verification. Try “Explain a full adder”, then “Find sources for that”. Search answers show a **Searched the web** label and expandable links. Check those sources before relying on the answer.

Groq can receive your question and excerpts of up to four recent exchanges, with previous answers limited to 500 characters each. The tutor can request one Tavily search with a short query based on the conversation. Clear standalone searches can go directly to Tavily. These use only search quota. A model-requested lookup uses both quotas. Turn off **Search the web when needed** to keep the tutor from searching. This setting resets when the page reloads. Avoid private information and use **New chat** to change topics.

**Lab notes** runs locally. **Wikipedia** sends keywords to English Wikipedia and links to the article. Both work without login. No mode downloads a model. These guest modes do not save conversations. Completed AI tutor exchanges save to your Supabase account with questions, answers, source links and timestamps. A failed save is marked in the panel. When signed in, choose **History** to resume a thread. **Delete** removes the selected conversation after confirmation. Signing out clears the displayed chat and leaves saved history intact. No earlier sessions can be recovered. Providers process requests under their own policies.

### Server setup

1. Apply [the quota schema](database/search-usage.sql), [private chat schema](database/chats.sql) and [chat counters](database/chat-usage.sql) once. The history view uses the caller’s row access permissions. The service role alone can reserve usage. Generated Chat has 20 attempts per account and 95 total per UTC day, subject to [Groq limits](https://console.groq.com/docs/rate-limits). Search limits are 10 attempts per account per UTC day and 950 across the site per UTC month. Stopping after dispatch or a provider error may still use a reservation.
2. Deploy [vlsi-tutor](supabase/functions/vlsi-tutor/index.ts) with gateway JWT verification enabled. Update the allowed origin for another deployment.
3. Store a [Groq key](https://console.groq.com/keys) as GROQ_API_KEY in Supabase Edge Function Secrets. Keep the account on the free plan. Save a free [Tavily](https://app.tavily.com/) key as TAVILY_API_KEY in Supabase Edge Function Secrets. Never put it in the page or repository. Keep pay-as-you-go disabled. Each Tavily request uses [basic search with a detailed answer](https://docs.tavily.com/documentation/api-reference/endpoint/search).
4. Run `node tests/web-ai.mjs` and `node tests/tutor.cjs` with Playwright installed for the latter. Both use simulated provider responses. VERIFY a live signed-in question and a follow-up after secret setup.

## Account visuals and accessibility

Select **Sign in** in the header. Use **Edit email** to correct an address and **I already have a code** to resume verification. The resend control waits 60 seconds after a successful request. Provider rate limits can still apply. Test both learner and administrator paths with `node tests/account.cjs` using the dependencies in the verification workflow. All authentication requests in this test are simulated.

The account background changes every ten seconds. Use Previous, Pause or Next to control it. The slideshow starts paused when the device requests reduced motion. Photos are served locally and load only on the account route. Keep the assets directory alongside index.html.

Photos under the [Unsplash License](https://unsplash.com/license) include [Mount Fuji by Jettapol Angkitanon](https://unsplash.com/photos/zw-93eDrovk), [Hawa Mahal by Ankit Oscar Xalxo](https://unsplash.com/photos/xnxIZBHojxw) and [Northern lights by Federico Bottos](https://unsplash.com/photos/uWmWoH9maR4). The [Supabase](https://cdn.jsdelivr.net/npm/simple-icons@v13/icons/supabase.svg) and [GitHub](https://cdn.jsdelivr.net/npm/simple-icons@v13/icons/github.svg) marks are from Simple Icons and identify the authentication service and code repository.

## Reliability projects

The Reliability learning path adds two guided projects. Existing paths keep their step counts.

- [Sensor SRAM](https://saicharan-sangeetha.github.io/vlsi-lab/#ecc) uses an extended Hamming (13,8) code. Toggle positions 3 and 5 in order. Record correction followed by a blocked read. The teaching circuit places a fault mask between the encoder and decoder. It assumes at most two errors.
- [Camera FIFO](https://saicharan-sangeetha.github.io/vlsi-lab/#cdc) crosses a registered four-bit Gray pointer through two destination registers. Compare separate and simultaneous edges, undo steps and inspect burst and wrap traces. This is one pointer path, without FIFO storage or full/empty control. Ideal edge simulation cannot establish metastability margins or replace physical CDC checks.

Each lab links the Verilog design, SystemVerilog testbench and Icarus commands. Run `node test.mjs` for all 23,552 memory fault cases and 16,384 pointer transitions. The simulation workflow also checks the RTL using all fault cases and a 240-tick clock schedule.

## SoC design projects

1. [Cache profiler](https://saicharan-sangeetha.github.io/vlsi-lab/#cache) compares two 16-byte organizations using decimal byte addresses. Inspect tag, set and offset, compare conflict and sequential streams and save the hit trace. The RTL implements the direct-mapped tag store only.
2. [AXI4-Lite register](https://saicharan-sangeetha.github.io/vlsi-lab/#axi) models a masked write then readback with independent AW/W arrival and programmable response stalls. The CSV records pre-edge VALID/READY pairs and the post-edge register. This teaching subset omits protection signals. See [Arm IHI 0022H, A3 and B1](https://developer.arm.com/documentation/ihi0022/h/).
3. [Processor debugger](https://saicharan-sangeetha.github.io/vlsi-lab/#cpu) pauses before fetch at a selected PC, after register changes or on port writes. Run resumes from a breakpoint. Clock and Instruction ignore stops. Back reverses a clock. Save the completed instructions as CSV before resetting or switching programs.

Run `node test.mjs` for cache and channel invariants. CI runs the Icarus benches for 256 cache address sweeps and 96 AXI transactions plus browser tests. Each project is independent. No integrated SoC or hardware timing sign-off is implied.

### AXI response verification exercise

In [AXI4-Lite](https://saicharan-sangeetha.github.io/vlsi-lab/#axi), scroll to **Find the first AXI response fault**. Use the six sampled edges to identify an early response, a dropped VALID, an unstable response or a legal stall. Feedback identifies the first offending edge and explains the rule. The challenge runs separately from the editable transaction and does not affect assessment scores.

The checker assumes a single outstanding write starting from reset. It checks response ordering and stability only. It cannot establish eventual completion or full protocol compliance. The model tests check the four reference cases and reject false alarms across 2,400 legal transactions.

### Following progress across labs

On [My progress](https://saicharan-sangeetha.github.io/vlsi-lab/#progress), compare completed steps across all six goals. A shared practice check counts toward every path containing that lab. The bottom of each practice lab shows the active path, its completion count and a shortcut to the next recommended step when it differs from the current lab. Once the path is complete the shortcut opens the assessment. Practice checks do not award certificates. Switching profiles refreshes these controls without restarting an open simulation.
