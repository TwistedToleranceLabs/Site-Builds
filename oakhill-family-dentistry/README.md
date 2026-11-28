# Oak Hill Family Dentistry

Palace & Facet client facelift build for **Oak Hill Family Dentistry** (Dr. Mike Jin, DMD — 65 Oak Hill Blvd, Newnan, GA 30265).

## Live 7-Day AWS Preview & Backend (`us-east-2`)
- **Live HTTPS Website:** https://d3i4ib07ulepol.cloudfront.net
- **Live Booking API (Lambda Function URL):** `https://g3rxwuwlkzxxknvkm77t3wsqb40xnhyv.lambda-url.us-east-2.on.aws/`
- **Testing Window:** `2026-11-28` through `2026-12-05` (`<meta name="robots" content="noindex, nofollow">` on all pages).

### AWS Resources Created for Preview (`site-builds` project `350769147372`)
1. S3 Bucket (`us-east-2`): `oakhill-family-dmd-site-builds-350769147372` (private OAC-locked, explicit `DenyBookings` on `bookings/*`, and an **8-day auto-expiration lifecycle rule**)
2. CloudFront Distribution (`E1U2C69M1UBLCJ`) + Origin Access Control (`E1PTLP8MQYTK7Y`)
3. Lambda Function (`us-east-2`): `oakhill-booking` + IAM Role `oakhill-booking-role`

### Pages & Upgraded Features
- `index.html`, `team.html` (Meet Our Team & Office Tour), `services.html`, `new-patients.html`, `book.html`
- **Bespoke Luxury Design:** `Cormorant Garamond` + `Jost` typography, pure 3-tone `#FFFFFF` / `#263B3D` / `#D4C4A8` architectural palette, `4px` sharp controls, `1px` hairline cards & FAQ dividers.
- **Interactive 3D Studio (`tech3d.js`):** Real-time Three.js visualizer for 3D CBCT, 3D Intraoral Scanner (with **Month 1 → Month 6 SureSmile aligner progression scrub**), GLO Whitening, and Gentle Sedation.
- **Documented Before & After Smile Gallery:** Drag-compare slider featuring Dr. Mike Jin's real cases (`Case 1: Crowns & Veneers #7–#10`, `Case 2: Youth 3D-Printed Maryland Bridge`).
- **Kid-Captivating Interactive Storybook (`#kids-adventure`):** Scroll-along *Oakley the Smiling Tooth* companion, 5-Little-Smiles interactive activity, and **printable PNG Brave Smile Explorer Certificate** generator.
- **Live Bilingual Concierge (`concierge.js`):** Grounded English & 한국어 voice/chat assistant.
- **Conversion Tools:** Live Lambda booking confirmation (`OH-...` reference receipts), Oak Hill Smiles family calculator, and 42-network insurance search.

Push updates into this folder whenever the concept changes, then commit to `main`, sync web assets to S3 (without deleting `bookings/`), and invalidate CloudFront `/*`.
