# HyperX Fitness design rules

Every page follows this file. If something looks good but breaks a rule, the rule wins. The look comes from the gym's own posters: near-black background, electric blue, red, and heavy slanted condensed lettering.

## Colour (each colour has one job)
| Token | Hex | Job |
|---|---|---|
| `iron` | #0A0B0D | Page background. Flat, runs edge to edge. |
| `plate` | #14161A | Raised surfaces (panels, admin sidebar). |
| `rack` | #1D2027 | Inputs, hover surfaces. |
| `line` | #2B2F38 | Hairlines and dividers. |
| `chalk` | #F2F1EC | Main text. Slightly warm, like chalk, not pure white. |
| `smoke` | #A6AAB2 | Secondary text (meets accessibility contrast on iron). |
| `hyper` | #2E9BFF | Brand blue from the logo. Links, focus rings, data in charts, the "X". |
| `blaze` | #F0283C | The red from their offer banners. **Only** for the one main action on a screen and for urgency (offer, slots left, overdue). Never decoration. |
| `go` | #3DD68C | Status only: paid, done, OK. |
| `warn` | #FFB020 | Status only: due soon. |

Not allowed: purple, gradient text, glowing effects (except one: the logo X on the opening section), glassy blurred panels.

## Type
- **Display:** Barlow Condensed 800, *italic*, UPPERCASE. This is their poster lettering. Only for big headlines (≥ 40px) and big numbers.
- **Body / UI:** Barlow 400 / 500 / 600, sentence case, 16–17px, at most ~70 characters per line.
- **Numbers** (prices, stats, counters): Barlow Condensed 700 with fixed-width digits (`tabular-nums`), so they read like a scoreboard.
- No monospace labels, no small all-caps labels above headings, and no 01/02/03 section numbering.

## Shape and motif
- **The slash.** Taken from the X in their logo and the slanted "LIMITED SLOTS" bar. Section edges and the offer strip are cut at a −6° angle. This is the one signature shape. Don't use it on cards.
- Corner rounding: 4px on controls, 10px on panels, 0 on full-width bands.
- No "three equal cards" rows. Sections use uneven splits (7/5, 8/4) or lists.
- Photos: their real gym photos in black and white with a slight blue tint, like their reels.

## Motion (only two kinds)
1. A 150ms press/hover response on controls.
2. A 240ms slide for drawers, toasts and phone previews.
No fade-in on scroll and no animations that run nonstop. Everything is off when the visitor's device asks for reduced motion.

## Copy
- Their own words first: "Therapy, but make it heavy.", "Stronger every day.", real prices, real reviews, Coach Roman Shiva.
- Don't use: unlock, elevate, transform, empower, journey (unless a member said it), "welcome to".
- Buttons say what happens: "Claim my free trial", "Send reminder to 6 members", not "Get started".
- Sample data is marked once, with a small "Demo data" label.

## Icons
Lucide only, line weight 1.75, no emoji in the interface. (WhatsApp message previews may contain emoji, since that's what real messages look like.)
