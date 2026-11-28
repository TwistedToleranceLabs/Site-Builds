# Oak Hill Family Dentistry

Palace & Facet client facelift build for **Oak Hill Family Dentistry** (Dr. Mike Jin, DMD — 65 Oak Hill Blvd, Newnan, GA 30265).

## Live 7-Day AWS Preview
https://d3i4ib07ulepol.cloudfront.net

- **Testing Window:** `2026-11-28` through `2026-12-05` (S3 bucket `oakhill-family-dmd-site-builds-350769147372` in `us-east-2` with an 8-day lifecycle expiration rule, served via CloudFront OAC distribution `E1U2C69M1UBLCJ`, `<meta name="robots" content="noindex, nofollow">` on all pages).
- **Pages Included:** `index.html`, `team.html` (Meet Our Team & Inside the Office), `services.html` (All 26 Services + 3D Studio), `new-patients.html` (Forms, Insurance Lookup & Membership), `book.html` (Hours & Appointment Request).
- **Highlights:** Architectural luxury aesthetic (`Cormorant Garamond` + `Jost`), interactive Three.js 3D clinical visualizer (`tech3d.js`), kid-captivating scroll-along Oakley adventure & 5-Little-Smiles storybook activity, interactive Oak Hill Smiles family calculator, 42-network insurance instant filter, and bilingual English / 한국어 patient paths.

Push updates into this folder whenever the concept changes, then commit to `main` and re-sync clean static assets to S3 + invalidate CloudFront `/*`.
