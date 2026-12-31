# MyPet web API

What the web pages need from the backend. Each section starts with the adapter that fakes it today (`assets/js/data/` or a page script) and the pages that call it. The fakes read and write localStorage and already return these shapes, so swapping them for `fetch` calls should not change the pages.

Search the code for `BACKEND:` to find the exact call site.

## Conventions

- Base path `/api/v1`, the same as mypet.com.vn.
- Responses are wrapped like the ones mypet.com.vn sends: `{ "success": true, "data": … }`. The shapes below are what goes in `data`.
- JSON in and out. Dates are `yyyy-mm-dd`, times `hh:mm`, timestamps ISO 8601 in UTC (`…Z`, from `toISOString()`).
- Dates, times and date-times without an offset (`yyyy-mm-ddThh:mm` in reminders and the diary, appointment `date` + `slot`) are Vietnam local time, Asia/Ho_Chi_Minh (UTC+07:00).
- Codes are English kebab-case (`pending`, `dog`, `lab-test`). The frontend owns every Vietnamese label, so the API sends codes, never display text for a status.
- `/me/…` is the logged-in user.
- Money is whole VND.

## Account and Login

Adapters: `Account` in `core/layout.js`, `pages/auth.js`, `pages/account.js`
Pages: `login.html`, `register.html`, `forgot-password.html`, `account.html`, plus the header on every page

| Method | Path | Body | Returns |
|---|---|---|---|
| GET | /auth/session | | `{ user, expiresAt }`, `user` is `null` when logged out |
| POST | /login | `{ id, password }` (id = phone or email) | session |
| POST | /auth/google | `{ idToken }` from Google Identity Services | `{ session, isNew, user: { name, email, emailVerified: true, phone: string \| null } }` |
| POST | /logout | | |
| POST | /otp/send | `{ phone }` | |
| POST | /otp/verify | `{ phone, code }` | |
| POST | /register | `{ phone, name, email, password, city, consent }` | |
| POST | /password/forgot | `{ id }` | |
| POST | /password/reset | `{ id, code, password }` | |
| GET | /me | | Owner |
| PATCH | /me | changed Owner fields | Owner |
| POST | /me/phone | `{ phone, code }` | Owner. The server checks the OTP; the phone only changes when it matches |
| POST | /me/avatar | image, 192 × 192 | `{ url }` |
| PATCH | /me/qr-privacy | `{ qrShowPhone?, qrShowArea?, qrShowFullName? }` | Owner |
| PATCH | /me/reminder-channels | `{ remindSms?, remindEmail?, remindApp? }` | Owner |
| PATCH | /me/preferences | Preferences | Preferences |

A Google sign-in whose email matches an existing account is merged into it. A Google account can have no phone. The pages then remind the user to add one and verify it by OTP on the account page; they never block them.

**Owner**

| Field | Notes |
|---|---|
| ownerName, ownerEmail, ownerPhone | |
| ownerBirthday | `yyyy-mm-dd` |
| ownerGender | `male` · `female` · `other` · `unspecified` |
| ownerProvince, ownerWard, ownerStreet | |
| emergencyName, emergencyPhone, emergencyRelation | |
| qrShowPhone, qrShowArea, qrShowFullName | what a PetID scan may show. Defaults: off, on, off |
| remindSms, remindEmail, remindApp | how care reminders are sent, one setting for every pet. Defaults: on, off, on |
| ambassador | `community` · `expert` · `travel` · `creator` · `''`. Set by MyPet when an ambassador application is approved; ignored in `PATCH /me` |
| ownerGoogle | lowercased email of the linked Google account |

**Preferences**

`{ theme: 'light' | 'dark' | 'system', font: 'small' | 'medium' | 'large', motion: boolean (true = reduced), accent: 'green' | 'blue' | 'purple' | 'pink', quickOff: boolean (true = home shortcuts hidden), shortcuts: string[] (3–5), views: { [page]: 'grid' | 'list' } }`

Shortcut ids: `booking`, `emergency`, `vets`, `lost`, `shop`, `knowledge`, `adopt`, `my-pets`, `found`, `ambassadors`.

## Notifications

Adapter: section 1b of `core/layout.js`. Pages: the bell in the header (logged in only)

| Method | Path | Body |
|---|---|---|
| GET | /me/notifications | |
| POST | /me/notifications/read | `{ ids }` or `{ all: true }` |

A notification about a pet carries its `pet` id; the header drops the ones whose pet was deleted.

