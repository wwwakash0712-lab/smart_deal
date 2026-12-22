# Smart Deal — Launch Readiness Audit

Last reviewed: 22 December 2026

## Confirmed
- Public app and Admin app production deployments are READY on the latest app commit `f7c6379374431adc3959ddd737cdc62ac19cf148`.
- GitHub Actions completed both `build-public` and `build-admin` successfully for that commit.
- Vercel runtime error scan for both projects found no runtime errors in the preceding 24 hours.
- Project owner manually confirmed Customer, Shop Owner and Admin password-reset flows work.
- Supabase security advisor reports one warning only: leaked-password protection is disabled. Supabase health advisor reports no findings.
- Public catalog, price-history and report/review insert paths were checked against the current RLS policies.
- Owner product deletion policy was hardened to require both the authenticated owner's shop assignment and the shop's presence in `public_shop_directory`.

## Remaining release checks
- Complete the mobile QA checklist on a real Android device using the production URLs. CI currently runs production builds; it does not run browser end-to-end tests.
- Publish reviewed Privacy Policy and Terms of Use pages, and add a monitored support contact before public launch.
- Verify PWA installability, home-screen icon and offline behavior on Android Chrome.
- Complete the negative permission tests for cross-shop owner access and non-admin moderation.
- Consider enabling Supabase leaked-password protection when the project plan/settings permit it.

## Advisor notes
- Performance advisor listed three unused indexes (informational only): `price_issue_reports_shop_id_idx`, `shop_owner_notifications_shop_id_idx`, and `shop_price_history_shop_product_idx`. Do not drop these solely from this observation; re-check after real traffic.
- Do not treat a successful build or an empty runtime-error scan as proof that every interactive workflow has passed end-to-end testing.
