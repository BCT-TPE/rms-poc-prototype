# GAP-LIST — Maurices RMS POC

> Status on 2026-12-07 (Batch 5). Requirement IDs are from the BRD; the descriptions here are short summaries, not BRD text.
> **TBC** = a business rule or choice that is not confirmed. The prototype uses a sample value and marks it on screen. Do not settle one without its owner.

---

## 1. BRD requirements

Legend: ● done in the prototype · ◐ first version · ○ not done

### Scenario 1 — Create a style (screen 14)

| ID | Priority | Summary | Status | Notes |
|---|---|---|---|---|
| ST-1 | Must | Hierarchy and long description on one screen; short description and cost zone filled in | ● | Short description length **TBC** (20 used) |
| ST-2 | Must | Supplier search, VPN, unit cost, US retail, markup % | ● | Markup formula **TBC** |
| ST-3 | Must | DDP: lading port, discharge port, commission | ● | |
| ST-4 | Must | Canada retail next to US retail for zone-free styles | ● | Value when not zone-free **TBC** |
| ST-5 | Must | Season from the subclass last digit; phase from a list | ● | Phase list is sample |
| ST-6 | Must | UDA lists; #360 and #362 rules | ● | Numeric UDA list is sample. AI suggestion for #360 added (C-32) |
| ST-7 | Must | Colour, size and inseam grid creates the SKUs | ● | |
| ST-8 | Must | Rules checked on entry | ● | |
| ST-9 | Must | Submit and approve in one action; new numbers shown and copyable | ● | |
| ST-10 | Should | Worksheet order | ● | Exact Buyers Worksheet order **TBC** |
| ST-11 | Should | Suggest Canada retail from the Price Guide | ○ | Needs the Price Guide rules |
| — | — | Origin country step (BRD 7.1) | ○ | Not on 14 yet. Field and list **TBC** |

### Scenario 2 — PO header (screen 15)

| ID | Priority | Summary | Status | Notes |
|---|---|---|---|---|
| PO-1 | Must | Supplier, PO type, department, Not before / Not after with date pickers | ● | PO type list is sample |
| PO-2 | Must | Location defaults to 42 | ● | Canada / e-commerce orders **TBC** |
| PO-3 | Must | OTB end of week = Saturday after Not after | ● | When Not after is a Saturday **TBC** (next one used) |
| PO-4 | Must | Purchase type and shipping method, usual values first | ● | |
| PO-5 | Must | Factory, discharge port, DDP lading port and agent | ● | Factory list is sample |
| PO-6 | Must | Supplier needed date; department supplier instructions, editable | ● | Instructions text is sample |
| PO-7 | Must | Header and lines saved together | ● | |

### Scenario 3 — Pre-packs (screen 15)

| ID | Priority | Summary | Status | Notes |
|---|---|---|---|---|
| PP-1 | Must | Add a style; pack grid by colour and size; number of packs | ● | Styles can also be added from 08 Item Search (C-33) |
| PP-2 | Must | Several packs per style, numbered | ● | |
| PP-3 | Must | Inseams for bottoms | ● | |
| PP-4 | Must | PI # 1 for crossdock departments and classes, else 2 | ● | Rule shown on 02 Merchandise Hierarchy |
| PP-5 | Must | Units per pack, total units, cost per pack | ● | |
| PP-6 | Should | Load pack breakdowns from the Order Form | ○ | Needs the Order Form format |

### Scenario 4 — Bulk (screen 15)

| ID | Priority | Summary | Status | Notes |
|---|---|---|---|---|
| BK-1 | Must | Total quantity spread by colour % or ratio | ● | Rounding method **TBC** (largest remainder used) |
| BK-2 | Must | Size ratio in worksheet order | ● | |
| BK-3 | Must | Waist / inseam combinations | ● | |
| BK-4 | Must | Units per SKU shown before saving | ● | |

### Scenario 5 — Submit and approve (screens 15 and 16)

| ID | Priority | Summary | Status | Notes |
|---|---|---|---|---|
| AP-1 | Must | Totals and markup next to the worksheet total retail | ● | |
| AP-2 | Must | Submit and approve in one action within the limit | ● | Limit $25,000 is sample; basis **TBC** |
| AP-3 | Must | Over the limit: clear message, request to buyer / planner | ● | Who receives it **TBC** |
| AP-4 | Should | Secondary approval queue with approve / reject and reason code | ◐ | 16 Approvals, first version. Reject reasons are the four in BRD 7.5. Approver roles **TBC** |
| AP-5 | Should | Buyer copy, vendor copy and pack listing as PDFs | ○ | Button shown on 15, not active. Naming convention needed |

**Totals:** 29 Must — all done. 6 Should — 2 done, 1 first version, 3 not done. Plus the origin country step.

---

## 2. TBC — business rules and choices

| # | Item | Where | Sample value used | Owner |
|---|---|---|---|---|
| T-1 | Short description length | 14 | 20 characters | Masood / Karthik |
| T-2 | Markup formula | 14, 15 | (retail − cost) ÷ retail | Masood / Karthik |
| T-3 | Canada retail when not zone-free | 14 | Not editable | Masood / Karthik |
| T-4 | Numeric UDA lists, phase list, PO type list, factory list | 14, 15 | Sample lists | Masood / Karthik |
| T-5 | OTB end of week when Not after is a Saturday | 15 | The next Saturday | Masood / Karthik |
| T-6 | Approval limit and what it is based on | 15, 16 | $25,000 of cost | Masood / Karthik |
| T-7 | Bulk rounding method | 15 | Largest remainder | Masood / Karthik |
| T-8 | PO number and style / SKU number format | 14, 15 | iFix format | Masood / Karthik |
| T-9 | Location for Canada and e-commerce orders | 15 | 42 for all | Masood / Karthik |
| T-10 | Approver roles; reason code values for the four BRD reject reasons | 16 | Buyer; reasons shown by name only | Masood / Karthik |
| T-11 | Where AI appears in the POC (spec §9 Q5) | 14, 13 | #360 suggestion, built on the page | Masood / Karthik |
| T-12 | Final theme | All | Maurices RMS look, with a switch to Maurices web and iFix | Masood / Karthik |
| T-13 | Brand font licence (Gibson) | All | Manrope | Masood / Karthik |
| T-14 | Product name in the sidebar | All | Maurices logo + "RMS · POC" | Masood / Karthik |
| T-15 | Who can maintain the hierarchy, and how it is approved | 02 | Read only | Masood / Karthik |
| T-16 | Missing iFix screens (03–07, 09–12) and whether style / PO screens exist in iFix | — | New screens 14, 15, 16 | Karthik |

---

## 3. Screens

| Screen | Status | What is left |
|---|---|---|
| 01 Home | First version | Real stats per role; what "recent" includes |
| 02 Merchandise Hierarchy | First version, read only | Maintenance (rename, add, deactivate) once T-15 is answered |
| 08 Item Search | First version | Column filters, sort, saved searches; real catalogue size |
| 13 AI Audit | First version | Export; entries from any other AI feature (T-11) |
| 14 Create Style | Done | ST-11, origin country |
| 15 Purchase Order | Done | PP-6, AP-5 |
| 16 Approvals | First version | Final roles and reason codes (T-10); notification to the requester |
| UDAs, Diffs, Diff Groups, Buyers, Location Traits, Reports | Not built | Shown disabled in the navigation. Files not received (T-16) |
| Global search, AI assistant in the top bar | Not built | AI scope (T-11) |

"First version" means: layout, sample data and the main actions work. Error, empty and edge states beyond the main ones are not all designed yet.