## Pets

Adapters: `ACCOUNT_PETS`, `PetsCreated`, `PetsDeleted`, `applyPetEdit` in `data/data.js`; `PetData.nextTasks()` and the `summary` part of `PetData.get()` in `data/pet-data.js`
Pages: `pet-profile.html`, `add-pet.html`, `index.html` and `account.html?section=pets` (next task per pet), and every pet picker (booking, adoption, lost report, stray claim, knowledge, PetID lookup)

| Method | Path | Body | Returns |
|---|---|---|---|
| GET | /me/pets | | Pet[], in the user's order, each with `nextTask` |
| GET | /pets/{id}/summary | | `{ nextTask, cost: { month: 'yyyy-mm', total, prev, byCat: [{ cat, total }] } }`: the profile's Chi phí tab. `prev` = the month before, amounts in whole VND, `byCat` largest first |
| POST | /pets | multipart: photo + Pet fields | Pet, with `id` and `petId` made by the server |
| PATCH | /pets/{id} | changed Pet fields | Pet |
| PUT | /pets/{id}/photo | JPEG, 320 × 320 | |
| DELETE | /pets/{id} | | |
| PUT | /me/pets/order | `['mochi', 'milo', …]` | |
| GET | /breeds?species={animal} | | breed list for the add-pet suggestions |

**Pet**

| Field | Notes |
|---|---|
| id | |
| petId | `MP-` + 32 hex, issued on create. Every pet has one |
| name, breed, sex, color, marks | `color` and `marks` are public in a PetID lookup |
| animal | `dog` · `cat` · `bird` · `rabbit` · `fish` · `hamster` · `guinea-pig` · `reptile` · `other` |
| species | group used by every filter: `dog` · `cat` · `other` |
| speciesLabel | what the owner typed |
| birth | `yyyy-mm-dd` or `''` |
| weightKg | number or `null` (not entered yet) |
| microchip, health | owner only, never in a lookup |
| neutered | `yes` · `no` · `''` (unknown, also pets saved before the field). Owner-declared, owner only, never in a lookup |
| placeProvince, placeWard, placeAddress, placeKind | where the pet lives, all optional, owner only |
| cover | background of the profile header: `circles` · `paws` · `contour` · `scales` · `bubbles` · `treats` · `stars` · `moon-crescent` · `moon-half` · `moon-full` · `moon-waning` · `lunar-<sign>` (`rat`, `buffalo`, `tiger`, `cat`, `dragon`, `snake`, `horse`, `goat`, `monkey`, `rooster`, `dog`, `pig`) · `zodiac-<sign>` (`aries`, `taurus`, `gemini`, `cancer`, `leo`, `virgo`, `libra`, `scorpio`, `sagittarius`, `capricorn`, `aquarius`, `pisces`) · `glass-wisteria` · `glass-rose` · `glass-birch` · `''` (default dots). Owner's pick, never in a lookup. Ambassadors also have `rosette` · `sunburst` · `waves` · `damask` · `silk` · `deco` · `argyle` · `orbit` · `drum` · `lotus` · `tile` · `cloud` · `ripple`; refuse these from anyone else. The page shows the default when the owner is no longer an ambassador |
| photo | URL, or absent |
| nextTask | `{ title, date: 'yyyy-mm-dd', kind }` or `null`: the most pressing open care task (overdue first, then the nearest date), from the same tasks, reminders and shots as the care calendar. In list responses only. The page words the due text and urgency from `date`. `kind` = the care event code (vaccine, deworm, flea, visit, remind, …); the home card picks its action from it |

Delete is refused while the pet has an open adoption post, an open lost post, a pending transfer or an upcoming appointment. The page lists which of these is blocking.

## Pet Care

Adapters: `data/pet-care-data.js`, `data/pet-tasks-data.js` (petRecord, savePetRecord)
Pages: `pet-profile.html`, `pet-calendar.html`

