# Detailed changelog

Reasoning and implementation notes behind each entry in `CHANGELOG.md`.

## 1.9.0 — 2026-12-30

- All four panels use one `Sheet` component built on a modal `<dialog>`, which traps focus, makes the page behind inert and returns focus on close.
- Footer buttons cancel `mousedown`, so a click doesn't take focus from the expression.
- Results drawn as rolling digits are hidden from screen readers, and a label on the live region around them was never announced. The text is now inside the region.
- Faded text went from 0.5–0.6 opacity to 0.72. A test holds every built-in theme to 4.5:1 at that level. Custom themes are not covered.

## 1.8.0 — 2026-12-30

- The small window (`apps/desktop/quick.ts`) is a panel that loads the same page with `#quick`, so typing goes to it without raising the main window. It hides when it loses focus.
- The key is one of a fixed list, checked in both the page and the shell. If another app has it, Style says so.
- Both windows use the same storage, so saved state now reloads when the other window changes it.

## 1.7.0 — 2026-12-30

- The Style panel and backup are Noteorious's. A backup is `{ app: "sum-thing", format: 1, data }`, and each part goes through the same parser as saved data before anything is written.
- Restoring adds history and semesters to what is there (same id or same sum and time is replaced); settings, themes, memory, conversions and the grade scale are replaced. Cached exchange rates are not included.
- CSV cells that a spreadsheet would treat as formulas are prefixed with an apostrophe.
- Custom themes are now limited to 40 and stripped to their known fields when read.
- On narrow windows the Theme and sound buttons move out of the footer; Style has both.

## 1.6.0 — 2026-12-30

- What-if is a copy of your grades held only in memory (`GpaView`), so it cannot be saved by mistake and is gone when the app quits.
- Target: needed = (target × all credits − points earned) ÷ remaining credits. Above the best a course can be worth, it says so and shows the best finish. Weighted allows for the largest level boost, so it assumes you can take those courses.
- Final exam: needed = (goal − current × (1 − weight)) ÷ weight. Needed scores round up, never down.

## 1.5.0 — 2026-12-30

- `src/gpa/model.ts` holds the maths. An average is points times credits over credits; cumulative is over every course, not an average of semester averages.
- A percentage takes the highest letter whose lower bound it reaches. No rounding first, so 89.9 is a B.
- Level boosts are skipped for any letter starting with D or F. Courses without a readable grade or positive credits are left out.
- Removing a filled-in course, a semester or resetting the scale asks for a second click.

## 1.4.0 — 2026-12-30

- Rates come from Frankfurter's v2 API (`src/convert/rates.ts`), always as every rate against the dollar, so the request does not reveal what is being converted. It is only made while Currency is on screen, at most every six hours, or when you press Refresh.
- The answer is checked and kept on the device. A pair shows the older of its two rate dates. It is marked as old when the last fetch failed, is over a day old, or the rate is over five days old.
- Only ISO currencies the system knows are listed; the service's crypto entries are left out.
- The content security policy now allows `api.frankfurter.dev` and no longer allows WebSockets to any host.

## 1.3.0 — 2026-12-30

- Each unit is a size in its category's base unit, plus an offset for temperatures (`src/convert/units.ts`). Results are rounded to 12 significant digits.
- Volumes are US measures, with the imperial gallon listed separately. A month and a year are Gregorian averages. kB and MB count in thousands, KiB and MiB in 1024s.
- Unit names match by exact case first, so `Mb` is megabits and `MB` megabytes; otherwise case is ignored and bytes win.
- Amounts accept sums such as `3*12`, read by the calculator's own parser.

## 1.2.0 — 2026-12-29

- A function or √ followed by a bracket takes only the bracket, so sin(30)^2 is 0.25. Without one it takes the next value, including its power.
- Trig results within 1e-15 of zero are zero (sin 180°), and tan at a right angle is "Not defined". Degrees are reduced modulo 360 first.
- `e` is now the constant, so huge and tiny results are written with a capital `E` (1.5E20).
- History (`src/calc/history.ts`) keeps the last 500 sums with their angle unit. `ans` is replaced by its value when saved, so reusing an entry gives the same result.
- Copying goes through the page's copy event, because the Mac app refuses every permission request, including the clipboard one.

## 1.1.0 — 2026-12-29

- `src/calc/math.ts` is a tokenizer and recursive-descent parser. Order, lowest first: + −; × ÷ and side-by-side values such as 2(3); a leading minus; ^ (right to left) and ˣ√; √; %. So −2^2 is −4 and 2^−1 is 0.5. Unclosed brackets are closed at the end. Nesting is capped at 100 and input at 500 characters.
- Percent: a bare `b%` after + or − means that share of the left side (200 + 10% = 220). Anywhere else it is b ÷ 100, so 200 + (10%) is 200.1.
- Results are rounded to 12 significant digits, and a sum that cancels to floating-point dust is zero.
- While typing, an unfinished ending is left off the live result; errors other than "unfinished" show straight away.
- Undo is the calculator's own list of lines (`src/calc/edit.ts`), because the browser's undo does not know about keypad presses.
- Settings, sounds, themes and persistence are Noteorious's. Rolling digits are Weather or Not's. The sound button goes through the packs and then off until the Style panel arrives.

## 1.0.0 — 2026-12-29

- Built from Noteorious: themes, update button and updater, release workflows, help sheet and window handling are the same code with Sum Thing's name, app ID (`io.github.astronomic0.sumthing`), update address and `ST_` build settings.
- Shortcuts differ from the earlier apps. Plain keys must reach the calculator, so every app shortcut takes a modifier (`src/ui/shortcutName.ts`): screens are ⌘1–3 in the Mac app and ⌥1–3 on the web, where browsers keep ⌘/Ctrl + number, and help is ⌘/.
- The content security policy allows no outside host until currency arrives in v1.4.0.
- The icon is a sum sign, drawn by `scripts/make-icons.mjs`.
