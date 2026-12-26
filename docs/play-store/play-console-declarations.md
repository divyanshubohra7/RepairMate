# RepairMate — Play Console declarations draft

Draft answers for Play Console's policy/declaration forms, derived from the
data inventory in the pre-testing checklist. **These must match the real
release build exactly.** Re-verify every answer against the merged
`play-store-readiness` code and the signed build before submitting; if the
app's behaviour changes, this document and the Console answers change with it.

Items marked **VERIFY** are uncertain and must be confirmed (against code,
provider terms, or current Play policy) before submission. Items marked
**INPUT NEEDED** require Divyanshu/Arjav — never invent them.

## URLs and contact (verify live before entering)

| Field | Draft value | Status |
|---|---|---|
| Privacy policy URL | `https://repair-mate-six.vercel.app/privacy` | Coordinator implementing `/privacy` — **VERIFY** it loads publicly, no login, before entering |
| Terms URL (in-app; Console if asked) | `https://repair-mate-six.vercel.app/terms` | Coordinator implementing — **VERIFY** live |
| Account deletion URL (web) | `https://repair-mate-six.vercel.app/delete-account` | Coordinator implementing — **VERIFY** live and that it explains deletion + retention |
| Support email | — | **INPUT NEEDED:** real monitored address. Never invent one |
| Developer name | — | **INPUT NEEDED:** public name on Arjav's Console account |
| Website (optional) | `https://repair-mate-six.vercel.app` | OK |

Privacy policy must itself cover: data collected (inventory below), Groq
AI processing disclosure, location use, account deletion + retention,
support contact, and effective date. If the live `/privacy` page does not
say these things, fix the page — do not just declare around it.

## App access (reviewer instructions)

Play reviewers must be able to use every feature. Google login is hidden
in the native app, so the reviewer path is email/password.

**INPUT NEEDED:** create the reviewer account first (email/password, no
OTP, no email-verification wall), seed it with a sample saved device and
sample diagnosis history, and keep it working for the whole review period.
Credentials go **only** into Play Console — never into this repo or chat.

Template to paste into Console → App content → App access (fill brackets
in Console only):

```text
All features are available with the test account provided. No OTP, invite,
payment, or special hardware is required.

1. Open the app and tap Log in.
2. Log in with the email and password provided in this form.
   (Google Sign-In is intentionally not offered in the Android app;
   email/password gives full access.)
3. Start a diagnosis: describe a device problem in text, optionally attach
   a photo/video, and submit. The AI response includes a report/flag option.
4. My Devices contains a sample saved device; History shows sample past
   diagnoses; Machine Health is reachable from the saved device.
5. Stores: allow coarse location to see nearby repair stores, or deny it —
   the app remains usable with a fallback. Location is optional.
6. Language can be switched in settings (English; Hindi/Kannada in parts
   of the interface).
7. Privacy Policy, Terms, and account deletion are in account/settings.
   Please do not delete this reviewer account during review; the deletion
   flow is also described at https://repair-mate-six.vercel.app/delete-account
```

## Ads declaration

- **Contains ads: No.** Only valid if the release build truly has no ads,
  ad SDKs, or promotional cross-promotion. **VERIFY** no ad/analytics SDK
  with advertising use slipped in via dependencies.

## Content rating (IARC questionnaire guidance)

Answer honestly; expect a low rating (likely Everyone/Teen depending on
answers), but let the questionnaire decide — do not pre-claim a rating in
the listing.

- Violence/sex/language/gambling/drugs: **No** to all, assuming no such
  content in the app.
- **User-generated / AI-generated content:** Yes in substance — users submit
  problem text/photos and receive AI-generated guidance. Answer the
  user-content and "shares user content" questions per what the app
  actually does: content goes to the backend/Groq for diagnosis; it is
  **not** published publicly or shown to other users (**VERIFY** no public
  feed/sharing exists in the build). The in-app AI report/flag feature
  (coordinator implementing) is relevant to these answers.
- **Location sharing:** approximate location is sent to the backend for
  Stores when permitted; it is not shared with other users (**VERIFY**).
- Digital purchases: **No** (v1 has no payments).
- If any answer is ambiguous in the questionnaire's wording, choose the
  more inclusive/honest option and note it here after submission.

## Target audience and content

- **Target age: 18+ / not children.** Do not select any under-13 (or
  under-18, unless deliberately intended) age group; selecting children
  triggers Families policy obligations the app is not built for.
- App is not designed for children; no child-directed marketing, listing
  imagery, or language. **VERIFY** listing assets don't appeal primarily
  to children.
- News app declaration: No. COVID/health declarations: No (Machine Health
  is device health, not human health — **VERIFY** no health-data claims
  anywhere in listing/app copy).

## Data safety form — answer draft

### Inventory (from checklist + coordinator's changes)

