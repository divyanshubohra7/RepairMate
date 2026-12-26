# RepairMate — Play Store listing draft

Draft copy and asset specs for the Play Console store listing. Nothing here
is final until the `INPUT NEEDED` items are resolved and the claims are
re-checked against the actual release build.

> **INPUT NEEDED:** final app name (decision below), support email,
> developer name, store-data source + geographic coverage, screenshots from
> a real device. Never invent a support email.

## ⚠️ Name conflict — read first

Multiple apps named **"RepairMate" already exist on Google Play, including
a similar AI repair app.** Consequences:

- A plain "RepairMate" listing name risks confusion, a metadata/impersonation
  rejection, or a trademark complaint from an existing owner.
- **Copy nothing** from those apps: not their name styling, icon, screenshots,
  description text, or feature claims. This draft was written from
  RepairMate's own features only; keep it that way.
- Before finalising, search Play for "RepairMate" and close variants,
  check the chosen name is clearly distinguishable, and keep the icon
  visually distinct. If in doubt, pick the most distinctive option below
  (or a new coined name) rather than the closest one.

### Name options (Play limit: 30 characters)

| Option | Characters | Notes |
|---|---|---|
| `RepairMate: AI Device Help` | 26 | Clear, descriptive; still leads with the contested word |
| `RepairMate AI Diagnose` | 22 | Short; grammar is a bit clipped |
| `RepairMate: Diagnose & Repair` | 29 | Descriptive; "Repair" must not imply guaranteed repair — description clarifies |
| `Divine Phoenix RepairMate` | 25 | Most distinctive (matches package `com.divinephoenix.repairmate`); brand-first, less descriptive |
| `RepairMate – Fix & Find Stores` | 30 | Exactly at limit; "Fix" overpromises slightly — prefer a "diagnose/help" wording |

Recommendation: prefer a distinctive + honest name (e.g.
`Divine Phoenix RepairMate` or `RepairMate: AI Device Help`) after the
Play search check. **INPUT NEEDED: Divyanshu + Arjav decide.**

Do not keyword-stuff the name (Play metadata policy) and do not use other
companies' trademarks in name/description.

## Short description (Play limit: 80 characters)

Recommended:

> AI help to diagnose device problems and find nearby repair stores.

**Character count: 66 / 80** (counted, including spaces and full stop).

Alternatives, also counted:

- `Diagnose device issues with AI and find repair stores near you.` — 63 / 80
- `AI device diagnosis, repair guidance and nearby repair stores.` — 62 / 80

No "guaranteed fix", no superlatives ("best", "#1"), no keyword lists.

## Full description (Play limit: 4,000 characters)

Draft below is **1,734 characters including the bracketed VERIFY note**.
Remove/replace that note with the real store coverage, then recount before
pasting into Play Console (Console also counts as you type).

Honesty rules baked into this draft — keep them when editing:

- AI diagnosis is *guidance*, can be wrong, guarantees nothing.
- Languages: English, with Hindi/Kannada support **in parts** of the
  interface and AI responses. Do not claim full Hindi/Kannada UI — parts
  of the post-login UI are still hardcoded English. Upgrade this claim
  only when it is actually true in the release build.
- Stores: geographic coverage is **unknown until verified**
  (**INPUT NEEDED: store data source + coverage**). State the real
  coverage (e.g. "stores in Bengaluru" if that is the truth) instead of
  implying nationwide coverage.
- Groq disclosure included; hazardous-repair warning included.

```text
RepairMate helps you understand a device problem before you visit a repair shop.

Describe the problem in your own words, or add a photo or video, and RepairMate uses AI to suggest likely causes, basic checks you can safely try, and what to tell a technician. Save your devices, keep a history of past diagnoses, and track machine health information in one place. When a repair needs a professional, use the Stores section to look for repair stores near you.

What you can do
• Describe a device problem and get AI-assisted diagnosis guidance
• Add a photo or video to help explain the issue
• Save your devices and review your diagnosis history
• View machine health information for saved devices
• Find nearby repair stores, with location used only if you allow it
• Use the app in English, with Hindi and Kannada support in parts of the interface and AI responses

Important, honestly stated
• AI guidance can be wrong. It is not a professional diagnosis and does not guarantee a fix.
• Do not open devices or attempt electrical, gas, battery-swelling, or water-damage repairs yourself. Stop and contact a qualified technician for anything hazardous.
• Photos, videos, and problem descriptions you submit for diagnosis are sent to a third-party AI provider (Groq) to generate the response.
• Store listings may not cover every area, and store details can change. Call ahead to confirm before travelling. [VERIFY coverage before publishing and replace this line with the real coverage.]
• Some screens may still appear in English while Hindi and Kannada support is completed.

RepairMate is for people who want a clearer first step: understand the likely problem, avoid unnecessary guesswork, and reach the right repair help sooner.
```

