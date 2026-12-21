# Smart Deal

Smart Deal is a Trichy-first local price discovery and comparison app. Customers can compare prices from approved shops, build a shopping basket, and report incorrect prices. Verified shop owners can manage their shop's prices and stock availability.

## Current application

This repository currently deploys the **public/customer + shop-owner app** and the admin dashboard in one Next.js deployment. The admin routes are protected at `/admin`; they are not yet a separately deployed admin application. A separate admin deployment is a remaining architecture milestone.

### Main routes

| Route | Purpose |
| --- | --- |
| `/` | Customer home and approved shop highlights |
| `/shops` | Browse approved shops |
| `/shops/[id]` | Shop details and listed prices |
| `/compare` | Compare product prices and report an issue |
| `/shopping-list` | Build and compare a shopping basket |
| `/account` | Customer signup, login and profile |
| `/account/forgot-password` | Request a password reset email |
| `/account/reset-password` | Set a new password from the email link |
| `/shop-register` | Submit a shop for approval |
| `/shop-owner/login` | Shop-owner login |
| `/shop-owner` | Owner dashboard, prices, stock and shop location |
| `/admin/login` | Admin login |
| `/admin` | Shop approvals, price reports and review moderation |

## Local development

Requirements: Node.js 20.9+ (Node 22 LTS recommended) and npm.

```bash
npm install
cp .env.example .env.local
# Set the two Supabase values in .env.local
npm run dev
```

Open http://localhost:3000.

## Environment variables

Set these in local `.env.local` and in the Vercel project's Environment Variables for Production and Preview:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

After changing either value in Vercel, trigger a new deployment so the running build receives the updated configuration. Use the Supabase project's **publishable/anon key only** in this browser app. Never put a service-role key or database password in a `NEXT_PUBLIC_*` variable or commit secrets to Git.

## Supabase setup

The app expects the existing core `shops` table and the Supabase Auth service. Run the SQL files in the Supabase SQL Editor in this order, reviewing each script and confirming success before moving on:

1. `supabase/admin_security.sql` — admin membership and protected shop review function.
2. `supabase/public_approved_shops.sql` — safe public approved-shop directory and approval-check helper.
3. `supabase/shop_owner_prices.sql` — owner assignments, product prices and public price view.
4. `supabase/product_stock_availability.sql` — in-stock / low-stock / out-of-stock status.
5. `supabase/shop_gps_locations.sql` — optional GPS coordinates for approved shops.
6. `supabase/price_issue_reports.sql` — customer price issue reports.
7. `supabase/shop_reviews.sql` — moderated shop reviews.
8. `supabase/shop_owner_notifications.sql` — admin-to-owner correction notifications.
9. `supabase/price_history.sql` — price history table, trigger and public history view.

Run the scripts in the listed order because the owner-price and review policies use the approved-shop helper created by the initial access-control and public-directory scripts. Public views expose only explicitly selected fields and use the view owner's access to keep authenticated customer browsing separate from private shop-registration columns. Do not paste SQL into the app or expose database credentials.

### Create the first admin

1. Create a user in Supabase Dashboard → Authentication → Users.
2. Copy that user's UUID.
3. In SQL Editor, run (replace the placeholder with the actual UUID):

```sql
insert into public.admin_users (user_id)
values ('YOUR_AUTH_USER_UUID');
```

4. Sign in at `/admin/login` using that user's email and password.

### Assign a shop owner

After the shop is approved and the owner Auth user is created, insert the owner-to-shop assignment:

```sql
insert into public.shop_owner_users (user_id, shop_id)
values ('OWNER_AUTH_USER_UUID', 'APPROVED_SHOP_UUID');
```

Only assign an approved shop. Never share the admin account with shop owners.

## Deploy to Vercel

1. Import `wwwakash0712-lab/smart_deal` into Vercel (if it is not already connected).
2. Add the two environment variables above to Production, Preview and Development as appropriate.
3. Deploy the `main` branch.
4. Confirm the deployment is **Ready**, then smoke-test customer signup/login, approved shop browsing, compare, basket, shop-owner login and price update, and admin login/approval.
5. Confirm Supabase Auth redirect URLs include the exact production domain and any preview domains that need login. Add `https://YOUR_PRODUCTION_DOMAIN/account/reset-password` to the allowed redirect URLs so password recovery can return to the app.

## Launch readiness checklist

- [ ] Confirm all SQL migrations above have been applied successfully in the correct order.
- [ ] Confirm admin membership and at least one approved shop-owner assignment.
- [ ] Verify Row Level Security with anonymous, customer, shop-owner and admin accounts.
- [ ] Verify no unapproved shop, owner phone number or private street address is exposed publicly.
- [ ] Confirm real shop prices and stock with shop owners; do not publish demo or unverified prices as current.
- [ ] Test all main routes on a mobile phone and desktop.
- [ ] Test signup email confirmation and password recovery configuration in Supabase.
- [ ] Test price updates, stock changes, issue reports, notifications and review moderation end-to-end.
- [ ] Confirm privacy policy, terms, support contact and data-retention process before public marketing.
- [ ] Deploy the admin dashboard as a separate application before treating the two-app architecture as complete.
- [ ] Set up production monitoring, backups and a process for handling customer reports.

## Important product note

A price-comparison service is only trustworthy when prices are current. Shop owners must update prices and stock promptly, and customers should see when a price was last updated. Start with a small verified Trichy pilot before expanding coverage.
