# Oak Hill V1 - second performance pass

Scope: V1 only; retain its warm editorial design, five-page patient experience, actual interactive Three.js technology studio, original photography and practice claims. V2, V3, production practice and shared API are outside scope. No real patient information is collected. Existing V1 public-only preview lifecycle is unchanged.

## Measured findings and experiments

- Fresh public V1 baseline: three cold-cache 375x812 Chrome runs/page at 1.6 Mbps download, 0.75 Mbps upload, 150 ms latency and reduced motion, no CPU throttle. Font swap caused a 0.1232 cumulative layout shift on Services; Team loaded a 343 KB original portrait despite existing optimized derivatives.
- Reused the original doctor WebP pair; generated responsive office images and compressed clinical case derivatives at higher quality. Original files remain untouched, and gallery switching requests the new derivatives. No new or altered clinical imagery beyond resize/re-encoding.
- Removed optional network-dependent GSAP, Lenis and ScrollTrigger; used scroll-event-coalesced native transforms and one-shot IntersectionObserver/WAAPI reveals. Links no longer wait for decorative curtains. Reduced motion remains respected. Real 3D rendering remains available, with mobile drawing capped at about 30fps and lower pixel density; offscreen rendering remains paused.
- Added metric-matched fallback font faces using measured canvas advances and font bounding metrics, stable button geometry and space for the narrow address headers. Original locally hosted Jost and Cormorant Garamond remain primary.
- Reverted simultaneous font preloads when the candidate tests showed a delay in the homepage hero's largest contentful paint; the final candidate uses ordinary font discovery with matched fallbacks. Local gzip-served candidate medians for CLS were 0, .0005, 0, 0, .0001 (home, services, team, new patients, book respectively); these are preliminary, not directly comparable to public CDN timings.

## Acceptance and rollback

The final local regression passed 50 responsive layouts across four engines, 26 interactions (including actual case-image loading and motion without animation-CDN access), six modeled patient journeys, 14 automated axe states with no detected violations and exactly one accessible receipt dialog. Release only changed public files to V1 bucket. Preserve old images, the shared booking endpoint and lifecycle. Before replacement, verify the previous public manifest matches the recorded hashes. Rollback source is Git commit a13e02df364eec62428239b05826b1a05818545c and the previous release record; restore only prior public frontend bytes and invalidate V1. Do not delete or inspect private booking objects.

Local release gate passed; final live evidence will follow publication and re-testing.

## Published acceptance - November 28, 2026 (Eastern Time)

- V1 code revision 3713087b2fe768cfaf5668da3e6f21b392ebe7b0; V1 CloudFront E1U2C69M1UBLCJ, invalidation IBBD096MXNXS0XYW09Y3NLTVD2 complete. All 57 allowlisted public objects returned HTTP 200 and matched intended source or prior-release hashes. No V2/V3, production practice, shared API or lifecycle changes; review period through December 5 remains unchanged.
- Browser gates: original 50/50 responsive layouts, 6/6 modeled journeys, 14/14 axe states with zero detected violations; 24/26 initial flows passed. 2 Firefox navigation timeouts (10s test limit) on the first live attempt. A fresh isolated full Firefox rerun passed 10/10 layouts and 6/6 flows with the same timeout; combined functional coverage 26/26. Chrome/Edge/Firefox/WebKit. The timeout events were retained in the raw evidence; cause not conclusively isolated. No captured broken images or page exceptions in layout checks. Actual gallery image loading and switching, native motion with CDN blocked, no requests to animation CDNs, accessible preview receipt semantics all passed. Not formal accessibility or actual human usability certification, nor physical Apple testing.
- Extra public normal-motion WebGL test on 375px and 1440px Chrome at 2x device pixel ratio: renderer present, no fallback, slider stages respond, rendering buffers approx 1.35x/1.75x display width. No WebGL clear calls during the offscreen observation interval. Software-rendered lab device; actual GPU/frame-rate experience varies.
- Three independent cold-cache public Chrome mobile runs per page; identical lab network setting before and after. LCP/load in ms; transferred encoded resource-body bytes, excluding main document and protocol overhead. No real-user metrics or guaranteed speeds.

| Page | Load before/after | LCP before/after | CLS before/after | Bytes before/after |
|---|---:|---:|---:|---:|
| index.html | 1,333 / 1,306 | 796 / 792 | 0.0614 / 0.0000 | 174,365 / 174,280 |
| services.html | 1,723 / 1,288 | 1,736 / 700 | 0.1232 / 0.0005 | 257,235 / 156,518 |
| team.html | 3,401 / 1,506 | 2,072 / 840 | 0.0933 / 0.0000 | 591,881 / 218,796 |
| new-patients.html | 1,300 / 1,287 | 804 / 816 | 0.0298 / 0.0000 | 173,791 / 173,706 |
| book.html | 1,716 / 1,493 | 612 / 616 | 0.0726 / 0.0001 | 223,948 / 178,374 |

**Disposition:** verified V1 client-presentation candidate, with original Firefox live timeouts disclosed and passing isolated equivalent rerun. Retain documented production approval gates and preview lifecycle.
