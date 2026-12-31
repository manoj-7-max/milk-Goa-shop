# ஐந்திணை களஞ்சியம் · Iyinthinai Kalanjiyam

[தமிழ் கடை](https://www.iyinthinaikalanjiyam.in/) · [English store](https://www.iyinthinaikalanjiyam.in/en/) · [கடை மெனு](https://www.iyinthinaikalanjiyam.in/#shop-menu)

சித்தாமூர் கடையின் தமிழ் மற்றும் ஆங்கில இணையதளம். வாடிக்கையாளர்கள் பொருட்களைத் தேர்வு செய்து, விவரங்களைச் சரிபார்த்து, WhatsApp-ல் அனுப்பலாம். கடை ஆர்டரை உறுதிப்படுத்தும்.

Shop 2, Chithamur–Sunambedu Road, Cheyyur Taluk, Chengalpattu District, Tamil Nadu 603313, India.

- Primary phone and WhatsApp orders — [+91 73390 70146](https://wa.me/917339070146)
- Alternate phone — +91 97896 68289
- FSSAI registration — 22426069000727

## Run locally

From the repository root, run this command with Python 3 installed.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [Tamil](http://127.0.0.1:8000/) or [English](http://127.0.0.1:8000/en/). Serve the root directory so absolute image and script paths work. No package installation, build or database is required.

## How ordering works

The welcome dialog offers both languages once per tab session. The cart stores quantities in local storage on the same origin. Customers select items and choose **Continue order**. The guided form asks for a name, applicable fulfilment choices, courier details when needed, and a payment preference.

| Items | Available options |
| --- | --- |
| Palkova, ghee, honey, cardamom | Courier delivery, dine-in or in-store pickup |
| Herbal tea | Dine-in only |
| Other available products | Dine-in or in-store pickup |

Palkova buns and palkova milk are separate from courier-eligible palkova. Courier fees are excluded from the subtotal. The shop confirms serviceability and charges. The customer reviews the draft and presses **Send** in WhatsApp. Payment preference does not collect payment. There is no server-side order history. The draft contains personal details in its WhatsApp URL, so use dummy details for tests and keep customer links out of logs and commits.

## பொருட்கள் மற்றும் விலை மாற்றம் · Catalog maintenance

தமிழ், ஆங்கிலம் இரண்டு பக்கங்களிலும் விலை, அளவு, இருப்பு விவரங்களை ஒரே நேரத்தில் மாற்றவும். பழைய கூடைகளில் பொருட்கள் மாறாமல் இருக்க ஏற்கெனவே உள்ள எண் வரிசையை மாற்ற வேண்டாம்.

| File | Purpose |
| --- | --- |
| [index.html](index.html) and [en/index.html](en/index.html) | Localized catalog, menu, search, cart, FAQ, SEO metadata and structured data |
| [order.js](order.js) | Shared question flow, review and WhatsApp handoff |
| Root WebP files and [share.jpg](share.jpg) | Product photos, brand artwork and social preview |
| [robots.txt](robots.txt) and [sitemap.xml](sitemap.xml) | Search discovery for the canonical www domain |

1. Update both HTML files. Keep the same numeric IDs across languages. Match each variant in `names`, `weight` and `price`. Tea and soup values are generated in groups.
2. Append new IDs after existing variants, including the soup IDs. Never reuse retired ghee IDs 35 and 36. Stored carts use these indexes.
3. Check `cards`, `categories`, `sizes`, `selected`, `outOfStock`, search aliases, image paths and the groups inside `renderShopMenu()`. Check `eligible` when changing courier options.
4. Keep the static contents of `#shopMenuList` synchronized with the rendered menu for crawlers and visitors without JavaScript. Copy the rendered element's inner HTML after testing locally. Update any affected FAQ answers and JSON-LD.
5. For a phone change, check both languages, including the welcome dialog, footer, FAQ, structured data and `wa` link. WhatsApp links use digits with the country code.

## Before publishing

- Test both languages on mobile and desktop. Check search, product filters, prices, photos, quantity controls and the out-of-stock state.
- Add 250 g palkova, one herbal tea and one mushroom soup. At ₹100, ₹20 and ₹30 respectively, the subtotal should be ₹150. Select courier for palkova and pickup for soup. Tea stays dine-in.
- Check that a short PIN is rejected. Go back and remove courier delivery. The review should omit the address and PIN.
- Verify the WhatsApp destination and draft without sending a test order.

## Deployment and recovery

Vercel project `milk-goa-shop` deploys the static repository root from GitHub `main`. Pushing to that branch triggers a production deployment. Check the Vercel result and verify both public pages, the menu and the shared script.

```sh
for path in / /en/ /order.js /sitemap.xml /robots.txt; do
  curl -fsSL -o /dev/null -w '%{http_code} %{url_effective}\n' "https://www.iyinthinaikalanjiyam.in$path"
done
```

Expect HTTP 200. Also verify the storefront content and cart in a browser. Commit `1691c2c` restored the storefront and removed the temporary 404 configuration. For recovery, inspect the latest successful deployment and revert only the relevant faulty commit. Keep newer catalog and customer-contact updates intact.

Designed by [Manoj Business Solutions](https://www.manojbusinesssolutions.in/).

## Chithamur local search pages

The Tamil and English homepages link to the shop's [Google profile](https://share.google/YJHpB4aBtQ89Ji8kS). Keep the store name, phone, hours and address consistent with the verified listing. Check the map pin at the shop entrance before adding coordinates.

When product prices or pickup rules change, update the visible rows, examples, descriptions and JSON-LD on both language versions of `tea-shop-chithamur/` and `palkova-dairy-chithamur/`. These static pages share `local.css`. Check all six URLs in `sitemap.xml` and test links to the catalog on a phone.
