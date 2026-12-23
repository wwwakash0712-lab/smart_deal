# Smart Deal Services Marketplace — Product & Technical Plan

Status: Approved product direction; implementation not started.
Scope: Trichy-first services directory alongside the existing product-price comparison experience.
Pricing decision: Support both fixed-price listings and customer quote requests.

## 1. Product structure

Keep the existing Products experience intact. Add a separate top-level Services segment with its own navigation, discovery pages, provider onboarding, provider dashboard and moderation queue.

- Products: shops, product catalogue, price comparison, shopping lists and stock.
- Services: local service providers, service listings, fixed-price comparison and quote requests.

The two segments may share the public app shell, authentication foundation, admin app and design system, but must not share provider permissions or product/shop data tables.

## 2. Initial Trichy categories

Launch with a small, manageable set:
- Electrician
- Plumber
- AC service and repair
- Washing machine / refrigerator / home-appliance repair
- Two-wheeler mechanic
- Home cleaning

Add categories only after there are enough approved providers to make search useful. Keep category records data-driven so new categories do not require UI code changes.

## 3. Customer experience

### Services landing and discovery
- Separate Products / Services entry points on the home page and navigation.
- Browse by category and Trichy area.
- Search by service name, provider name and area.
- Filters: category, area, price type (fixed / quote), rating and availability (only if provider updates it).
- Provider cards show approved business/display name, service categories, service area, rating and pricing label.
- Do not expose a provider's private home address, personal email or phone number in public directory queries.

### Service detail
- Provider profile, approved service areas, description, working hours (optional), photos (optional), reviews and listed services.
- For fixed price: show amount, unit/scope and whether it is a starting price or a firm price. Avoid comparing unlike scopes as if prices are equivalent.
- For quote: show “Get Quote” with a clear explanation that final cost depends on the job.
- For both: show the fixed-price offer and a separate “Request a quote” action.

### Quote request flow
1. Customer selects a service and describes the job.
2. Customer supplies only the contact/location details needed for the request; those details are private.
3. Request is routed only to the selected provider (or providers the customer explicitly chooses).
4. Provider submits amount, scope, notes, validity/expiry and optional visit charge.
5. Customer compares received quotes and chooses whether to contact the provider.
6. Quote states: pending, responded, accepted, declined, expired, cancelled.
7. No in-app payment or booking promise in the first release.

## 4. Provider experience

Create a separate service-provider registration and dashboard. Do not reuse shop-owner assignments or allow a shop owner role to automatically manage service providers.

Provider onboarding fields:
- Display/business name
- Provider type: individual or business
- Categories and service description
- Service areas (Trichy areas initially)
- Public business contact method, only if provider opts in
- Private verification/contact details for admin
- Optional experience, working hours and portfolio images

Provider workflow:
- Submit profile -> pending admin review -> approved / rejected.
- Approved provider creates and edits service listings.
- Listing pricing mode: fixed, quote, or both.
- For fixed price, require amount > 0, currency INR, unit/scope and price label (fixed / starting at).
- For quote mode, fixed_price must be null.
- For both, require a valid fixed price and enable quote requests.
- Provider sees only their own quote requests and may respond to them.
- Provider cannot approve their own profile or moderate reviews/reports.

## 5. Admin moderation

Extend the separate Admin App with a Services area:
- Review provider applications and verify public details.
- Approve, reject, suspend and reinstate providers.
- Review service listings and hide misleading, duplicate or prohibited listings.
- View reported providers/listings and quote abuse reports.
- Moderate service reviews.
- Record moderation reason, actor and timestamp.
- Admin-only actions must be enforced server-side/RLS, not only hidden in UI.

## 6. Proposed data model (new tables; keep existing product tables unchanged)

