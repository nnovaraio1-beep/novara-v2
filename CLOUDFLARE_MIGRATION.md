# Cloudflare migration — readiness only

This does not deploy a Worker or change DNS. The original Node/Netlify application remains unchanged on main. The preview configuration deliberately disables payments, does not carry production credentials, and does not add paid services. The CI job installs an adapter only inside its disposable runner and attempts a dry-run build. Do not connect automatic deployment until the job and actual runtime tests pass.

## Compatibility gates

- Cloudflare Workers Free: 100,000 requests/day, 10 ms CPU/request, 128 MB memory. Authentication, SSR and image operations must be measured. Never lower password-hashing security to fit the CPU budget.
- Current Prisma 6.1 uses a native query engine and process-global client. Migrate on a preview branch to an edge-compatible Prisma driver/version, use per-request clients and verify all existing transactions against a separate staging PostgreSQL database. Hyperdrive may be an option; check limits. Do not change or reset the production database.
- Current Argon2id library uses native Node bindings. A Worker cannot simply execute native Node addons. Preserve existing hashes, secure parameters and rate limiting; use an audited compatible implementation or a separately hosted auth backend. Test admin and customer login, logout and session revocation.
- SMTP delivery currently uses Nodemailer. Verify Worker compatibility with the actual mail provider or migrate to an HTTPS email API.
- Verify CSP, secure cookies, locale routes, service upload, database price authority, order status, HyperPay integrity and 3DS callback in staging. Run sandbox tests, load tests, dependency audit, and merchant-domain checks before enabling live payment.
- Use the dashboard to create a separate Workers project named novara-v2-preview and authorize GitHub repository access. Do not point the production domain at it until the compatibility gates pass. Store real credentials in the service's secret store, never in source or chat. Avoid Paid plan or billable add-ons unless explicitly approved.

References: https://developers.cloudflare.com/workers/framework-guides/web-apps/opennext/ ; https://developers.cloudflare.com/workers/platform/limits/ ; https://developers.cloudflare.com/hyperdrive/
