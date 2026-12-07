# Search

A search box with a leading icon (`rms-search`), and the tool row it sits in (`rms-tools`, `rms-result`).

- Same height and border as `rms-input`; the icon is 16px `color-text-3`, 36px left padding. Max 340px in a tool row (420px when it is the only tool).
- Search runs while typing, 200ms after the last key. No Search button.
- Filters sit in the same tool row as fields with labels (160px each). Status-type filters that belong to one column can become that column's header filter later.
- With a search or filter on, one line above the table gives the count and a `Clear` link: `2 styles match Clear`. With no results, show only the empty state.
