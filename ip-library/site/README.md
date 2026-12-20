# Instrument Bench · Phase 3

From this folder run `npm ci`, `node --test traces.test.js` and `npm run dev`. Use `npm run build` followed by `npm run preview` to test the split production build with relative URLs. Run `node offline.mjs` to generate a standalone dist/Instrument-Bench.html for review. No deployment is required.

## Signals

Open PWM, UART, Async FIFO, SPI, I²C, CRC, Debouncer or ALU + Registers and select Signals. These are simulation captures from the committed VCD conversions. SPI shows mode 0 and I²C shows a write. The PWM slider is a separate behavioral illustration. Use Proof for recorded CI results. Local make report runs can replace the committed data.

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

## Review checklist

Check 360, 768, 1280 and 1920 px layouts. Filter with / or Ctrl/Cmd+K. Open a block with Enter and switch tabs with arrow keys. Check direct #/block/spi links, Back, Esc, light and dark colors, and reduced motion. Verify phone sheet scrolling and handle dismissal. Test physical devices, Safari, Firefox, screen readers and a model-enabled browser before release.

This phase covers the viewer and help panel. Additional interactive demos remain planned.
