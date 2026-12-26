# RepairMate — closed tester plan (12 testers × 14 days)

Plan for the closed test Google requires before a new personal developer
account can apply for production access: **at least 12 testers opted in
continuously for at least 14 days** (verify the exact current rule in Play
Console — it is the source of truth). Recruit **15–20** so dropouts do not
break the 12. Testers must be real people with real Android phones who
actually install and use the app. **No paid/fake tester services** — Google
detects them and it can end the developer account.

> **INPUT NEEDED:** tester Gmail addresses (15–20 people), support email
> for tester questions, final app name (testers will see it). Keep tester
> emails in a private sheet/Console only — never commit them to this repo.

## Who to recruit

Good pools: classmates (BMSCE CSE), friends/family with Android phones,
hackathon/ACM contacts, anyone who has actually had a device repaired.
Aim for a mix: a few technical users, mostly ordinary users; different
phone brands/Android versions if possible; at least a couple of Hindi or
Kannada speakers to exercise language support honestly.

Recruitment message (adapt, keep it honest — no rewards-for-reviews, no
asking for 5 stars; Play policy forbids incentivised ratings):

```text
Hi! Divyanshu and I are releasing our app RepairMate on Google Play —
it uses AI to help diagnose device problems and find nearby repair stores.
Google requires a 14-day closed test with real users before launch.
Would you join? You'd install it from a Play link, try a few flows over
two weeks (15–20 mins total), and fill a short feedback form.
I need the Gmail address on your Android phone to add you.
Please only join if you can stay in the test for the full 14 days.
```

Track in a private sheet: name, Gmail (private), phone model/Android
version, date invited, date opted in, date installed, feedback received,
still opted in at day 14. Start the 14-day count only when ≥12 have
actually opted in; if someone opts out and the count drops below 12,
recruit a replacement immediately and note the dates honestly.

## What testers are asked to do

Send the opt-in link + this flow list (specific flows beat "try the app"):

1. Install from the Play closed-test link; open the app fresh.
2. Register a new account (email/password), log out, log back in.
3. Run a **text diagnosis**: describe a real or realistic device problem.
4. Run a **photo/video diagnosis**: attach a photo of a device/problem.
5. Read the AI result: is it understandable? Try the **report/flag** option
   on an AI result and confirm you see a confirmation.
6. Add a saved device; view/delete it; check **History** and **Machine Health**.
7. Open **Stores**: first allow location, then (later) deny it and confirm
   the app still works with the fallback.
8. Switch language to Hindi/Kannada and back; note anything untranslated
   or confusing.
9. Try the Android **back button** through the main screens; rotate/lock
   and unlock mid-flow; try on slow/offline network (airplane mode) and
   confirm error messages make sense.
10. Find Privacy Policy, Terms, and the account-deletion option in
    settings (do not need to actually delete unless they want to).
11. Use the app at least a few times across the 14 days, not only day 1 —
    genuine ongoing use is what Google checks.

Ask testers to report crashes with: phone model, Android version, app
version (versionName), what they tapped, and a screenshot if possible.

## Feedback form questions

Use a Google Form (or similar); link it in the tester message and, if
possible, from the closed-track release notes. Keep it short enough that
people finish it.

1. Phone model + Android version? App version?
2. Which flows did you try? (checkboxes matching the 11 flows above)
3. Did anything crash, freeze, or show an error? What were you doing?
4. Was the AI diagnosis understandable and useful? What was wrong/missing?
5. Did photo/video upload work? Any size/format problems?
6. Stores: did nearby stores look correct for your area? Location denied — did the fallback make sense?
7. Language: which did you use? Anything untranslated or badly translated?
8. Was anything confusing in register/login/logout or account settings?
9. Did you find the privacy policy, terms, report/flag, and delete-account options?
10. What is the one thing we should fix before public launch?
11. Would you use this app for a real device problem? Why/why not?
12. Anything else? (free text; screenshot upload optional)

Do not ask for Play Store ratings in the form, and do not offer rewards
for positive feedback.

## Recording feedback and fixes

Keep a dated log (private sheet or a doc outside this repo if it contains
tester emails; anonymised summaries may be committed later). For each item:

| Date | Tester (initials) | Flow | Feedback/bug | Severity | Decision | Fix (versionCode) | Verified |
|---|---|---|---|---|---|---|---|

Rules:
- Every crash and every "couldn't complete a flow" item gets a decision:
  fix now, fix later (with reason), or not a bug (with explanation).
- Reply to testers who reported issues when their fix ships — it keeps
  them engaged for the full 14 days and is genuine testing evidence.
- Keep the raw form responses; the production-access application asks what
  feedback you received and what you changed, and answers must match reality.

## Ship at least one update during the 14 days

- Plan a mid-test update around day 5–8: bundle the top feedback fixes,
  bump `versionCode` (strictly increasing — see
  arjav-rebuild-and-release.md), upload to the **same closed track**, and
  write release notes telling testers what changed and what to re-test.
- Ask testers to update and confirm the fix; log who confirmed.
- A second smaller update near day 12–14 is good if feedback warrants it.
  Do not ship a broken build just to have an update — test on Arjav's
  phone / internal track first.

## Production-access application — answers outline

After 14+ days with ≥12 continuously opted in, Console offers "Apply for
production access". Prepare honest answers from the log (do not invent
testing; Google can see engagement signals):

1. **How did you recruit testers?** Real people: classmates/friends/family
   with Android phones, recruited personally; 15–20 recruited, 12+ stayed
   opted in for the full period. (Fill in real numbers/dates.)
2. **What did testers test?** The 11 flows above: auth, text + photo/video
   AI diagnosis, report/flag, devices, history, machine health, Stores
   with location allowed/denied, language switch, back button, offline.
3. **What feedback did you receive?** Summarise top themes from the form
   (e.g. diagnosis clarity, store accuracy, untranslated screens) with
   counts where possible.
4. **What did you change based on feedback?** List the mid-test update(s):
   versionCodes, dates, specific fixes, and tester confirmation.
5. **Why is the app ready for production?** Core flows verified on real
   devices, pre-launch report issues addressed, privacy/deletion/report
   features in place, declarations match the app, backend monitored.
6. **What will you do after launch?** Monitor crashes/reviews/support
   email, staged rollout, continue fixing language coverage and store data.

If the application is rejected, Console gives reasons (commonly:
insufficient genuine engagement). Address them, extend testing, re-apply —
do not try to game it with fake testers.

## Timeline sketch

| When | Action |
|---|---|
| Before day 0 | Internal testing clean; recruit 15–20; collect Gmails; create closed track; upload AAB |
| Day 0 | Send opt-in links; confirm installs; ≥12 opted in starts the clock |
| Days 1–4 | Testers run flows; collect form responses; triage log daily |
| Days 5–8 | Ship feedback update to closed track; ask testers to re-test fixes |
| Days 9–13 | Continue use; chase quiet testers politely; replace dropouts if count <12 |
| Day 14+ | Confirm 12+ were continuously opted in; final feedback sweep |
| After day 14 | Apply for production access with the outline above |

## Open inputs for this plan

- [ ] 15–20 tester Gmail addresses (private sheet only)
- [ ] Support email testers can reach (INPUT NEEDED — never invent)
- [ ] Feedback form created and link tested
- [ ] Closed track created in Console (needs paid, verified account)
- [ ] Private tracking sheet + feedback/fix log set up
