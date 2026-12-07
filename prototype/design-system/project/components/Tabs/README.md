# Tabs

Underline tabs (`rms-tabs`) at the top of a card, for record status (Approvals: Pending approval / Decided).

- 44px tall, `text-md` at 500; the selected tab is 600 with a 2px `color-primary` underline.
- The count is a grey pill (`rms-tab-count`) and is the total for that tab. It does not change with search or filters.
- Use `role="tablist"` / `role="tab"` and `aria-selected`. Don't use a grey segmented control for this.
