# Release checks · 21 December 2026

**Phase 6 historical baseline.** The static site passed functional, size, layout and Lighthouse targets. Cold-start click latency needs device verification. No public deployment or payment test was performed.

## Recheck cold interactions on production

Run `browser-checks/interaction.cjs` in Chrome with `BENCH_URL=https://charan14-ops.github.io/instrument-bench/` and `MOBILE_4G=1` for mobile touch at 360 and 768 CSS pixels. Leave `SETTLE_MS` unset. The test observes the first theme and tab changes with 4× CPU slowdown, 150 ms of latency and 1.6 Mbps download. Run without concurrent builds. This measures click feedback separately from the time to download a lesson. Leave `MOBILE_4G` unset for the four desktop viewport checks.

## Results from the original packaged site

A local gzip server served the extracted ZIP at `/bench/` to exercise project-relative paths. The release archive contains 45 files, 378,981 bytes. A second build from a fresh source export after `npm ci` reproduced its SHA-256.

```text
9b59eb5f4851794542252f45af64f2231d412b71abe105c7f8378ffd555feb3e
```

| Check | Phase 5 | Phase 6 | Target |
|---|---:|---:|---:|
| Initial JS gzip | 19,576 B | 10,011 B | |
| Initial CSS gzip | 5,463 B | 5,695 B | |
| Combined | 25,039 B | 15,706 B | under 100,000 B |
| Mobile performance | 100 | 100 | ≥90 |
| Mobile accessibility | 100 | 100 | ≥95 |
| Mobile best practices | 96 | 100 | ≥95 |
| Cumulative layout shift | 0 | 0 | 0 |
| Largest contentful paint | 1.4 s | 1.1 s | |
| Total blocking time | 0 ms | 0 ms | |

The initial transfer budget fell by 37.3%. Sizes count the HTML-referenced scripts and CSS at gzip level 9. The single-file offline version, later requests and optional layout image are outside that measurement. Lighthouse 13.9.1 ran on the homepage in Chrome 159.0.8154.108 with simulated mobile throttling, 150 ms RTT, 1,638.4 Kbps throughput and 4× CPU slowdown. The final run reported 1.14 s first paint of content and 16,993 total transferred bytes. The browser launch flags disabled back/forward cache. Lighthouse still identified render-blocking CSS. These local measurements cannot establish real host or phone performance.

**Interaction target under 100 ms.** Chrome Event Timing recorded 56 theme and PWM tab clicks across the four widths. In an isolated immediate-start run 53 were below 100 ms. Two theme clicks took 120 and 128 ms, and the first Learn click took 376 ms. Their handlers took 0–2 ms. A separate run with 1.5 seconds to settle before the theme and first tab reported 56/56 below 100 ms, maximum 80 ms. The earlier run concurrent with a clean build peaked at 384 ms. A separate two-frame diagnostic had a 79 ms 95th percentile and 183 ms maximum. **VERIFY** the first clicks on physical phones before claiming the latency goal. Startup rendering appears sensitive to the browser environment. The precise cause is unconfirmed.

## Regression matrix

The four width columns describe CSS pixels in Playwright browser contexts. Each pass covers demos, waveform navigation and tables, learning material, proof and search across all nine designs. Student profiles ran separately at 360 px in each engine. Touch input was emulated.

| Browser on Windows | 360 | 768 | 1280 | 1920 |
|---|---|---|---|---|
| Google Chrome 159.0.8154.108 | Pass | Pass | Pass | Pass |
| Playwright Firefox 162.0.1 | Pass | Pass | Pass | Pass |
| Playwright WebKit 27.2 | Pass | Pass | Pass | Pass |
| iOS Safari on hardware | VERIFY | VERIFY iPad | VERIFY where available | VERIFY desktop Safari equivalent |

