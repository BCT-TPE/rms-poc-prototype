# ActionBar

The action bar fixed to the bottom of form pages (`rms-actionbar`).

- `actionbar-h` 64px tall, white, a `color-border` line on top plus `shadow-bar`.
- Left: draft status (`Draft saved 03:16 PM`) and `Discard draft` (`rms-link`, asks for confirmation first).
- Right: the primary button. The list of missing items (`rms-issues`) sits right next to it on the left: `11 to fix:` followed by a red pill per item. Each pill is clickable and jumps to its field; past four items the last pill reads `+N`.
- Before the first Submit, the right side shows progress only (`4 of 6 sections complete`) and lists no missing items.
- The primary button is never disabled.
