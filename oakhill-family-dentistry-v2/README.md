# Oak Hill Family Dentistry — Concept v2 (Nova-Inspired Flow in Oak Hill Palette)

Concept v2 is a second, parallel web experience for **Oak Hill Family Dentistry** (`https://www.oakhillfamilydmd.com/`, **Dr. Mike Jin, DMD**, **65 Oak Hill Blvd, Newnan, GA 30265**), modeling the editorial rhythm, interactive Bento structure, and fluid motion choreography of **Nova Dental** while honoring Oak Hill's established office colors and brand voice.

**Concept v1 (`../oakhill-family-dentistry/` and `https://d3i4ib07ulepol.cloudfront.net`) remains 100% untouched.**

## Live 7-Day Preview (`noindex, nofollow`)

- **Live Concept v2 URL:** https://d2yrb9b9ik0xr6.cloudfront.net/
- **Testing Window:** `2026-11-28` through `2026-12-05` (with an automated 8-day S3 object expiration rule)
- **Live Booking Endpoint:** Reuses the shared `oakhill-booking` AWS Lambda Function URL (`us-east-2`), writing private JSON receipts and returning instant `OH-...` reference codes.

## Dedicated Concept v2 AWS Hosting Inventory

| Resource | Identifier / Value | Region / Scope | Cleanup Note |
| :--- | :--- | :--- | :--- |
| **S3 Origin Bucket** | `oakhill-v2-site-builds-350769147372` | `us-east-2` | Private OAC-only bucket; 8-day lifecycle rule (`expire-7-day-test-preview`) |
| **CloudFront Distribution** | `E3AZUTVAP9NCVL` (`d2yrb9b9ik0xr6.cloudfront.net`) | Global | Separate preview distribution; disable & delete after 7 days |
| **Origin Access Control** | `E3UMNXKWG2QN39` (`oakhill-v2-oac`) | Global | Scoped SigV4 OAC for `oakhill-v2-site-builds-350769147372` |

## Brand System & Architecture

- **Color System (Oak Hill Original):** Deep Teal (`#004A59`, `#003F4D`), Warm Cream (`#F6F4EF`), Sage Stone (`#E2E6DF`, `#8CA39A`), Olive-Taupe (`#59594C`), Crisp White (`#FFFFFF`).
- **Typography:** `DM Sans` (editorial neo-grotesque) + `Instrument Serif` (italic display accents) — proportional typography with zero monospace/engineering styling.
- **Motion & Interaction Stack:** `Lenis` smooth scroll + `GSAP` `ScrollTrigger` card perspective stack + bespoke zero-WebGL **Architectural Precision Scan Studio** (`scan-studio.js`, interactive SVG dental arch & optical scan sweep with Month 1–6 SureSmile scrubber + 4 clinical diagnostic modes) + EN / 한국어 Web Speech Virtual Concierge.
- **Pages (`5` Total):**
  - `index.html` — Full-bleed hero, asymmetric intro with dot badge, 4-column staggered Services bento wipe, 4-card Why Families Trust Oak Hill stack, 3D Care Studio, Before/After drag-compare + 3D-printed Maryland bridge showcase, `01 / 05` Team showcase slider, Kids Smile Zone + downloadable Brave Certificate PNG, Oak Hill Smiles membership calculator, PPO/Medicare/VA searchable directory, and 3-step booking modal.
  - `services.html` — All 26 preventive, pediatric, emergency/sedation, implant, cosmetic, and clear aligner services + continuous 5-stage patient care journey.
  - `team.html` — Dr. Mike Jin, DMD profile (Dental College of Georgia, 2021; architecture background; EN/한국어), synthetic care-team role models, and authentic Newnan office interior & exterior photography tour.
  - `new-patients.html` — Interactive PPO / Medicare Advantage / VA (VACCN) directory, Oak Hill Smiles annual savings calculator (`$299`–`$399/yr`), and downloadable EN / 한국어 intake forms.
  - `book.html` — Mon–Thu hours directory, interactive 3-step appointment request, and holiday notice.

## QA & Verification Summary

- **Static HTML/Accessibility/SEO QA (`qa_audit.py`):** `10.0/10 PASS` across all 5 pages (`noindex, nofollow`, single `<h1>`, valid `JSON-LD`, `100%` image `alt` coverage, zero unlabeled buttons).
- **Isolated Blind Red-Team QA (`https://d2yrb9b9ik0xr6.cloudfront.net/`):** `PASS` (`9.1/10` initial audit -> post-fix verification `PASS` across `1440×900`, `900×900`, and `375×812` with zero horizontal overflow, zero console/network errors, `OH-20261128-160D` live booking receipt confirmed).
