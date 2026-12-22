# NOVARA service catalog refresh — preview branch

- Existing database is authoritative for published services. Back up Postgres, verify Prisma schema, then run `npm run seed` against the intended database. Service/package seed upserts no longer overwrite admin changes. New services: starter planning brief (1 JOD), WhatsApp ordering page (49 JOD), AI photo enhancement (15 JOD), and website review (25 JOD). Confirm prices, delivery scope, tax and rights before publishing.
- Service image input accepts HTTPS links or existing local /images paths; upload from device and storage credentials are not implemented yet. Existing media asset IDs are not overwritten until an admin saves a service.
- Service list, details, featured cards, cart, checkout and server totals use current published service rows. Prices are edited in JOD, stored as integer fils. No direct online payment until provider integration and end-to-end tests are complete.
- Render blueprint is only a free preview. Free service cold starts and availability make it unsuitable for reliable live checkout. Do not change DNS or turn off Netlify until deployment, DB, admin login and payment flow are tested.
- Do not commit DATABASE_URL, HyperPay tokens, admin session secrets or mail credentials. Use private environment variables; reference .env.example for existing names. 

Direct raster uploads (2 MB max) use an additive Postgres table; apply prisma/sql/novara-refresh.sql on a backed-up preview database before use. Photos are public assets. Storage consumes database capacity. Test actual upload and rendering before merging.

Restored JOD COPYandPAY from the test branch. Live is off by default; requires explicit flag and separate production credentials. Sandbox sessions cannot be verified against live. No live money was charged. Confirm merchant domain, result codes, 3DS, widget CSP, reconciliation and actual settlement before production. No USD test endpoint copied.
