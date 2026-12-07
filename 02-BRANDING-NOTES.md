# Maurices Branding Notes — for the POC UI polish

> Draft 2026-12-07 · public sources checked 2026-12-07
> Purpose: help the refined screens *feel* aligned with Maurices with the official logo and without taking other images from the web (spec §7).

---

## 0. Headline finding

**The iFix screens don't use Maurices' actual brand palette.**

| | iFix screens | maurices.com (live site) |
|---|---|---|
| Main colours | Dark plum sidebar gradient, coral→orange gradient for active nav, crimson primary buttons | Charcoal neutrals and white; teal (`azure`) and deep teal (`spruce`) used sparingly as accents |
| Headings | Display serif on page titles *and* card titles | Gibson (sans) for body and headings; Utopia Display serif for marketing only |
| Shape | 8–12 px corners, soft shadows, gradients | 2–4 px corners, flat surfaces, light grey borders |
| Logo | Real "maurices" wordmark + "m" tile | Official SVG from maurices.com, in the sidebar since C-40 (`prototype/assets/brand/maurices-logo.svg`) |
| Imagery | Lifestyle photo in Home hero | Photography-led (marketing site) — not appropriate for a data-entry tool |

So "polish toward the brand" could mean moving the colour system from plum/coral toward charcoal + spruce. **That is a visible change to the iFix look, so it needs agreement first (TBC with Masood / Karthik)** before it goes in the CHANGELOG.

---

## 1. Colour

No official brand guideline is public. The most reliable source is the **Chakra UI theme tokens in maurices.com's own CSS**. They come from the site's code, not a published brand standard.

| Token (site CSS) | Hex | Role on site (inferred) | Contrast on white |
|---|---|---|---|
| spruce-500 | `#004F59` | Deep teal accent / text | **9.28:1** AAA |
| spruce-400 | `#33727A` | Lighter deep teal | 5.48:1 AA |
| spruce-50 | `#E5EDEE` | Tint | bg only |
| azure-500 | `#55BAB7` | Brand teal (logo-like) | **2.31:1 — fails** for text and UI parts |
| azure-600 | `#449592` | Darker teal | 3.52:1 (large text / UI only) |
| azure-700 | `#224A49` | Darkest teal | 9.8:1 AAA |
| azure-50 / 100 | `#EEF8F8` / `#DDF1F1` | Light tints | bg only |
| charcoal-500 | `#414042` | Main text colour | 10.31:1 AAA |
| charcoal-300 | `#8D8C8E` | Secondary text | (check before use on white) |
| charcoal-100 | `#D9D9D9` | Borders | — |
| charcoal-25 / 10 | `#F5F5F6` / `#FBFBFB` | Panel / zebra backgrounds | — |
| lime-500 | `#D3F030` | Rare accent | 1.29:1 — highlight only |

Third-party logo-colour sites give a slightly different teal (`#48B7B2` / `#5BB7B2`) and disagree with each other, so they are unofficial.

## 2. Typography

From maurices.com CSS (Adobe Fonts):
- **canada-type-gibson** (Gibson): humanist sans, body and headings
- **utopia-std-display**: display serif
- **area-extended**: wide sans for labels, with wide letter-spacing and some uppercase
- beloved-script: promo use
- The brand name is written in lowercase ("maurices"). The logo typeface was not identified.

**Licensing TBC:** Gibson / Utopia are Adobe Fonts. Whether BCT can use them in an APEX build is unknown. Close free alternatives: **Source Sans 3** or **Lato** for Gibson.

## 3. Tone and mood

- Warm, relatable, approachable, "real" everyday style. Inclusive sizing (0–24).
- Latest brand work is a campaign ("Sophie Has a Stylist", agency Art of Something, Aug 2026), not an identity change. No logo rebrand found.
- Site UI: white background, charcoal text, small radius, restrained colour, lowercase or spaced-caps labels.

## 4. Recommendations for a dense enterprise UI (proposal, TBC)

1. **Primary action:** spruce-500 `#004F59` fill with white text. Links and focus ring: spruce-400 `#33727A`. **Never use azure-500 `#55BAB7` for text or button fills** (fails contrast).
2. **Selection and info:** azure-50/100 tints for selected rows, active nav, active tab and info banners, with charcoal text.
3. **Neutral base:** charcoal-500 for text, `#D9D9D9` borders, `#F5F5F6` panels and zebra rows. Status colours (success, warning, error) stay separate from the brand teal so "auto" and "valid" states don't get confused with brand accents.
4. **Type:** one sans (Gibson or a stand-in) everywhere, with tabular figures for quantities and costs. Serif only for the page H1, if at all. Section labels in small spaced caps (~0.06em) give a brand echo without the display fonts.
5. **Shape:** 2–4 px radius, flat surfaces, borders instead of shadows, no gradients. This also suits Oracle APEX's Universal Theme (spec §5.9).
6. **Identity:** the official logo in the sidebar with "RMS · POC" next to it, plus a "Sample data" tag (C-40). Product name wording TBC (T-14).

## 5. Sources

- maurices.com homepage CSS / theme tokens: https://www.maurices.com/
- Logo colours (unofficial): https://brandpalettes.com/maurices-logo-colors/ · https://brandpalettes.com/maurices-color-codes/
- Campaign & tone: https://www.contentgrip.com/maurices-instore-styling-campaign/ · https://www.adsoftheworld.com/campaigns/sophie-has-a-stylist
- Ownership (OpCapita, 2019): https://www.retaildive.com/news/ascena-unloads-maurices/551222
