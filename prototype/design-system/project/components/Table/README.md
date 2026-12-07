# Table

Data tables (`rms-table`), the tick grid (`rms-matrix`, colour × size) and quantity tables with cell inputs (`rms-cell-input`).

- Tables inside a card have a `color-border` frame with `radius-md` corners.
- Header row 40px tall, `text-sm` 13px at 600, `color-text-2` on `color-surface-2`.
- Rows are `row-h` 44px with thin `color-divider` lines. The first column lines up with the card padding (`space-5`); in tables nested inside a line card it starts at 14px.
- Number columns are right-aligned with tabular figures. Total rows (`is-total`) are bold on `color-surface-2`.
- Sizes always follow the worksheet order (XS → XXL, 0 → 24), never alphabetical.
- Tick grid: ticked cells get `color-accent-tint`; checkboxes use `color-primary`.
- Cell inputs: 30px tall, `radius-sm`, right-aligned; focus is a `color-primary` border plus `shadow-focus`. Cells with no SKU are disabled (grey). A wrong entry turns the cell red (`is-error`, `color-danger-tint`) and one red line under the table names the cell. Wrong values are left out of totals.
- No sideways scroll at 1440. When a table doesn't fit, it scrolls inside its frame, never the page.
