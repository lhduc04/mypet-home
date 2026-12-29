# MyPet

A web version of the [MyPet app](https://mypet.com.vn/app).

Demo: https://lhduc04.github.io/mypet-home/

## Run it

Open `index.html`. That's it.

The camera scanner on the PetID page only works over https or localhost, so for that one:

```
python -m http.server 8000
```

GSAP, html5-qrcode and qrcode-generator load from a CDN. If one fails, the page still works without that feature.

## Demo shortcuts

- `?dangnhap=1` on any URL logs you in, `?dangnhap=0` logs you out. You can also log in on `login.html` with any valid phone or email and any password, or with the Google button. Google sign-in is a mock: a dialog lets you pick a sample account or type an email and name. The sample account (`an.nguyen.demo@gmail.com`, `data/demo-account.js`) comes with a full profile, three vet appointments and three shop orders. It only fills fields and lists that are still empty. The real flow needs a Google client ID and a backend endpoint, see the `BACKEND` note in `auth.js`.
- `?demo=1` on any URL turns on presenter mode until `?demo=0` or the "Tắt" button on the badge. It shows the "Demo: …" buttons that stand in for the other side (a clinic confirming, the shop shipping an order) and the notes on how to drive the mock. Without it they stay hidden, so the site reads like the product. Mark anything presenter-only with `class="demo-only"`.
- Sample PetID: `MP-6FB9E274928FF98F670CFF6AA342BBB8` (Milo). In presenter mode `petid-lookup.html` has a button that fills it in.
- Sample microchips:
  - `985141004567891` registered on MyPet
  - `956000012345678` registered somewhere else
  - `900164000123456` registered in several places
  - `977200009876543` not registered
- Transferring a pet to someone who has an account: `0987 654 321` or `0912 345 678`
- OTP: any 6 digits
- `vets.html?demo=loi` shows the error state
- To wipe the demo data, clear localStorage in DevTools. "Khôi phục mặc định" in settings only resets display options.

Lost reports, adoption applications, adoption posts and transfers need login. Found reports don't, so someone who just found a pet can post right away.

## Pages

| Area | Files |
|---|---|
| Home | `index.html` |
| Pet profile | `pet-profile.html?pet=…`, `add-pet.html`, `pet-transfer.html`, `pet-calendar.html`, `pet-expenses.html`, `my-pets.html` (redirects to pet-profile) |
| PetID | `petid-lookup.html?code=…`, `pet-declaration-guide.html` |
| Lost & found | `lost.html?tab=tha-rong\|cua-toi`, `lost-report.html`, `found-report.html`, `lost-detail.html`, `stray-detail.html` |
| Adoption | `adopt.html`, `adopt-detail.html`, `adopt-apply.html`, `adopt-post.html` |
| Vets | `vets.html`, `vet-detail.html`, `vet-booking.html` |
| Shop | `petshop.html`, `petshop-list.html`, `product.html?id=…`, `cart.html`, `checkout.html` (sample prices, fake payment) |
| Articles | `knowledge.html`, `knowledge-list.html`, `article.html` |
| Community | `ambassadors.html`, `campaign.html` (petition, one signature per browser) |
| Help | `help.html` (`#<question id>` opens one, `?q=…` filters) |
| Policies | `policies.html` (`#bao-mat`, `#dieu-khoan`, `#du-lieu`) |
| Account | `account.html?muc=thanh-vien\|don-nhan-nuoi\|lich-hen\|don-hang\|tin-that-lac\|cai-dat-chung`, `login.html`, `register.html`, `register-partner.html`, `forgot-password.html` |

## Code layout

```
*.html              one file per page, layout.js fills in header and footer
assets/
  css/
    style.css       shared: color variables, buttons, header, footer, dark mode
    <area>.css      one per area (profile, lost, adopt, vets, petshop, ...)
  js/
    core/           util.js, prefs.js, layout.js, clinic.js
    data/           fake data + mock API adapters
    pages/          one script per area
  images/           banners/, pets/
```

Scripts load at the bottom of each page in this order: `util.js`, `data.js`, `layout.js`, the data files the page needs, then the page script. `prefs.js` sits in `<head>` before the CSS so dark mode doesn't flash white on load. The login, register, forgot-password and partner pages only load `util.js` and `auth.js`.

`<body data-page="…">` tells layout.js which nav item to highlight: `home`, `profile`, `petid`, `lost`, `congdong`, `thuy`, `petshop`, `kienthuc` or `account`.

Shared helpers in layout.js: `$`, `$$`, `esc`, `icon`, `Account`, `Cart`, `petPic`, `showToast`, `askConfirm`, `shareLink`, `copyLink`, `paintSteps`, `loginUrl`. Run any text through `esc()` before putting it into HTML.

util.js has the plain helpers every page can use, auth pages included: `foldText` (strip Vietnamese accents for search), `isPhone`, `phoneDigits`, `prettyPhone`, `PHONE_MSG`, `isEmail`, `isoDay` / `isoDayIn` (dates on the device clock, never `toISOString()`), `money`, `shortPetId` (shows `MP-6FB9…BBB8`; storage, copy, QR and lookup always use the full code), and `readJSON` / `readList` / `readObj` / `writeJSON` for localStorage. A store still checks each item it reads. Add a helper there instead of copying it into a page script.

Two data attributes also do work for you: `data-shortcut="search"` / `"new"` binds the `/` and `N` keys, and `data-proxy="<selector>"` makes a button click another button on the page.

The header search box opens a suggestion panel: your pets, matching clinics, the service tiles from the app, and the last 5 searches (`mypet_search_recent`). A pasted PetID or 15-digit chip number goes to the lookup page. A page can handle Enter itself by setting `SiteSearch.onSearch`, like vets.js does to filter its list.

At 900px and below the header has four rows, so layout.js hides the menu row and the two pills while you scroll down and brings them back when you scroll up. The header keeps its height in the page (the lower part just goes transparent), so content doesn't jump and `--header-h` stays the same. It stays open while a menu, dropdown or the search panel is open.

## Conventions

- Use the color variables at the top of style.css instead of hex codes. `--surface` for cards, `--btn` for buttons, `--white` only for white text on a colored background, `--ok…` for green status labels.
- Font sizes: `calc(14px * var(--fs))`, so the text size setting applies.
- Deleting your own stuff (an expense, a diary entry, a vaccine) happens instantly with an Undo toast. Anything that affects another person, like withdrawing an application or removing a member, asks first with `askConfirm`.
- Every pet on an account has a PetID, created together with the profile.
- In sample data, government offices are labelled "(đơn vị mẫu)" and fines are never stated as fact. Medical text stays `[placeholder]` until a vet has checked it.
- Company contact and legal lines (name, address, hotline, email, Zalo, socials, Bộ Công Thương notice) live in `SITE_CONTACT` in `data.js`. A line only shows once its value is set. Don't put sample values there, it's a real company.
- Clinics are real businesses, so a field we don't have (hours, distance, doctors, website…) is hidden, never filled in. Shop ratings and sold counts are sample numbers, like the "Giá mẫu" prices.
- Other business info we don't have yet is still written as `[ … ]` on the secondary pages (policies, campaign, ambassadors).

## Backend

Each file in `assets/js/data/` is a fake adapter that already returns what the real API should return. Replace it with `fetch` calls and the pages shouldn't need to change. Search for `BACKEND:` to find every spot.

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

## Photo credits

Pet photos are from [Unsplash](https://unsplash.com) ([license](https://unsplash.com/license)), cropped to 320×320.

| File | Photographer | Source |
|---|---|---|
| `cho-golden.jpg` | Victor G | https://unsplash.com/photos/x5oPmHmY3kQ |
| `cho-corgi.jpg` | Alvan Nee | https://unsplash.com/photos/rRhnANi1yb0 |
| `cho-pug.jpg` | charlesdeluvio | https://unsplash.com/photos/K4mSJ7kc0As |
| `cho-nho.jpg` | Karsten Winegeart | https://unsplash.com/photos/nwe2qgAhT4k |
| `meo-trang-nau.jpg` | Zoë Gayah Jonker | https://unsplash.com/photos/G7kUPmzi80E |
| `meo-cam.jpg` | Kabo | https://unsplash.com/photos/ng9yenZfeuI |
| `meo-den-trang.jpg` | Paul Hanaoka | https://unsplash.com/photos/o6RbK3y7mK4 |
| `tho-xam.jpg` | Janan | https://unsplash.com/photos/302xfiIGOfE |
| `tho-trang-nau.jpg` | Sandy Millar | https://unsplash.com/photos/kKAaCeGf5wY |
| `hamster.jpg` | Ricky Kharawala | https://unsplash.com/photos/adK3Vu70DEQ |
| `bo-u.jpg` | Jack Catalano | https://unsplash.com/photos/6aY_0S-epZQ |
| `vet.jpg` | Zdeněk Macháček | https://unsplash.com/photos/OlKkCmToXEs |
| `meo-xam.jpg` | Pedro Candeias | https://unsplash.com/photos/T1ZaPD0KhFQ |

Shop photos in `assets/images/shop/` are from Unsplash too, cropped to 480×480. They illustrate the product type only; brands and packaging are not the real products. Clinics use an icon cover instead of a photo, because the 34 clinics are real places.

| File | Photographer | Source |
|---|---|---|
| `sp-1.jpg` | Ayla Verschueren | https://unsplash.com/photos/Qvbr5Uxgz_Q |
| `sp-2.jpg` | Konstantinos Feggoulis | https://unsplash.com/photos/q9HWfccm4-0 |
| `sp-3.jpg` | Pedro Candeias | https://unsplash.com/photos/T1ZaPD0KhFQ |
| `sp-4.jpg` | Jamie Street | https://unsplash.com/photos/n4TfO-ITgPc |
| `sp-5.jpg` | Nick Brice | https://unsplash.com/photos/FYeCViWZTIM |
| `sp-6.jpg` | Erin Vey | https://unsplash.com/photos/hHx2b2mMCvI |
| `sp-7.jpg` | Jamie Street | https://unsplash.com/photos/s9Tf1eBDFqw |
| `sp-8.jpg` | Illia Bondar | https://unsplash.com/photos/6qO_W2gAJic |
| `sp-9.jpg` | Georgii Eletskikh | https://unsplash.com/photos/bXAEq7JKHmU |
| `sp-10.jpg` | Drew | https://unsplash.com/photos/UfG9hXOe78M |
| `sp-11.jpg` | Zak Neilson | https://unsplash.com/photos/nNB8h2xG3Z0 |
| `sp-12.jpg` | Koa'link | https://unsplash.com/photos/b6QV83tHnNY |
| `sp-22.jpg` | Michael Starkie | https://unsplash.com/photos/fINu8MJ9ea0 |
| `sp-23.jpg` | Ayla Verschueren | https://unsplash.com/photos/4amQU28yNyg |
| `sp-24.jpg` | Zhen Yao | https://unsplash.com/photos/tpMajNi5HV4 |
| `sp-25.jpg` | Noémi Macavei-Katócz | https://unsplash.com/photos/c7bUIRBqapA |
| `sp-26.jpg` | FLOUFFY | https://unsplash.com/photos/-dMO9Dm-gkU |
| `sp-27.jpg` | Dogfluence.com | https://unsplash.com/photos/ENqs0WEM3nY |
| `sp-28.jpg` | Marine Vec | https://unsplash.com/photos/oNRyw2qv0zg |
| `sp-29.jpg` | Gayatri Malhotra | https://unsplash.com/photos/4EqIO_yxqoU |
| `sp-30.jpg` | Haberdoedas | https://unsplash.com/photos/H94e6ZK99tI |
| `sp-31.jpg` | Jordan Bigelow | https://unsplash.com/photos/tQGbNuppEwA |
| `sp-32.jpg` | Zhen Yao | https://unsplash.com/photos/dNJ-WUuLeMc |
| `bo-sat.jpg` | Y S | https://unsplash.com/photos/GWyTDU_Lajc |
| `ca-canh.jpg` | Akash Banerjee | https://unsplash.com/photos/yeTvRuf9fwg |
