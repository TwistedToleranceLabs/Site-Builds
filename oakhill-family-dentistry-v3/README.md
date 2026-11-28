# Oak Hill Family Dentistry — Concept v3 (Nova Flow × Ivy Kids Family Warmth)

Concept v3 blends the clean section flow of Concept v2 (`Nova` editorial rhythm) with the warm, tactile **"familiar fun" family aesthetic** inspired by **Ivy Kids** (`https://www.awwwards.com/sites/ivy-kids`), tailored in Oak Hill Family Dentistry's brand palette for **Dr. Mike Jin, DMD** (**65 Oak Hill Blvd, Newnan, GA 30265**).

Both **Concept v1 (`../oakhill-family-dentistry/` · `https://d3i4ib07ulepol.cloudfront.net`)** and **Concept v2 (`../oakhill-family-dentistry-v2/` · `https://d2yrb9b9ik0xr6.cloudfront.net`)** remain completely independent on their own hosting.

## Live 7-Day Preview (`noindex, nofollow`)

- **Live Concept v3 URL:** https://d2ktbsptq6xkwr.cloudfront.net/
- **Testing Window:** `2026-11-28` through `2026-12-05` (automated 8-day S3 object expiration lifecycle rule `expire-7-day-test-preview`)
- **Live Booking Endpoint:** Connected to the `oakhill-booking` AWS Lambda Function URL (`us-east-2`), returning live `OH-...` reference codes with Copy Receipt support.

## Dedicated Concept v3 AWS Hosting Inventory

| Resource | Identifier / Value | Region / Scope | Cleanup Note |
| :--- | :--- | :--- | :--- |
| **S3 Origin Bucket** | `oakhill-v3-site-builds-350769147372` | `us-east-2` | Private OAC-only bucket; 8-day lifecycle rule (`expire-7-day-test-preview`) |
| **CloudFront Distribution** | `E3D6PNJI8BNFG1` (`d2ktbsptq6xkwr.cloudfront.net`) | Global | Dedicated v3 preview distribution; disable & delete after 7 days |
| **Origin Access Control** | `E27NCHZV4BZR3W` (`oakhill-v3-oac`) | Global | Scoped SigV4 OAC for `oakhill-v3-site-builds-350769147372` |

## Creative Direction & Interactive Experience (Zero WebGL)

- **Typography:** `Fraunces` (soft expressive editorial serif display & accents) + `Plus Jakarta Sans` (friendly geometric sans UI, eyebrows & proportional tabular copy — zero monospace fonts).
- **Color Palette:** Warm Storybook Paper (`#FFFDF7`), Oatmeal (`#F4EFE4`), Deep Oak Hill Teal (`#004A59` / `#003440`), Olive-Gold (`#7E7429` / `#E0C86B`), plus tactile pastel stickers (`#DCEBFF` Sky, `#FCE8B6` Buttercream, `#DDEFD4` Mint, `#FBE2DA` Blush).
- **Signature Interactions & Custom Assets:**
  - Two-tier Oak Hill Crest header collapsing into a clean off-canvas mobile drawer.
  - Full-width Family & Office Photo Carousel with pastel sky-blue prev/next controls and rounded-sheet overlaps (`28px`) above deep teal trust & review bands.
  - Asymmetric Bento cards with custom edge-peeking SVG illustrations (**Oak Leaf Tooth Mascot** & **Sparkle Brush Buddy**).
  - **Interactive Storybook Smile Studio** (3 zero-WebGL tabs): 4-station Kids' Visit Explorer + downloadable **Brave Smile Explorer Certificate PNG**, real clinical Before/After drag-compare + 3D bridge toggle, and Month 1 -> Month 6 **SureSmile SVG Arch Scrubber**.
  - Ages & Stages expandable accordions, 4-step horizontal hairline journey timeline, buttercream Oak Hill Smiles calculator & PPO/Medicare/VA directory, `01 / 05` Team showcase slider, 3-step live booking modal, and bottom-right EN / 한국어 Virtual Concierge.

## QA & Verification Summary

- **Static HTML/Accessibility/SEO QA (`qa_audit.py`):** `10.0 / 10 PASS` across all 5 HTML pages (`index.html`, `services.html`, `team.html`, `new-patients.html`, `book.html`).
- **Isolated Blind Red-Team QA (`https://d2ktbsptq6xkwr.cloudfront.net/`):** `PASS` (`9.2 / 10`: Gate 3 `9.5`, Gate 4 `9.4`, Gate 5 `8.8`), live booking ref `OH-20261128-FB27`, zero console/4xx/5xx errors across all 5 pages, zero broken images, and zero horizontal overflow across `1440×900`, `900×900`, and `375×812`.
