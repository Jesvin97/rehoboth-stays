# Project status, 29 December 2026

All code changes below are already on `main` of the website and dashboard repositories.
The website changes are live on Vercel. This pull request only adds this summary.

## Done
- Home page: simpler layout, one "Rooms" offer (guests pick how many), amenities, "Our story", nearby distances
- Guest reviews: Google reviews (4.3 rating) and short summaries of older Tripadvisor reviews from overseas guests
- Checkout: one step at a time; group, company, campus and two-room bookings go to the host by WhatsApp or phone
- Cancellation: guests choose a reason, saved on the booking in the dashboard
- Payment gateway fee defaults to 2.3% (kept from refunds; change it in dashboard Settings)
- Fixed: demo payments did not reach the confirmation page
- Room count stays at three

## Checked
- Website build, 3 website tests, 46 booking and cancellation checks with a fake payment gateway
- Dashboard: 42 tests and the Cloudflare build
- Live site: main pages load
- Not checked: real Cashfree payments, real dashboard hosting, security testing

## Still to do
1. Copy the website and dashboard code to the client's GitHub
2. Deploy the website on Hostinger and point the domain to it
3. Create the database and deploy the dashboard on the client's Cloudflare account
4. Create the client's dashboard login
5. Connect website and dashboard (shared secret), then add Cashfree keys
6. Security testing
7. Guest OTP verification

## To confirm with the client
- Room rates, and whether breakfast costs extra
- That the amenities and "Our story" details are correct (including car hire and round-the-clock hot water)
- That they are happy to show guests' names with reviews
- Google listing name and phone number should match the website
- Refunds: automatic or approved by hand
- GST number and registration number, if any
- Restore the Data Protection Board complaint line in the privacy notice before taking real bookings
