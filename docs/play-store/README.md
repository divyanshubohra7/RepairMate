# RepairMate — Google Play Store release docs

Documentation for taking RepairMate (React/Vite frontend + Express/MySQL
backend + Groq AI) to the Google Play Store as an Android app via Capacitor.

- **Live web app:** https://repair-mate-six.vercel.app
- **Production backend:** https://repair-mate-mbov.vercel.app
- **Android package name:** `com.divinephoenix.repairmate` (permanent once
  published — it can never be changed for this listing)
- **Play Console account:** Arjav's (he handles the Android/Play side;
  Divyanshu has no Android phone). The one-time $25 Play Console developer
  fee is split between Divyanshu and Arjav and **has not been paid yet**, so
  no production release, and no closed test, has started.
- **Source checklist:** `~/workspace/goals/repairmate-play-store-release/files/pre-testing-checklist.md`
  (pre-testing checklist, sections A–H). This folder turns that checklist
  into executable documents. Where this folder and the checklist disagree,
  stop and reconcile before submitting anything to Play.

> **No secrets in this folder, ever.** No keystore passwords, no API keys,
> no reviewer password, no tester email list committed to Git. Those live
> in Play Console, in Arjav's password manager / offline backup, and in a
> private sheet — never in this repo and never in chat.

## Documents in this folder

| File | What it is | Who uses it |
|---|---|---|
| `README.md` (this file) | Index + status of every checklist item | Everyone |
| [`arjav-rebuild-and-release.md`](arjav-rebuild-and-release.md) | Exact rebuild → signed AAB → internal → closed testing → production access steps, signing-key safety, versionCode rules | Arjav (Divyanshu reviews) |
| [`store-listing.md`](store-listing.md) | App-name options, short/full description drafts with character counts, category, screenshot shot-list, icon/feature-graphic specs | Divyanshu + Arjav |
| [`play-console-declarations.md`](play-console-declarations.md) | Data safety answer draft, content rating, target audience, ads, app-access reviewer template, privacy/deletion URLs | Arjav, entering in Play Console |
| [`tester-plan.md`](tester-plan.md) | Recruiting 15–20 testers, feedback form, flows to test, recording fixes, the 14-day closed test, production-access answers outline | Divyanshu + Arjav |

## Status legend

- **Implemented on this branch — pending review/merge/deploy** — code work being implemented on branch
  `play-store-readiness` at the time of writing. Treat as *not done* until
  it is merged and verified in a signed release build on a real phone.
- **Manual input needed** — only Divyanshu/Arjav can supply or decide this.
  Every such item is also marked `INPUT NEEDED` inline in the other files.
- **Done/verified** — only where the checklist already says so.

## Checklist status (sections A–H)

### A. The app must actually work
| Item | Status |
|---|---|
| Rebuild with `VITE_API_URL=https://repair-mate-mbov.vercel.app`, no `localhost:5000` in bundle | Implemented on this branch ( production API URL). Verify in the rebuilt bundle — see arjav-rebuild-and-release.md |
| Backend CORS allows Capacitor origin `https://localhost` (+ website origin) | Implemented on this branch — pending review/merge/deploy |
| Google Sign-In on real Android phone in signed build — fix natively or hide | Implemented on this branch ( Google login hidden in native app). Email/password must work regardless |
| Reviewer test account (email/password, no OTP), seeded device + history | **Manual input needed** — account must be created; credentials go only into Play Console "App access", never into Git/chat |
| Fresh-install test of every flow on signed release build | **Manual** — Arjav on a real Android phone; flow list in tester-plan.md |
| Backend reliability during review (env vars, MySQL, Groq quota, friendly errors) | **Manual verify** before submitting and throughout review/testing |
| No dev/localhost URLs, debug screens, test data | Coordinator + verify in release build |
| Edge-to-edge / small-screen layout | **Manual verify** on Arjav's phone |

### B. Branding and identity
| Item | Status |
|---|---|
| Replace default Capacitor icon/splash (adaptive icon + 512×512 Play icon) | Implemented on this branch ( icon/splash) |
| Distinctive name — multiple "RepairMate" apps already on Play, incl. a similar AI repair app; copy nothing | Draft options in store-listing.md; **manual decision needed** |
| Store data accurate, from a legitimate source | **Manual input needed** — source + geographic coverage unknown; must be verified before listing copy is finalised |

### C. Permissions
| Item | Status |
|---|---|
| Coarse location only (`ACCESS_COARSE_LOCATION`), no background location | Implemented on this branch ( coarse-location Stores POST) |
| In-app explanation before system prompt; app works if denied | Verify in release build |
| Photos/videos via system picker; no broad storage/camera permission | Verify manifest in release build |
| Round coordinates; no precise lat/lng in URL query strings | Implemented on this branch ( Stores via POST). Verify no precise coordinates in logs |

