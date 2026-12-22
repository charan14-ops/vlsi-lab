# Instrument Bench

[Production](https://charan14-ops.github.io/instrument-bench/) · [Staging](https://charan14-ops.github.io/vlsi-lab-staging/)

A static VLSI teaching site with nine verified designs. Use this folder inside the complete `ip-library` checkout. The build imports the adjacent `docs/blocks` and `waves` folders.

[Release results and manual QA](QA.md) · [Deploy and roll back](DEPLOY.md) · [Add a block](ADD-BLOCK.md) · [Design tokens](tokens.css) · [RTL evidence](../AUDIT.md)

## Run, build and package

Use Node 24 with npm and Python 3.10 or newer. Run the following from `ip-library/site`. Use `python` on Windows where `python3` is unavailable.

```sh
npm ci
npm test
npm run dev
```

Stop the development server before testing the production version.

```sh
npm run build
python3 release.py
node offline.mjs
npm run preview -- --host 127.0.0.1
```

Open the local URL npm prints. `dist/Instrument-Bench.html` is the single-file offline demo. The smaller initial download and Lighthouse targets apply to the split site in `dist/Instrument-Bench-deploy.zip`. Extract the ZIP at the root of a **separate GitHub Pages repository** or upload that ZIP to a **new Cloudflare Pages Direct Upload project**. See [deployment instructions](DEPLOY.md) before publishing. Keep the current live site unchanged.

## Where to edit

- `main.js` owns routes, dialog focus, the tour, search entry and deferred imports. `scope.js` uses the saved PWM simulation for the landing plot.
- `strings.js` contains the catalog and UI copy. Feature-specific query suffixes let the bundler discard unused exports within each lazy chunk. Keep the suffix consistent for imports that share a feature. `tokens.css` defines the two color palettes and fonts.
- `try.js`, `models.js`, `learn.js`, `signals.js`, `viewer.js` and `proof.js` provide the four tabs. Open the table disclosures for numeric alternatives to the visualizations.
- `assistant.js`, `tutor.js`, `conversation.js`, `memory.js` and `history.js` handle local Q&A and student profiles. The optional browser model is independent of the static teaching material.

## Learn, Proof and discovery

- Use the Quick tour button by the search field on first visit. Skip or Finish hides that invitation in this browser. Replay the three steps from the footer. There is no overlay or focus trap.
- Use / or Ctrl/Cmd+K to focus search. Try pslverr, Gray code, I²C or SPI slave_mosi. Search loads the metadata on demand. Enter opens the first match and Escape clears the query. Hover, focus or tap a glossary term for an inline definition. Tap again or press Escape to dismiss.
- In Learn, choose Beginner or Advanced. Select a diagram signal and choose View in Signals. Trace selections also carry back into Learn. Deep dive and Common mistakes start collapsed. The level applies to all blocks until reload.
- In Proof, expand the named checks, cells or tools. Each source link points to the measured revision. For PWM, drag or pinch the layout, use Ctrl/Cmd plus the wheel or use the labeled buttons. Keyboard controls include arrows, +, − and Home. The preview uses selected layers. Use the linked GDS for geometry.
- Open #/pack for the free PWM exercise. Only public sample content is included. The pack hides the placeholder price and keeps checkout disabled until study.offer in strings.js has a price and payment link. Contact points to the repository owner’s GitHub profile. Set a confirmed price, trusted HTTPS payment URL and preferred contact before enabling purchases. Keep the teaching ZIP outside this site.

After installing the optional browser test dependency described below, run `node browser-checks/study.cjs` for the four-width Phase 5 regression. Use BENCH_URL to check a locally served production build. The tests exercise touch dismissal, keyboard navigation, diagram-to-trace selection, layout controls, report counts, search, the tour and the sample.

## Try it

Open a tile to run its behavioural model locally. Reset returns to that demo’s defaults. Switching tabs also discards transient inputs. The models share controls, rendering, validation and playback in try.js. models.js contains the calculations. Only Signals and Proof use actual simulation captures and reports.

| Demo | Try this | Scope |
|---|---|---|
| UART | Send A, enable even parity, corrupt D0 and then switch parity off | One frame at a time. Without parity the fault targets the stop bit. Time per bit is nominal, playback is slowed |
| Async FIFO | Push once, then clock both three times with synchronizer stages visible | Manual requests clock the selected side. Auto runs scaled clocks for up to 20 seconds. Memory shows occupied slots. Metastability is outside the model |
| SPI | Toggle CPOL and CPHA and follow the eight gold sampling edges | Fixed 0xA5 and 0x3C pair, ideal pin timing |
| I²C | Change the 7-bit address, try a read and toggle target NACK | One byte, ideal lines and no stretching. Target NACK rejects the address |
| PWM | Set high cycles above the period, then set period to zero | Steady state, linear average brightness indicator |
| CRC | Select CRC-32 and step through the nine digits | UTF-8 text or hex pairs up to 64 bytes. The serial reference exposes each bit. The RTL folds eight bits per cycle |
| Debouncer | Compare a short and long threshold on the same bounce pattern | A synthetic press or release, two synchronizer stages and a stable-sample counter |
| ALU | Write the signed overflow result to R3 and select it as input A | Editing operands preloads registers directly. Write result models a write edge. R0 ignores writes |
| SoC | Send 0x41, write and read GPIO, then access an unmapped offset | Setup and access only. TX ready, RX empty and GPIO input 0x3C. No serial or timer time evolution. The system test covers loopback and interrupt handling |

Run `npm test` to compare all nine models against the committed VCD conversions and directed bench vectors. These checks sample specific scenarios. The SPI capture covers mode 0 and the I²C capture covers a write. The FIFO test replays both clocks, including simultaneous edges. The SoC test samples setup and access before each active edge and checks GPIO afterward.

After building the offline file and installing the optional browser test dependency described below, run `node browser-checks/demos.cjs` for mouse, touch emulation and keyboard checks at four widths. BENCH_URL can point at the local production preview. Auto and finite playback stop when the demo closes. Reduced motion skips finite playback.

## Signals

Open PWM, UART, Async FIFO, SPI, I²C, CRC, Debouncer, ALU + Registers or Tiny SoC and select Signals. These are simulation captures from the committed VCD conversions. SPI shows mode 0 and I²C shows a write. The PWM slider is a separate behavioral illustration. Use Proof for recorded CI results. Local make report runs can replace the committed data.

- Hover for simultaneous signal values. Click to pin. Use Ctrl or Cmd with the wheel to zoom and drag to pan.
- On touch screens, scrub with one finger, pinch to zoom or double tap to fit.
- Focus the plot. Use arrows for adjacent clock transitions, Home and End for the capture bounds, plus and minus for zoom, and Space to toggle the pin.
- Enter 20ns or #2 to jump to a time or the second rising edge of the first displayed signal. Use BIN, HEX or DEC for buses. Unknown and high impedance values stay visible. Use the table for a text view.
- Select a signal and switch to Learn to locate its diagram label where available.

## Ask Lab

Use the floating button or the block header to open the Q&A panel. Local text matching retrieves explanations, port descriptions and measured results from bundled project data. Try “SPI vs I2C” or “How many tests passed for PWM?” Check the linked sources. Unrecognized questions can produce missed or irrelevant matches.

Say “hi” to check in or try “I’m stuck” after a technical answer. The choices below the conversation adapt to your reply. “Quiz me” starts a short LED duty-cycle exercise. “Bye” ends the exchange without closing the panel or deleting history. These responses use local phrases and rules, so unfamiliar wording may go unrecognized.

### Local student profiles

- Guest conversations last until you close Ask Lab or leave the page. Choose Save chats, enter a nickname and a unique passphrase of at least 12 characters, then select Create profile. This keeps the guest conversations. Unlock opens an existing profile and asks before discarding guest chats.
- Wait for Saved here before reloading. Reopen Ask Lab → History and use the same nickname and passphrase to unlock. New chat starts a separate conversation. Search covers questions, answers and optional explanations. History lets you reopen or delete a conversation or remove the entire unlocked profile. Lock before handing a shared computer to another student.
- Try “How many checks passed for SPI?” then “What about UART?” and “Give me an example”. Resume the conversation after a reload and ask “What was my first question?” or “Recap my questions”. The local assistant uses the current chat’s topic and previous answers for supported follow-ups. It lists up to eight recent questions. Other chats are excluded.
- When an on-device LanguageModel is available, Explain with AI receives the selected answer and up to six preceding exchanges in this chat. Generated text may be inaccurate. No model downloads, API keys or remote chat service are required. Source links require internet access.

IndexedDB stores one AES-GCM encrypted record per nickname using a passphrase-derived key. Nicknames remain visible in browser storage. The passphrase is not saved by the app. This is a local convenience for trusted browsers, without server authentication, cross-device sync or recovery. Browser data removal, private browsing, moving the offline file or switching sites may make history unavailable. Use a stable HTTPS origin or localhost for regular use. Avoid sensitive information and shared passphrases. Local profiles require Web Crypto and IndexedDB. If storage fails, copy recent answers before closing. Concurrent edits in another tab trigger a warning to prevent an older tab from overwriting newer history.

Run `node --test` here to check conversation memory and waveform data. For the browser regression, build the standalone file above and use Chrome with `npm install --no-save --package-lock=false playwright-core` followed by `node browser-checks/profiles.cjs` in this folder. Set BENCH_URL to the local preview origin to test the hosted build. This check uses a fresh temporary browser context and synthetic names. For a manual isolation test create two profiles, switch between them, reload and try an incorrect passphrase. Verify deletion after reopening and confirm new chats start without previous questions.

## Release review

Use [the browser test instructions and manual checklist](QA.md) for the four widths, failure recovery, accessibility, real-device checks and performance results. Repeat after changing data, code or hosting. The [production deployment](https://github.com/charan14-ops/instrument-bench/actions/runs/50863237089) is live. Checkout remains disabled. See the [production results](../AUDIT.md) for cold-start timings and the outstanding physical phone checks.
