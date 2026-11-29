# Oak Hill Family Dentistry — V1 patient-experience revision

Palace & Facet conceptual redesign for Oak Hill Family Dentistry. This is a temporary, non-indexed review environment, not the practice's production website or scheduling system.

- Preview: https://d3i4ib07ulepol.cloudfront.net/
- AWS: profile site-builds, us-east-2, private S3 bucket oakhill-family-dmd-site-builds-350769147372, CloudFront E1U2C69M1UBLCJ.
- Original preview window: 2026-11-28 through 2026-12-05. Existing 8-day object lifecycle expiry remains enabled; retention and assets have not been extended.
- Revision branch: pf/oakhill-v1-patient-experience. Baseline commit: 12ccd7eda43143a7cf451f1ee859f6e109696ee1. V2, V3 and shared Lambda are outside scope.

## Pages and behavior

Five HTML entry points: index, services, team, new-patients and book. Retains the original editorial visual language (Cormorant Garamond, Jost, teal/white/sand), care explorer, educational 3D visualizer, case gallery, children's activities, membership estimate and insurance directory. Content uses qualified clinical language and consistent appointment paths.

The booking preview arrives pre-filled with fixed synthetic sample details, offers explicit visit/day/time/language preferences, includes a branded accessible request summary and edit path, and uses no free-text patient notes, no API call and an idempotent local DEMO reference. This is not an appointment and sends no messages. Patients are directed to the practice's official site for real care. The legacy shared booking handler is unchanged and is not called by this V1 revision. Do not use that handler for production intake. An isolated candidate handler and unit tests are included under lambda/; the candidate is not deployed. The concierge uses local informational rules, urgent call-first guidance, and no microphone input. The site keeps a restrained design-preview notice and official practice contact links. The Services and New Patients hero sections use existing office imagery; the Book page puts the request ahead of office hours on mobile and desktop. The optional spoken response uses browser speech output.

## Test and release

Run node --check on the five JavaScript modules and python -m unittest discover -s lambda -p test_preview_handler.py. See V1-REVIEW.md for the release review. The reproducible Chromium test suite is tests/client_presentation_audit.py (requires Selenium and Chrome). Run python tests/client_presentation_audit.py --output <qa-directory> for local testing, or add --url https://d3i4ib07ulepol.cloudfront.net/ for the live preview. It uses a local HTTP server and does not send real patient data.

Deploy only the five HTML pages, styles.css, booking-preview.js, motion.js, concierge.js, tech3d.js, tech-loader.js, public media/ assets used by the pages, fonts/ (including OFL licenses), and vendor/three/ (including MIT license) to the V1 bucket, with appropriate MIME types. Upload new dependencies before referring HTML. The locally hosted fonts and Three.js are licensed redistribution; below-fold images and 3D load on demand, and native browser motion runs only when appropriate, without external animation libraries. Never sync using --delete and never upload lambda/, tests, source documentation or bookings/. Invalidate CloudFront E1U2C69M1UBLCJ after upload. Restore the corresponding baseline Git files to roll back; remove only the newly introduced booking-preview.js if desired. Verify the deployed files and browser behavior. Do not alter the existing lifecycle or shared AWS resources.

Before a production launch, obtain practice approval for staff and photographs, review snapshot, case permissions, membership terms/prices/eligibility, insurance participation, clinical descriptions, office details and Korean translation. Replace local booking demo with a secure, approved scheduling integration, including privacy and operational review.

## Final concept acceptance

See V1-FINAL-ACCEPTANCE.md for the final release record. Install Playwright and its Firefox/WebKit browsers, Chrome and Edge, and axe-core (4.10.3 for the audited release). Run python tests/final_acceptance.py --axe <path-to-axe.min.js> --output <qa-directory>; --url tests the published preview, --mode browser or --mode performance limits scope. The suite uses synthetic appointment requests, not actual patient data. Inspect the JSON result for any failed rows or engine errors; an exit code alone is not acceptance. Performance is a cold-cache, reduced-motion laboratory test, not field data.

## Second performance pass

See V1-PERFORMANCE-PASS.md for baseline, experiments, final release evidence and rollback information. Run python tests/performance_trace.py --url <preview-url> --output <json-path> with Playwright and Chrome installed for three cold-cache mobile samples per page, including resource and layout-shift attribution. Native motion eliminates externally loaded GSAP, ScrollTrigger and Lenis; the actual Three.js studio remains lazy and renders at a lower pixel ratio and frame rate on narrow viewports. Original photos and practice copy remain unchanged; optimized public image derivatives are used in the HTML and gallery switching code.