### D. Policy features inside the app
| Item | Status |
|---|---|
| Privacy Policy + Terms in-app and at public URL (`/privacy`, `/terms`) | Implemented on this branch — pending review/merge/deploy. URLs drafted in play-console-declarations.md — verify live before entering in Console |
| Account deletion: in-app + public web page (`/delete-account`) | Implemented on this branch ( in-app deletion + page) |
| AI report/flag on every AI result, in-app, confirmation shown | Implemented on this branch — pending review/merge/deploy |
| AI safety disclaimer visible | Implemented on this branch — pending review/merge/deploy |
| Disclosure that photos/text go to Groq | Implemented on this branch — pending review/merge/deploy; also in listing + data safety drafts |
| Forgot-password flow or working support route | **Verify / manual input needed** (support email) |
| Monitored support/contact email | **Manual input needed — do not invent one.** See open inputs below |

### E. Play Console declarations
All drafted in play-console-declarations.md; **none can be submitted until
this branch is reviewed, merged and deployed and the manual inputs exist.**
Highlights: app access (reviewer account), Ads = No, content rating,
target audience = not children, data safety from the inventory in that
file, privacy URL, category, free app (a free app can never later become
paid), countries, no payments/external payment links in v1.

### F. Store listing assets
Drafted in store-listing.md (name ≤30 chars, short description ≤80 counted,
full description ≤4000 counted, icon/feature-graphic specs, screenshot
shot-list). Screenshots themselves are **manual** — real device, sample
data only, no personal info.

### G. Release and testing process
| Item | Status |
|---|---|
| Signed AAB exists, `com.divinephoenix.repairmate`, targetSdk 37, minSdk 26 | Done for the *old* bundle per checklist — but that bundle pointed at `localhost:5000`, so it must be rebuilt; this branch now contains Capacitor config + `android/` targeting API 37 |
| Play App Signing on; upload keystore backed up in two places, never GitHub/chat | **Manual — Arjav.** See signing warning in arjav-rebuild-and-release.md |
| Internal testing first; fix pre-launch report | **Manual — Arjav**, after $25 fee is paid |
| Closed test: 12 testers opted in continuously for 14 days (recruit 15–20) | Plan in tester-plan.md; **tester Gmail addresses are a manual input** |
| Feedback form, record bugs/fixes, ship ≥1 update during the 14 days | Plan in tester-plan.md |
| Production-access application | Outline in tester-plan.md + arjav-rebuild-and-release.md |

### H. Security basics
| Item | Status |
|---|---|
| Passwords hashed with bcrypt; auth rate limiting | Done/verified per checklist |
| No secrets in bundle/repo (Groq key backend-only; Google client ID is public) | Verify in rebuilt bundle + repo before release |
| Upload type/size validation; HTTPS everywhere; dependencies updated | Verify before release |

## Open inputs — nothing here can be invented

1. **Support email** — a real, monitored address for Play Console, the
   privacy policy, and in-app support. Not yet provided. Never invent one.
2. **Developer name** — the public developer name on Arjav's Play Console
   account (shown on the listing). Not yet decided/provided.
3. **Reviewer account** — must be created (email/password, no OTP, seeded
   with a sample device + history). Password goes only into Play Console.
4. **Tester Gmail addresses** — 15–20 real people for the closed test
   (12 must stay opted in for 14 continuous days).
5. **Store data source + coverage** — where the repair-store names/phones/
   addresses come from, whether using them is legitimate, and which
   cities/areas they actually cover. Listing copy must state this honestly.
6. **Final app name** — pick from (or replace) the options in
   store-listing.md after checking Play for conflicts.
7. **$25 Play Console fee** — not paid yet; Arjav's account, cost split.
   Nothing in Play Console can start until this is done and identity
   verification on the account is complete.
8. **Countries** for the release, and confirmation the app stays **free**
   (free can never become paid later).

## Order of operations (summary)

1. Coordinator merges `play-store-readiness` code (API URL, CORS, legal
   pages, deletion, AI report/disclaimer, coarse location, Google-login
   hidden natively, Capacitor scaffold, icon/splash).
2. Arjav rebuilds + signs **without overwriting his signing config/keystore**
   (arjav-rebuild-and-release.md), verifies on a real phone.
3. Arjav pays/activates Play Console ($25, split), creates the app, fills
   declarations (play-console-declarations.md) and listing
   (store-listing.md) once manual inputs exist.
4. Internal testing → fix pre-launch report → closed test with 15–20
   recruited testers for 14+ days, shipping at least one feedback update
   (tester-plan.md).
5. Apply for production access with honest answers based on the recorded
   testing; then staged production rollout.


## Feedback inbox / admin access

Settings contains an in-app feedback form (category, 1–5 stars, message,
contact preference). Submissions are stored in the backend `feedback`
table and reviewed at `/admin` in the app.

Admin access is fail-closed and server-checked: set `ADMIN_EMAILS` in the
**backend** Vercel project's environment variables to a comma-separated
list of the RepairMate account emails that may view feedback (for example
Divyanshu's and Arjav's account emails — enter the real values in Vercel,
never in Git or chat), then redeploy the backend. Without `ADMIN_EMAILS`,
nobody is an admin and `/admin` shows access denied to everyone. The
frontend only uses `GET /api/admin/me` to show/hide the Admin nav item;
every admin endpoint re-checks the allowlist on the server.
