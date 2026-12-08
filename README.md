# Maurices RMS POC — UX prototype

A clickable HTML prototype of the Product Ops screens for the Maurices RMS Modernization POC: create a style, create a purchase order, and approve it. It follows the BRD scenarios 1–5.

- **No connection** to RMS, Oracle, any API or any AI service. All data is local sample data, saved in the browser only.
- **Desktop only:** 1440 px wide, Chrome and Edge.
- Use only the official Maurices logo (from the client or maurices.com) and brand assets that are already in the iFix screens. Do not take other logos or images from the web.

## Open it

The pages are static HTML. Either open `prototype/01-Home.html` in Chrome or Edge, or serve the folder (recommended, so pages share saved data reliably):

```bash
cd prototype && python3 -m http.server 8896
```

Then go to `http://localhost:8896/01-Home.html`.

## Pages

| Page | What it is | BRD | Status |
|---|---|---|---|
| `01-Home.html` | Start of the demo: New style, New purchase order, stats, drafts, recent records | — | First version |
| `14-Create-Style.html` | Create a style and its SKUs on one screen, in worksheet order. AI suggestion for #360 | ST-1 … ST-10 | Done |
| `15-Purchase-Order.html` | PO header, pre-packs, bulk, totals and approval on one screen | PO, PP, BK, AP-1 … AP-3 | Done |
| `16-Approvals.html` | Secondary approval queue: approve or reject with a reason code | AP-4 | First version |
| `08-Item-Search.html` | Search the sample catalogue by style or SKU; add a style to a PO | PP-1, BK-1 | First version |
| `02-Merchandise-Hierarchy.html` | Department › Class › Subclass, with the season and PI # rules | ST-5, PP-4 | First version, read only |
| `13-AI-Audit.html` | Log of AI suggestions and what the person decided | spec §5.7 | First version |
| `00-Components.html` | The design system on one page | — | — |

Screen numbers follow the iFix files; new screens start at 14. "First version" means the layout, sample data and main actions work; not every error, empty and edge state is designed yet.

## Demo path

1. **Home** → New style → `Fill sample worksheet` → `Suggest with AI` on #360 → Accept → `Submit & approve`.
2. In the result dialog, `Create PO for this style` → add packs or bulk until the total is over $25,000 → `Submit for approval`.
3. **Approvals** → Review → Approve or Reject with a reason code. The count in the navigation updates.
4. **AI audit** shows the suggestion and the decision from step 1.

## Conventions on screen

- `auto` — a value the system filled in. Change it and it becomes `edited`, with `Reset`.
- `sample` — sample data or a sample list. The real list is not known yet.
- `TBC` — a business rule that is not confirmed. The prototype uses a stand-in. See `GAP-LIST.md`.
- The primary button is never disabled. Pressing it shows what is missing, under each field.

## Sample data

- Shared sample data: `prototype/assets/data.js`. Department 279 / 201 / 415, classes 600 / 700 / 800 and subclass 282 come from the BRD; names, suppliers, prices and the rest are sample.
- Saved in the browser (`localStorage`): `rms.styleDraft`, `rms.styles`, `rms.poDraft`, `rms.pos`, `rms.poDecisions`, `rms.aiLog`, and `rms.theme` for the theme switch. To start over, clear the site data for the page in the browser.

## Design system

`prototype/design-system/project/`: rules in `README.md`, tokens in `tokens.json` and `tokens.css`, all component CSS in `components/bundle.css`, and one folder per component with a README and a preview. Pages use tokens only.

The theme switch in the top bar (Maurices RMS, Maurices web, iFix) is for comparison until the theme is confirmed (TBC).

## Files

| File | What it is |
|---|---|
| `CHANGELOG.md` | Every change, with the reason. Newest first |
| `GAP-LIST.md` | Status of every BRD requirement, every TBC and its owner, screens not built |
| `01-INVENTORY.md` | The iFix screens received and how they map to the BRD |
| `02-BRANDING-NOTES.md` | Notes on the Maurices web palette and type, used for the default look |
| `prototype/` | The prototype |
