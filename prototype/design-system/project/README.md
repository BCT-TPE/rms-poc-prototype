# Maurices RMS POC Design System

The design system for the Maurices RMS Modernization POC: the Product Ops screens to create a style and a purchase order. The look is called **Maurices RMS**: calm, roomy work-tool components with the maurices.com palette. The prototype pages are `00-Components.html` (this system on one page), `01-Home.html`, `14-Create-Style.html`, `15-Purchase-Order.html` and `16-Approvals.html` for the demo flow, and `02-Merchandise-Hierarchy.html`, `08-Item-Search.html` and `13-AI-Audit.html` as first versions of iFix screens.

These are the rules for the people and agents who build from it. They name tokens and components directly. `tokens.json` holds the values.

## Scope

- Desktop only: 1440 px wide, Edge and Chrome (spec §7). No phone or tablet layouts.
- The prototype's top bar has a theme switch with three options: Maurices RMS (default), Maurices web and iFix. This system documents Maurices RMS only; the other two are for comparison. The final theme is **TBC** with Masood and Karthik.
- No connection to RMS, Oracle or any API. All data is local sample data. Sample values are tagged `sample`; rules not yet decided are tagged `TBC`.

## Content

- Interface text is in English. Sentence case everywhere: buttons, navigation, page titles, tabs, labels and help text (`Submit & approve`, `New purchase order`, `Item search`). Only names and codes keep their capitals (Maurices, PO, SKU, AI, UDA).
- Required fields have a red asterisk (`color-danger`). The primary button is never disabled. Pressing it marks the missing fields in red and scrolls to the first one. The action bar lists each missing item, and a toast says in one sentence how many are left.
- Errors sit in one line directly under the field (`rms-msg`). That line is reserved from the start, so nothing below moves when an error appears.
- Rule errors appear when the user leaves a field that has a value. Empty required fields turn red only after Submit, so tabbing through the form does not turn the page red.
- Values the system fills in are tagged `auto`. Once the user changes one it becomes `edited`, with `Reset` beside it. Clearing an auto field and leaving it brings the default back (spec §5.2).
- Number fields accept numbers only. A wrong entry gets a red border and one line (`Numbers only.`, `packs must be a whole number.`), and is left out of the totals.
- Every number the system creates (style, SKU, PO) can be copied in one click, so nobody retypes it (spec §5.5).
- No browser `title` tooltips. Short hints use `data-tip` (dark, one line).
- No emoji, no exclamation marks.

## Colour

- The page uses `color-bg`; content sits on `color-surface` cards with a `color-border` outline and `shadow-card`.
- Four text levels: `color-text` for headings and values, `color-text-2` for labels and body, `color-text-3` for help text, `color-placeholder` for placeholders.
- Spruce `color-primary` is only for things you can click: primary button, links, focus, current nav item, selected controls, checkboxes. Light azure `color-accent-tint` means "selected" or "in use".
- Azure-500 `#55BAB7` has only 2.3:1 contrast. Don't use it for text or button backgrounds.
- Each status has a text colour and a background: green `color-success` (Approved, Done, Within limit), amber `color-warning` (Pending approval, Over limit, TBC, sample), red `color-danger` (errors, required), blue `color-info` (general information).
- `auto` is blue (`color-auto`); `edited` is amber (`color-edited`).
- Focus: inputs get a `color-primary` border plus `shadow-focus`; buttons and links get a 2px `color-focus` outline.

## Type

- Manrope (Google Fonts), falling back to Segoe UI and system-ui. The Maurices brand typeface, Gibson, needs a licence and is not used yet (**TBC**).
- Numbers people check character by character use monospace (`rms-mono`, `rms-copy`).
- Six sizes only: `text-xs` 12, `text-sm` 13, `text-md` 14, `text-lg` 16, `text-xl` 20, `text-2xl` 28. Always write `var(--text-…)`.
- Weights 400, 500 and 600 only. 700 is only for matched text in search menus (`mark`).
- No all-caps. Sub-headings (`rms-subhead`) and navigation group names use sentence case.

## Spacing and layout