| Data | Collected? | Purpose | Optional? | Shared / processed by |
|---|---|---|---|---|
| Name | Yes (account) | Account management, app functionality | Required for account | Hosting/database providers (processors) |
| Email address | Yes (account) | Account management, login | Required for account | Hosting/database; Google only if Google sign-in used (hidden in native app — **VERIFY** whether web Google sign-in still counts for this declaration) |
| User ID | Yes (account ID) | App functionality, account management | Required for account | Hosting/database |
| Photos and videos | Yes (user uploads for diagnosis) | App functionality (AI diagnosis) | Optional (user chooses to upload) | **Groq** (AI processing); hosting/storage |
| Problem/device text (user content / in-app messages equivalent) | Yes | App functionality (AI diagnosis) | Required to run a diagnosis | **Groq**; hosting/database |
| Approximate location | Yes, coarse only, when permitted | App functionality (nearby Stores) | Optional — app works if denied | Backend/hosting; **VERIFY** whether any map/geocoding provider receives coordinates (OpenStreetMap tiles are fetched by the client; tile requests expose IP/area to OSM — see VERIFY note) |
| Saved devices, diagnosis history, machine-health records (app activity / user content) | Yes | App functionality | Part of account use | Hosting/database |
| AI diagnosis results | Yes (generated, stored in history) | App functionality | — | Generated by Groq; stored in database |
| Feedback (category, star rating, message, language, platform, app version, contact preference) | Yes, when user submits Settings feedback | App functionality, developer feedback/support | Optional | Hosting/database; visible to developers in admin inbox with account name/email. Not sent to Groq or advertisers |

Not collected (draft — **VERIFY** against code/SDKs before submitting):
precise location, contacts, call/SMS logs, calendar, financial/payment
info, health/fitness data about the person, browsing history, advertising
ID. If any analytics/crash SDK is present, its data (device IDs, crash
logs, diagnostics) must be added here — **VERIFY dependency list**.

### Form-level answers (draft)

- **Does your app collect or share any required user data types?** Yes.
- **Is all user data encrypted in transit?** **Yes** — HTTPS everywhere
  (frontend, backend API, Groq calls server-side). **VERIFY** no cleartext
  endpoints remain (the old `localhost:5000` build must never ship).
- **Do you provide a way for users to request data deletion?** **Yes** —
  in-app account deletion + `https://repair-mate-six.vercel.app/delete-account`.
  Deletion covers account, saved devices, history, health records, AI reports and feedback;
  retention exceptions (e.g. logs/backups timing) must match the privacy
  policy wording (**VERIFY** actual deletion behaviour in code).
- **Account creation:** users can create an account (email/password);
  account deletion available in-app and via web URL above.
- Per-type answers: mark each inventory row above as *Collected*, purpose
  *App functionality* (and *Account management* where Console offers it
  for name/email/user ID), *not* used for advertising/marketing/analytics
  unless that changes.

### ⚠️ VERIFY — "sharing" vs service-provider processing (biggest uncertainty)

Play's data safety form distinguishes data **shared** with third parties
from data transferred to **service providers** processing it on your behalf
under your instructions — the latter may not count as "sharing" if strict
conditions are met (contractual limits, no independent use, etc.).

- **Groq** receives photos/videos and problem text to generate diagnoses.
  Whether this is "sharing" or service-provider processing depends on
  Groq's terms/DPA and whether Groq may retain/use inputs for its own
  purposes. **VERIFY Groq's current data terms before answering.** When in
  doubt, declaring sharing is the safer, more honest answer — under-declaring
  is a policy violation; over-declaring is not. The privacy policy and
  in-app disclosure must name Groq either way.
- **Google** (sign-in): hidden in the native app, but if the same account
  system offers Google sign-in on web, **VERIFY** whether that affects
  this app's declaration; declare consistently with reality.
- **Hosting/database providers** (Vercel, MySQL host): normally
  service-provider processing. **VERIFY** providers + regions for the
  privacy policy; name categories accurately.
- **OpenStreetMap tiles:** the client fetching map tiles sends IP address
  and tile coordinates (implying approximate area) to OSM servers.
  **VERIFY** how tiles are loaded in the build and whether approximate
  location / device identifiers must be declared as shared with OSM.
- Re-check all of the above at submission time; provider terms change.

## Other Console declarations

- **Category:** Tools (suggestion; see store-listing.md).
- **Free app; no in-app purchases; no payments in v1;** no external payment
  links for digital features (**VERIFY** no UPI/payment links in app/listing).
- **Countries:** INPUT NEEDED (India-first suggested; match store coverage).
- **Government app:** No. **Financial features:** No.
- **Permissions declaration:** coarse location only; no background
  location, no precise location, no SMS/call-log, no all-files access.
  If Console asks for a location declaration, answer: foreground,
  user-initiated, for nearby repair stores; optional.
- **AI-generated content:** report/flag in-app (coordinator implementing);
  AI disclaimer + Groq disclosure in-app and in listing.

## Pre-submission declaration sweep

- [ ] Every answer re-checked against the exact AAB being submitted
- [ ] Privacy/terms/delete-account URLs live, public, accurate
- [ ] Reviewer account works from a fresh install; credentials only in Console
- [ ] Support email + developer name entered (INPUTS resolved)
- [ ] Groq/OSM/Google sharing-vs-processing verified and answered honestly
- [ ] Ads = No and no-purchases still true in the build
- [ ] Target audience excludes children; content rating submitted