| Method | Path | Body |
|---|---|---|
| GET · POST · PATCH · DELETE | /pets/{id}/diary | `{ id, at: 'yyyy-mm-ddThh:mm', title, body, photo }`, photo JPEG ≤ 520 px |
| GET · POST · PATCH · DELETE | /pets/{id}/reminders | `{ id, at, title, note, done }` |
| GET · POST · PATCH · DELETE | /pets/{id}/health-records | `{ id, type: 'visit' \| 'medicine' \| 'lab-test', title, date, end?, place?, dose?, note? }` |
| POST | /pets/{id}/vaccines | `{ name, type: 'vaccination' \| 'deworming' \| 'flea-tick', date, next, place }`. Without `type` (older records) the page works it out from the name |
| POST | /pets/{id}/weights | `{ date, kg }` |
| GET | /pets/{id}/history | change log `[{ at, text }]` |
| POST | /pets/{id}/documents | file (image or PDF) |
| POST | /pets/{id}/share | returns a link valid for 24 hours |
| PATCH | /todos/{id} | `{ done }` |

## Expenses

Adapter: `data/pet-care-data.js` section 3. Page: `pet-expenses.html`

| Method | Path | Body |
|---|---|---|
| GET | /me/expenses?from=&to=&pet= | |
| POST | /me/expenses | Expense without `id` |
| PATCH | /me/expenses/{id} | changed fields |
| DELETE | /me/expenses/{id} | |

**Expense**: `{ id, pet, date, cat, amount, title, note }`. `cat` is `food` · `vet-care` · `grooming` · `accessories` · `services` · `other`. `amount` is 1.000–100.000.000 and `date` is today or earlier.

## Transfers

Adapter: `Transfers` in `pages/pet-common.js`. Page: `pet-transfer.html` (`pages/pet-transfer.js`); the profile header and the delete check read the list too.

| Method | Path | Body |
|---|---|---|
| GET | /me/transfers?status=pending | pending requests the user sent: `[{ code, pet, name, date, sentAt }]` |
| GET | /users/lookup?phone= | returns a masked name if the phone has an account |
| POST | /pets/{id}/transfers | `{ phone, name, email, date, note }` |
| DELETE | /transfers/{code} | cancels a pending request |

The owner only changes after the new owner confirms. One pending request per pet; sending again replaces it. The phone can't be the user's own, and the handover date is today up to one year ahead.

## Members

Adapter: `Members` in `data/member-data.js`. Page: `account.html?section=members` (section 9 of `pages/account.js`); deleting a pet on `pet-profile.html` drops its permissions.

| Method | Path | Body |
|---|---|---|
| GET | /me/members | |
| POST | /me/members | `{ name, email }`, sends the invite. Starts with `view` on every pet |
| PATCH | /me/members/{id}/permissions | `{ [petId]: { view, add, edit, del } }` |
| DELETE | /me/members/{id} | |

**Member**: `{ id, name, email, status: 'pending' | 'accepted', invitedAt, perms }`. `add`, `edit` and `del` need `view`.

## PetID Lookup

Adapter: `lookupPetId(code)` in `data/petid-lookup.js`. Page: `petid-lookup.html`

| Method | Path | Notes |
|---|---|---|
| GET | /petid/{code} | `code` is a PetID (`MP-` + 32 hex) or chip digits (15 ISO, 9, or 10 letters and digits) |
| POST | /petid/{code}/notify | the finder asks MyPet to tell the owner (SMS + notification) |

`data` is one of:

```js
{ status: 'found', via: 'petid' | 'chip',
  pet: { name, species, breed, sex, age, color, marks, petId, photo, verified, lost,
         owner: { name, phone, area } } }
{ status: 'chip-elsewhere',
  chip: { number, format, generic, registries: [{ id, name, region, url, foundUrl, updatedAt }] } }
{ status: 'chip-unregistered', chip: { number, format, manufacturer: { name, url } } }
{ status: 'not-found' }
{ status: 'unavailable' }
```

Owner fields follow the owner's QR settings; an empty field means the owner hid it. Never send the chip number, street address, email or health records. Area is ward and province at most. `chip-elsewhere` has no owner info, and registry URLs are https.

### PetID QR

A pet's QR holds its PetID and nothing else:

```
MP-3C7A91E05B4D2F86A1C0E9B7D4F25A63
```

- Text: `MP-` + 32 hex digits, upper case. No URL, spaces, name, phone or other data.
- Error correction M or higher, 4 empty modules on each side, dark modules on white.
- The code never changes with the owner's details; what a scan shows comes from `GET /petid/{code}`.
- A phone's own camera shows only the code text. Scanning works in `petid-lookup.html` (camera or photo), so a printed tag should also say where to look the code up.
- `petid-lookup.html` still reads older QRs that hold a link with `?code=MP-…`. New QRs must not use that form.

## Vets and Appointments

