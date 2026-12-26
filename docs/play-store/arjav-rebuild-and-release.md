# Arjav — rebuild, sign, and release RepairMate on Google Play

Exact steps for Arjav (Android/Play side; Divyanshu has no Android phone).
Package: `com.divinephoenix.repairmate`. Play Console account: Arjav's.
The $25 one-time developer fee is split with Divyanshu and **not paid yet** —
steps 1–4 (rebuild/sign/verify) can be done before paying; everything in
Play Console (step 5 onwards) needs the paid, identity-verified account.

> **INPUT NEEDED before Play Console steps:** support email (monitored,
> never invent one), public developer name, reviewer test account,
> tester Gmail addresses, store-data source/coverage, final app name.
> See README.md "Open inputs".

---

## ⚠️ Signing warning — read before merging or rebuilding anything

This branch contains Capacitor config + a scaffolded `android/` folder on
branch `play-store-readiness`. That scaffold is **not** your signing setup.

- **Never overwrite your existing signing config or keystore** with anything
  from the repo scaffold — not `android/app/build.gradle` signing blocks,
  not `keystore.properties`, not any `.jks`/`.keystore` file. If a merge or
  `cap sync` would replace files that contain your signing configuration,
  stop, back them up first, and re-apply your signing config manually.
- **Back up the upload keystore AND its passwords in two separate safe
  places** (e.g. your password manager + an encrypted offline copy). If the
  upload key is lost, Play App Signing lets Google reset the *upload* key,
  but it is slow and painful; if Play App Signing were ever off and the
  signing key were lost, the app could never be updated again.
- **Never put the keystore or its passwords in GitHub, in this repo, or in
  chat** (including with Divyanshu or any AI). `.gitignore` must cover
  `*.jks`, `*.keystore`, and `keystore.properties` — verify before every push.
- Keep the keystore filename/passwords out of screenshots too.

## Step 1 — Get the code and set the production API URL

```bash
git fetch origin
git checkout play-store-readiness   # or main, once this branch is merged
git pull
```

In `frontend/`, create/confirm the production env file (this is the fix for
the old bundle calling `http://localhost:5000`):

```bash
cd frontend
# frontend/.env.production  (Vite reads this for production builds)
# VITE_API_URL=https://repair-mate-mbov.vercel.app
npm ci
npm run build
```

Verify the built bundle contains no localhost API URL before going further:

```bash
grep -R "localhost:5000" dist/ && echo "STOP: localhost still in bundle" || echo "OK: no localhost:5000"
grep -R "repair-mate-mbov.vercel.app" dist/ | head -c 300; echo
```

Also confirm no secrets are in the bundle (Groq key must stay backend-only;
the Google client ID is public and fine):

```bash
grep -R -i "groq" dist/ | head   # expect: only user-facing disclosure text, never a key
```

If either check fails, stop — do not build an AAB from this `dist/`.

## Step 2 — Generate icon/splash assets, then sync Capacitor

Binary assets (icon/splash PNGs, Play graphics, `gradle-wrapper.jar`) are
**not committed to Git** — they are generated from committed sources.
Generate them once after cloning/pulling, and again whenever the branding
script changes:

```bash
cd frontend
pip install Pillow                      # one-time, for the generator script
python3 resources/generate-assets.py    # icon/splash sources + Play graphics
npx capacitor-assets generate --android # Android mipmaps + splash screens
```

This creates `frontend/resources/*.png`,
`docs/play-store/assets/play-icon-512.png` and `feature-graphic-1024x500.png`,
and the Android `res/` icon/splash PNGs. If `gradle-wrapper.jar` is missing
from `android/gradle/wrapper/`, copy it from your existing Android project
or let Android Studio regenerate the wrapper on first open — never download
a wrapper jar from a random site. On macOS/Linux also run
`chmod +x android/gradlew` if the executable bit was lost.

Then sync:

```bash
cd frontend
npx cap sync android
npx cap open android    # opens Android Studio; or open the android/ folder manually
```

After sync, in Android Studio / the project files verify:

- `applicationId` is exactly `com.divinephoenix.repairmate`
  (`android/app/build.gradle`).
- `targetSdkVersion` is 37 the scaffold sets 37 (otherwise the
  highest Play currently requires — check Play Console's target API
  requirement at upload time; do not upload below it).
- `minSdkVersion` 26 (per checklist) unless deliberately changed.
- Manifest permissions are minimal: `INTERNET`, coarse location only
  (`ACCESS_COARSE_LOCATION`) — **no** `ACCESS_FINE_LOCATION`, no background
  location, no broad storage/camera permission unless truly needed.
  `cap sync` can re-add plugin permissions; re-check after every sync.
- App icon/splash are the RepairMate ones, not the default Capacitor ones.
- Your signing config is still yours (see warning above) — diff
  `android/app/build.gradle` before building.

## Step 3 — Bump the version (every upload, no exceptions)

In `android/app/build.gradle`:

- **`versionCode`** — an integer that must **strictly increase with every
  AAB uploaded to any track** (internal, closed, production — they share
  one sequence). Play rejects an upload whose versionCode is not higher
  than every previous upload. Never reuse, never decrease. Simple scheme:
  start at 1 and +1 per upload; write each uploaded versionCode + date +
  track in a private note (not secrets — but keep the log somewhere durable).
