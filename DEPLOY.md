# Deploying the Nuraya Nights site (Vercel)

1. Import this folder as a Vercel project (framework: Other, no build command, output directory: `.`).
2. Live calendar (optional but recommended):
   - In Uplisting go to Connect > API and copy the API key (the account owner can see it).
   - Run `UPLISTING_API_KEY=... node scripts/list-uplisting-properties.mjs` to see each property's Uplisting id.
   - Add `UPLISTING_API_KEY` and `UPLISTING_PROPERTY_IDS` (see `.env.example`) in Vercel > Settings > Environment Variables, then redeploy.
   - Until these are set, property pages show a "Check dates on the booking page" button instead of the calendar.
3. The calendar function is `api/availability.js`. The key never reaches the browser.
4. Forms: `api/enquiry.js` emails the contact and landlord forms through Resend. Add `RESEND_API_KEY`, plus `ENQUIRY_FROM` (a sender on a domain verified in Resend) and optionally `ENQUIRY_TO` (default nurayanights@gmail.com). Without a verified domain Resend only delivers to the account owner.
