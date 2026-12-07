# AutoValue

A default the system fills in and the user can change (spec §5.2): location 42, discharge port US, OTB end of week, PI #, short description.

- An `auto` tag at the right of the label row (`rms-tag--auto`: `color-auto` text on `color-auto-tint`).
- Once the user changes the value, the tag becomes `edited` (`rms-tag--edited`: `color-edited` text on `color-edited-tint`), followed by `Reset` (`rms-reset`). Reset brings the default back and returns focus to the input.
- Clearing an auto field and leaving it brings the default back; a blank is never saved.
- The rule is shown as the hint under the field (`Saturday after Not after`, `Dept 201 class 800 → crossdock`), so the user knows where the value comes from.