- **`versionName`** — the human-readable string users see, e.g. `1.0.0`,
  `1.0.1`. Bump the patch for fixes, minor for features. It does not need
  to be unique, but keep it meaningful for tester feedback ("which version
  are you on?").

## Step 4 — Build the signed AAB and test it like a reviewer

Android Studio: **Build → Generate Signed App Bundle / APK → Android App
Bundle** → select **your** keystore (upload key) → release build type →
finish. Output: `android/app/release/app-release.aab` (path may vary;
Android Studio shows it).

Then install the *release* build on a real Android phone (via internal
testing track once Console exists, or `bundletool`/direct APK extraction
before that) and run the full fresh-install flow list — register, login,
logout, text diagnosis, photo/video upload, devices add/delete, history,
Machine Health, Stores with location allowed **and** denied, language
switch, Android back button, offline/slow network, expired session,
oversized-file error, account deletion path, AI report/flag, privacy/terms
links, edge-to-edge layout. Full list: tester-plan.md. Email/password login
must work even though Google login is hidden in the native app.

Do not proceed to Console submission with a build that has not passed this
on a real phone. Broken Functionality is the biggest rejection risk.

## Step 5 — Play Console setup (after $25 fee + identity verification)

1. Create app: default language English (add Hindi/Kannada listing
   translations later only if genuinely translated), app (not game),
   **Free** — ⚠️ a free app can **never** later become paid; confirm with
   Divyanshu before choosing. Package name is taken from the first AAB.
2. Turn on **Play App Signing** (default for new apps; keep it on). Google
   holds the app signing key; your keystore is the *upload* key.
3. Complete every "Set up your app" task using
   play-console-declarations.md (app access, ads, content rating, target
   audience, data safety, privacy policy URL, category, support email,
   countries) and store-listing.md (name, descriptions, icon 512×512,
   feature graphic 1024×500, screenshots).
4. **INPUT NEEDED:** support email, developer name (account-level, public),
   reviewer account credentials (entered only in Console), countries.

## Step 6 — Internal testing first

1. Release → Testing → **Internal testing** → create release → upload the
   signed AAB → add yourself + Divyanshu (and any trusted testers) by Gmail.
2. Roll out to internal testing; install from the Play link on a real phone
   (this tests the real Play-delivered build, signing included).
3. Read the **pre-launch report** (Release → Testing → Pre-launch report):
   Google runs the app on real devices and reports crashes, ANRs,
   accessibility and security warnings, and screenshots. Fix crashes and
   serious warnings, bump `versionCode`, upload again. Repeat until clean
   or every remaining item is understood and acceptable.
4. Re-check the declarations still match the build you actually uploaded.

## Step 7 — Closed testing: 12 testers × 14 days (personal-account rule)

For a new personal developer account, Google requires a closed test with
**at least 12 testers opted in continuously for at least 14 days** before
you can apply for production access. (Verify the exact current requirement
in Play Console when you get there — Google has adjusted this policy
before; Console is the source of truth.)

1. Recruit **15–20** real people first (tester-plan.md) — some will drop
   out; you need 12 *continuously* opted in, so buffer matters.
   **No paid/fake tester services** — Google detects them and it can get
   the account terminated.
2. Release → Testing → **Closed testing** → create track (e.g. "Closed
   test – friends & classmates") → add tester Gmail addresses (or a Google
   Group) → upload AAB (new versionCode) → roll out.
3. Send testers the opt-in link; confirm each one actually opts in,
   installs, and opens the app. The 14-day clock effectively needs 12
   opted-in testers the whole period — start counting only once ≥12 are in.
4. During the 14 days: collect feedback (tester-plan.md form), fix issues,
   and **ship at least one update** to the closed track responding to
   feedback (bump versionCode every upload). Keep dated notes of feedback,
   bugs, and fixes — the production-access application asks about this.
5. Keep the backend healthy the whole period (Vercel/MySQL/Groq quota);
   a dead backend during testing/review reads as a broken app.

## Step 8 — Apply for production access

After 14+ days with ≥12 continuously opted-in testers, Play Console
(Dashboard / Production) offers **Apply for production access**. Answer
honestly from your recorded notes (outline in tester-plan.md): how testers
were recruited, what they tested, what feedback you got, what you changed,
and why the app is ready. Do not invent testing that did not happen —
Google can see install/engagement signals.

If rejected, Console states why (usually: not enough genuine engagement,
or testers not actually using the app). Fix that, keep testing, re-apply.

## Step 9 — Production release

1. Once production access is granted: Release → Production → create
   release → upload final AAB (new versionCode) → release notes.
2. Use a **staged rollout** (e.g. start at a small percentage) so a bad
   build does not reach everyone at once; halt if crash rates spike.
3. Final pre-submit sweep: listing claims honest, data safety matches the
   build, privacy/deletion URLs live, support email monitored, reviewer
   account still works, backend up.
4. After launch: monitor Android vitals (crashes/ANRs), reviews, and the
   support inbox; keep versionCode log and keystore backups current.

## Quick failure table

| Symptom | Likely cause |
|---|---|
| Upload rejected: version code already used | versionCode not increased — bump and re-upload |
| App loads but every API call fails | Bundle built without `VITE_API_URL`, or backend CORS missing `https://localhost` origin |
| Stores empty / location error | Coarse-location permission or Stores POST/coordinate rounding; test denied-permission path too |
| Login works on web, not in app | Google login is hidden natively by design — email/password must work; check CORS/session handling in WebView |
| Pre-launch report crashes on launch | Test the exact release AAB on a real phone; check icon/splash/edge-to-edge and startup code |
| Can't apply for production | <12 testers opted in, or <14 continuous days, or low genuine engagement |
