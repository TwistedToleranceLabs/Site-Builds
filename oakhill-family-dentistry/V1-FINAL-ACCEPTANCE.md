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


## Deployed release evidence — November 28, 2026 (Eastern Time)

- Code revision: 1ff94dc0f678943b495934ba9f81e8c337e40cb9; CloudFront distribution E1U2C69M1UBLCJ; invalidation IC8ZUE0XEL9F539ZXP3FFTE994. All 43 public files returned HTTP 200 and exact source bytes including fonts, vendor, and original public media. Expiry rules verified: earliest scheduled expiry December 7, 2026 00:00 UTC (December 6, 7 PM Eastern), comfortably after the December 5 review window. No lifecycle or shared resource changes.
- 40/40 cross-engine page layouts; 26/26 interaction checks including normal motion and blocked animation CDN; 6/6 modeled journeys. Chrome/Edge/Firefox/WebKit tested. No layout overflow, broken image, or captured page/network errors in the tested page states. 14/14 axe states with zero detected violations. Verified one receipt dialog, receipt heading exposed and background inert. Previous client-presentation regression: 20/20 layouts and 13/13 interactions. Candidate Lambda tests 6/6; not deployed.
- Performance (milliseconds except CLS and resource-body bytes; cold-cache mobile laboratory runs; homepage median of three, other pages one run each):

| Page | Load before / after | LCP before / after | CLS before / after | Encoded bytes before / after |
|---|---:|---:|---:|---:|
| index.html | 10,556 / 1,355 | 1,444 / 908 | 0.0617 / 0.0614 | 1,901,147 / 174,365 |
| services.html | 7,705 / 1,710 | 4,508 / 1,744 | 0.1239 / 0.1232 | 1,339,004 / 257,235 |
| team.html | 6,084 / 3,410 | 4,956 / 2,068 | 0.0934 / 0.0933 | 1,015,205 / 591,881 |
| new-patients.html | 1,539 / 1,308 | 1,316 / 844 | 0.0296 / 0.0299 | 114,848 / 173,791 |
| book.html | 1,764 / 1,706 | 840 / 696 | 0.0727 / 0.0726 | 165,005 / 223,948 |

Homepage load time changed by 87.2% reduction, encoded resource body bytes by 90.8% reduction, DOMContentLoaded by 87.1% reduction. Raw baseline and final JSON evidence available in the device QA directory. These are lab comparisons; real network conditions and user devices vary. Any isolated deterioration in a metric is visible in the table rather than omitted.

**Disposition:** frozen V1 client-presentation candidate; retain production approval requirements. Do not represent as a production-ready healthcare booking system.
