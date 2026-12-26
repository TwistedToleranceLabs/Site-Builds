# Branded preview links

Publishes design previews to `https://<slug>.preview.palacefacet.com/`. A new preview needs no DNS or AWS changes.

```sh
node preview-links/preview.mjs deploy fourth-dimension                      # design-previews/fourth-dimension/
node preview-links/preview.mjs deploy fourth-dimension --from ./some/dist   # any built static folder
node preview-links/preview.mjs deploy --prospects                           # everything in prospects.txt
node preview-links/preview.mjs check --prospects                            # only test the live addresses
```

It needs Node 20 or later and the AWS CLI signed in to the `site-builds` profile (set `AWS_PROFILE` to use another). Before uploading, it stops if a page has no noindex tag or links to a file that isn't there. It points share tags at the new address, uploads, then opens each address to confirm it works. Text files are cached for a minute and images for an hour.

These addresses have **no password**. Anything that needs one belongs on the existing gated previews, which this does not touch.

To roll back, check out the earlier commit and deploy again. The bucket also keeps old file versions for 90 days. To take a preview down, run `aws s3 rm s3://palacefacet-branded-previews-316805060762-us-east-2/<slug>/ --recursive --profile site-builds`.

## AWS pieces

| Piece | Name |
| --- | --- |
| Storage (private, versioned) | `palacefacet-branded-previews-316805060762-us-east-2` |
| CloudFront distribution | `EQC0MU7KWXQVC` (dfr1rnwozfzho.cloudfront.net) |
| Address routing | CloudFront function `palacefacet-branded-preview-router`, from `router.js` |
| Noindex and security headers | CloudFront response headers policy `palacefacet-branded-previews` |
| Certificate (us-east-1) | `*.preview.palacefacet.com` |

DNS for palacefacet.com is managed at Squarespace. The Route 53 zone of the same name in this AWS account is not in use, so records added there do nothing.
