# DateField

A date field (`rms-date`, built by `assets/datepicker.js`): an input with a calendar button on the right.

- Same size as an input (38px). The calendar button is 28px, inside on the right, vertically centred, and not in the tab order.
- Type `MMDDYY` or `MM/DD/YYYY`; leaving the field formats it as `MM/DD/YYYY`. Anything that isn't a date shows `Enter a date as MM/DD/YYYY.` in red underneath.
- `Alt` + `↓` or the button opens the calendar (`rms-cal`): 264px wide, `shadow-pop`. Arrow keys move, PgUp / PgDn change month, Enter picks, Esc closes. Opens upwards when there is no room below.
- The selected date is white on `color-primary`; today has a thin outline. `Today` and `Clear` sit at the bottom.
