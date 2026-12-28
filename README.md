# Ambattu Rehoboth Stays — website front end

Next.js 15 (App Router) + TypeScript + Tailwind CSS v4. Booking with full payment through Cashfree.

Design: layout and typography after tajhotels.com (serif headings, tracked uppercase labels, square buttons, gold ornaments), homestay details after voyehomes.com (amenity badges, trust strip, callback request). Fonts: Cormorant Garamond + Jost, self-hosted via @fontsource. Colours: the Rehoboth green palette in `src/app/globals.css`.

## Run it

```bash
npm install
cp .env.example .env.local   # optional — the site runs without keys
npm run dev                  # http://localhost:3000
```

Without Cashfree keys the checkout runs in **mock mode**: a test payment window lets you simulate a successful or failed payment, so the whole flow can be demoed. Without an OTP provider, any 4-digit code is accepted.

## Pages

| Route | What it is |
| --- | --- |
| `/` | Homepage — hero slideshow + availability search, story, rooms (filter, save), experiences, food, offers (copy code), around us, reviews, FAQ, WhatsApp chat |
| `/rooms` | All rooms with date and guest search |
| `/rooms/[slug]` | Room detail — gallery, rate plans, add-ons, live price card |
| `/book` | Checkout — edit trip, guest details, GST invoice, coupons, full payment via Cashfree, cancellation timeline |
| `/book/confirmed` | Confirmation |
| `/policies` | Payment & cancellation, house rules, privacy |

## Where to edit content

Everything in `[brackets]` is placeholder copy.

- `src/lib/site.ts` — name, phone, WhatsApp number, address, hosts
- `src/lib/rooms.ts` — rooms, **nightly rates (sample values)**, capacity, extra-adult charge
- `src/lib/pricing.ts` — add-ons, coupon codes, GST rate
- `src/lib/content.ts` — hero captions, experiences, nearby places, reviews, FAQs, house rules
- `src/lib/cancellation.ts` — refund rules (days before check-in, for display: 16+ days 75% back, 3-15 days 50%, last 3 days none). The dashboard setting is the real rule.
- Photos: replace the `<Photo>` placeholders with `next/image` once photos are in `public/photos/`

## Booking system: the dashboard

The booking dashboard ("Homestay Desk", a separate project) owns rooms, prices, availability, bookings, payments and refunds. This website never touches a database: its server calls the dashboard through signed requests (`src/lib/dashboard-api.ts`; see the dashboard's `INTEGRATION.md`).

1. Run the dashboard (for example on port 3002), then in it: `npm run db:migrate` and `npm run seed:catalog`.
2. Website `.env.local`: `DASHBOARD_API_URL=http://localhost:3002` and `DASHBOARD_API_SECRET` (same value as the dashboard's `WEBSITE_API_SECRET`), plus `CASHFREE_APP_ID`, `CASHFREE_SECRET_KEY`, `CASHFREE_ENV=sandbox`.
3. `POST /api/pay/order`: the dashboard prices the stay and holds the dates; the website creates a Cashfree order for that amount (order id = booking code).
4. After the Cashfree window, `POST /api/pay/verify` asks Cashfree whether the order is paid and reports it to the dashboard; the webhook (`/api/pay/webhook`) and the return page (`/book/return`) do the same, so a paid booking is saved even if the guest closes the tab. The browser is never trusted.
5. Guests cancel at `/book/cancel` (booking ID + mobile number). The dashboard decides the refund from the dates (`src/lib/cancellation.ts` only draws the policy on screen) and sends it through Cashfree.
6. Without Cashfree keys the site runs in demo mode and saves nothing.

## Still needed

- A real mobile-number OTP (needs an SMS provider with DLT registration; removed for now because the old stub accepted any code)
- WhatsApp/email confirmations after payment
- The admin dashboard

## Deploy

Works on Vercel out of the box: import the repo and add the environment variables.
