# Button

Primary, secondary, text and icon buttons.

Each page has one primary button (`rms-btn--primary`) for the most important action (`Submit & approve`, `Submit for approval`, `Create PO for this style`). Everything else uses the white secondary button (`rms-btn`).

- `btn-h` 40px tall, 14px sides, `radius-sm` 6px, `text-md` 14px at 500.
- Primary: `color-primary` background, white text, `color-primary-hover` on hover. **Never disabled**: with missing data it still works and marks what is missing (see ActionBar).
- Secondary: white, `color-border-strong` outline, `color-text-2` text, `color-hover` background on hover.
- Small (`rms-btn--sm`): 30px tall, 13px text. Only inside tables and dialogs, never next to a regular-size button.
- Icon (`rms-btn--icon`): 36px, no outline, `color-text-3` icon, `color-hover` on hover. Needs an `aria-label`.
- Text (`rms-btn--ghost`): `color-link`, for secondary actions inside a card (`Add pre-pack`).
- Not available yet (needs a later screen): `aria-disabled="true"`, `color-disabled-bg` background, `color-disabled-text` text, plus a `data-tip` with the reason.
- Sending (`is-loading`): keeps its colour, adds a spinner, and the label turns into a progressive (`Sending request…`).
- Actions inside a sentence use `rms-link`: same colour, bold, always underlined. A field's `Reset` uses `rms-reset`.
