# CopyChip

A system-generated number with a copy button (`rms-copy`): style, SKU and PO numbers (spec §5.5).

- Monospace at 600, thin `color-border-strong` outline, `radius-sm`. Regular is 26px tall at 13px; next to titles and in result dialogs use the large size (`rms-copy--lg`), 36px tall at 16px.
- The copy button sits inside on the right with `color-accent-tint` on hover. Its focus ring is drawn inside the button so it never covers the number.
- After copying, a toast says `PO-400001 copied`. With several numbers there is also `Copy all SKU numbers`.
