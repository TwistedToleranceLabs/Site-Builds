# V1 — Crystal Palace release review

Scope: V1 patient experience and public frontend only; V2/V3 and the shared API are unchanged. Review date: 2026-11-28. Baseline: 12ccd7eda43143a7cf451f1ee859f6e109696ee1.

| Lens | Findings and disposition |
|---|---|
| Brand and editorial | Rewrote five pages for natural, reassuring language. Retained the existing design vocabulary. Removed exaggerated outcomes, guaranteed timelines and invented individual staff portrayals. |
| Patient journey | Clear entry points for new and returning patients; consistent seven appointment categories; first-visit guide; urgent call-first guidance. |
| UX and inclusion | Keyboard focus restoration and trapping, inert closed panels, consistent mobile navigation, responsive controls and reduced-motion support. |
| Clinical trust | Case and technology experiences are educational, not guarantees; insurance directory is not verification, pricing and membership estimates are qualified. |
| Data safety | Fixed synthetic samples only, no remote submission, no free-text intake, local demo receipt; concierge does not echo raw user input or use microphone capture. Shared Lambda is explicitly out of scope. |
| Engineering | Common booking module, resilient 3D fallback, HTML metadata and noindex preserved, candidate isolated handler with validation and test coverage. |
| Regression | Five pages across 1440, 900, 375 and 320 px; 20/20 final local layout checks, 9/9 interactive scenarios, 6/6 candidate backend tests passed. Final local and deployed regressions passed (20/20 layout and 9/9 interactions each). |
| Release | Publish allowlisted frontend to V1 only; existing preview lifecycle retained, Git baseline is rollback source. |

## Production approval gates (not a production sign-off)

- Practice owner to confirm factual copy, contact/office details, membership terms and age eligibility, insurance, review counts, photographs, patient-case use and clinical descriptions.
- Native Korean speaker to review translations.
- Practice to select and approve secure scheduling integration, receipt/notification workflows, privacy and security handling.
- Obtain accessibility review with assistive technology and broader device coverage; automated browser checks are not proof of complete conformance.
- Keep the concept preview non-indexed. Existing object expiration can remove original assets; production needs a separate release and retention plan.

## Live verification

- Frontend release commit: 94da825aa88278fa85472df4d968de8012ef8c78
- AWS V1 only: E1U2C69M1UBLCJ; completed invalidation IDRZIA3XPXP17LAOGT706FL0V1.
- All ten deployed files returned HTTP 200 and matched local bytes; the root URL matched index.html.
- Live Chromium regression: 20/20 viewport checks, 9/9 functional scenarios; no broken images, horizontal overflow or severe browser console errors in the tested layouts.
- Candidate handler: 6/6 local unit tests; not deployed. Live booking demonstration used no personal data and created no remote booking.
- No production sign-off. See approval gates above.

## Client presentation refinement (follow-up)

The practice is the intended reviewer, not a real booking recipient. The restrained preview notice remains so the concept is not mistaken for a live practice site.

- Pre-filled sample contact details; clear visit, day, time and language preferences; a call-first message when urgent care is selected.
- Branded receipt with visit summary, stable local DEMO reference for identical preferences, editable request, and official scheduling link.
- Appointment card first on the booking page, including narrow screens; visual polish to interior hero photography, mobile brand lockup, and Korean navigation consistency.
- No microphone capture, no live patient intake, no legacy API usage; all preview input is local. The current official site remains available as the actual care destination.
- All three linked practice forms returned HTTP 200 with PDF content type. Official homepage/booking URLs were confirmed via indexed public practice pages; direct automated requests encountered 403, so browser access to those external pages may depend on the practice site's protections.
- Regression runner committed under tests/client_presentation_audit.py. Release and live verification recorded below on completion.

### Client presentation live verification

- Release commit: f099e2a2ee55f1141fab995b79c9dbca1c2b1772; CloudFront invalidation I322JG8Z900DVWY7QPOXBH0KWM, completed.
- 24 public files returned HTTP 200 and matched local bytes, including image dependencies; root matched the homepage.
- Local and live: 20/20 responsive layout checks and 13/13 interactive tests each, including all six appointment forms, verified download of the 1200 × 850 PNG certificate, keyboard and modal behavior, and no observed appointment submission requests during the demo. No broken images or severe browser console errors in tested layouts.
- Only V1 frontend assets were updated. Existing object expiration and the shared API were not altered.
