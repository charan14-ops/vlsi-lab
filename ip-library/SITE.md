# Website design review

**Approved 18 December 2026 – A, Instrument bench.** Use the teal palette, compact grid and technical previews. B remains archived for reference. Keep the current Pages site intact.

## Routes and loading

- #/ shows navigation, pitch, hero trace, two actions and nine tiles. Footer follows the grid.
- #/block/uart and sibling IDs open a desktop dialog or full-screen mobile sheet. Back closes the sheet. Direct links have a close fallback to #/. Previous and next move between blocks.
- Try it loads first. Learn, Signals and Proof import independently on first selection. Search and #/pack open on demand. Pack includes a sample, contents, price, payment and contact placeholders.

Both designs use system sans text, monospace values, 68-character measure, 44 px minimum targets and one interface accent. Token order is background, surface, text, muted, accent, border. Use solid and dashed traces with labels and hatching for unknown values. Verify WCAG AA in both themes.

## A • Instrument bench

Compact, left-aligned grid with inline signal previews. Light tokens #F5F8FA #FFFFFF #102A43 #455B70 #00645C #CCD8DC. Dark tokens #091820 #102530 #EDF7FA #B2C5CC #5EEAD4 #34505B. Type 16/18/24/36/48 px. Spacing 4/8/12/16/24/32/48 px.

```
Desktop home                       Desktop detail
Lab     Blocks  Pack  Theme        dim grid | < UART >       Close
Explore real RTL    _|‾|__|‾       behind   | Try Learn Signals Proof
[Browse] [Pack]                            | Byte [A]   Baud [v]
[UART] [SPI] [I2C]                         | __|‾|___|‾|__
[FIFO] [PWM] [CRC]                         | Bits and error flags
[KEY ] [ALU] [SoC]                         | Model disclosure

Mobile home         Mobile detail
Lab  Pack  Theme    ---- handle ----
Explore real RTL    < UART >   Close
__|‾|__ [Go][Pack]  Try Learn Signals Proof
[UART] [SPI]        Byte [A]  Baud [v]
[I2C ] [FIFO]       __|‾|___|‾|__
...                 Flags / model label
```

## B • Lab notebook

Centered pitch and generous reading space. Each wide tile pairs a numbered lesson with a plain-English question. Light tokens #FAF8F3 #FFFFFF #222637 #50576A #3746A3 #DDDCD6. Dark tokens #151622 #202333 #F4F3FC #BCC0D6 #B4BEFF #41465C. Type 18/20/26/40/54 px. Spacing 4/8/16/24/32/48/64 px.

```
Desktop home                       Desktop detail
Lab       Blocks  Pack  Theme      grid | < 01 / UART >    Close
       How do bits travel?              | Try Learn Signals Proof
          __|‾|___                      | What goes on the wire?
      [Explore] [Pack]                  |       __|‾|___|‾
[01 UART       ][02 SPI       ]         |     Byte [A] Baud [v]
[03 I2C        ][04 FIFO      ]         | Model label / flags
...

Mobile home          Mobile detail
Lab   Pack   Theme   ---- handle ----
 How do bits move?   < 01 UART > Close
     __|‾|__         Try Learn Signals Proof
 [Explore] [Pack]    What goes on the wire?
[01 UART         ]      __|‾|__
[02 SPI          ]   Byte [A] Baud [v]
...                  Model label / flags
```

## Equivalent controls

| Action | Mouse or pen | Touch | Keyboard |
|---|---|---|---|
| Preview and open | Hover previews, click opens | Key fact visible, tap opens | Focus previews, Enter opens |
| Navigate | Click tabs, arrows or close | Tap or pull handle down to close | Arrow keys in tabs, Enter on buttons, Esc closes |
| Find | Search button | Tap search | / or Ctrl/Cmd+K, type filter, Esc |
| Inspect | Hover reads values, click pins | Tap pins, horizontal scrub | Left/right clock edge, Home/End, typed cycle or time |
| Pan and zoom | Drag, Ctrl/Cmd+wheel | Pinch, double tap fits, vertical scroll preserved | +/- and fit button |
| Trace | Click name and radix | Tap name and radix | Focus and activate |
| Demo | Drag sliders or click | Large handles and toggles | Numeric input, arrows and text |
| Glossary | Hover or click | Tap to toggle | Focus opens, Esc dismisses |

Always expose zoom, fit and table alternatives. Highlight the selected signal in Learn too. Use Pointer Events, pan-y and frame-limited drawing. Prefetch on focus, hover or touchstart. Trap dialog focus, restore it on exit and support reduced motion. Only the visible hero loops continuously. Preview animations finish once.

## Implementation and acceptance

Vite, plain ES modules, CSS variables and one strings module. Use SVG for inspectable traces and labels, binary-search visible changes and draw one path per visible signal. Follow the [data contracts](PLAN.md). Exclude fixtures from Proof. Label each browser demo as a behavioural model and compare against RTL vectors. Begin with UART and asynchronous FIFO, then cover the remaining seven.

Reserve space before loading. Target <100 KB gzip initial JS and CSS, <100 ms interaction feedback, zero layout shift and Lighthouse mobile scores ≥90 performance, ≥95 accessibility and best practices. Test 360/768/1280/1920 widths, Chrome, Firefox and real iOS Safari. Record untested items as VERIFY.

Review after each phase. Shell with three fixtures → waveform viewer → demo framework and models → Learn, Proof, search, pack and tour → accessibility, performance, QA and deployment guides.