Adapters: `CLINICS` in `data/data.js`, `Appointments` in `data/appointment-data.js`
Pages: `vets.html`, `vet-detail.html`, `vet-booking.html`, `account.html?section=appointments`; `pet-profile.html` reads the list to block deleting a pet with an upcoming appointment

| Method | Path | Body | Returns |
|---|---|---|---|
| GET | /clinics?province= | | Clinic[] |
| POST | /appointments | Appointment without `id`, `status`, `slot`, `createdAt` | Appointment with `status: 'pending'`, `slot: ''` |
| GET | /me/appointments | | Appointment[] |
| POST | /appointments/{id}/cancel | | Appointment with `status: 'cancelled'` |
| POST | /appointments/{id}/unshare | | Appointment with `share: []` and `shareRevokedAt` |

**Clinic**: `id, name, type ('hospital' | 'clinic'), province, district, address, phone, services, species, hours, hoursText, emergency247, inpatient, partner, bookingUrl, photo`. `hours` is 7 entries Mon–Sun (`'08:00-20:00'` or `'Nghỉ'`), or `null` with the source text in `hoursText`. `partner: true` means the clinic takes booking requests through MyPet (`POST /appointments`); `bookingUrl` is the clinic's own https booking page or `null`. Every other clinic is booked by phone. A field the clinic hasn't confirmed is `null`, and the page hides it.

**Appointment**

| Field | Notes |
|---|---|
| id | `LKyyMMdd-xxxx` |
| clinicId, clinicName, clinicAddress | name and address copied at booking time |
| pet, petId | `pet` is the summary line; `petId` is `''` for a pet without a profile |
| share | parts of the pet profile the clinic may see: `vaccines` · `visits` · `weight` · `allergies` · `docs`; `[]` = none. Always `[]` when `petId` is `''` |
| shareRevokedAt | set when the owner stops sharing |
| reason | `checkup` · `sick` · `vaccine` · `recheck` · `spa` · `other`, one per request |
| date, part | day and part of the day the owner asks for: `morning` (08:00–12:00) · `afternoon` (13:00–18:00) · `evening` (18:00–21:00) |
| slot | `hh:mm` set by the clinic when it confirms; `''` until then |
| services, estimate, time | older records only, in place of `reason` and `part` |
| fullName, phone, note | |
| status | `pending` · `confirmed` · `completed` · `cancelled` · `rejected` |
| createdAt, cancelledAt | |

One request covers one pet. The clinic calls the owner back to set the time inside the asked part, then confirms. Only `pending` and `confirmed` can be cancelled. The clinic is told when the user cancels. The owner can stop sharing at any status; after that the clinic loses access to the shared parts.

## Shop, Orders and Payments

Adapters: `data/shop-data.js`, `Orders` and `PayMock` in `data/order-data.js`, `pages/cart.js`
Pages: `petshop.html`, `petshop-list.html`, `product.html`, `cart.html`, `checkout.html`, `account.html?section=orders`

| Method | Path | Body | Returns |
|---|---|---|---|
| GET | /products?q=&sort=&page= | | Product[] |
| POST | /orders | `{ items: [{ id, qty, opts }], receiver, note, pay }` | Order. The server sets prices and shipping |
| GET | /me/orders | | Order[] |
| POST | /orders/{id}/cancel | | Order. A paid order gets a refund request |
| POST | /payments | `{ orderId, method }` | `{ status, redirectUrl }` or `{ status, bankInfo }` |

`q` matches every typed word in the name and brand, ignoring diacritics. `sort` is `popular` · `best-selling` · `newest` · `price-asc` · `price-desc`.

**Order**: `{ id, items: [{ id, name, price, qty, opts, freeship }], subtotal, ship, total, receiver, note, pay, payStatus, status, createdAt, cancelledAt }`. Names and prices are copied at order time. `status` is `pending` · `shipping` · `delivered` · `cancelled`; only `pending` can be cancelled. `payStatus` is `cod` · `awaiting-payment` · `paid` · `refund-pending` · `not-charged`.

The payment gateway's webhook sets `payStatus`. The browser never marks an order paid.

## Adoption

Adapters: `ADOPT_PETS`, `AdoptApps`, `AdoptPosts` in `data/adopt-data.js`
Pages: `adopt.html`, `adopt-detail.html`, `adopt-apply.html`, `adopt-post.html`, `account.html?section=adoptions`; `pet-profile.html` reads the user's posts to block deleting a pet that has one

