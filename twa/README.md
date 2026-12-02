# Android app (Trusted Web Activity)

This is optional. The primary way to get Sahayi on a phone is Chrome, menu, "Install app". The APK built here is a thin wrapper that opens the live site https://nidheerakesh.github.io/sahayi/ and is only useful for devices where installing from Chrome is not practical.

## Build

Run the "TWA APK" workflow from the Actions tab (manual trigger). It builds with Bubblewrap (`@bubblewrap/cli` via npx, not a project dependency) from `twa/twa-manifest.json` and uploads `sahayi.apk` as the `sahayi-apk` artifact. If you give a `tag` input (for example `v1.0.0`), the APK is also attached to that GitHub release (created if missing).

The workflow stops early with an error if the signing secrets are missing.

## One-time signing setup

1. Create a keystore (keep the file and passwords safe, losing them means you cannot update the app):

   ```
   keytool -genkeypair -v -keystore android.keystore -alias sahayi -keyalg RSA -keysize 2048 -validity 10000
   ```

2. Add four repository secrets (Settings, Secrets and variables, Actions):

   | Secret | Value |
   | --- | --- |
   | `TWA_KEYSTORE_BASE64` | `base64 -w0 android.keystore` |
   | `TWA_KEYSTORE_PASSWORD` | keystore password |
   | `TWA_KEY_ALIAS` | `sahayi` (or the alias you used) |
   | `TWA_KEY_PASSWORD` | key password |

   With the GitHub CLI: `base64 -w0 android.keystore | gh secret set TWA_KEYSTORE_BASE64 --repo nidheerakesh/sahayi`.

## Digital Asset Links (hides the browser address bar)

Without verified asset links the app still works, but shows a Chrome address bar at the top.

1. Get the SHA-256 fingerprint of your signing key:

   ```
   keytool -list -v -keystore android.keystore -alias sahayi
   ```

   Copy the line starting with `SHA256:`.

2. Publish `/.well-known/assetlinks.json` at the root of the host:

   ```json
   [{
     "relation": ["delegate_permission/common.handle_all_urls"],
     "target": {
       "namespace": "android_app",
       "package_name": "io.github.nidheerakesh.sahayi",
       "sha256_cert_fingerprints": ["AA:BB:...:FF"]
     }
   }]
   ```

### Limitation on GitHub Pages

Android checks `https://nidheerakesh.github.io/.well-known/assetlinks.json`, the domain root. This repo is a project site served under `/sahayi/`, so a file inside this repo can only appear at `/sahayi/.well-known/assetlinks.json`, which Android ignores. To get full-screen verification you need a separate user-site repository named `nidheerakesh.github.io` that serves `.well-known/assetlinks.json` (add a `.nojekyll` file so the dot folder is published), or a custom domain whose root you control. Until then the APK runs with the address bar visible.

## Notes

- The workflow was not run when written. Bubblewrap flags and the non-interactive setup (`~/.bubblewrap/config.json`, `BUBBLEWRAP_KEYSTORE_PASSWORD`, `BUBBLEWRAP_KEY_PASSWORD`) may need a tweak on first run.
- Bump `appVersion` and `appVersionCode` in `twa-manifest.json` for each new release.
