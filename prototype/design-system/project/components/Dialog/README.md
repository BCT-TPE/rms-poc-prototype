# Dialog

A modal dialog (`rms-dialog`, opened with `<dialog>.showModal()`): the result after submitting, or confirming that a draft should be discarded.

- Up to 760px wide and the window height minus 64px, `radius-lg`, `shadow-pop`.
- Header: `space-4` top and bottom, `space-5` sides; title `text-xl` 20px at 600; close button (`rms-x`) 36px with a 20px icon on the right.
- The body scrolls. The footer is `color-surface-2` with a note on the left (`Simulated · nothing is written to RMS 19`) and buttons on the right, primary last.
- Confirmation buttons are `Cancel` plus the action itself (`Discard draft`).
- When the result dialog opens, focus is on the number's copy button.
