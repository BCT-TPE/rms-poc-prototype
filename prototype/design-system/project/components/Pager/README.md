# Pager

The row under a table (`rms-pager`): range on the left, `Previous` / page / `Next` on the right.

- 52px tall, `text-sm` `color-text-3`, a divider above.
- Small secondary buttons. At the first or last page the button gets `aria-disabled="true"` (it is not a primary button).
- 10 rows per page in the POC. Hide the pager when there are no results.
