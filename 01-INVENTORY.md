# Step 1 — iFix Screen Inventory & BRD Mapping

> Maurices RMS Modernization POC · UX refinement · draft 2026-12-07
> Sources: 4 iFix screenshots (shared by Karthik, Dec 4) and the BRD (`MAU_RMS_Modernization_Business_Requirement_Document_BCT.docx`). Both are client files and are not in this repository.
> **TBC** = not confirmed, do not resolve without the owner.

> **Current status (batch 5, 2026-12-07): see `GAP-LIST.md`.** All 29 Must requirements are covered by 14 and 15. Should: ST-10 and AP-4 (first version, screen 16) are in; ST-11, PP-6 and AP-5 are not. New pages 01 Home, 02 Merchandise Hierarchy, 08 Item Search, 13 AI Audit and 16 Approvals are first versions. The matrix in §2 is the coverage of the **iFix screens as received**, before the prototype; the last column was added in batch 5.
>
> **Progress 2026-12-07 (batch 1):** `14-Create-Style` (prototype) covers ST-1 … ST-9 (all Scenario 1 Musts), with TBC notes on short-description length, markup formula, Canada retail when not zone-free, and numeric UDA list. Matrix below is the original iFix coverage. Changes in `CHANGELOG.md`.
>
> **Progress 2026-12-07 (batch 2):** `15-Purchase-Order` (prototype) covers PO-1 … PO-7, PP-1 … PP-5, BK-1 … BK-4 and AP-1 … AP-3 on one screen (proposed 15–18 merged). Not covered: PP-6, AP-4, AP-5, ST-11. TBC: OTB when Not after is a Saturday, approval limit basis, rounding method, PO number format.

---

## 0. Headline finding (needs Masood / Karthik's answer before polish)

**The iFix screens we have are a Product Ops *maintenance* workspace, not the BRD's *style-to-PO* flow.**

- The 4 screenshots + sidebar navigation cover: Home, Merchandise Hierarchy, UDAs & UDA Values, Diffs, Diff Groups & Ranges, Buyers, Location Traits, Item Search, Reports, Approvals, AI Audit.
- The BRD POC (§8) is five scenarios: **Create style → PO header → Pre-packs → Bulk → Submit & approve**. **None of these has a screen** in the iFix set we have, and none appears in the iFix navigation.
- So, under spec §2 priority ("screens used in the demo flow first"), **almost no existing iFix screen is in the demo flow.** Polishing the 4 screens alone would not produce a demoable POC.

**Question to raise (TBC):** Do Scenario 1–5 screens exist in iFix files we haven't received (03–07, 09–12 or later), or do we need to design them new? Spec §1 says "not a redesign from scratch", but the gap check (§2.3) allows adding what is missing for the demo flow.

---

## 1. Screen inventory

### 1a. Screens received

