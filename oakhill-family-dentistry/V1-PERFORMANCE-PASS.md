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
