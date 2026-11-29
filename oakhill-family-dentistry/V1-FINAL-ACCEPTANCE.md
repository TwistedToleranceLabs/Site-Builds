# Oak Hill Family Dentistry — V1 final concept acceptance

Scope: the five-page V1 design preview; preserve the established warm editorial visual direction. V2/V3, the original source baseline, the practice's real website, and the shared booking Lambda are out of scope. The design preview is not a clinical service, real scheduling system, or production patient-data collector.

## Release changes

- Strengthened low-contrast labels, keyboard access to the insurance directory, live status feedback, touch targets, focus restoration, background inertness during modal/drawer interactions, and concierge semantics. Retained reduced motion and meaningful content.
- Made insurance/payment navigation more prominent, clarified next steps for prospective patients, and verified that the appointment preview/review flow distinguishes a concept request from a confirmed visit.
- Reviewed the public practice's implant promotion, membership, insurance, sedation, orthodontic services, provider information, and language support. Clarified that the $49 consult includes the initial exam and initial X-rays; additional imaging/treatment is separate. Removed unsupported aligner-brand and enamel-safety claims, avoided guarantees, and kept official offer terms and availability subject to office confirmation. The concepts, prices, case imagery, credentials, and translations still require practice approval before production.
- Self-hosted original font families, responsive WebP doctor portraits, image sizes and lazy loading, and Three.js with licenses. Made 3D initialization deferred and optional animation libraries non-blocking. Core functionality must work when optional animation fails.
- Preserved patient-facing education, gallery, staff, insurance, navigation, call links, preview request receipt, and English/Korean concierge. Real treatment claims and translations are not clinical or native-language certification.

## Acceptance method

- Actual Chrome and Edge plus Playwright Firefox and WebKit (Safari rendering engine, not physical Apple Safari); five pages at 1440 x 900 and 375 x 812. Inspect browser errors, missing assets, overflow, single H1, preview notice, six key interactions per engine.
- Automated axe-core WCAG A/AA rules on desktop/mobile pages and open interactive states; accessibility tree receipt heading, exactly one active dialog and inert background. This is not a formal WCAG/ADA conformance audit.
- Modeled journeys: parent, senior/insurance, nervous/urgent, cosmetic, Korean-speaking, and practice-owner. These are scripted reviews, not observed human usability research.
- Performance: same 1.6 Mbps down / 0.75 Mbps up / 150 ms latency, cold-cache, reduced-motion Chrome conditions; homepage median of three runs. No real-user field metrics.
- Real booking disabled: synthetic sample details, local demo receipt only; no request to shared Lambda. Never expose or inspect private bookings.
- Preserve the approved temporary hosting lifecycle; confirm expiry before sending the concept to the client. Production requires practice review and consent for photos/case examples/claims, exact prices, eligibility, insurance participation, availability, office details, Korean translation and an approved privacy/security/scheduling integration.

Final deployed acceptance evidence will be appended after byte verification and browser regression.
