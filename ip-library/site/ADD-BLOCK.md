# Add a verified block

Use a small block such as `pwm_timer` as a reference. The same lower-case identifier must name the folder, RTL top, metadata, report, capture and catalog entry. Use reviewed repository content only. The site renders author-supplied copy as HTML.

## 1. Produce the evidence

1. Create `blocks/<id>/rtl/*.sv`, `tb/tb.sv`, `synth.ys`, `Makefile` and a README under `ip-library`. Use top module `<id>` and testbench top `tb`. The Makefile includes `../../tools/block.mk`. The Yosys script must write `build/stat.json` for the selected top. Document ports, timing, safe parameter ranges, expected results, coverage gaps and common mistakes.
2. Write repeatable directed and seeded tests. Print one unique `[PASS] name` or `[FAIL] name` per check and end with `SUMMARY pass=N fail=M`. Under the `+wave` plusarg, dump a short representative window to `build/window.vcd`. Keep useful leaf names unique.
3. Commit the RTL and tests before generating evidence. In a clean Linux checkout with the [HDL tools](../PLAN.md) installed, run the following from `ip-library` after replacing `example` with your ID.

```sh
make -C blocks/example lint
make -C blocks/example sim
make -C blocks/example synth
CROSS=1 make -C blocks/example report
```

4. Inspect `waves/<id>.json` and `docs/blocks/<id>.report.json`. The capture contains a timescale and ordered changes with binary strings, including x or z where needed. The first signal chosen for display must be a clock. Retain the actual measured revision and tool versions. Add the successful CI URL under `rtlRun` once available. The [evidence audit](../AUDIT.md) describes matching against the full run. Keep any pre-existing reports safe when regenerating. Physical proof is optional. The current layout view is specific to PWM. Extend its path and metrics handling in proof.js before attaching a second layout.

## 2. Connect the site

- Follow [the PWM metadata](../docs/blocks/pwm_timer.json) for `docs/blocks/<id>.json`. Fill in id, title, summary, difficulty, problem, ports with direction, width and description, parameters with defaults and meanings, keyIdeas, commonMistakes and related IDs. Populate empty lists explicitly.
- In `site/strings.js` append a catalog row with the ID, short label, summary, fact, two extra details and search aliases. Include the learner copy in `lessonsById` and glossary entries in `definitions`. Add an entry to `waveText.labels`, notes for internal signals in `internalNotes` and relevant local Q&A in `lessons`. Update any suggested tutor questions and totals. Keep each export free of side effects so lazy feature imports can omit unrelated copy.
- In `site/traces.js` add a space-separated list to `picks`, clock first. Use the exact final component of each captured name. Check that input and output names also exist in the port list. Search, navigation counts, metadata, report and capture imports are derived from the catalog or filenames. The last icon is the fallback. Add a path to `symbols` in main.js for a custom icon.
- For an optional working demo, add copy to `demoText`, pure calculations in models.js and an entry in the demos object in try.js. Use the shared controls, validation, reset and playback helpers. Supply a table callback to `show` or use the supplied `traces` helper. Without a demo, Try it displays the development message. The release browser suite expects a working demo for every public tile.

## 3. Check before release

Add a model-to-capture test in models.test.js. Extend the ID lists, expected counts, interactions and tutor totals in browser-checks. Review the capture and glossary tests for the new block. Run `npm test`, `npm run build`, the [browser matrix](QA.md) and `python3 release.py` from site. Check the new hash route, both neighbors, search by a unique pin, diagram and trace selection in both directions, the table, raw waveform and real CI and source links. Confirm all reports are genuine, pass both simulators and include lint and synthesis before publishing.