## Category and listing fields

- **Category suggestion:** `Tools` (primary). Rationale: utility/diagnosis
  tool, not a lifestyle or shopping app. Alternative considered:
  `Productivity` — weaker fit. **INPUT NEEDED: confirm at Console time**;
  also pick up to 5 relevant tags Console offers (e.g. device help/repair)
  without keyword-stuffing.
- **App or game:** App. **Free or paid:** Free (⚠️ free can never become
  paid later — confirm). **Contains ads:** No (see declarations doc).
- **Support email:** INPUT NEEDED — monitored address, never invented.
- **Website (optional):** https://repair-mate-six.vercel.app
- **Privacy policy URL:** see play-console-declarations.md (verify live).
- **Countries:** INPUT NEEDED — decide deliberately; store coverage and
  language support argue for India-first unless coverage says otherwise.

## Screenshot shot-list (2–8 phone screenshots; use 6–8)

Real device (Arjav's phone), release build, **sample data only** — no real
names, emails, phone numbers, addresses, or precise location visible.
Portrait, consistent device frame or none; do not fake UI that the app
does not have, and do not copy competitor screenshots.

1. **Home / start a diagnosis** — the entry point, showing text + photo/video options.
2. **AI diagnosis result** — a sample problem with likely causes and safe checks; AI disclaimer visible if it appears on that screen.
3. **Photo upload diagnosis** — sample device photo attached (use a stock/sample image you have rights to).
4. **My devices** — 2–3 sample saved devices.
5. **History / Machine Health** — sample past diagnoses / health view.
6. **Stores near you** — map/list with sample area; avoid showing a real home location; coarse area only.
7. **Language switch** — Hindi or Kannada screen, only if that screen is genuinely translated in the build.
8. **Account / settings** — showing privacy, terms, report, and delete-account entry points (also reassures reviewers).

Optional captions on screenshots must be truthful and readable; plain
screenshots are acceptable. Also prepare a 7-inch/10-inch tablet set only
if the layout genuinely works on tablets — otherwise skip rather than
upload stretched phone shots.

## Icon and feature graphic specs

| Asset | Spec | Notes |
|---|---|---|
| Play listing icon | 512 × 512 px, 32-bit PNG (with alpha), ≤ 1 MB | Same artwork family as the in-app adaptive icon; distinct from existing RepairMate apps; no text-heavy design, no Play-store badges |
| Adaptive launcher icon (in app) | Foreground + background layers, safe zone respected (centre ~66% visible under masks) | Coordinator implementing icon/splash; verify on Arjav's phone under circle/squircle masks |
| Feature graphic | 1024 × 500 px, PNG or JPEG, ≤ 15 MB | Required for featuring; show app name + one honest line (e.g. "AI help to diagnose device problems"); no misleading claims, no competitor imagery, keep text away from edges |
| Phone screenshots | PNG/JPEG, 16:9 or 9:16, each side 320–3840 px | 2–8; shot-list above |
| Promo video (optional) | YouTube URL | Skip for v1 unless a real screen-recording exists; never use stock footage implying features |

Alt text for icon/feature graphic/screenshots: add short honest alt text in
Console where offered (accessibility + listing quality).

## Pre-publish listing checks

- [ ] Name searched on Play; no confusion with existing RepairMate apps
- [ ] Short description ≤ 80 (66 as drafted), full ≤ 4,000 (recount after edits)
- [ ] Language claim matches the build (partial Hindi/Kannada honesty kept)
- [ ] Store coverage stated truthfully (INPUT resolved)
- [ ] No guaranteed-fix / superlative / keyword-stuffing claims
- [ ] Screenshots real, sample data, no personal info
- [ ] Support email + developer name entered (INPUTS resolved)
