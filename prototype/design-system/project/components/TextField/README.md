# TextField

A field (`rms-field`): label, input (or select, or multi-line input) and a message line underneath.

- Label on top: `text-sm` 13px at 600, `color-text-2`. The label row is a fixed 22px; an `auto` or `DDP` tag or `Reset` can sit at its right without pushing the input. Required fields get a red `*` (`rms-req`).
- Inputs and selects: `control-h` 38px tall, `radius-md` 8px, 12px side padding, 14px text; `color-border-strong` outline, `color-border-hover` on hover.
- Focus: `color-primary` border plus `shadow-focus`, no outline.
- Placeholders use `color-placeholder`.
- Multi-line input (`rms-textarea`): fixed 88px tall, no resize; content scrolls inside.
- Number fields are right-aligned (`rms-input num`). Units go inside on the right with `rms-affix` (USD, CAD, %).
- Calculated values (markup %) use `rms-readout`: dashed frame, grey background, bold, not editable.
- The message line (`rms-msg`) reserves 20px from the start. It shows a grey hint, or red text on error (`is-error`), when the border turns `color-danger`.
- Disabled fields (`disabled`) are `color-disabled-bg`, with a hint giving the reason (`Set by price zone.`).