- Left navigation `sidebar-w` 232px; top header `topbar-h` 64px with only the breadcrumb, theme switch and user.
- Content has 28px sides, `space-6` on top, and is at most `content-max` wide. Form pages have a main column and a summary rail on the right (`rail-w` 264px), `space-4` apart.
- Cards: `radius-lg` corners. Header 14px top and bottom, `space-5` sides, at least 52px tall. Body `space-4` top and bottom, `space-5` sides. `space-4` between cards.
- Forms use a 12-column grid with `rms-col-2/3/4/5/6/8/12` only; `space-5` between columns and `space-2` between rows.
- The bottom action bar is `actionbar-h` 64px, fixed to the bottom, white with a top line and `shadow-bar`.

## Sizes

| Kind | Component | Spec |
|---|---|---|
| Fixed | Input, select, date | `control-h` 38px tall, `radius-md`, 12px side padding, 14px text |
| Fixed | Button | `btn-h` 40px tall, `radius-sm`, 14px sides, 14px text at 500 |
| Fixed | Small button, table cell input | `control-h-sm` 30px tall, `radius-sm` |
| Fixed | Multi-line input | `textarea-h` 88px, no resize; content scrolls inside |
| Fixed | Close button (×) | 36px button, 20px icon |
| Fixed | Tag | 18px tall, `radius-pill`, 12px at 600 |
| Grows | Card | Fills the main column |
| Grows | Table | Fills the card; no sideways scroll at 1440; wider tables scroll inside their frame |
| Grows | Dialog | Up to 760px wide and the window height minus 64px; the middle scrolls |
| Text | Buttons, tags, tabs | Never truncated or wrapped; shorten the copy instead |
| Text | Help, hints, errors | Wrap; never truncated |

## Radius and shadow

- `radius-lg` for cards, dialogs and toasts; `radius-md` for inputs, alerts, segmented options and inner table frames; `radius-sm` for buttons, menu options and table cell inputs; `radius-pill` for tags and badges.
- Four shadows only: `shadow-card`, `shadow-pop` (anything floating: menus, calendar, toasts, dialogs), `shadow-focus` and `shadow-bar`.

## Using the components

Details are in each component's guide.

- Button: one primary button per page, never disabled. Other buttons that only work on a later screen use `aria-disabled="true"` plus a `data-tip` explaining why.
- Field: label on top. The label row is a fixed 22px, so `auto` or `DDP` tags never push the input down. The `rms-msg` line underneath holds the hint or the error.
- Menus and the calendar work from the keyboard (↑ ↓ Enter Esc) and open upwards when there is no room below. Jumping to a field from the error list does not open its menu.
- A tag marks a property of one value (auto, edited, DDP, TBC, sample). A badge marks the status of a record (Draft, Approved, Pending approval) and starts with a dot.
- Alerts: information, warning, error and success share one shape: 8px corners, 13px text, no outline; only the background and icon colour change. Any action the user needs to take is written into the same sentence.
- Action bar: draft status and `Discard draft` on the left; on the right, the list of missing items sits right next to the primary button. Each item is clickable and jumps to its field.
- Dialog: the result dialog after submitting shows only the result and the copyable numbers, with the main action at the bottom right.
- List pages (Item search, AI audit, Approvals): tabs for record status (`Tabs`), then one tool row with search and filters (`Search`), a result line when a search or filter is on, the table, and a pager (`Pager`). Rows that open a record show the pointer; the last column holds a small button (`Review`, `View`, `Add to PO`).
- Home: two start tiles (`StartTile`), one row of stats (`Stat`), then drafts and recent records (`Feed`). Numbers in a stat row must add up.
- Reference data (Merchandise hierarchy): a tree on the left (`Tree`), details on the right (`KeyValue`). When the system derives a value from this data, an info alert names the rule and its BRD ID.

## Keyboard

- Tab order follows the worksheet's field order (spec §5.1).
- `Ctrl` + `Enter` submits. Dates can be typed as `MMDDYY`; `Alt` + `↓` opens the calendar. The calendar button is not in the tab order.

## Motion

- Short fades only: toasts enter in 180ms; button and input colour changes take 120ms. All motion is off when the system asks for reduced motion.