| # | File | Purpose (as seen) | Main content | BRD scenario | In demo flow? |
|---|---|---|---|---|---|
| 01 | `01-Product-Ops-Home` | Landing workspace for Product Ops | Greeting hero with photo, 4 KPI cards (pending approval, duplicate colours, unused UDA values, empty subclasses), Quick actions (Add UDA Value, Add Colour/Size, Edit Hierarchy, Add Buyer, Add Location Trait), recent activity, recently accessed records | None directly. Natural **entry point** for the demo; quick actions point to maintenance, not "New style" / "New PO" | Entry only — needs a demo-flow entry |
| 02 | `02-Merchandise-Hierarchy` | Browse/maintain Division → Group → Dept → Class → Subclass | Tree with search, detail panel (subclass, linked items, record ID), inline rename, "Request new Department", history | Reference data for **S1** (ST-1 dept/class/subclass, ST-5 season from subclass digit) and **S3** (PP-4 crossdock by dept/class) | No (supporting) |
| 08 | `08-Item-Search` | Read-only catalogue search | Search + 7 filters (Dept, Class, Subclass, Status, Supplier, Item level, Diff), results table (item #, description, style/SKU, hierarchy, status, supplier), pagination | Supports **S3/S4** "add a style to the PO" (PP-1, BK-1) and checking a new style after **S1** (ST-9) | Partially — as a picker/lookup |
| 13 | `13-AI-Audit` | Audit trail of AI Assist/Ask/Act actions | 5 KPI cards, filter + export, searchable table (timestamp, user/role, screen, AI level, prompt/output) | Not in BRD. Relates to spec principle §5.7 (AI explainable) and §9 Q5 | Optional (AI story) — TBC |

### 1b. Screens referenced in iFix navigation but not received

Numbering below is **inferred from the gaps (03–07, 09–12)** and the sidebar order — **TBC with Karthik**.

| Likely # | Nav item | Probable purpose | BRD relevance |
|---|---|---|---|
| 03–07? | UDAs & UDA Values | Maintain UDA lists | ST-6 (UDA pick lists, #360/#362 rules) — reference |
| 03–07? | Diffs | Maintain colours/sizes | ST-7 (colour/size/inseam grid) — reference |
| 03–07? | Diff Groups & Ranges | Size groups, colour group 700 | ST-7, BK-2 (size order = worksheet order) — reference |
| 03–07? | Buyers | Maintain buyers | AP-3 (route approval to buyer/planner) — reference |
| 03–07? | Location Traits | Maintain location traits | PO-2 location 42 — weak |
| 09–12? | Reports | Unknown | AP-5 PO copies? — TBC |
| 09–12? | Approvals | Approval queue (badge = 1) | **AP-3 / AP-4** — closest existing screen to Scenario 5 |
| ? | GYAANi AI Assist (top bar) | AI assistant panel | §5.7, §9 Q5 — TBC |

---

## 2. BRD coverage matrix (Must requirements)

Legend: ● covered · ◐ partial / reference data only · ○ not covered

### Scenario 1 — Create a style and its SKUs (BRD 7.1)

| ID | Requirement (short) | Covered by (iFix) | iFix status | Prototype |
|---|---|---|---|---|
| ST-1 | Dept/class/subclass + long desc on one screen; short desc auto; cost zone 1 | 02 (hierarchy data only) | ◐ | ● 14 |
| ST-2 | Supplier search, VPN, unit cost, US retail, live markup % | — | ○ | ● 14 |
| ST-3 | DDP: lading port, discharge port (US), commission | — | ○ | ● 14 |
| ST-4 | Canada retail next to US retail | — | ○ | ● 14 |
| ST-5 | Season auto from subclass last digit; phase list | 02 (subclass data only) | ◐ | ● 14 |
| ST-6 | UDA pick lists; #360 / #362 rules | UDAs screen (not received) | ◐ | ● 14 |
| ST-7 | Colour (group 700) / size / inseam grid → SKUs | Diffs, Diff Groups (not received) | ◐ | ● 14 |
| ST-8 | Inline validation: season, required UDAs, #360 ≠ description | — | ○ | ● 14 |
| ST-9 | One Submit & Approve; show/copy new style & SKU numbers | — | ○ | ● 14 |

### Scenario 2 — PO header (BRD 7.2)

| ID | Requirement (short) | Covered by (iFix) | iFix status | Prototype |
|---|---|---|---|---|
| PO-1 | Supplier, PO type, dept, Not Before/After with date pickers | — | ○ | ● 15 |
| PO-2 | Location default 42 | — | ○ | ● 15 |
| PO-3 | OTB EOW = Saturday after Not After | — | ○ | ● 15 |
| PO-4 | Purchase Type / Shipping Method, common values first | — | ○ | ● 15 |
| PO-5 | Factory; discharge US; DDP → lading port required, agent Li & Fung | — | ○ | ● 15 |
| PO-6 | Supplier Needed Date; dept default Supplier Instructions (editable) | — | ○ | ● 15 |
| PO-7 | Header and lines saved together | — | ○ | ● 15 |

### Scenario 3 — Pre-packs (BRD 7.3)

| ID | Requirement (short) | Covered by (iFix) | iFix status | Prototype |
|---|---|---|---|---|
| PP-1 | Add style to PO; pack grid colour × size × units; # packs | 08 (style lookup only) | ◐ | ● 15 |
| PP-2 | Several packs per style, auto-numbered | — | ○ | ● 15 |
| PP-3 | Inseam (Size2) | — | ○ | ● 15 |
| PP-4 | PI # = 1 for Dept 279 and 201/415 classes 600/700/800, else 2 | — | ○ | ● 15 |
| PP-5 | Units/pack, total units, cost per pack | — | ○ | ● 15 |

### Scenario 4 — Bulk (BRD 7.4)

| ID | Requirement (short) | Covered by (iFix) | iFix status | Prototype |
|---|---|---|---|---|
| BK-1 | Total bulk qty spread by colour % or ratio | 08 (style lookup only) | ◐ | ● 15 |
| BK-2 | Size ratio in worksheet order (not alphabetical) | — | ○ | ● 15 |
| BK-3 | Waist/inseam combinations | — | ○ | ● 15 |
| BK-4 | Per-SKU units preview before save | — | ○ | ● 15 |

### Scenario 5 — Submit & approve (BRD 7.5–7.6)

| ID | Requirement (short) | Covered by (iFix) | iFix status | Prototype |
|---|---|---|---|---|
| AP-1 | Auto totals (units, cost, retail, markup) vs worksheet total retail | — | ○ | ● 15 |
| AP-2 | One-step submit & approve within limit | — | ○ | ● 15 |
| AP-3 | Over-limit message + routed request to buyer/planner | Approvals (not received) | ◐ TBC | ● 15 |

**Summary (iFix as received):** 29 Must requirements · 0 fully covered · 8 partial (reference data / lookup only) · 21 not covered.
**Summary (prototype, batch 5):** 29 of 29 Must covered by 14 and 15. Details and TBCs in `GAP-LIST.md`.

---

## 3. Observations on the 4 received screens (input for Step 2 polish)

Not changes yet — candidates for the CHANGELOG once scope is confirmed.

### Cross-screen (consistency / spec conflicts)
1. **Real Maurices wordmark and "m" logo tile** in sidebar and top bar — conflicted with the first wording of spec §7. Since 2026-12-07, §7 allows the official logo; the sidebar shows it again (CHANGELOG C-39, C-40). Replaced earlier with a neutral product name (e.g. "RMS Workspace · POC") — TBC wording.
2. **Lifestyle product photo in the Home hero** — conflicts with §5.6 "no decorative imagery".
3. **Duplicate brand bar**: sidebar logo + top-bar wordmark + "Retail Orchestration" label take ~150 px of vertical space; GYAANi button wraps to a second row at 1440 px.
4. **Spacing is not dense** (§5.6): KPI cards, list rows and table rows use large padding; Item Search shows only 10 rows per page with 70 px rows.
5. **Display serif for all headings** (page titles, card titles) — fine for brand mood, but card-level titles in serif reduce scan speed in a data-entry tool; consider serif for page H1 only.
6. **Role naming**: "Product Operations Specialist" (Home) vs BRD "Product Ops Coordinator".
7. **Sample data vs BRD**: hierarchy uses Dept 120 Denim / 140 / 180 / 200; BRD mock data is Dept **279 Shoes**, **201/415 Toppers**, subclass **282**. Need BRD departments present for the demo (PP-4 crossdock, ST-5 season).
8. No visible **focus states** or keyboard hints beyond Ctrl K (§5.1) — check in the live build.
9. Status badges (Active, Ask/Assist/Act) use different shapes and colours per screen — unify into one status set.

### 01 Product Ops Home
- No entry to the demo flow (**New style**, **New PO**, "continue draft PO"). Quick actions are maintenance-only.
- KPI cards have no clear relation to the coordinator's style/PO workload.

### 02 Merchandise Hierarchy
- "Save name" button looks disabled (light pink) while the field is editable — ambiguous state.
- Detail panel: "Subclass 7 · Hierarchy number 7 · Record ID S001" — three IDs, unclear which is the RMS number.
- Season digit / crossdock flag are not shown on subclass/class — would help ST-5 and PP-4 explain auto values.

### 08 Item Search
- **Table overflows horizontally at 1440 px**: Supplier column is cut off; "Diff" filter is truncated.
- Sample data is inconsistent: Dept 120 (Denim) rows show "Footwear Class 8", "Dresses Class 15"; subclass shown as "5-2" instead of numeric (e.g. 282).
- Item number and Style/SKU wrap onto two lines; numbers are not copyable (§5.5).
- No row action ("Add to PO", "Open") — needed if used as the PO style picker.

### 13 AI Audit
- **KPIs don't add up**: 13 suggestions, 0 % accepted, 0 edited, 0 rejected, 4 pending → 9 unaccounted.
- First row (12/2) is out of date order vs the rest (11/18 → 11/24).
- Prompt / AI output column is truncated; no row detail showing *what was checked, result, why* and the human decision (§5.7). Subtitle promises "prompt, plan, human decision, approval chain and outcome" but the table shows only prompt + output.
- AI suggestions are about maintenance (duplicate colours, unused UDAs), not the style/PO flow — TBC what AI does in the POC (§9 Q5).

---

## 4. Proposed demo-flow screen set (for discussion, TBC)

Keeps iFix shell, navigation and numbering; new screens get new numbers after 13 so iFix files keep their names.

| Proposed | Screen | BRD | Reuses from iFix |
|---|---|---|---|
| 01 | Product Ops Home (+ New style / New PO entry) | entry | 01 |
| 14 | Create Style (one screen, worksheet order) | S1 ST-1…ST-11 | hierarchy, UDA, diff data |
| 15 | PO Header | S2 PO-1…PO-7 | — |
| 16 | PO Lines — Pre-packs | S3 PP-1…PP-6 | 08 as style picker |
| 17 | PO Lines — Bulk | S4 BK-1…BK-4 | 08 as style picker |
| 18 | PO Review · Submit & Approve (incl. over-limit) | S5 AP-1…AP-5 | Approvals |
| 13 | AI Audit (refined: check / result / why / decision) | §5.7 | 13 |
| 02, 08 | Hierarchy, Item Search (polish only) | supporting | 02, 08 |

Whether 15–17 are one screen with tabs/steps (BRD §9 "PO entry in one guided screen") or separate pages — TBC, recommend one PO screen with Header / Pre-packs / Bulk / Review sections.

---

## 5. Open questions raised by this inventory

1. Full iFix screen list and files for 03–07, 09–12 (spec §9, input list TBC).
2. Do style / PO creation screens exist anywhere in iFix? If not, OK to add them (14–18)?
3. Is the AI in the POC limited to the maintenance suggestions shown in 13, or should AI appear in the style/PO flow? (§9 Q5)
4. Keep the Maurices wordmark/colour styling from iFix, or neutralise per spec §7? (Branding notes in `02-BRANDING-NOTES.md`.)