- service_categories: slug, name, icon, sort_order, is_active.
- service_providers: id, display_name, provider_type, description, public_area/service_areas, public_contact_opt_in, public_contact_value, private verification fields, approval_status, created_at, updated_at.
- service_provider_users: provider_id, user_id, role; separate from shop_owner_users.
- service_listings: id, provider_id, category_id, title, description, pricing_mode (fixed/quote/both), fixed_price, price_unit, price_label (fixed/starting_at), active status, timestamps.
- service_quote_requests: id, customer_id, listing_id, job_description, service_area, preferred_time (optional), private contact snapshot, status, created_at.
- service_quotes: id, request_id, provider_id, amount, visit_fee (optional), scope, notes, valid_until, status, created_at.
- service_reviews: id, customer_id, provider_id, listing_id (optional), rating, review, moderation_status, created_at.
- service_reports: id, reporter_id (nullable for guest reporting if supported later), provider_id/listing_id, reason, details, status, created_at.

Use UUID foreign keys and constraints. Add indexes for public discovery (active category, provider, area) and quote inboxes (provider/status, customer/status). Define retention rules for private quote contact data before launch.

## 7. Security and privacy requirements

- Enable RLS on every new table.
- Public users can read only approved/active providers and active listings with explicitly public columns.
- Private verification fields and customer quote contact details must never be available through public directory views.
- Provider users can read/update only their own provider profile and listings; only approved providers can publish active listings.
- Providers can read only quote requests addressed to their provider_id and can create quotes only for those requests.
- Customers can read their own requests and quotes; customers cannot read other customers' requests.
- Only admins can approve providers, moderate listings/reviews/reports or suspend accounts.
- Validate price > 0, description lengths, rating 1-5, request/quote status transitions and ownership in database policies/functions.
- Add request throttling / spam controls before public quote launch.
- Do not add payment collection, deposits or escrow in the MVP.

## 8. MVP release phases

### Phase 0 — Planning (this document)
- Confirm Products / Services separation.
- Confirm both fixed price and Get Quote.
- Agree initial categories, roles, data model and privacy boundaries.

### Phase 1 — Database and access control
- Add tables, constraints, indexes, RLS policies and safe public views.
- Add service-provider role mapping and admin approval workflow.
- Test anonymous, customer, provider A, provider B and admin access separately.

### Phase 2 — Customer Services directory
- Add Services entry point, category browsing, search, area filters and provider detail pages.
- Show clear fixed-price / starting-price / quote labels.
- Keep existing product flows unchanged.

### Phase 3 — Provider onboarding and dashboard
- Registration, admin approval, listing management and quote inbox.
- No provider can edit another provider's data.

### Phase 4 — Quote workflow
- Customer submits private quote request.
- Provider responds with structured quote.
- Customer compares quote responses and updates request state.
- Add in-app notifications; consider WhatsApp/email notifications only after provider/customer consent and provider configuration.

### Phase 5 — Admin and trust features
- Provider/listing approval, suspension, reports and review moderation.
- Add verified-interaction review safeguards and clear dispute/report process.

### Phase 6 — Trichy pilot and expansion
- Pilot with a small number of manually verified providers across 3-4 categories.
- Measure provider response rate, quote response time, customer enquiries, listing freshness and complaints.
- Expand categories/areas only when coverage and quality are adequate.

## 9. MVP success metrics

- Approved active providers by category and area.
- Percentage of quote requests receiving at least one response.
- Median provider response time.
- Customer enquiry-to-contact rate.
- Listing freshness and provider availability accuracy.
- Reports, cancellations and complaint rate.

## 10. Explicitly out of scope for first release

- In-app payments, commissions, escrow and refunds.
- Guaranteed bookings or service quality guarantees.
- Automatic dispatch to every provider.
- Public display of personal phone numbers by default.
- Nationwide launch before Trichy supply and support operations are proven.

## 11. Acceptance criteria

- Products and Services are clearly separate and existing product comparison works as before.
- Customer can discover approved providers and compare like-for-like fixed prices.
- Customer can submit a quote request and see provider responses privately.
- Provider can manage only their own profile, listings and quote requests.
- Admin can approve/suspend providers and moderate listings/reviews/reports.
- Public queries reveal no private provider verification data or customer contact details.
- RLS negative tests pass for anonymous, customer, provider A, provider B and non-admin users.
- Mobile UI, Tamil/English labels, accessibility and error/empty/loading states are tested before release.