- 36/36 Node tests and 12/12 Python tooling tests passed. A separate audit of [the archived nine-design run](https://github.com/charan14-ops/vlsi-lab/actions/runs/50585277611) matched 450 checks in each simulator, traces, synthesis breakdowns and the stored PWM layout digest. See [audit scope](../AUDIT.md). The site build does not run OpenLane.
- axe-core 4.14.1 plus a custom 44×44 CSS pixel target check found zero violations in 78 states. This covers home, 36 block/tab combinations, pack and Ask Lab, in light at 360 and dark at 1280. The audit uses WCAG A and AA rule tags through 2.2 and counts the full clickable label for switches. Assistive technology, readability and every possible interaction still require human review.
- Chrome also passed mouse pin, pan, wheel zoom, emulated touch scrub, pinch and double tap, layout pinch, invalid cycle handling, skip link, keyboard focus return, hash deep links, missing route, Back, a blocked lazy request, another tab and recovery after a refresh. Profile tests cover isolation, wrong passphrases, conversation recall, search, lock, deletion and stale writes from another tab.

## Repeat the checks

From `ip-library/site`, follow [the build steps](README.md). Leave the production preview running. In a second terminal install the optional QA tools in a disposable checkout. A local Chrome installation is required.

```sh
npm install --no-save --package-lock=false playwright-core@1.66.1 axe-core@4.14.1
node node_modules/playwright-core/cli.js install firefox webkit
```

For PowerShell, substitute the URL printed by Vite if necessary.

```powershell
$env:BENCH_URL = 'http://127.0.0.1:4173/'
foreach ($engine in 'chrome','firefox','webkit') {
    $env:BROWSER = $engine
    foreach ($suite in 'demos','study','viewer','profiles') {
        node "browser-checks/$suite.cjs"
        if ($LASTEXITCODE) { throw "$engine $suite failed" }
    }
}
$env:BROWSER = 'chrome'
node browser-checks/accessibility.cjs
node browser-checks/gestures.cjs
node browser-checks/release.cjs
node browser-checks/feedback.cjs
node browser-checks/interaction.cjs
$env:SETTLE_MS = '1500'
node browser-checks/interaction.cjs
Remove-Item Env:SETTLE_MS
```

For Bash use the same URL and browser scripts.

```sh
export BENCH_URL=http://127.0.0.1:4173/
for engine in chrome firefox webkit
do
  for suite in demos study viewer profiles
  do
    BROWSER=$engine node "browser-checks/$suite.cjs" || exit 1
  done
done
node browser-checks/accessibility.cjs
node browser-checks/gestures.cjs
node browser-checks/release.cjs
node browser-checks/feedback.cjs
node browser-checks/interaction.cjs
SETTLE_MS=1500 node browser-checks/interaction.cjs
```

Run the timing scripts separately from other jobs. The immediate check returns nonzero on any reported click of 100 ms or longer. Preserve that result even when the settled run passes. To repeat Lighthouse, use Chrome DevTools → Lighthouse → Mobile → Navigation with Performance, Accessibility and Best Practices enabled. Clear site data only in a disposable test profile. Export the HTML report and compare the same URL before and after changes.

## Manual QA checklist

Record date, device, OS, browser version, viewport, build digest and each outcome. Mark failures with exact steps and a screenshot.

- [ ] On Chrome, Firefox and Safari review 360/768/1280/1920 where supported. Check the navigation, tile grid, sticky controls, sheet, chat composer and footer in both themes. At 200% zoom check text wrapping, focus and horizontal clipping. Only data regions should scroll sideways.
- [ ] Starting from the keyboard, use Tab, Skip to blocks, /, Ctrl or Cmd+K, Enter, Shift+Tab, Escape, Back and Forward. Try all tab arrows, Home and End. Verify visible focus remains in the top dialog and returns on close. Open and dismiss the tour, definition and nested tutor.
- [ ] Inspect all nine designs. Compare a demo against its table, reset it, follow a Learn pin to Signals and return. Compare data at a known time, switch radix and read the table. Confirm Proof counts, links and the PWM layout controls. With reduced motion enabled check that the sweep and decorative motion stop while manual zoom and pan still work.
- [ ] **VERIFY on a real iPhone and iPad.** Open the HTTPS preview in Safari in portrait and landscape. Scroll the sheet while the browser toolbar changes size. Pinch a trace and the PWM layout, scrub, double-tap to fit, dismiss with the handle and use the system Back gesture. Type a question with the software keyboard open. Ensure the composer, Send button and close control remain usable near the safe area.
- [ ] **VERIFY accessibility.** With VoiceOver on iOS and a desktop screen reader, check dialog titles, tab names and selection, switch labels, live validation, disclosure state, row and column headers, trace summaries and reading order. Verify focus after closing a nested dialog. Check for excessive speech during playback.
- [ ] **VERIFY latency.** On mid-range Android Chrome over 4G, record a cold navigation in the Performance panel with remote debugging. Immediately switch theme and open PWM → Learn. Inspect click-to-next-paint durations in the Interactions track. Repeat after settling and after disabling reduced motion. Record any duration ≥100 ms. On iOS, compare the same sequence using Safari Web Inspector or a screen recording.
- [ ] Use disposable students A and B on the same HTTPS origin. Save, reload, unlock, switch, try a wrong passphrase, search and delete. Confirm the tutor handles greetings, follow-ups and unsupported questions. **VERIFY** optional on-device explanations in a browser with the feature available.
- [ ] Block a lazy asset, check the loading state and error, then reconnect and refresh. Confirm the sample pack remains free and the inactive purchase control stays disabled. Complete the [post-deployment checks](DEPLOY.md) on the chosen staging host.
