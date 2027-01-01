# MyPet

A web version of the [MyPet app](https://mypet.com.vn/app).

Demo: https://lhduc04.github.io/mypet-home/

## Run it

The scripts are ES modules, and browsers refuse to load those from `file://`. Double-clicking `index.html` gives you a page with no header, so serve the folder:

```
python -m http.server 8000
```

Then open http://localhost:8000. The camera scanner on the PetID page also needs https or localhost.

html5-qrcode and qrcode-generator sit in `assets/vendor/` and load async. If one fails, the page still works without that feature.

## Demo shortcuts

- `?login=1` on any URL logs you in, `?login=0` logs you out. You can also log in on `login.html` with any valid phone or email and any password, or with the Google button. Google sign-in is a mock: a dialog lets you pick a sample account or type an email and name. The sample account (`an.nguyen.demo@gmail.com`, `data/demo-account.js`) comes with a full profile, three vet appointments and three shop orders. It only fills fields and lists that are still empty. The real flow needs a Google client ID and a backend endpoint, see the `BACKEND` note in `auth.js`.
- The logged-in demo owner is an approved ambassador and gets 13 extra backgrounds in Sửa hồ sơ. `?ambassador=0` on any URL turns that off, `?ambassador=community` (or `expert`, `travel`, `creator`) turns it back on.
- `?demo=1` on any URL turns on presenter mode until `?demo=0` or the "Tắt" button on the badge. It shows the "Demo: …" buttons that stand in for the other side (a clinic confirming, the shop shipping an order) and the notes on how to drive the mock. Without it they stay hidden, so the site reads like the product. Mark anything presenter-only with `class="demo-only"`.
- Sample PetID: `MP-6FB9E274928FF98F670CFF6AA342BBB8` (Milo). In presenter mode `petid-lookup.html` has a button that fills it in.
- Sample microchips:
  - `985141004567891` registered on MyPet
  - `956000012345678` registered somewhere else
  - `900164000123456` registered in several places
  - `977200009876543` not registered
- Transferring a pet to someone who has an account: `0987 654 321` or `0912 345 678`
- OTP: any 6 digits
- `vets.html?demo=error` shows the error state
- To wipe the demo data, clear localStorage in DevTools. "Khôi phục mặc định" in settings only resets display options.

The pet profile, lost reports, adoption applications, adoption posts and transfers need login. Found reports don't, so someone who just found a pet can post right away.

## Pages

| Area | Files |
|---|---|
| Home | `index.html` |
| Pet profile | `pet-profile.html?pet=…`, `add-pet.html`, `pet-transfer.html`, `pet-calendar.html`, `pet-expenses.html`, `my-pets.html` (redirects to pet-profile) |
| PetID | `petid-lookup.html?code=…` (`?scan=camera` opens the camera, `?scan=image` focuses "Tải ảnh"), `pet-declaration-guide.html` |
| Lost & found | `lost.html?tab=stray\|mine&status=lost\|found\|home\|all`, `lost-report.html`, `found-report.html`, `lost-detail.html`, `stray-detail.html` |
| Adoption | `adopt.html`, `adopt-detail.html`, `adopt-apply.html`, `adopt-post.html` |
| Vets | `vets.html` (`?online=1` = clinics you can book online), `vet-detail.html`, `vet-booking.html` (a request for one pet: reason, day and part of the day; only MyPet partner clinics, other clinics link to their own booking page or phone; clinics with a `mypet.com.vn/co-so-thu-y` sourceUrl, all in Hà Nội, are copied from that directory with their photos; the ones marked `sample: true` are demo data from petnhaminh.vn) |
| Shop | `petshop.html`, `petshop-list.html?species=…&category=…&q=…` (`q` searches product names), `product.html?id=…`, `cart.html`, `checkout.html` (sample prices, fake payment; the cat list `?species=cat` holds the real products from mypet.com.vn) |
| Articles | `knowledge.html`, `knowledge-list.html`, `article.html` (the footer "Blog" link goes here too) |
| Community | `ambassadors.html` (the 10 ambassadors, their portraits and Facebook links are copied from `mypet.com.vn/dai-su`; the sample certificate has one style per ambassador group, set in `AMB_ROLES[].cert`), `ambassador-register.html` (the sign-up form; old `ambassadors.html#signup` links redirect there), `campaign.html` lists the 2 campaigns from `mypet.com.vn/chien-dich`, `campaign.html?id=…` shows one (text, dates and counts copied from the source on 2026-12-29, data in `data/campaigns.js`). Signing needs no login and works once per browser; voting needs login, one vote per account |
| About | `about.html` (copy follows mypet.com.vn/gioi-thieu; edit it there first) |
| Help | `help.html` (`#<question id>` opens one, `?q=…` filters) |
| Policies | `policies.html` (`#privacy`, `#terms`, `#data-protection`) |
| Account | `account.html?section=pets\|members\|adoptions\|appointments\|orders\|lost-posts\|settings`, `login.html`, `register.html`, `register-partner.html`, `forgot-password.html` |

## Code layout

```
*.html              one file per page, layout.js fills in header and footer
assets/
  css/
    style.css       shared: color variables, buttons, header, footer, dark mode
    <area>.css      one per area (lost, adopt, vets, petshop, ...); the pet pages share pet-common.css and each
                    loads its own file after it
  js/
    core/           util.js, prefs.js, layout.js, clinic.js, list-filter.js, shop-bar.js
    data/           fake data + mock API adapters
    pages/          one script per area; the pet pages share pet-common.js and each has its own script;
                    pet-profile/ has one file per tab or dialog of the pet profile
  images/           ambassadors/, banners/, campaigns/, pets/, posts/, shop/, vets/
  fonts/            Inter (every page) and Playfair Display (ambassador certificate), woff2
  vendor/           the two QR libraries, copied unchanged from npm
```

Each page has one `<script type="module">` at the bottom, its script from `pages/`, and that file imports the rest. A page with no script of its own (about.html) loads `layout.js` directly. Every page except the auth ones has to reach `layout.js` through its imports, because that's what draws the header and footer. The login, register, forgot-password and partner pages use `auth.js`, which doesn't import it.

`prefs.js` is the one plain script. It sits in `<head>` before the CSS so dark mode doesn't flash white on load, and a module would run too late for that. `UIPrefs` and `DemoMode` from it are globals. So are the QR libraries (`qrcode`, `Html5Qrcode`).

The `modulepreload` links above the script tag let the browser fetch all the files at once. Run `npm run preload` after you add or remove an import; `npm run lint` fails when they are out of date.

`<body data-page="…">` tells layout.js which nav item to highlight: `home`, `profile`, `petid`, `lost`, `community`, `vets`, `petshop`, `knowledge` or `account`.

Codes in the data, URLs, ids and localStorage are English (`dog`, `pending`, `?section=`); only the text people read is Vietnamese. Sites saved before that change used Vietnamese slugs (`cho`, `cho-xac-nhan`, `?muc=`). prefs.js converts old stored data once (`mypet_codes_v`) and rewrites old links in the address bar, so bookmarks and printed links keep working. When you rename a code, add the old value to those two tables.

Shared helpers to import from layout.js: `$`, `$$`, `icon`, `Account`, `Cart`, `petPic`, `showToast`, `askConfirm`, `shareLink`, `copyLink`, `paintSteps`, `loginUrl`. Build markup with the html`` tag from util.js, which escapes every value you put in it.

util.js has the plain helpers every page can use, auth pages included: `foldText` (strip Vietnamese accents for search), `isPhone`, `phoneDigits`, `prettyPhone`, `PHONE_MSG`, `isEmail`, `isoDay` / `isoDayIn` (dates on the device clock, never `toISOString()`), `money`, `shortPetId` (shows `MP-6FB9…BBB8`; storage, copy, QR and lookup always use the full code), and `readJSON` / `readList` / `readObj` / `writeJSON` for localStorage. A store still checks each item it reads. Add a helper there instead of copying it into a page script.

Two data attributes also do work for you: `data-shortcut="search"` / `"new"` binds the `/` and `N` keys, and `data-proxy="<selector>"` makes a button click another button on the page.

The header search box opens a suggestion panel: your pets, matching clinics, the service tiles from the app, and the last 5 searches (`mypet_search_recent`). A pasted PetID or 15-digit chip number goes to the lookup page. A page can handle Enter itself by setting `SiteSearch.onSearch`, like vets.js does to filter its list. The shop pages do not: they have their own product search box, and the header search stays site-wide there.

The five list pages (vets, adopt, lost, knowledge-list, petshop-list) share one filter bar. Copy the `.lbar` and `#lf-dialog` markup from one of them; `listFilter()` in core/list-filter.js runs the dialog, the removable chips and the count, and the page script keeps the state and does the filtering.

At 900px and below the header has two rows: logo, Báo mất, bell and a menu button on top, search under it. The menu button opens `#menu-dialog`, which holds what the wide header shows in its menu row, plus account and help. It's built from the same `NAV_ITEMS` and `MEGA_MENUS` in site-data.js, so a new menu entry shows up in both places.

## Conventions

- Use the color variables at the top of style.css instead of hex codes. `--surface` for cards, `--btn` for buttons, `--white` only for white text on a colored background, `--ok…` for green status labels.
- Font sizes: `calc(14px * var(--fs))`, so the text size setting applies.
- Deleting your own stuff (an expense, a diary entry, a vaccine) happens instantly with an Undo toast. Anything that affects another person, like withdrawing an application or removing a member, asks first with `askConfirm`.
- Every pet on an account has a PetID, created together with the profile.
- In sample data, government offices are labelled "(đơn vị mẫu)" and fines are never stated as fact. Medical text stays `[placeholder]` until a vet has checked it.
- Company contact and legal lines (name, address, hotline, email, Zalo, socials, Bộ Công Thương notice) live in `SITE_CONTACT` in `site-data.js`. A line only shows once its value is set. Don't put sample values there, it's a real company.
- Clinics are real businesses, so a field we don't have (hours, distance, doctors, website…) is hidden, never filled in. `bookingUrl` is set only for clinics whose own booking page we opened and checked by hand (2VET, BV Thú y Mỹ Đình, Pet5H Cầu Giấy, Vetcenter). When the source gives hours without naming the days, they go in `hoursText` as written, and the page doesn't say whether the clinic is open now. Shop ratings and sold counts are sample numbers, like the "Giá mẫu" prices.
- Other business info we don't have yet is still written as `[ … ]` on the secondary pages (policies, ambassadors).

## Backend

Each file in `assets/js/data/` is a fake adapter that already returns what the real API should return. Replace it with `fetch` calls and the pages shouldn't need to change. Search for `BACKEND:` to find every spot. Every endpoint the pages need is listed in [docs/api.md](docs/api.md).

PetID lookup goes through `lookupPetId(code)` in `petid-lookup.js`. It returns a Promise that resolves to one of:

```js
{ status: 'found', via: 'petid' | 'chip',
  pet: { name, species?, breed?, sex?, age?, color?, marks?, petId?, photo?, verified?, lost?,
         owner?: { name, phone, area } } }
{ status: 'chip-elsewhere',
  chip: { number, format, generic, registries: [{ id, name, region, url, foundUrl, updatedAt }] } }
{ status: 'chip-unregistered', chip: { number, format, manufacturer: { name, url } } }
{ status: 'not-found' }
{ status: 'unavailable' }
```

On a network error or a bad response it should reject, and the page shows a retry button. An empty owner field means the owner chose to hide it. `chip-elsewhere` never includes owner info, and registry URLs have to be https.

Valid input is `MP-` plus 32 hex characters, or a microchip number: 15 digits (ISO), 9 digits, or 10 letters and digits.

Privacy is enforced on the backend. Only send what the owner made public: the phone number only if they turned it on, and the area no more precise than ward and province. Never send the street address, email, microchip number or health records. QR codes and barcodes are read in the browser, and no images get uploaded.

## Contributing

Branch off `main` (`feature/…`, `fix/…`, `docs/…`) and open a PR back into `main`. Commit messages use Conventional Commits and are written in English; UI text stays Vietnamese. Files use CRLF line endings. If you add or rename a page, update the table above.

Lint and test before a PR. Node is only needed for this, the site itself has no build:

```
npm install
npm run lint            # ESLint, and the modulepreload links
npm run preload         # rewrite those links after changing an import
npm run format:check    # Prettier, report only
npx playwright install chromium   # once; or use a browser you have: PW_CHANNEL=msedge npm test
npm test                # Playwright: tests/
```

In `tests/`, `pages` opens every page, logged out and in, at 1280 and 390 px, and fails on sideways scroll, broken markup or an axe-core finding (WCAG 2.2 A/AA rules). A new page is picked up without editing it. `flows` walks the main journeys (add a pet, book a vet); the other files cover one area each. Import `test` from `tests/helpers.mjs`: it starts from empty localStorage, fails on any script error, and `test.use({ login: true })` logs in. GitHub Actions (`.github/workflows/ci.yml`) runs lint and the tests on every pull request.

ESLint reports a name you forgot to import as `no-undef`. It doesn't check that the other file really exports it; the browser throws a SyntaxError for that, and `tests/pages.spec.mjs` catches it. Most existing files don't match the Prettier config yet, so `format:check` only reports; nothing has been reformatted.

## Photo credits

Pet and shop photos in `assets/images/pets/` and `assets/images/shop/` come from [Unsplash](https://unsplash.com) under the [Unsplash License](https://unsplash.com/license), which allows free commercial use without attribution. They're cropped to 320×320 (pets) or 480×480 (shop). The adoption and lost posts use `assets/images/posts/` (800×600, Unsplash too). Shop and post photos are WebP; pet photos stay JPEG because saved pet records point at those file names. In `assets/images/knowledge/` the `.webp` covers are MyPet's own illustrations from mypet.com.vn/blog and the `.jpg` ones are Unsplash. Those sample shop photos show the kind of product, never a real brand. The `pb-*.webp` files are the exception: they are the real PetBite product photos from mypet.com.vn/petshop, used with the real names, prices and descriptions in `CAT_SHOP` (shop-data.js). The PetID tag image is drawn from our own QR card, not a stock photo. The per-file list of photographers and links was dropped from this README; it is in git history (commit 340f65d). When you add a photo, put its Unsplash link in the commit message. The zodiac backgrounds (`assets/images/covers/zodiac-*.svg`) are drawn from the star positions in [d3-celestial](https://github.com/ofrohn/d3-celestial) (BSD 3-Clause, Copyright (c) 2015 Olaf Frohn). The lines between the stars are our own and follow the common star-chart figures. The stained glass and nostalgic backgrounds (`glass-*.webp`, `nostalgic-*.webp`) are our own drawings; each has a wide picture, a phone one (`-sm`) and a sample for the picker (`-thumb`).

The fonts are served from `assets/fonts/`: Inter (Copyright 2016 The Inter Project Authors) and Playfair Display (Copyright 2017 The Playfair Display Project Authors), both under the SIL Open Font License 1.1, with the licence files beside them. Each font is split by script (Latin, Latin Extended, Vietnamese), so the browser downloads only the parts a page uses. `assets/vendor/` holds qrcode-generator 1.4.4 (MIT, Copyright (c) 2009 Kazuhiko Arase; the licence is in the file header) and html5-qrcode 2.3.8 (Apache License 2.0, `LICENSE-html5-qrcode.txt`). Keep these files byte for byte: the HTML checks them with an integrity hash, and `.gitattributes` stops git from changing their line endings.
