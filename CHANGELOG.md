# CHANGELOG — Maurices RMS POC screen refinement

Each change lists **what** changed and **why**: usability (U), BRD requirement ID, consistency (C), or spec rule (§).
Newest batch first. Items marked **TBC** are waiting for Masood / Karthik.

---

## 2026-12-08 · Batch 7 — Sentence case everywhere

**Files:** `assets/shell.js?v=10`, `assets/hierarchy.js?v=2`, `assets/item-search.js?v=2`, `assets/ai-audit.js?v=2`, `assets/purchase-order.js?v=11`, `00-Components.html`, `02-Merchandise-Hierarchy.html`, `08-Item-Search.html`, `13-AI-Audit.html`, `design-system/project/README.md`, `design-system/project/components/Stat/README.md`, `README.md`, every page (`?v=`).

| # | What changed | Why |
|---|---|---|
| C-41 | Navigation, page titles, breadcrumbs and browser tab titles now use sentence case: Merchandise hierarchy, UDAs & UDA values, Diff groups & ranges, Location traits, Item search, AI audit. Help text: "Default supplier instructions", "Default for dept". Sample product names, role titles and codes (PO, SKU, UDA, AI) keep their capitals | C. The design system review found the navigation mixed two styles, and the DS rule said "Title Case" while its own examples were sentence case. Decision: sentence case everywhere |
| C-42 | Design system rule changed to "Sentence case everywhere … only names and codes keep their capitals" | C. Same decision; removes the contradiction |

File names (`02-Merchandise-Hierarchy.html`, `08-Item-Search.html`, `13-AI-Audit.html`) and iFix screen names in `GAP-LIST.md` and `01-INVENTORY.md` are unchanged, because they refer to the iFix source files.

---

## 2026-12-07 · Batch 6 — Reject reasons from the BRD, Maurices logo

**Files:** `assets/data.js?v=4`, `assets/approvals.js?v=2`, `16-Approvals.html`, `GAP-LIST.md`, `README.md`, `02-BRANDING-NOTES.md`, `01-INVENTORY.md`, `assets/shell.js?v=9`, `assets/brand/maurices-logo.svg`, `design-system/project/components/bundle.css?v=4`, every page (`?v=`).

| # | What changed | Why |
|---|---|---|
| C-38 | **16 Approvals reasons:** rejecting needs one of the four BRD reasons: Over OTB limit, Unacceptable IMU, Delivery window, Date extension. Approving needs no reason; the field shows `Not needed to approve`. Removed the made-up reasons (Quantities need review, Cost needs review, Other, and the two approve reasons) and the rule that Other needs a comment. Reasons are shown by name; the BRD gives no code values. | BRD 7.5 and spec §6 list these four. Spec §7: do not invent business rules |
| C-39 | **Logo rule changed:** spec §7, `README.md`, `02-BRANDING-NOTES.md` and `01-INVENTORY.md` now say: use only the official Maurices logo (from the client or maurices.com) and brand assets already in the iFix screens; do not take other logos or images from the web. | The first wording ("no real Maurices logos or product photos") was stricter than needed: Maurices is the client and the iFix screens already show its logo. The rule is there to stop images of unknown source and licence |
| C-40 | **Maurices logo in the sidebar:** the official SVG from maurices.com (`assets/brand/maurices-logo.svg`, its own azure colour, 14px tall) replaces the "R" tile and "rms workspace", with "RMS · POC" next to it. `shell.js?v=9`, `bundle.css?v=4`; the unused `.rms-brand-mark` and `.rms-brand-name` rules are removed. Same in all three themes. | C-39. iFix uses the logo in the same place. Product name wording is still **TBC** (T-14) |

---

## 2026-12-07 · Batch 5 — Demo flow end to end, first versions of iFix screens, English design system

