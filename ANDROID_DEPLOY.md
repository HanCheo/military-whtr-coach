# PassTape Android Build & Play Store Release Guide

PassTape packages the React + Vite web application into a native Android app (`com.hancheo.passtape`) using Capacitor 9.

## 1. Local Web & Capacitor Sync

```bash
npm install
VITE_BASE_PATH=./ npm run build
npx cap sync android
```

Open in Android Studio (requires Java 21 and Android SDK):

```bash
npx cap open android
```

## 2. Automated GitHub Actions Builds

`.github/workflows/android-build.yml` runs on every push and pull request to `main`:

- Installs Node 22 and Temurin Java 21.
- Builds relative-path web assets (`VITE_BASE_PATH=./ npm run build`) and runs `npx cap sync android`.
- Compiles `android/app/build/outputs/apk/debug/app-debug.apk` and uploads the `PassTape-debug-apk` workflow artifact.
- On `main`, publishes `PassTape-debug.apk` (and `PassTape-release.aab` when signing secrets are configured) to the `android-latest` GitHub Release:
  `https://github.com/HanCheo/military-whtr-coach/releases/tag/android-latest`

## 3. Sideloading the Debug APK

1. Download `PassTape-debug.apk` from the `android-latest` GitHub Release.
2. On your Android device, open the `.apk` file and allow installation from your browser/file manager if prompted.
3. Grant notification permission inside **Progress -> Daily Coaching Reminders** so repeating morning navel waist and midday hydration alerts fire natively.

## 4. Google Play Release Signing (`bundleRelease`)

`android/app/build.gradle` configures `signingConfigs.release` automatically when `ANDROID_KEYSTORE_PATH` is set.

### Generate an upload keystore

```bash
keytool -genkey -v \
  -keystore passtape-release.jks \
  -alias passtape \
  -keyalg RSA -keysize 2048 -validity 10000
```

### Encode and add GitHub Actions repository secrets

```bash
base64 -i passtape-release.jks | tr -d '\n'
```

Add the following secrets in GitHub **Settings -> Secrets and variables -> Actions**:

| Secret | Description |
| --- | --- |
| `ANDROID_KEYSTORE_BASE64` | Base64-encoded `.jks` keystore file |
| `ANDROID_KEYSTORE_PASSWORD` | Keystore password |
| `ANDROID_KEY_ALIAS` | Key alias (e.g. `passtape`) |
| `ANDROID_KEY_PASSWORD` | Key password |

When `ANDROID_KEYSTORE_BASE64` is present, CI builds a signed `PassTape-release.aab` ready for Google Play Console upload.

### Local signed release build

```bash
VITE_BASE_PATH=./ npm run build
npx cap sync android
cd android
ANDROID_KEYSTORE_PATH=/path/to/passtape-release.jks \
ANDROID_KEYSTORE_PASSWORD=... \
ANDROID_KEY_ALIAS=passtape \
ANDROID_KEY_PASSWORD=... \
./gradlew bundleRelease
```

## 5. Google Play Billing / RevenueCat Setup

`src/lib/billing.ts` maps the three PassTape Pro plans to Play Store product IDs:

- `passtape_pro_weekly` (`Weekly Pass` — `$6.99/week`)
- `passtape_pro_meps_8wk` (`8-Week MEPS Ship Pass` — `$19.99 one-time`)
- `passtape_pro_annual` (`Annual Active / Reserve` — `$29.99/year`)

Set `VITE_REVENUECAT_ANDROID_KEY` in `.env` or GitHub Actions variables when linking the Play Console billing SDK.
