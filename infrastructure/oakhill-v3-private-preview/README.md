# Oak Hill V3 private client preview

Infrastructure-only branch from the latest V3 source revision. No website files changed.
- Entry: https://d2ktbsptq6xkwr.cloudfront.net/_preview/
- CloudFront distribution E3D6PNJI8BNFG1, Site-Builds profile/region us-east-2.
- Dedicated CloudFront key group and authorizer, DynamoDB state, and Secrets Manager signing key. Separate from True Condition and V1/V2.
- Owner-created password (scrypt, 12+ characters), 72-hour one-time invitation, 30 days access after activation, separate one-time recovery token. One-hour signed cookies. Rate limit per viewer IP.
- Website bytes unchanged; 76 assets verified via ETag and content size, homepage SHA256 before/after identical. 40 access and integrity checks passed.
- Original 8-day V3 asset lifecycle adjusted to 40 days for the review window, with access still limited to 30 days after claim. Cache refresh only for a stale fonts.css. No website or booking API deployment performed.
- Invitation and recovery tokens, passwords, origin header secret and signing key **never commit**.
- deploy.py is the initial provisioning script, not an idempotent redeployer. Do not rerun against the active preview; for renewal use scoped DynamoDB state and generate new one-time invitations; do not alter website files.
- acceptance.py ran using disposable QA credentials; final owner invite was issued only after passing. Do not rerun over a client invitation without explicit approval, because it consumes/replaces test state.
- A recovered password invalidates future use of the former password, while existing signed cookies can persist until their one-hour expiry. Shared team password is intended only for a temporary concept, not production patient data.
- Rollback requires owner authorization: use the secured distribution/lifecycle backups on the deployment laptop, current CloudFront ETag, and check asset retention before changing lifecycle. Never expose a private preview or modify other sites unintentionally.

The acceptance.json contains the test results without actual invite or recovery tokens.
