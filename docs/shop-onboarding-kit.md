# Smart Deal — Trichy Shop Onboarding Kit

## Pilot target
Onboard 10 grocery shops in Trichy and collect verified prices for 25 common products. Start with a small pilot; expand only after the data and owner workflow are reliable.

## Shop onboarding steps
1. Explain Smart Deal: customers compare prices at nearby approved shops; the app does not set the shop's prices.
2. Ask the owner for permission to list the shop name, public area and product prices.
3. Ask the owner to submit the shop registration in the Public App.
4. Admin verifies the shop and approves it. Do not publish a pending shop.
5. Create/assign the shop-owner login only after approval.
6. Help the owner add products with exact unit and current selling price.
7. Confirm stock status: `in_stock`, `low_stock` or `out_of_stock`.
8. Ask the owner to update prices whenever they change; check at least weekly during the pilot.

## Product data rules
- Keep product name, brand/variant and unit consistent between shops.
- Compare only like-for-like units (for example, 1 kg with 1 kg, not 500 g).
- Packaged products should include brand and pack size in the product name where needed.
- Do not guess a price or mark stock as available without checking.
- Record the date/time the price was confirmed. Do not treat old prices as current.
- For loose goods, use a standard unit such as 1 kg or 1 litre.

## Starter grocery catalogue
| Product | Category | Standard unit |
|---|---|---|
| Ponni rice | Rice | 1 kg |
| Idli rice | Rice | 1 kg |
| Raw rice | Rice | 1 kg |
| Basmati rice | Rice | 1 kg |
| Toor dal | Pulses | 1 kg |
| Urad dal | Pulses | 1 kg |
| Moong dal | Pulses | 1 kg |
| Chana dal | Pulses | 1 kg |
| Bengal gram | Pulses | 1 kg |
| Sugar | Staples | 1 kg |
| Salt | Staples | 1 kg |
| Wheat flour | Staples | 1 kg |
| Rava | Staples | 1 kg |
| Maida | Staples | 1 kg |
| Sunflower oil | Oil | 1 litre |
| Groundnut oil | Oil | 1 litre |
| Gingelly oil | Oil | 1 litre |
| Coconut oil | Oil | 1 litre |
| Tea powder | Beverages | 250 g |
| Coffee powder | Beverages | 250 g |
| Tamarind | Spices | 250 g |
| Chilli powder | Spices | 100 g |
| Turmeric powder | Spices | 100 g |
| Coriander powder | Spices | 100 g |
| Mustard seeds | Spices | 100 g |

This is a starter list, not a claim that every shop stocks every item. Add only products the shop confirms.

## Owner data collection sheet
Use `shop-onboarding-template.csv` in this folder. Collect only the public shop name, area, product, unit, price, stock and verification time in the price sheet. Keep owner phone/email and login details private; never put passwords in the sheet or GitHub.

## Customer-facing checks before launch
- Shop is approved and appears in the directory.
- Product name and unit are clear.
- Price is confirmed by the owner.
- Stock status is correct.
- Last-updated time is visible.
- Compare and basket results exclude out-of-stock products from lowest-price recommendations.
- Customer can report an incorrect price.

## Shop invitation message (Tamil)
வணக்கம்! **Smart Deal** என்பது திருச்சியில் உள்ள அருகிலுள்ள grocery கடைகளின் விலைகளை வாடிக்கையாளர்கள் ஒப்பிட உதவும் app. உங்கள் கடையின் பெயர், பகுதி, பொருட்களின் விலை மற்றும் stock availability-ஐ நீங்கள் update செய்யலாம். கடை விவரங்கள் admin approval முடிந்த பிறகே app-ல் காட்டப்படும். சேர விருப்பமிருந்தால் shop registration செய்ய உதவுகிறோம். எந்த கட்டணமும் இருப்பதாக இப்போது கூறவில்லை; pilot onboarding விவரங்களை நேரில் விளக்குகிறோம்.

## Pilot acceptance criteria
- 10 shops approved (target).
- Each participating shop has at least 10 verified products to begin with.
- At least 25 common products have comparable prices across 3 or more shops where available.
- No demo/unverified prices shown as live prices.
- Customer and owner flows pass mobile testing.