**Files:** new pages `01-Home.html`, `02-Merchandise-Hierarchy.html`, `08-Item-Search.html`, `13-AI-Audit.html`, `16-Approvals.html` with `assets/home.js`, `hierarchy.js`, `item-search.js`, `ai-audit.js`, `approvals.js`. Changed: `shell.js?v=8`, `data.js?v=3`, `create-style.js?v=7`, `purchase-order.js?v=10`, `14-Create-Style.html`, `15-Purchase-Order.html`, `00-Components.html`, `audit-states.json` (29 states), `design-system/project/` (`README.md`, `tokens.json`, 17 component READMEs, 8 new components, `bundle.css?v=3`). Repo files: `README.md`, `GAP-LIST.md`, `01-INVENTORY.md`, `.gitignore`.

The demo now runs Home → New style → New purchase order → Approvals, with AI on the style screen and its log in AI Audit.

| # | What changed | Why |
|---|---|---|
| C-32 | **AI suggestion on 14:** `Suggest with AI` next to #360 Selling features opens an AI suggestion card under the field: Checked, Result, Why, then Accept / Edit / Dismiss. Accept and Edit fill #360; nothing changes until the person chooses. Each choice is logged for 13 · AI Audit. The text is built on the page from the long description and UDAs; no AI service is called. | §5.7 AI is explainable and the user decides. Where AI appears in the POC is **TBC** (§9 Q5); #360 was chosen because it is free text that is often left to the E-comm Copy Writer |
| C-33 | **Five new pages, all in the navigation:** 01 Home (start tiles for New style and New purchase order, stats, drafts, recent records); 16 Approvals (secondary approval queue: Pending approval / Decided, review dialog with Approve or Reject and a reason code); 08 Item Search (search, filters, Style / SKU level, pager, copyable numbers, `Add to PO`); 02 Merchandise Hierarchy (tree, details, season and PI # rules, linked styles); 13 AI Audit (stats, log, detail with Checked / Result / Why / Decision). The Approvals count in the navigation is live. The PO result dialog links to Approvals. `Add to PO` adds the style to 15. | Demo flow needs a start and an end (INVENTORY §0, §4). AP-4 (Should) as a first version. 08 and 13 fix the INVENTORY §3 findings: no sideways scroll at 1440, hierarchy numbers match the BRD data, numbers can be copied, stats add up, rows in date order |
| C-34 | **Eight design-system components:** Stat, Tabs, Search, Pager, Tree, KeyValue, Feed, StartTile, each with a README and a preview, in `bundle.css` and on 00 Components. AI suggestion header icon is now sized (16px). | §5.8 · the new pages use the same components |
| C-35 | **Design system in English:** `README.md`, every component README and every token `usage` in `tokens.json`. | The repo goes to the client team and developers |
| C-36 | **Sample data:** a 23-style sample catalogue (three PO sample styles plus generated ones, BRD hierarchy numbers), two sample POs (one pending, one approved), AP-4 reason codes, three sample AI log entries. Everything is marked `sample`; reason codes are **TBC**. Records the user creates are shown first. | Pages need data to be demoed; nothing comes from RMS |
| C-37 | **Repo files:** `README.md` (how to open, pages, data, checks), `GAP-LIST.md` (status of every BRD requirement and every TBC), `01-INVENTORY.md` coverage updated, `.gitignore` for working files. | Spec deliverables · hand-over |

**Not changed:** 14 and 15 behave as before apart from C-32 and the Approvals link. The theme switch stays until the theme is confirmed.

---

## 2026-12-07 · Batch 4 — Design system for Maurices RMS + review

**Files:** `prototype/design-system/project/` (new: `README.md`, `tokens.json`, `tokens.css`, `components/bundle.css`, 17 component folders), `prototype/review/` (new; kept by the design team, not in the repo). Pages now link `design-system/project/tokens.css` and `design-system/project/components/bundle.css`.

| # | What changed | Why |
|---|---|---|
| C-25 | Design system written for the Maurices RMS look: rules in `README.md`, every token with its use in `tokens.json`, and 17 components (Button, TextField, AutoValue, DateField, Combobox, Tag, Alert, Card, Table, Segmented, CopyChip, ActionBar, Toast, Dialog, Tooltip, EmptyState, AISuggestion), each with a README and a preview page. | §5.8 · hand-over to engineers |
| C-26 | Moved `design-system/tokens.css` → `design-system/project/tokens.css`. `components.css` and the look stylesheet are now one file: `design-system/project/components/bundle.css`. The Maurices RMS look block is at its end. | One place for the DS, in the layout the review tool reads |
| C-27 | Seven grey values in the Maurices RMS look became tokens: `color-placeholder`, `color-border-hover`, `color-divider`, `color-hover`, `color-step-ring`. Three hover greys merged into `color-hover`. | Tokens only |
| C-28 | `review/` added by the review-prototype check (kept by the design team, not in the repo): `report.html`, `divergences.json`, token check, `prototype.json` fingerprint. | Hand-over check |
| C-29 | Fixed the 5 review findings (all five fixed, as decided by the design team): date-field calendar button centred vertically; dialog close × uses `radius-sm` 6px; sidebar "R" mark 600 instead of 700; Colour and PI # selects in pre-pack lines use `control-h-sm` (30px, same as cell inputs); action bar sides 28px, aligned with the content. Review rerun: 0 open divergences. | DS rules (DateField, README Radius and shadow, Type) · consistency |
| C-30 | Pre-pack lines: **PI #** moved from the style header to its own row above the pack grid. In the header it covered "retail $39.90" by 16–21px at 1440 px, in every look. | U · readability. Files: `purchase-order.js?v=9`, `15-Purchase-Order.html` |
| C-31 | The default look is named **Maurices RMS** everywhere: theme switch, components page, design-system README, tokens, code values (`rms.theme` = `rms`, `data-look="rms"`) and comments. Saved theme choices from before fall back to the default. | A clear name for people outside the team |

---

## 2026-12-07 · Batch 3 — "Maurices RMS" look on every screen

**Files:** `prototype/design-system/` look stylesheet (new), `prototype/assets/theme-boot.js` (new), `shell.js`, `components.css`, `00-Components.html`, `14-Create-Style.html`, `15-Purchase-Order.html`, `purchase-order.js`, `audit-states.json`.
Decided by the design team after a trial on 15: calm, roomy work-tool components, colours from maurices.com.

| # | What changed | Why |
|---|---|---|
| C-19 | New default look **Maurices RMS** on all screens: Manrope, 14px body, 13px semibold labels, 16px card titles, 28px page title; inputs 38px / 8px radius, buttons 40px / 6px radius; focus = brand border + soft 3px ring; cards 12px radius with a soft shadow; 64px top bar; pill tags; alerts without a border; segmented options as separate 38px boxes. Colours are the Maurices web palette (spruce `#004F59`, azure tints, charcoal neutrals). | C · brand alignment (C-10) |
| C-20 | The top-bar switch now has three options: **Maurices RMS** (default), Maurices web, iFix. The theme is set before first paint, so pages don't flash. | Comparison until the theme is confirmed. **TBC** with Masood / Karthik |
| C-21 | Kept from the RMS spec: the left navigation and the issues list in the action bar (spec §5.3). Manrope instead of Gibson (Gibson needs a licence). | Spec rules win. Font **TBC** |
| C-22 | Pre-pack and bulk tables: tighter cells in the Maurices RMS look so the 1440 layout needs no sideways scroll. Label rows have a fixed height so a DDP / auto tag never shifts the input. | U (found in review) |
| C-23 | Copy button focus ring is drawn inside the button, so it no longer covers the number in the result dialogs. All looks. | U |
| C-24 | Components page reads the type sizes, input, button and row heights from the current look. The small button sample moved to its own row. | C · §5.8 |

**Trade-off to note:** the Maurices RMS sizes are larger than the iFix ones. On 15 at 1440 × 900, the first screen ends at the Agent field instead of Supplier instructions, so one field row fewer is visible. Spec §5.6 asks for a dense UI. iFix stays available in the switch if density matters more.

---

## 2026-12-07 · Batch 2 — 15 Purchase Order (Scenarios 2–5)

**Files:** `prototype/15-Purchase-Order.html`, `prototype/assets/purchase-order.js`, `prototype/assets/data.js` (new), `prototype/assets/datepicker.js` (new), `prototype/audit-states.json` (new). Also changed: `shell.js`, `components.css`, `create-style.js`, `14-Create-Style.html`, `00-Components.html`.
**How to open:** `15-Purchase-Order.html`, or **Create purchase order** from the Create Style result dialog. "Fill sample order form" loads the demo order.

### Shared (all screens)

| # | What changed | Why |
|---|---|---|
| C-13 | Sample data moved to one file (`data.js`) used by 14 and 15. Supplier search moved into the shell as one combobox. | C: one source, so style and PO show the same suppliers and colours |
| C-14 | New **date field**: type `MMDDYY` or `MM/DD/YYYY`, or pick from a calendar (Alt+↓, arrows, PgUp/PgDn, Enter, Esc). The calendar button is skipped by Tab. Bad dates show "Enter a date as MM/DD/YYYY." | PO-1 · §5.1 keyboard-first |
| C-15 | New **sub-heading** inside a card, and a **cell input** for quantity grids (26px, right-aligned, red when not a whole number). | PO-1…PO-6 field groups, PP-1, BK-1 |
| C-16 | Combobox: a click opens the list even when the field already has focus. Jumping to an error from the action bar no longer opens the list over other errors. | U (found in review) |
| C-17 | Empty supplier error reads "Select a supplier." (was the hint text in red). Same on 14. | U · §5.3 |
| C-18 | Components page shows the date field, sub-heading and the quantity grid with live validation. | C · §5.8 |

### 15 · Purchase Order (new screen — BRD Scenarios 2–5)

One screen with four numbered sections instead of the proposed 15–18 as separate pages. The PO header, lines, totals and approval are on one page. Header and lines are saved together.

| # | What | Requirement |
|---|---|---|
| P-01 | **PO header** grouped as Order / Dates & location / Shipping / Attributes / Additional PO info. Supplier search, PO type, department, Not before / Not after date fields. Not after must be on or after Not before. | PO-1 |
| P-02 | Location auto **42** (editable, with Reset). | PO-2 |
| P-03 | OTB end of week auto = the Saturday after Not after. | PO-3 · when Not after is itself a Saturday: **TBC** (uses the next one) |
| P-04 | Purchase type and shipping method lists show the usual values first (S10; 10 OCN, 12 TRUCK). | PO-4 |
| P-05 | Factory list. Discharge port auto **US**. For DDP suppliers the lading port (required) and agent (auto **Li & Fung**) appear. | PO-5 |
| P-06 | Supplier needed date. Supplier instructions filled from the department default and still editable. | PO-6 · default texts are sample |
| P-07 | Header and lines save as one draft (autosave) and are submitted together. | PO-7 |
| P-08 | **Pre-packs:** add a style (search filtered to the PO supplier); one line per style with packs auto-numbered 1, 2, 3; each pack = colour × size units × number of packs. | PP-1, PP-2 |
| P-09 | Inseam column appears only for styles with an inseam group. | PP-3 |
| P-10 | PI # auto per style with the rule shown next to it ("Dept 201 class 800 → crossdock"); can be changed, with Reset. | PP-4 |
| P-11 | Units per pack, units and cost per pack update as you type; line summary shows packs, units, cost, retail. | PP-5 |
| P-12 | **Bulk:** total units spread by colour **%** or **ratio**, sizes in worksheet order, waist/inseam rows when the style has them. Rounding: largest remainder so the units always add up. | BK-1, BK-2, BK-3 · rounding method **TBC** |
| P-13 | Per-SKU preview grid under each bulk line before submitting. | BK-4 |
| P-14 | **Totals:** pre-packs, bulk and PO total (units, cost, retail, markup). Worksheet total retail can be typed in; a difference shows as a warning, it doesn't block. | AP-1 |
| P-15 | Within the approval limit: one **Submit & approve** (also Ctrl+Enter). Result dialog with the copyable PO number and the lines. | AP-2 · §5.5 |
| P-16 | Over the limit: the badge says by how much, a warning explains it, Buyer and Planner of the department are ticked as recipients, optional note. The button becomes **Submit for approval**; the PO is saved as **Pending approval**. | AP-3 · limit **$25,000 on cost is sample**, basis **TBC** |
| P-17 | Right rail: section status, units / cost / retail / markup, approval status, keyboard hints, sample-data note. Totals step shows "After lines" until a line exists. | U |
| P-18 | Action bar: issues list (each jumps to its field), draft status, Discard draft with confirm. Primary button never disabled. Pack and bulk cell errors show right away under the line. | §5.3 · U |
| P-19 | 14 → 15 link: the Create Style result dialog opens a PO with that style already added; supplier and department are taken from the style. | Demo flow S1 → S2 |

**Not in this batch:** PP-6 (Should), AP-4 approver's side (Approvals queue), AP-5 save/print PO copies (button shown disabled with a note).

### Checks run
`audit-states.json` lists 15 states (components ×2 themes, style empty / errors / filled / brand / result, PO empty / errors / filled / brand / calendar / over limit / approved / pending). All pass at 1440 and 1280. Token check: no ✗ (2 ⚠ on the components page are the colour swatches in the demo grid).

### Sample data added (not from BRD, flagged in the UI)
PO types, factories, department supplier instructions, approval limit, PO number format (`PO-400001`+), the Buyer / Planner roles without names. Sample style ST-21902 now uses supplier 100457 so the demo PO has one supplier.

---

## 2026-12-07 · Batch 1 — Component set + 14 Create Style

**Files:** `prototype/00-Components.html`, `prototype/14-Create-Style.html`, `prototype/design-system/tokens.css`, `prototype/design-system/components.css`, `prototype/assets/shell.js`, `prototype/assets/create-style.js`
**How to open:** serve the `prototype/` folder (any static server) and open `14-Create-Style.html`. Local only, sample data, no API.

### Shared shell and component set (all screens)

| # | What changed | Why |
|---|---|---|
| C-01 | One token file (type, spacing, colour, radius) and one component file for every screen. | C · §5.8 |
| C-02 | New **Create** group in the sidebar: New style, New purchase order. The iFix items stay in iFix order. The ones not built in this prototype are shown disabled, not hidden. | Demo flow needs an entry point. The iFix nav had none for style/PO (inventory §0). |
| C-03 | Real "maurices" wordmark and "m" tile replaced with the neutral text "rms workspace · POC". | §7: no real Maurices logos. Wording **TBC**. |
| C-04 | Denser layout: one 48px top bar (was two rows, ~150px), 32px controls, 34px table rows, 12/13/14px type. | §5.6 dense enterprise UI. U |
| C-05 | Serif kept for the page H1 only (iFix used it on card titles too). Card titles and labels use the sans. | U: faster scanning in a data-entry tool |
| C-06 | iFix gradients flattened. Active nav: tinted background + coral bar. White on the iFix coral gradient was about 3.6:1. | Accessibility (AA 4.5:1) |
| C-07 | One status set: **tags** label a value (auto, edited, DDP, TBC); **badges** show record status. Replaces iFix's mixed Active / Ask / Assist / Act styles. | C |
| C-08 | Standard patterns for every screen: **auto** tag with **edited + Reset**, error line under each field (space kept so nothing moves), sticky action bar, copyable number, toast, dialog, empty and skeleton states, AI suggestion card (checked / result / why / Accept–Edit–Dismiss). | §5.2, §5.3, §5.5, §5.7, §5.8 |
| C-09 | Visible focus ring on every control. | §5.1 keyboard-first |
| C-10 | **Theme switch (proposal):** "iFix" (default, iFix look) or "Maurices web" (charcoal + spruce `#004F59`, read from maurices.com CSS). Remove the losing theme once decided. | Brand alignment. **TBC** (see `02-BRANDING-NOTES.md`) |
| C-11 | Lifestyle hero photo not used. | §5.6 no decorative imagery, §7 no product photos. Applies when 01 Home is rebuilt. |
| C-12 | Global search and GYAANi AI Assist from the iFix top bar are not in this prototype yet. They are unchanged in iFix. | Not needed for Scenario 1. AI scope **TBC** (§9 Q5) |

### 14 · Create Style (new screen — BRD Scenario 1)

New because no iFix screen covers style creation (inventory §0). Built in the iFix shell. Section order follows BRD 7.1 steps 2–11.

| # | What | Requirement |
|---|---|---|
| S-01 | One screen, six numbered sections in worksheet / RMS step order: Hierarchy & description → Supplier, cost & retail → DDP → Season & phase → UDAs → Colours & sizes. Tab order follows the same order. | ST-1, ST-10 (Should). Exact Buyers Worksheet layout **TBC**: BRD 7.1 step order used as a stand-in. |
| S-02 | Dept → Class → Subclass cascade. Long description; short description auto from the first 20 characters, editable. Cost zone auto 1. | ST-1 · short-description length **TBC** |
| S-03 | Supplier search by number or name, with keyboard (↑ ↓ Enter Esc). Shows a DDP / Non-DDP tag. | ST-2 |
| S-04 | Unit cost and US retail, with live markup % = (retail − cost) ÷ retail. | ST-2 · formula **TBC** |
| S-05 | Canada retail sits next to US retail. It is editable when **Zone-free** is ticked. | ST-4 · value when not zone-free **TBC** |
| S-06 | DDP section opens only for DDP suppliers: lading port (required), discharge port auto **US**, commission %. | ST-3 |
| S-07 | Season auto from the subclass last digit (1 S/S, 2 F/W, 3 A/S), with an inline error if changed to another season. Phase picked from a list. | ST-5, ST-8 |
| S-08 | UDA pick lists. **#360 Selling features** must differ from the description. **#362 Fabric content** has a one-click "tbd". | ST-6, ST-8 · numeric UDA list **TBC** (sample used) |
| S-09 | Colour group auto 700. Size group and optional inseam group. Colour × size grid with sizes in worksheet order. New colour rows start with all sizes ticked. Per-row "All", live SKU count. | ST-7 · BRD 7.1 step 11 |
| S-10 | Inline validation: rule errors appear when leaving a filled field. Empty required fields are flagged on Submit, so tabbing through doesn't light the form red. Includes the four rules in §5.3. | ST-8 · §5.3 |
| S-11 | Right rail: per-section status (Done / N left / N to fix / Not needed), supplier terms, markup, season, SKU count, keyboard hints, sample-data note. | U |
| S-12 | Sticky action bar with a single **Submit & approve** (also Ctrl+Enter). The button is never disabled. When something is missing it lists the issues (each one jumps to its field). | ST-9 · U |
| S-13 | Result dialog: style number and every SKU number, each copyable, plus "Copy all SKU numbers". | ST-9 · §5.5 |
| S-14 | Draft autosaves in the browser. Discard has a confirm step. | U (worksheet keying gets interrupted) |
| S-15 | "Fill sample worksheet" button for the demo. | Demo support. Remove for real build. |
| S-16 | Created styles are kept in local storage (`rms.styles`), so the PO screens can pick them later. | PP-1 / BK-1 prep |

**Not in this batch:** ST-11 Canada retail suggestion from the Price Guide (Should); origin-country step (BRD 7.1 step 5, not in ST-3).

### Sample data used (not from BRD, flagged in the UI)
Class/subclass names and other numbers (only Dept 279 / 201 / 415, classes 600/700/800 and subclass 282 are from the BRD), suppliers, VPN, prices, lading ports, phases, numeric UDA lists, colour codes, size groups. Style/SKU numbers use the iFix format (`ST-22000`, `ITM-120000`). Real format **TBC**.
