# HyperX Fitness Gym, Jayanagar: pitch website plan (v2)

Status: **approved and built (27 Dec 2026). Built with Vite + React + Tailwind in `web/`; see DEMO.md for the walkthrough.**

---

## 1. What we know about the gym (from Google and Instagram)

| | |
|---|---|
| Name on posters | **HYPERX FITNESS GYM**. Google lists it as "HYPER X FITNESS". |
| Instagram | @hyper_x_fitnessjayanagar |
| Phone / WhatsApp | +91 80889 32419 |
| Location | 1st Block, Byrasandra, Jayanagar (Plus Code WHMQ+R38), near Madhavan Park |
| Google rating | **5.0★ from 27 reviews** |
| Hours | Closes 9 PM. **Opening time unknown.** |
| Services (Google) | Adult sports, CrossFit, cycling, dance fitness, steam |
| Facilities (poster) | Weight loss, weight gain, customised diet plan, BMI check, modern equipment, certified trainers, steam, shower |
| Current offer | Yearly ₹8,999 · 2 years ₹14,999, marketed as "Limited slots" |
| Brand look | Near-black background, electric blue and red, crossed-dumbbell "X" logo |
| Taglines they use | "Stronger Every Day" · "Train Smart • Stay Healthy • Live Stronger" · "Therapy, but make it heavy" · "The gym is cheaper than therapy" |
| Star coach | **Coach Roman Shiva**, named in 2 reviews ("the best trainer in the gym") |
| What reviewers praise | Cleanliness, friendly staff, well-maintained equipment, trainers who correct form, good for beginners and experienced lifters, budget-friendly |

### What the screenshots show (these become pitch points)
1. **No website.** Every other gym in the Google results has a Website button. HyperX has only Directions and Call.
2. **Name confusion on Google.** A search for "hyper x fitness jayanagar" is changed to "*hyperx* fitness jayanagar". A **different "HyperX GY…" gym (4.6★, 7+ years, has a website)** appears right below. "HRX Gym Jayanagar by Cult" is on the same map. A website plus a linked Google profile is how they keep their own name.
3. **Perfect rating, few reviews.** 27 reviews at 5.0★, while High Fitness Club nearby has 462. Review count helps decide who appears in the Google Maps results, so HyperX has a perfect score that few people see.
4. **Lots of Instagram posts, little interaction.** They post often (offers, tips, reels) but get "No comments yet" and 1 repost. Their offers reach people but there's no way to turn that into a booking.
5. **The owner replies "Thank you" to reviews by hand.** That's a sign they have no system for it.

---

## 2. Tech: Next.js (App Router) + TypeScript + Tailwind
- Pages are built ahead of time, so Google can read them. That matters for pitch point #2.
- One project with separate links: `/` (marketing), `/admin` (owner demo), `/app` (member app).
- **No backend.** Sample data is built in and saved with Zustand + localStorage, so anything you do in the demo stays until you click "Reset demo".
- Charts: Recharts, restyled to the brand. Icons: one set only (Lucide), same line weight everywhere.
- Hosting: Vercel free plan. If the deal closes, we add a real database, login and WhatsApp API to the same code.

---

## 3. Features built for this gym

These come from their own posters, reviews and Google listing, not a generic gym template.

### Marketing site (`/`)
| Section | Why it's here |
|---|---|
| **Opening section:** "Therapy, but make it heavy." in their own words, a real gym-floor photo with their blue/red tint, and one main button: **"Claim my free trial"** | Their own line, not a stock phrase. One clear main button per the conversion research. |
| **Price shown as a daily cost:** ₹8,999/yr = **₹24.65 a day**. 2 years = **₹20.55 a day**. Compared with a filter coffee or an auto ride. | Turns their existing offer into a stronger argument. |
| **Live offer strip with countdown and "slots left"**, set from the admin side | Their "Limited slots" poster made real: the number goes down as people sign up. |
| **"How busy is it right now?" crowd meter** with a best-time-to-visit chart | No local gym near them has this. It's powered by the admin check-ins (sample data). |
| **BMI check** (height and weight → result → "Book a free body assessment") | They advertise a BMI facility. This turns a visitor into an enquiry. |
| **Goal paths: Lose weight / Gain weight / Get strong**, each with the diet plan and trainer support | Matches the services on their poster. |
| **Coach Roman Shiva spotlight**, plus other trainers (names to be confirmed) | Reviewers ask for him by name. |
| **Review wall** with real Google reviews (first name, date) and a "5.0★ on Google" badge linking to their profile | Real reviews instead of made-up testimonials. |
| **Facilities:** steam, showers, CrossFit, cycling, dance fitness | Taken straight from their Google listing. |
| **Gallery** with their real photos and Instagram feed links | |
| **Map, hours, click-to-call, WhatsApp button** that stays on screen on mobile | |
| **Kannada / English toggle** on key text (optional) | A local touch that chain gyms don't offer. |

