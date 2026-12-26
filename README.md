# Site-Builds

Testing grounds for Palace & Facet client sites.

| Client | Folder |
| --- | --- |
| True Condition | [`true-condition/`](./true-condition/) |
| Oak Hill Family Dentistry | [`oakhill-family-dentistry/`](./oakhill-family-dentistry/) |
| Oak Hill Family Dentistry (Concept v2 — Nova Flow) | [`oakhill-family-dentistry-v2/`](./oakhill-family-dentistry-v2/) |
| Oak Hill Family Dentistry (Concept v3 — Nova × Ivy Kids) | [`oakhill-family-dentistry-v3/`](./oakhill-family-dentistry-v3/) |
| Big Dawg Tree Service | [`big-dawg-tree-service/`](./big-dawg-tree-service/) |
| Allison Sharpe Photography | [`allison-sharpe-photography/`](./allison-sharpe-photography/) |
| DH Technology & Security | [`dh-technology-security/`](./dh-technology-security/) |
| OSS Tactical | [`oss-tactical/`](./oss-tactical/) |

## Design previews

[`design-previews/`](./design-previews/) holds redesign ideas made by Palace & Facet. These businesses are not clients and did not commission the work. Every page is labeled as a design preview, carries noindex, and has forms that send nothing. If an owner asks for a page to come down, delete its folder and push.

To publish a preview at `https://<name>.preview.palacefacet.com`, see [`preview-links/`](./preview-links/). A preview published there has to be taken down there too.

## Standard setup for new client launches

The public preview and the live site have different jobs. Leave the tracking key out of previews. Use the confirmed sign-in email to find or create one client in Palace & Facet Command Center. The Website tab shows the workspace's installation script and status.

For static sites, run the following from this checkout on a folder containing **only** files intended for public hosting. The last argument is the public data-k value from the Website tab. Never supply a password, API secret or login token.

```sh
node prepare-site.mjs ./client/dist ../client-release https://www.example.org PUBLIC_SITE_KEY
```

Publish the new output directory. The tool keeps the source HTML unchanged, inserts one tracker per page, and creates a .pf-pages.json map beside the source pages. Preserve the map across builds to keep page numbers stable. Restore it to the input directory after rebuilding a generated dist folder. The tool supports 500 HTML pages and reports up to 400 controls on a page. Review any noindex, preview or existing tracker warning before launch.

For a common framework layout, install the Website tab script once. Assign data-pf-page numbers for distinct documents. Single-page apps need explicit route integration for virtual navigation. Allow scripts and connections to https://www.palacefacet.com in the site's content security policy.

### Design and integration

- Use standard links, buttons, forms, details, summary, sections, dialog and video. Custom controls should be accessible and use a suitable role.
- Add data-pf-region for header, nav, hero, services, about, gallery, reviews, pricing, faq, contact, footer, mobile, dialog, form, main, areas, work, booking, menu or team.
- Add data-pf-action for book, estimate, directions, gallery, close, menu, map, video, back, next, copy, chat, share, payment or order. Use real tel, sms and mailto links.
- For estimates, add data-pf-estimate to the form. Call window.pfTrack?.('estimate-review') when the customer reaches review. For a custom form, call window.pfTrack?.('form-success') only after confirmed success or 'form-error' after failure. A submit attempt by itself never confirms delivery.
- Keep sensitive areas outside analytics with data-pf-ignore. Do not label events with visitor content. Use static placement and action categories.

Save the final canonical HTTPS address in Overview. Set the client to Live when launching. Verify both domain variants reach that address. Check the script on all pages, exercise contact and form controls in isolation, and compare the founder report with the owner totals. Client reports show visits, contact taps and relevant estimate milestones. Technical diagnostics stay in Command Center.
