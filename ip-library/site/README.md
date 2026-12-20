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

When the browser reports an available on-device LanguageModel, sourced replies also offer an optional AI explanation. Generated text may be inaccurate. The site does not request a model download, use API keys, send chat to a server or persist it across reloads. Clear resets the conversation. External source links require internet access.

## Review checklist

Check 360, 768, 1280 and 1920 px layouts. Filter with / or Ctrl/Cmd+K. Open a block with Enter and switch tabs with arrow keys. Check direct #/block/spi links, Back, Esc, light and dark colors, and reduced motion. Verify phone sheet scrolling and handle dismissal. Test physical devices, Safari, Firefox, screen readers and a model-enabled browser before release.

This phase covers the viewer and help panel. Additional interactive demos remain planned.
