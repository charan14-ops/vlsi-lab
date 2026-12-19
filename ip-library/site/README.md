# Instrument Bench • shell review

From this folder use `npm ci`, `npm run dev` and `npm run build`. Preview dist with `npm run preview`. Vite uses relative URLs for static hosting. To prepare a self-contained review file, run `node offline.mjs` after the build. That file includes the layout and all tabs, so measure performance against the ordinary split build.

The landing scope and PWM Signals trace read the captured 1 ps VCD conversion. The display shows 10–105 ns of the half-duty test. The PWM slider is a steady-state behavioural illustration. The Proof tab uses the committed CI report and GDS preview. For a clean build use a fresh checkout, since rerunning make report locally regenerates the block JSON.

UART and Async FIFO use real metadata and CI reports. Their demos are pending. The three fixtures are retained for shell testing. SPI uses a labeled design preview. The other planned tiles show the proposed specifications. No fixture contributes verification results.

## Review checklist

- Open the grid at 360, 768, 1280 and 1920 px. Filter with / or Ctrl/Cmd+K. Tab to a block, open with Enter and step through tabs with arrow keys.
- Reload a direct #/block/pwm_timer link. Check sliders, trace table, test counts and the layout. Use Back, Esc, Previous and Next.
- On a phone, scroll the sheet, then drag down from its handle. Check that ordinary vertical content scrolling leaves it open.
- Check light, dark and reduced motion preferences. Verify real Safari, Firefox, screen readers and Lighthouse before release.

The detailed waveform viewer, full demo suite, teaching content and commercial checkout remain separate phases. No deployment to the live lab occurs in this phase.
