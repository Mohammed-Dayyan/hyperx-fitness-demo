# HyperX demo: how to show it to the owner

## The links to send
| Link | What it is |
|---|---|
| `https://<your-domain>/` | The public website. Send this first. |
| `https://<your-domain>/admin` | The owner app. One button to enter, no password. |
| `https://<your-domain>/app` | The member app, shown in a phone frame on desktop. |

All data is sample data saved in the visitor's browser. Each browser starts fresh, and **Reset demo data** in the admin sidebar restores it.

## 5-minute walkthrough (in this order)

1. **Show the problem first.** On your phone, open Google and search "hyper x fitness jayanagar". Point out:
   - Google changes the search to "hyperx" and shows a *different* HyperX gym that has a website.
   - Every gym in the results has a Website button except theirs.
   - 5.0★ is great, but High Fitness Club nearby has 462 reviews to their 27.
2. **Website (`/`).**
   - Opening section: their own line, "Therapy, but make it heavy."
   - Red strip at the top: their actual New Year offer, with a live slot count.
   - "Under ₹25 a day": their ₹8,999 price shown as a daily cost.
   - **Live crowd meter**: "How busy is it right now?" No other local gym site I've seen has this.
   - BMI check: type a weight and the site suggests a goal.
   - "Ask for Roman": their real reviews about Coach Roman Shiva.
3. **The money moment.** Book a free trial on the website with any name and a 10-digit number.
   - A WhatsApp-style confirmation appears.
   - Then open `/admin` → **Enquiries**. The booking is already there, highlighted.
4. **Today screen.**
   - The "Needs you today" list: renewals ending this week, with ₹ attached.
   - Press **Send 13 reminders**. A phone preview slides in showing the WhatsApp message.
5. **Offer builder.**
   - Change the price or name. The **Instagram poster updates live in their style**.
   - **Download** it and show them the PNG.
   - "Publish & send" pushes the offer to the website strip and WhatsApp in one go.
6. **Google reviews.**
   - "Ask N" sends review requests to the regulars.
   - Then **Demo: skip a week**: the review count goes up.
   - Show the suggested replies, which are personal instead of "Thank you".
7. **Equipment.**
   - The real-feeling open issue: "Treadmill 3 belt slipping".
   - Report a problem: the owner SMS preview appears.
   - Tie it back to their reviews, which praise well-maintained equipment.
8. **Member app (`/app`).** Workout logging with last week's weights, the weight-loss chart, Coach Roman's diet plan, and booking a session with Coach Roman.

## What's real vs sample
- **Real (from Google / Instagram):**
  - Name, phone, Instagram, location, 5.0★ / 27 reviews.
  - The review quotes, Coach Roman Shiva, the ₹8,999 / ₹14,999 offer, the facilities list, the taglines.
  - Closing time 9 PM.
- **Sample, to confirm with the owner:**
  - Opening time (5:30 AM is assumed).
  - Monthly, quarterly and half-yearly prices.
  - Other trainer names, all members, payments and check-ins.
- **Photos:** cropped from their Google and Instagram for the pitch only. Before anything goes live, get proper photos and their permission.
- **Logo:** their real logo, cut out from their Instagram profile picture (`web/public/img/brand/`). For production, ask for the original high-resolution file.

## Run it locally
```bash
cd web
npm install
npm run dev
```

## Put it online (free)
```bash
cd web
npx vercel
```
`vercel.json` handles page routing and security headers, and keeps `/admin` and `/app` out of Google. Netlify also works: `public/_redirects` is already there.

## If they say yes: what changes for production
- A real backend (e.g. Postgres with a `gym_id` on every row and row-level security), behind an API with per-gym authorization.
- OTP login for the owner and staff, with role-based access (owner, front desk, trainer).
- WhatsApp Business Cloud API with approved templates, and Razorpay UPI links/AutoPay. API keys go in a secrets manager or environment variables, never in code.
- A real QR / fingerprint check-in device feeding the crowd meter.
- Encryption at rest for the database and backups, HTTPS everywhere, and a consent and data-deletion flow for member data.