### Owner admin (`/admin`): one-click demo login, labelled DEVELOPMENT ONLY
| Module | What it fixes |
|---|---|
| **Today screen:** money collected, renewals due, at-risk members, people in the gym now, open leads | The owner sees the whole business in 10 seconds. |
| **Renewals and fees:** automatic WhatsApp/SMS reminders 7, 3 and 1 days before expiry, a UPI payment link, and "₹ recovered this month" | Late renewals are the main way gyms lose money. |
| **Offer builder (standout feature):** create an offer once (e.g. "New Year ₹8,999") and it (1) appears as the website banner, (2) is sent on WhatsApp to lapsed and expiring members, and (3) **creates an Instagram poster in their brand style** to download | They already make offers like this by hand. This does it in one click. |
| **Review booster (standout feature):** after 30 days or a 10-day streak, a member gets a WhatsApp message with a direct Google review link. A goal tracker shows "27 → 100 reviews". Suggested replies replace "Thank you". | Gets their 5.0★ in front of more people on Google. |
| **Leads:** website trial form → enquiry → trial booked → visited → joined, with automatic follow-ups | Instagram and website interest stops getting lost. |
| **Members:** profile, plan, payments, attendance, diet plan assigned, goal (loss or gain) | |
| **Check-ins:** simulated QR or fingerprint, and a busy-hours chart that also powers the public crowd meter | |
| **Trainers and staff:** shifts, attendance, PT clients, commission worked out automatically | |
| **Equipment:** list of every machine, service dates, "report a broken machine" from the floor, maintenance contract alerts | Protects the "well-maintained equipment" that reviews praise. |
| **Steam room slots** | They have steam, so this avoids clashes over who uses it when. |
| **Message log:** a phone-screen preview of every message sent, with templates in English, Kannada and Hindi | Makes the automation easy to see in the demo. |
| **Reports:** revenue, cash vs UPI, GST invoices, member losses (churn) | |

### Member app (`/app`), phone-sized
- Workout log and progress charts, weight and body measurement tracking (for loss or gain goals)
- Diet plan from their trainer (Indian meals, veg or non-veg)
- Attendance streak, check-in QR code, current plan and renew button
- Book a PT session or a steam slot

### The demo moment
On the marketing site, book a free trial (or do the BMI check) → switch to `/admin` → the lead is already there → one tap sends a WhatsApp follow-up (shown in the phone preview) → the "slots left" count on the website drops by one.

---

## 4. Not looking AI-made: design rules

1. **Design rules written before any code**, in a `DESIGN.md` file: colours (each with a job), fonts, spacing, motion.
2. **Their brand, not a template.** Near-black + electric blue + red, from their posters. No purple, and no gradient text.
3. **Fonts:** a condensed sporty display font for headings and a separate body font. No Inter for both. Numbers in a monospace font so prices and stats look like a scoreboard.
4. **Layout:** no "three equal cards" rows. Left-aligned opening section with uneven columns. Real photos with a blue/red tint, black-and-white like their reels.
5. **Copy:** their real words, prices, reviews and coach name. No "unlock your potential", "transform", "elevate".
6. **Motion:** at most two motion patterns on the page. No fade-in on every element and no animations that run nonstop.
7. **Check every page:** after each page is built I take a screenshot in the browser pane, check it against a list of ~35 "AI-made" signs, and fix what fails.
8. **Plugins:** `frontend-design` (Anthropic), and optionally UI Design Review for a final review.

---

## 5. Build order (each step gets a screenshot check)
1. `DESIGN.md` with colours and fonts, plus a set of base components
2. Marketing page: opening section, offer, pricing, BMI check, crowd meter, coach, reviews, gallery, contact
3. Admin: Today screen, renewals, offer builder, review booster, leads (connected to the trial form)
4. Admin: members, check-ins, staff, equipment, steam slots, message log, reports
5. Member app
6. Mobile check, a written demo walkthrough, put online on Vercel

## 6. Security and demo notes
- The admin login is fake and all data is sample data saved in the browser. The admin pages show a clear **"DEVELOPMENT ONLY — NOT SECURE FOR PRODUCTION"** label.
- Messages are only simulated. No keys or passwords are stored in the code.
- Every record carries a `gymId`, so the same product can later be sold to other gyms with their data kept separate.

## 7. Needed from you
- [ ] **Photos:** gym floor, equipment, steam room, trainers. Save them from Google Maps / Instagram into `assets/photos/`.
- [ ] **Logo** as an image file (ideally a PNG with transparent background) in `assets/`
- [ ] Opening time, and monthly / quarterly prices if they offer them
- [ ] Other trainers' names (Roman Shiva is the only one known)
- [ ] Kannada toggle: yes or no?
