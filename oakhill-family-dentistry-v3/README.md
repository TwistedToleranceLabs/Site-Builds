# Oak Hill Family Dentistry — V3 concept patient experience

A distinct warm, editorial family-dentistry design for Oak Hill, Newnan, Georgia. The Newsreader (Production Type, SIL OFL) / Plus Jakarta Sans typography, cream and deep-teal palette, Oak Leaf Tooth and Sparkle Brush mascots, custom SVG illustrations, photo-led storytelling, warm lighter accents and tactile rounded cards are retained. No WebGL or external animation framework.

## Preview and scope

- V3 live preview: https://d2ktbsptq6xkwr.cloudfront.net/
- Baseline: 12ccd7eda43143a7cf451f1ee859f6e109696ee1, with 27 originally served objects verified byte-for-byte.
- Revision branch: `pf/oakhill-v3-patient-experience`.
- Temporary hosting: existing V3-only CloudFront / S3 preview, noindex/nofollow. Originally planned for Nov 28–Dec 5, 2026, with existing 8-day object-expiration rule.
- V1, V2 and the shared booking API are outside this release.

## Approved improvements

1. **Safe demonstration.** All appointment actions open a sample-only preview with visit categories, preferred office day/time, language preference, fixed readonly synthetic contacts, local DEMO receipt and edit flow. No request is made to the live booking endpoint, no patient data is collected, no appointment is scheduled or confirmed; real enquiries go to the dental office.
2. **Professional copy.** Clear, empathetic, natural text across five pages and interactive states; no fabricated testimonials, outcomes, insurance savings or false confirmations.
3. **Korean-language experience.** Locally matched Korean/English concierge with localized replies, buttons and appointment preview, plus official patient forms. Korean consultations with Dr. Mike Jin by arrangement; full Korean website translation and native clinical review remain potential production steps.
4. **Concierge.** Preset topic matching, urgent-first emergency routing, no microphone, no query transmission, no free-text echo or persistent storage. Optional on-device reads only if a suitable local voice is available.
5. **Clinical trust.** Educational information, individually variable outcomes, transparent sample/team roles and sourced offers and services. Emergency concerns are routed to professional care instead of demo scheduling.
6. **Storybook Smile Studio.** The four-station Explorer and local sample certificate, clinical comparison and bridge example, and nonpredictive clear-aligner stages are educational, not diagnosis or promised treatment results.
7. **Bespoke visual design.** Retains V3's storybook palette, original illustrative system and bespoke typography with refined composition, spacing, patient pathways and photo-led interior page design.
8. **Responsive experience.** Mobile navigation, tap targets, contact and appointment preview links, responsive galleries and layout.
9. **Accessibility.** Semantic navigation, labels, contrast, keyboard tabs and comparisons, dialog and drawer focus handling, status announcements and reduced-motion support.
10. **Patient journey.** Clear real vs demonstration actions, new patient guidance, office contact and official forms.
11. **Membership and insurance.** Exact published plan pricing and benefits, searchable practice-listed insurers, eligibility and coverage verification guidance. No fabricated calculations; plans and offers must be confirmed.
12. **Performance.** Self-hosted OFL WOFF2 typefaces, responsive WebP photos, intrinsic image dimensions, lazy and deferred images, lightweight native interaction. Original source imagery retained.
13. **Release validation.** Static syntax, browser layouts, keyboard/touch and patient journeys, axe scans, cold-cache mobile network lab, exact live-file checksum verification and scoped deploy.

## Official practice information reviewed

- https://www.oakhillfamilydmd.com/
- https://www.oakhillfamilydmd.com/service/dental-implants/
- https://www.oakhillfamilydmd.com/service/clear-aligner-therapy/
- https://www.oakhillfamilydmd.com/service/emergency-dentistry/
- https://www.oakhillfamilydmd.com/service/sedation-dentistry/
- https://www.oakhillfamilydmd.com/in-house-membership/
- https://www.oakhillfamilydmd.com/insurance-financing/
- https://www.oakhillfamilydmd.com/payment-options/
- https://www.oakhillfamilydmd.com/patient-forms/
- https://www.oakhillfamilydmd.com/doctor/dr-mike-jin/
- https://www.oakhillfamilydmd.com/blog/korean-speaking-dentist-newnan-ga/

## Baseline and production boundaries

Cold-cache Chrome mobile at 375×812, 1.6 Mb/s down, 0.75 Mb/s up, 150 ms latency, reduced motion: homepage median 11,242 ms load, 1,056 ms LCP, CLS 0.179, 2,011,157 encoded resource-body bytes. Services 6,220 ms, Team 5,562 ms, New Patients 1,417 ms, Book 1,723 ms. All five pages originally fit the sampled viewports but seven functional checks failed and six of ten automated axe states contained flagged nodes.

This is a client-review concept, not a production clinical portal. Oak Hill must approve final wording, current pricing/eligibility, Korean translations, clinical and staff image permissions, and secure scheduling/privacy workflow prior to public use. Automated checks do not certify WCAG/ADA compliance, and Safari-engine testing does not replace testing on physical Apple devices.

## Final pre-deployment checks

55 layouts, 68 functional journeys, 20 automated WCAG-tagged axe states, and 53 bilingual intent tests: all passed. Local cold-mobile performance: all five pages meet LCP <= 2.5 s and CLS <= 0.10. Details: tests/release-evidence.json. Validation on the public preview follows the V3-only deployment.

## Public preview release freeze

- Deployed source: d31bbf6008d883baf92712a65a32fc627226f9e6 (V3 only).
- 76 public objects verified by SHA-256; original preview lifecycle retained.
- Final live gate: 55/55 layouts; 68/68 functional checks; 20/20 accessibility states; 5/5 page-performance gates.
- Cold-mobile homepage median: 1.50 s load, 0.912 s LCP, 0.00234 CLS, 203,254 encoded resource bytes (original 11.242 s, 0.179 CLS, 2,011,157 resource bytes).
- Full measured page results in tests/release-evidence.json. No real appointment requests transmitted.
