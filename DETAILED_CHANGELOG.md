# Detailed changelog

Reasoning and implementation notes behind each entry in `CHANGELOG.md`.

## 1.0.0 — 2026-12-29

- Built from Noteorious: themes, update button and updater, release workflows, help sheet and window handling are the same code with Sum Thing's name, app ID (`io.github.astronomic0.sumthing`), update address and `ST_` build settings.
- Shortcuts differ from the earlier apps. Plain keys must reach the calculator, so every app shortcut takes a modifier (`src/ui/shortcutName.ts`): screens are ⌘1–3 in the Mac app and ⌥1–3 on the web, where browsers keep ⌘/Ctrl + number, and help is ⌘/.
- The content security policy allows no outside host until currency arrives in v1.4.0.
- The icon is a sum sign, drawn by `scripts/make-icons.mjs`.
