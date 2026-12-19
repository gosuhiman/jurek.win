# Deployment

Blockwars is published at **https://jurek.win/blockwars/**.

The [catalog workflow](https://github.com/gosuhiman/jurek.win/actions/workflows/pages.yml) runs the smoke tests, Oxlint and TypeScript checks, then publishes the Vite build at /blockwars/. Place static assets in public/ or import them from the source.

Check the catalog deployment with `gh run list --repo gosuhiman/jurek.win --workflow pages.yml`. To retry with the latest game revisions, run `gh workflow run pages.yml --repo gosuhiman/jurek.win`.

## GitHub settings

- **gosuhiman/jurek.win → Settings → Pages:** source is "GitHub Actions", custom domain is `jurek.win`, "Enforce HTTPS" is on.
- **Account → Settings → Pages:** `jurek.win` is a verified domain. This stops anyone else from attaching the domain to their own Pages site.

The custom domain is stored in the repository's Pages settings. A `CNAME` file in the repository would be ignored, because the site deploys through Actions.

## DNS (Cloudflare)

The domain is registered at Cloudflare. These records must exist:

| Type | Name | Content | Proxy |
| --- | --- | --- | --- |
| CNAME | `@` | `gosuhiman.github.io` | DNS only |
| CNAME | `www` | `gosuhiman.github.io` | DNS only |
| TXT | `_github-pages-challenge-gosuhiman` | verification code from GitHub | not applicable |

- **Keep the CNAME records on "DNS only".** With the Cloudflare proxy on, GitHub cannot see that the domain points at it, and issuing or renewing the HTTPS certificate can fail.
- **Keep the TXT record.** GitHub re-checks it to keep the domain verified.

## Checking the live site

```
gh api repos/gosuhiman/jurek.win/pages --jq '{cname, https_enforced, protected_domain_state, cert: .https_certificate.state}'
curl -fsS https://jurek.win/blockwars/ | grep assets/
```

The first command should report `jurek.win`, `true`, `verified` and `approved`. The second shows the deployed asset paths.
