# Dovie on Google Play and the App Store

Both store apps open the live site (`https://dovie-omega.vercel.app`). Nothing is copied into the apps, so every
deploy to Vercel updates them at once. Only the app shells, icons and store listings go through review.

| Store | Shell | Folder | Built on |
|---|---|---|---|
| Google Play | Trusted Web Activity (real Chrome, full-screen) | [`apps/android`](../apps/android) | Windows, macOS or Linux |
| App Store | Capacitor WKWebView shell | [`apps/ios`](../apps/ios) | macOS with Xcode only |

The package name and bundle ID are both **`app.dovie.planner`**. Change them before the first upload if you want a
different one (in `apps/android/twa-manifest.json`, `apps/ios/capacitor.config.json` and the Xcode project). After
the first upload they can never change.

If you move to a custom domain, replace `dovie-omega.vercel.app` in `twa-manifest.json`, `capacitor.config.json`,
`App.entitlements`, `SceneDelegate.swift` and `www/offline.html`.

## What the web app already does for the stores

- **Account deletion inside the app** (Settings > Delete account). Both stores require this.
- **Privacy policy and terms** at `/privacy` and `/terms`. Use those URLs in both listings.
- **`/.well-known/assetlinks.json`** and **`/.well-known/apple-app-site-association`**, filled from environment
  variables (below). Without them, Android shows a browser bar and iOS opens links in Safari.
- **Inside the iOS app**: Google sign-in is hidden, because Google blocks its sign-in page in app web views. People
  who joined with Google set a password with *Forgot password?* (same email, same account). This also means the
  App Store's "Sign in with Apple" rule (guideline 4.8) does not apply, since there is no third-party sign-in in the
  iOS app.
- **Inside either app**: the "Install Dovie" banner is hidden, and the data export uses the share sheet on iOS.
- Safe-area padding for the notch and home indicator (`viewport-fit=cover`).

## Google Play

You need a [Google Play developer account](https://play.google.com/console) (one-time fee), Node.js and a JDK 17.
Bubblewrap downloads the Android SDK the first time.

1. Install Bubblewrap: `npm i -g @bubblewrap/cli`
2. In `apps/android`, run `bubblewrap build`. The first run asks to create a signing key (`android.keystore`).
   **Back up the keystore and its passwords somewhere safe.** It is git-ignored, and losing it means you can never
   update the app. The build writes `app-release-bundle.aab`.
3. Print the key's fingerprint: `keytool -list -v -keystore android.keystore -alias dovie`. Copy the `SHA256:` line.
4. In Play Console, create the app and upload the `.aab` to **Testing > Internal testing**. Then open
   **Setup > App signing** and copy Google's **App signing key certificate** SHA-256 fingerprint too.
5. In Vercel, set these and redeploy:
   - `ANDROID_PACKAGE_NAME` = `app.dovie.planner`
   - `ANDROID_SHA256_CERT_FINGERPRINTS` = both fingerprints, comma-separated
6. Check `https://dovie-omega.vercel.app/.well-known/assetlinks.json` lists them, and install the test build. If a
   browser bar shows at the top, the fingerprints don't match.
7. Fill in the listing: data safety form (account email, the entries people type, approximate location only while
   recording a workout; nothing shared or sold), content rating questionnaire, target audience 18+, and the
   privacy policy URL. Then promote the build to production.

For each update to the shell, raise `appVersionCode` (and `appVersionName`) in `twa-manifest.json`, then run
`bubblewrap update` and `bubblewrap build`. Site changes need no new build.

## App Store

You need an [Apple Developer Program](https://developer.apple.com/programs/) membership and a Mac with Xcode.

1. In `apps/ios`: `npm install`, then `npm run sync` (copies the config into the Xcode project), then `npm run open`.
2. In Xcode, select the **App** target > **Signing & Capabilities**, choose your team and keep *Automatically manage
   signing* on. The **Associated Domains** capability is already listed in `App.entitlements`.
3. In Vercel, set `IOS_APP_ID` = `<your Team ID>.app.dovie.planner` (Team ID is on the Membership page) and
   redeploy. Check `https://dovie-omega.vercel.app/.well-known/apple-app-site-association` answers with it.
4. In Supabase, **Authentication > URL Configuration**: the existing `https://dovie-omega.vercel.app/auth/callback`
   redirect URL is all the app needs.
5. **Product > Archive**, then **Distribute App > App Store Connect**. Test it in TestFlight first.
6. In App Store Connect, fill in the privacy "nutrition label" (contact info: email; user content; coarse and
   precise location only during workouts; not used for tracking), age rating, privacy policy URL, and iPhone
   screenshots (6.9" and 6.5").

After changing the icon design, run `npm run icons:ios` in `apps/web` to redraw the App Store icon and launch screen.

### A review risk to know about

Apple's guideline **4.2 (minimum functionality)** rejects apps that are "just a website in a wrapper". Dovie's
case: it is a full, signed-in app (offline pages, live workout recording with GPS and step counting, a home-screen
style experience) with no browser UI. Say this in the review notes and give the reviewer a test account with
some sample data. If it is still rejected, the next step is adding native features through Capacitor plugins
(local notifications for bill reminders, HealthKit steps) in `apps/ios`.
