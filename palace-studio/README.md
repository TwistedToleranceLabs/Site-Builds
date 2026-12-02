# Palace & Facet studio concept

A separate redesign concept for review. The live Palace & Facet homepage is untouched.

Run on the owner's computer:

```powershell
python -u C:\workspace\palace-studio-concept\palace-studio\preview_server.py
```

Open http://127.0.0.1:8475/ . The server binds to loopback only.

## Experience

Seven sections: kinetic hero and rotating gallery; capabilities strip; explorable portfolio; design comparison and live URL check; three packages; direct creator relationship and portal overview; four-field teardown request.

The visual direction closely follows the supplied Digital Undrworld reference: dark ground, lime accent, condensed typography, spatial website gallery, outline type, interactive project stage and prominent package choices. All project artwork comes from Palace & Facet's own builds.

Portfolio adaptations:

| Original studio build | Showcase name |
| --- | --- |
| Lilah Grey | Margot House |
| HERO Home Inspection | Northline Inspection |
| Oak Hill Dentistry V3 | Cedar Grove Dentistry |

The comparison uses real V1 and V3 studio directions, labeled as early/refined design. It does not imply an old customer site or measured results. Showcase sites run in sandboxed iframes; external contacts, form submissions and network API calls are disabled. Main-page screenshots are optimized WebP assets, not live iframes, so the hero does not start three client applications.

## Functional boundaries

- URL check: performs a live request, validates every redirect, rejects private/reserved IPs and nonstandard ports, pins the connection to a validated address, enforces TLS certificate checks and limits response size and duration. Reports only eight observable HTML foundations. It is not Lighthouse, a ranking audit or a conversion score.
- Teardown form: forwards consented requests to the existing `https://www.palacefacet.com/api/public/inquiry` endpoint and shows success only after a confirmed receipt. The human-produced video is requested; it is not generated instantly. Existing retention and intake limits apply.
- Package choices: current live prices are Website Only $349 once; Supplement $295/month with $0 build/setup; Flagship Renovation $395/month plus $499 build/setup. Buttons carry the exact package into the existing inquiry flow. **This concept does not activate card checkout or create subscriptions.** The reviewed scope/agreement step remains intact.
- Portal overview: uses the nine existing portal categories, with engagement-dependent features. No client accounts, documents or performance data are exposed.
- Main-site deployment, domain changes and production billing changes are outside this concept release.

## Verification

- Browser checks at desktop and 390px mobile; seven sections, no missing main-page images or horizontal overflow.
- Project tabs, full website preview, 390px preview mode, modal close/focus, package selection, mobile navigation, motion pause and reduced-motion handling.
- Live HTML check against the current Palace homepage: eight of eight page foundations detected.
- End-to-end teardown request: confirmed receipt in the existing Palace Command DynamoDB queue; the exact synthetic test request was then removed.
- Eight server tests covering private IPs, mixed DNS answers, DNS pinning, TLS hostname, unsafe redirects, blocked sites, observed findings, contact consent and confirmed receipts.
- JavaScript syntax check passed. Browser console clean during the main flows. Chrome-based browser verification only; no Safari/Firefox or field Core Web Vitals certification claimed.

```powershell
python -m unittest discover -s C:\workspace\palace-studio-concept\palace-studio -p test_preview_server.py -v
node --check C:\workspace\palace-studio-concept\palace-studio\studio.js
```
