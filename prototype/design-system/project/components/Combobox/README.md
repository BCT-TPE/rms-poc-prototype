# Combobox

A field that searches by number or name (supplier, style, colour), built by `RMS.combo`.

- Same input as TextField, with a 16px magnifier on the left (`rms-combo-icon`); text starts at 34px.
- Clicking in or typing opens the list (`rms-listbox`): 6px padding, `radius-md`, `shadow-pop`. Jumping in from the error list does not open it.
- Each option (`rms-option`) is at least 36px tall: monospace number, name, and an optional tag on the right (DDP). Matched text is bold (`mark`).
- The row under the pointer gets `color-hover`. ↑ ↓ move, Enter or Tab picks, Esc closes.
- No match: one grey line, `No supplier matches “xyz”.`
- Opens upwards when there is no room below (`is-up`).
