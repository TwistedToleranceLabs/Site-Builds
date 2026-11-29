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

Local release gate passed: 50/50 layouts, 47/47 scripted interaction/journey checks and 15 axe states with zero detected violations. Cold-cache local performance and CLS gate passed. Final deployed evidence will follow byte verification and live QA.
