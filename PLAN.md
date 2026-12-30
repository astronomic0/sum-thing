# Sum Thing: plan

A minimal, tactile calculator app for Mac, with a web version. Public repo at `astronomic0/sum-thing`. Built the same way as Right on Time, Weather or Not and Noteorious.

## Design

- **Giant type is the interface.** One screen, one thing, almost no chrome.
- **The result is the hero.** It shrinks to fit long numbers, and digits roll when it changes.
- **Physical keys:** CSS 3D keys that press and spring back, with Mechanical, Arcade and Soft sounds generated in code.
- **Same look as the set:** 8 themes, custom themes, accents, header tabs, footer and sheets.
- **Keyboard first,** typed the way Desmos works (see below).
- Works at phone widths, respects reduced motion, and is labelled for screen readers.

## Screens

- **Calculate:** type a whole expression and see the result live, or use the keypad. Scientific mode, memory, last answer, searchable history.
- **Convert:** length, weight, temperature, volume, area, speed, time, data and currency. Either side edits the other. Swap, favorites, recents, and typed input such as `5 mi to km`.
- **GPA:** semesters and courses, weighted and unweighted, what-if, target, and final exam score. Grades as letters or percentages (90/80/70/60 cutoffs, editable). A=4, B=3, C=2, D=1, F=0; Honors +0.5, AP/Dual Enrollment +1; no boost on D or F. Scale and boosts are editable.

## Keyboard

Plain typing always goes to the calculator. As in Desmos, names are typed as words: `sqrt` becomes √, `nthroot` a root, `pi` π, `ans` the last answer; `^` is a power and `!` factorial. Enter saves to history, Esc clears or closes a panel.

| Action | Mac app | Web |
|---|---|---|
| Calculate, Convert, GPA | ⌘1 ⌘2 ⌘3 | ⌥1 ⌥2 ⌥3 (browsers keep ⌘/Ctrl + number) |
| Undo, redo | ⌘Z, ⌘⇧Z | same, Ctrl on Windows |
| Search history | ⌘K | ⌘/Ctrl K |
| Style panel | ⌘, | ⌘/Ctrl , |
| Help | ⌘/ | ⌘/Ctrl / |
| Copy result (nothing selected) | ⌘C | ⌘/Ctrl C |

## Math rules

- Own tokenizer and parser. No `eval` or `Function`.
- Percent like a normal calculator: `200 + 10%` = 220, `200 - 10%` = 180, `200 × 10%` = 20, `10%` = 0.1.
- Results are rounded to 12 significant digits, so `0.1 + 0.2` shows 0.3.
- Errors are short and plain ("Can't divide by zero").
- All math is in pure functions, separate from the interface, with tests.

## Data

- Everything stays on the device. No accounts, no tracking. Saved and imported data is checked.
- The only network use is update checks and currency rates.
- **Frankfurter** still fits: its v2 API is free, needs no key and works from a web page. Rates are daily reference values, not live prices.
- Rates are cached, shown with their date, and marked when stale or offline. The content security policy allows only `api.frankfurter.dev`.

## Releases

Each stage is its own GitHub release. You try it and OK the next one before I start it. Nothing is created, pushed, tagged or published without asking you.

| Version | Stage | What's in it | You check |
|---|---|---|---|
| v1.0.0 | Shell | Empty app for Mac and web, update button, release pipeline, changelog and docs | It installs, opens, and the website loads |
| v1.1.0 | Calculate | Basic math, live result, keypad, themes, sounds | Math and feel; the update from v1.0.0 works |
| v1.2.0 | Scientific | Trig in degrees or radians, logs, factorial, π, e, history | Answers match a calculator; reusing history |
| v1.3.0 | Convert | All categories except currency, typed input, favorites, recents | Conversions and swap |
| v1.4.0 | Currency | Rates, cache, date, stale and offline marks | Rates match another source; works offline |
| v1.5.0 | GPA | Semesters, courses, scale editor, weighted and unweighted | Numbers match your transcript |
| v1.6.0 | What-if | What-if, target GPA, final exam calculator | Saved grades stay untouched |
| v1.7.0 | Make it yours | Style panel, custom themes, backup and export | Export, then import |
| v1.8.0 | Menu bar | Small quick calculator from the menu bar or a global hotkey | Hotkey works from other apps |
| v1.9.0 | Polish | Animation, accessibility and speed | The whole app, start to finish |

Bug fixes between stages are patches (v1.1.1). v2.0.0 is saved for a redesign or a change that breaks saved settings.

Themes, accents and sounds arrive with the keypad in v1.1.0; the panel for editing them arrives in v1.7.0.

## Repo layout (same as Noteorious)

| File | For |
|---|---|
| `CHANGELOG.md` | Everyday users: what changed in each release |
| `DETAILED_CHANGELOG.md` | The reasoning and technical detail behind each entry |
| `README.md` | What the app is and how to install it |
| `MANUAL.md` | How to use every feature |
| `ARCHITECTURE.md`, `PROJECT.md` | How it's designed and how the project is organized |
| `PRIVACY.md`, `TERMS.md`, `THIRD-PARTY-NOTICES.md` | Legal and privacy |
| `src/`, `apps/`, `tests/`, `scripts/` | Code, Mac app shell, tests, tooling |
| `.github/workflows/` | `ci`, `mac-test-build`, `release`, `deploy-pages` |

Source folders: `src/calc`, `src/convert`, `src/gpa`, `src/presets`, plus shared `src/theme`, `src/ui`, `src/lib`, `src/shared`.

## How it's built

- TypeScript, React, Vite and Vitest; no new dependencies
- Electron for the Mac app; an installable, offline-capable web app on GitHub Pages
- Reused from Noteorious: themes, settings, persistence, sounds, shortcuts, Style panel, backup, update button and release workflows
- Reused from Weather or Not: rolling digits and cached network data
- Its own name, app ID (`io.github.astronomic0.sumthing`), icon, storage keys (`sumthing.`), update address and build settings prefix (`ST_`)

## Limits to know about

- **First launch shows a Mac security warning,** because the app isn't signed with a paid Apple account.
- **The menu bar calculator needs the app running.** The global hotkey can clash with another app's, so it will be changeable.
- **Web and Mac don't sync** history, grades or settings.
- **GPA results are estimates.** Schools weight and round differently; check the scale against yours.
- **No date calculator.** Right on Time already has one.
