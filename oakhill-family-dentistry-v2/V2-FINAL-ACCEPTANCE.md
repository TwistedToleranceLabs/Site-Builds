# Oak Hill Family Dentistry — V2 final concept acceptance

Scope: V2 five-page concept only. Base source 12ccd7eda43143a7cf451f1ee859f6e109696ee1, verified against 28 public objects. Retain V2's bold editorial typography, dark teal / sage / cream palette, team-centric full-bleed hero and interactive education. V1, V3 and the shared booking Lambda remain unchanged. The existing temporary lifecycle is preserved.

## Approved changes

1. Sample-only modal and standalone appointment demo, no API/network submission, no real contact input or free notes, explicit local receipt and edit, urgent call-first path.
2. Working zero-WebGL education studio on both homepage and services with illustrative progress, not patient-specific diagnosis or predicted treatment timing.
3. Local bilingual concierge, no microphone, no echoed patient queries, urgent intent prioritized, optional local speech output and privacy notice.
4. Clinical and editorial copy review of all five pages, metadata and interactive text; professional language and accurate terms based on the practice's actual public pages.
5. Real vs illustrative team roles and documented clinical cases; no guarantees. Reviewed pricing/benefits/eligibility, imaging, aligner, sedation, emergency, insurance and payment statements.
6. Responsive header, semantic service actions, first-visit and payment pathways, mobile booking priority.
7. Contrast, keyboard navigation, modal/drawer focus and inert background, accessible scroll regions and status, touch targets, reduced motion.
8. Patient pathways and official links with clear business identity and preview disclosure.
9. Verified plan pricing arithmetic, static insurer directory with confirmation caveat, no fabricated savings.
10. Self-hosted DM Sans and Instrument Serif WOFF2 with OFL licenses, priority responsive hero, reserve dimensions, lazy offscreen images, native optional animation rather than render-blocking third-party libraries.
11. Preserve V2's aesthetic and polish spacing, labels and consistency.
12. Browser, functional, accessibility, performance and deployment verification; source branch and report.

## Sources reviewed

- https://www.oakhillfamilydmd.com/service/dental-implants/
- https://www.oakhillfamilydmd.com/service/clear-aligner-therapy/
- https://www.oakhillfamilydmd.com/service/emergency-dentistry/
- https://www.oakhillfamilydmd.com/service/sedation-dentistry/
- https://www.oakhillfamilydmd.com/in-house-membership/
- https://www.oakhillfamilydmd.com/insurance-financing/
- https://www.oakhillfamilydmd.com/payment-options/
- https://www.oakhillfamilydmd.com/doctor/dr-mike-jin/
- https://www.oakhillfamilydmd.com/blog/korean-speaking-dentist-newnan-ga/

## Baseline

Actual Chrome, Edge, Firefox and WebKit (Safari engine, not physical Apple devices), at 1440 x 900 and 375 x 812: 40 layouts no horizontal overflow, broken image or page exception; missing tech3d.js request on all eight Services tests. Ten Chrome axe page states; six affected, 18 flagged node instances. Cold-cache Chrome mobile lab: 1.6 Mbps down, 0.75 Mbps up, 150 ms latency, reduced-motion. Homepage median of three runs, others one run. Baseline full load (ms) index 10,360 / services 6,222 / team 7,627 / new-patients 1,277 / book 1,677. Homepage 1,885,416 encoded resource-body bytes; LCP 6,080 ms; CLS .159.

## Production boundaries

This is a design demonstration, not a real booking system. Prior to production the practice needs to approve clinical copy, offer terms, eligibility/insurance details, staff and case photography and permissions, Korean translation and a secure approved scheduling and privacy integration. Automated axe testing is not formal WCAG/ADA certification; scripted patient journeys are not observed patient behavior. Native Apple device testing remains a production check.

Local release gate passed: 50/50 layouts, 47/47 scripted interaction/journey checks and 15 axe states with zero detected violations. Cold-cache local performance and CLS gate passed. Published evidence below.

## Published acceptance — November 28, 2026 (Eastern Time)

- Code revision: 6d64c46f7c31326c640461e5ef46ca5c4cf7c07e, V2 CloudFront distribution E3AZUTVAP9NCVL; invalidation I1MPBXWYD993AI5WQAJ75GW18U. Verified HTTP 200 and exact deployed bytes for all 43 public objects (including unchanged originals, new media and fonts). No other site or Lambda resource changed. Earliest scheduled expiry December 7, 2026 at 00:00 UTC (December 6 7 PM Eastern); maintain existing December 5 review window.
- 50/50 responsive layout checks (40 at 1440/375 across four engines; 10 extra 900/320 Chrome), 47/47 interactions incl 40 cross-browser flows, six modeled journeys and one normal-motion test, 15 axe states with zero detected violations. No broken images, page exceptions, or failed initial resource requests in tested states. Test intercepted and verified no non-GET/HEAD/OPTIONS requests; booking forms used synthetic fixed data, receipt edit, urgent call link, tamper guard and no navigation with personal data. Both technology studios tested, insurance filtering, membership total, gallery bridge, child certificate PNG, team slide and bilingual urgent intent.
- Browser engines: chrome 158.0.8127.37, edge 158.0.4370.45, firefox 142.0.1, webkit 26.0. WebKit engine is not physical Apple device testing.
- Performance, same cold-cache mobile network lab method as the baseline (load and LCP in ms; homepage 3-run median; other pages individual runs):

| Page | Load before / after | LCP before / after | CLS before / after | Encoded bytes before / after |
|---|---:|---:|---:|---:|
| index.html | 10,360 / 1,505 | 6,080 / 1,300 | 0.1590 / 0.0026 | 1,885,416 / 211,929 |
| services.html | 6,222 / 976 | 900 / 800 | 0.0104 / 0.0069 | 1,061,325 / 108,793 |
| team.html | 7,627 / 1,401 | 6,352 / 1,240 | 0.0454 / 0.0037 | 1,337,321 / 190,883 |
| new-patients.html | 1,277 / 969 | 688 / 680 | 0.0253 / 0.0055 | 62,018 / 106,071 |
| book.html | 1,677 / 1,457 | 1,728 / 664 | 0.1228 / 0.0985 | 158,413 / 202,466 |

Homepage load time reduction 85.5%, LCP reduction 78.6%, encoded resource body bytes reduction 88.8%, DOMContentLoaded reduction 66.7%. No real-user measurement or performance guarantee; report all pages including any regressions. Raw evidence in device QA directory.

**Disposition:** frozen V2 client-presentation concept, pending practice approval for production only.
