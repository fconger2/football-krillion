# From GitHub to the App Store

GitHub holds the code; Apple distributes a signed app. You need both, plus:

- an Apple Developer Program membership ($99 a year)
- a Mac with a current Xcode, or a cloud Mac build service connected to your GitHub repository

## 1. Settle these first

- **Name.** "Krillion" is another daily trivia game with the same rare-answers idea, and a product listed as
  "Football Krillion" already exists. Apple rejects apps that copy or trade on another product (guidelines 4.1 and 5.2),
  and the owners could object too. Choose an original name before submitting. To rename, change `appName` in
  `lib/config.ts` and `capacitor.config.ts`, and the top tier's label in `lib/game/scoring.ts`.
- **League marks.** The app uses names only: no logos, uniforms, photos or team colors. Keep it that way, in screenshots
  too, and keep "NFL" out of the app's name, subtitle and keywords. For a paid or ad-supported release, ask a lawyer.
- **App id.** Set your own `appId` in `capacitor.config.ts`, such as `com.yourname.gamename`. It can't change after release.
- **Contact.** Set `supportEmail` and `siteUrl` in `lib/config.ts`.

## 2. Host the web version

Apple needs public support and privacy URLs. Deploy `out/` to any static host. The pages are `/support/` and `/privacy/`.

## 3. Build the iOS app (on the Mac)

```bash
npm ci
```
```bash
npm run build
```
```bash
npm run ios:add
```
```bash
npm run ios:sync
```
```bash
npm run ios:open
```

In Xcode: choose your team under Signing & Capabilities, drop `resources/app-store-icon-1024.png` into Assets → AppIcon,
limit orientation to portrait on iPhone, then run it on a real phone. After later code changes, run `npm run ios:sync` again.

## 4. Submit

Product → Archive → Distribute App, then in App Store Connect:

- [ ] Test through TestFlight first, on a small and a large iPhone
- [ ] Privacy answers: "Data Not Collected". True today; update it if you add analytics, ads or a backend
- [ ] Age rating questionnaire
- [ ] Screenshots at the sizes App Store Connect asks for
- [ ] Review notes: "Works fully offline. No account needed. Independent game; names are used factually."

**Guideline 4.2 (minimum functionality).** Apple rejects apps that are only a wrapped website. In its favor, this one
bundles everything, works offline and uses native haptics. A daily reminder notification or a streak widget would
strengthen the case.

**Saved data.** Streaks live in the app's web storage, which iOS can clear when a device is very short on space.
If streaks become important to players, move `lib/game/storage.ts` to `@capacitor/preferences`.
