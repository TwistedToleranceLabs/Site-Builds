# Oak Hill Family Dentistry — V1 patient-experience revision

Palace & Facet conceptual redesign for Oak Hill Family Dentistry. This is a temporary, non-indexed review environment, not the practice's production website or scheduling system.

- Preview: https://d3i4ib07ulepol.cloudfront.net/
- AWS: profile site-builds, us-east-2, private S3 bucket oakhill-family-dmd-site-builds-350769147372, CloudFront E1U2C69M1UBLCJ.
- Original preview window: 2026-11-28 through 2026-12-05. Existing 8-day object lifecycle expiry remains enabled; retention and assets have not been extended.
- Revision branch: pf/oakhill-v1-patient-experience. Baseline commit: 12ccd7eda43143a7cf451f1ee859f6e109696ee1. V2, V3 and shared Lambda are outside scope.

## Pages and behavior

Five HTML entry points: index, services, team, new-patients and book. Retains the original editorial visual language (Cormorant Garamond, Jost, teal/white/sand), care explorer, educational 3D visualizer, case gallery, children's activities, membership estimate and insurance directory. Content uses qualified clinical language and consistent appointment paths.

The booking preview uses fixed synthetic sample details, no free-text patient notes, no API call and an idempotent local DEMO reference. This is not an appointment and sends no messages. Patients are directed to the practice's official site for real care. The legacy shared booking handler is unchanged and is not called by this V1 revision. Do not use that handler for production intake. An isolated candidate handler and unit tests are included under lambda/; the candidate is not deployed. The concierge uses local informational rules, urgent call-first guidance, and no microphone input. The optional spoken response uses browser speech output.

## Test and release

Run node --check on the four JavaScript modules and python -m unittest discover -s lambda -p test_preview_handler.py. See V1-REVIEW.md for the release review. Serve this directory over HTTP for browser QA.

Deploy only booking-preview.js, motion.js, concierge.js, tech3d.js, styles.css, and the five HTML pages to the V1 bucket, with appropriate MIME types. Never sync using --delete and never upload lambda/, tests, source documentation or bookings/. Invalidate CloudFront E1U2C69M1UBLCJ after upload. Restore the corresponding baseline Git files to roll back; remove only the newly introduced booking-preview.js if desired. Verify the deployed files and browser behavior. Do not alter the existing lifecycle or shared AWS resources.

Before a production launch, obtain practice approval for staff and photographs, review snapshot, case permissions, membership terms/prices/eligibility, insurance participation, clinical descriptions, office details and Korean translation. Replace local booking demo with a secure, approved scheduling integration, including privacy and operational review.
