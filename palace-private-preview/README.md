# Palace & Facet — Private Preview Protocol (True Condition pilot)

## Purpose and boundaries

Protect unsolicited and pre-contract client site previews, not production copying. This pilot uses the existing True Condition S3 bucket behind a dedicated CloudFront distribution, OAC, and a signed-cookie key group. The original site files, booking Lambda, and WebGL are unchanged. The owner creates the shared team preview password. Never share the owner recovery URL or invite in a public channel.

## Operator commands

Run locally from this directory with Python 3, boto3, Node.js, and an authenticated AWS CLI profile site-builds. The deployment state is stored locally in true-condition-deployment.json; it contains identifiers, not secrets. For a fresh deployment run deploy once; do not rerun after a partial failure without reviewing existing resources.

- `python preview.py status` — mode, activation status, expiration and preview domain.
- `python preview.py invite --hours 72 --days 30` — issue a new single-use owner invitation. This clears the previous password and recovery link; existing signed sessions can last up to one hour.
- `python preview.py extend --days 30` — extend genuinely activated access for the specified days from now.
- `python preview.py revoke --confirm` — disable new access. Active signed sessions expire within one hour.
- `python preview.py launch --confirm` — only after written contract and launch approval; remove signed-cookie enforcement and noindex from the default behavior. S3 stays private. The separate auth route has no impact on main site performance.
- `python preview.py protect --confirm` — re-enable access restrictions and issue a fresh invite; only after the client explicitly approves taking public access offline.

The owner claims the invite, sets a password of 12+ characters, and is shown a private recovery link plus the ordinary team preview link. The invitation expires after 72 hours; the preview access period starts at successful activation. Recovery uses an independent random single-use token and rotates it when the password is reset. No owner password is visible to Palace & Facet. There is no SES sender verified in the Site-Builds account; recovery is via the owner's saved link or a new admin-issued invitation.

## Architecture

- Protected static content: CloudFront signed cookies, origin access control; S3 Block Public Access, booking prefix explicit deny preserved.
- Auth route: /_preview/* only, uncached, dedicated Lambda URL origin with high-entropy secret header; pre-auth login and claim. Passwords are scrypt salted hashes. Invite and recovery token hashes use SHA-256; originals are never stored server-side.
- Sessions: secure, HttpOnly, same-site cookies with bounded one-hour duration; static content is CDN cached and not sent to authentication Lambda.
- DynamoDB rate counters expire using TTL; 12 requests per source IP per 15 minutes. State expiration is enforced on every new authentication; signed sessions never extend beyond preview expiry.
- Secret signing key held in Secrets Manager; no credentials in Git. The admin commands require IAM access, not the team password.
- No broad WAF or production obfuscation. Search indexing suppressed only during preview. Production domain setup is separate; confirm TLS and DNS before launch.
- Keep all code in this tooling directory, never deploy it into the public site assets.
- Rollback after a failed migration: use the saved pre-cutover config under change control, not a blanket public policy. Never reopen S3 simply to turn off preview.
- Shared team credentials are deliberately scoped to the preview; they do not grant access to client portal, billing or contracts. A valid user can still copy displayed content.
- Production state change and revocation are not instant across the globe; CloudFront updates propagate and active cookie sessions may last up to one hour. For urgent edge revocation, rotate the signing key group with a separately reviewed release.

## Palace Command integration

Pending authenticated master-palace-facet AWS profile. Use an authenticated owner-only endpoint in Palace Command and a narrow cross-account role in Site-Builds. Never give shared preview users IAM privileges. Bind status and actions to the actual deployment registry, require an explicit launch confirmation, and display expiration and revocation semantics accurately. Read-only demo mode must remain inert. Do not create a public admin endpoint.

## Verification

Run probe.py before cutover; it activates a throwaway invite and rotates/revokes the credentials. Do not run it once the real owner's invite is issued without explicit approval: it will replace the active password and recovery link. Inspect probe-report.json. Verify direct S3 REST and website endpoint are forbidden and at least one fresh asset and page resolve through signed access after cutover. When launching, verify anonymous HTML/media, no noindex response header, no direct S3 bypass, and no interruption of booking or WebGL. Never submit a real booking as a test.
