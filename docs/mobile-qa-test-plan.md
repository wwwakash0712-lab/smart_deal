# Smart Deal — Mobile QA Test Plan

Run this checklist on the deployed Public App and Admin App after the latest commit is deployed. Use test accounts and test shops; never use customer or shop-owner private data in screenshots or reports.

## A. Customer app
- [ ] Home page loads on Android Chrome and shows only approved shops.
- [ ] Shop directory opens and shop details show correct public shop name and area.
- [ ] Product prices show product name, unit, price and last-updated time.
- [ ] Compare results group only matching product + unit (and brand/variant where applicable).
- [ ] Out-of-stock products are not presented as the cheapest available option.
- [ ] Low-stock status is displayed accurately.
- [ ] Price history opens for products with history.
- [ ] Customer can submit a price issue report.
- [ ] Shopping list can add/remove products and compare basket totals.
- [ ] Basket total excludes unavailable products and clearly identifies missing items.
- [ ] Customer signup, login and logout work.
- [ ] Forgot-password email link opens the reset page and password update succeeds.
- [ ] Tamil/English switch works and chosen language remains after refresh.
- [ ] Navigation, forms and cards fit a narrow Android screen without horizontal overflow.

## B. Shop owner app
- [ ] Owner can sign in with the assigned owner account.
- [ ] Owner sees only the assigned shop.
- [ ] Owner can add a product with a valid name, unit and positive price.
- [ ] Owner can edit their own product price and stock status.
- [ ] Owner cannot edit another shop's product (verify with a controlled negative test).
- [ ] Owner cannot manage prices while shop is not approved.
- [ ] Shop location update works only for the assigned shop.
- [ ] Owner can sign out.
- [ ] Owner forgot-password link sends an email and reset page accepts a valid recovery session.
- [ ] Tamil/English labels are consistent on owner screens.

## C. Admin app
- [ ] Admin login succeeds only for a user present in admin_users.
- [ ] Non-admin sign-in is rejected and signed out.
- [ ] Pending shop list loads.
- [ ] Admin can approve/reject a pending shop using the review action.
- [ ] Approved shop becomes visible in public approved-shop views.
- [ ] Admin can review price reports and update their status.
- [ ] Admin can approve/reject shop reviews.
- [ ] Admin notification is created for the relevant owner when required.
- [ ] Admin logout works.
- [ ] Admin forgot-password and reset flow work after the reset route is deployed and redirect URL is allow-listed.

## D. Security and data integrity
- [ ] Anonymous users cannot read owner assignments, admin users, or private shop-registration fields.
- [ ] Customer cannot access admin dashboard data or perform moderation.
- [ ] Shop owner cannot read or change another shop's private data.
- [ ] Public pages expose no owner phone, email, auth UUID or private street address.
- [ ] Invalid price (zero/negative), blank product name and blank unit are rejected.
- [ ] Report/review submissions are moderated as designed.
- [ ] No service-role key or database password appears in client bundles, source files or logs.

## E. Release sign-off
Record each test as PASS, FAIL or BLOCKED with device/browser, deployment URL, date and a short note. Do not mark a feature PASS unless it was tested on the deployed build.

Password-reset flows for Customer, Shop Owner and Admin were confirmed working by the project owner on 22 Dec 2026. Re-test after any auth redirect or recovery-flow changes.

## F. Launch content and installability
- [ ] Publish reviewed Privacy Policy and Terms of Use pages before public launch.
- [ ] Add a real support contact channel and verify it is monitored.
- [ ] Verify the PWA install prompt, installed icon, standalone launch and offline fallback on Android Chrome.
- [ ] Confirm the manifest icon renders correctly on Android home screen and app launcher.

## Defect record template
| Date | App/route | Test | Result | Evidence / notes | Owner |
|---|---|---|---|---|---|
| | | | | | |