| Method | Path | Body |
|---|---|---|
| GET | /adoptions | |
| POST | /adoptions | Adoption post with photos. Public only after moderation |
| DELETE | /adoptions/{id} | removes the user's own post |
| POST | /adoptions/{petId}/applications | `{ answers }` with home photos / videos (up to 3). The poster is notified |
| GET | /me/adoption-applications | |
| POST | /adoption-applications/{id}/withdraw | |

**Adoption post**: `id, name, species, kind, sex, age, ageMonths, weight, status, province, ward, poster, temper, reqs, customReqs, fromPet`. `status` is `ready` · `in-treatment` · `adopted`. `temper.kids`, `temper.cats`, `temper.dogs` are `yes` · `no` · `unknown`. `reqs` holds `consent`, `screens`, `fence`, `vaccinatedPets`, `someoneHome`, and `hn` / `hcm` / `dn` for "only within this city".

**Application**: `{ id, petId, status, createdAt, answers, closedReason?, closedAt? }`. `status` is `in-review` · `in-talks` · `accepted` · `completed` · `closed`. One open application per pet; a user can't apply to their own post. The fee is a suggestion and MyPet doesn't collect it.

## Lost and Found

Adapters: `LOST_POSTS`, `STRAY_NOTICES`, `LostMine`, `LostNear` in `data/lost-data.js`
Pages: `lost.html`, `lost-detail.html`, `lost-report.html`, `found-report.html`, `stray-detail.html`, `account.html?section=lost-posts`; `pet-profile.html` reads the user's posts to block deleting a pet with an open lost post

| Method | Path | Body |
|---|---|---|
| GET | /lost-posts | |
| POST | /lost-posts | lost post. Needs login. Users in the chosen radius get an alert |
| POST | /found-posts | found post. No login needed. Matched against lost posts, owners notified |
| GET | /me/lost-posts | |
| PATCH | /me/lost-posts/{id} | `{ status: 'home' }` when the pet is back, or an edit ("Sửa tin") of an open post: `{ desc, area, at, marks, wear }`, plus `breed, color` when there is no `fromPet`, plus `name` for a lost post without `fromPet`. Reunited posts are not edited |
| GET | /lost-posts?status= | list filter: `open` (lost + found, default), `lost`, `found`, `home`, `all` |
| GET | /lost-posts?status=open&near=me&limit=3 | the logged-in home's lost band. `limit` 1–50. `near=me` (needs login) keeps posts in the owner's province, the owner's ward first, newest first; when the owner has no province, `near` is ignored and the newest posts come back. Returns LostPost[] like the other lists; the page knows about a missing address from the owner record |
| DELETE | /me/lost-posts/{id} | |
| GET | /stray-notices | |
| POST | /stray-notices/{id}/claims | `{ petName, proofs, files, phone, pickupDate, pickupTime, note }` with photos. The shelter checks them and sets the pickup time |
| GET | /me/stray-claims | |

**Lost post**: `id, kind ('lost' | 'found'), status ('lost' | 'found' | 'home'), species, name, desc, area, at, petid, breed, color, marks, wear, sightings: [{ at, where, note }], fromPet?, updatedAt?`. `area` is ward and district, never the street. For `near=me` the server also keeps each post's province and ward codes.

**Stray notice status**: `awaiting-owner` · `collected` · `expired`. **Claim status**: `under-review` · `pickup-set` · `collected` · `closed`. One open claim per notice.

## Community

Pages: `campaign.html`, `ambassadors.html`

| Method | Path | Body |
|---|---|---|
| GET | /campaigns | |
| GET | /campaigns/{id} | includes counts, goal and status |
| POST | /campaigns/{id}/signatures | `{ name, email, phone, province }`. No login. The server checks the email, duplicates and a captcha |
| DELETE | /campaigns/{id}/signatures/me | |
| POST | /campaigns/{id}/votes | `{ choice }`. Needs login, one vote per account |
| DELETE | /campaigns/{id}/votes/me | |

Campaign ids: `dog-cat-meat`, `slaughterhouse`.

## Content

| Method | Path | Used by |
|---|---|---|
| GET | /articles | `knowledge.html`, `knowledge-list.html`, `article.html` (`data/knowledge-data.js`) |
| GET | /help/faq | `help.html` (`data/help-data.js`) |

## Partners

| Method | Path | Body |
|---|---|---|
| POST | /partners | multipart: images + clinic details. MyPet reviews before it goes live (`register-partner.html`) |
