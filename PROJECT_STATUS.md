# Delbar (دلبر) — Project Status

Read this file first in any new session on this project. It is the handoff summary — it replaces needing the original chat transcript. Deep competitor research lives in `docs/research/ginger-onboarding-flow.md` — read that too before touching onboarding screens or copy.

## What this is

A Tinder-style dating app for the Persian/Iranian market (diaspora **and** Iran-based users), modeled after competitive research into **Ginger** (`app.ginger.android` on Google Play — **not** the unrelated redhead-dating app `com.ginger.chat.android`, easy to confuse) and **JIGAR** (`jigarapp.com`).

Confirmed product decisions:
- Audience: both Persian/Iranian diaspora AND users physically inside Iran — this is why OTP/billing/storage are all region-swappable provider interfaces, not hardcoded to one vendor.
- Platform: one React Native/Expo codebase for iOS+Android.
- MVP: the user explicitly chose **depth over breadth** — build the full auth+onboarding flow to a very high, production-quality bar rather than a shallow MVP across more features. Swipe/match/chat/payments (Phase 2+ in the original build plan) were deliberately **not started**.

Competitive intelligence worth remembering:
- Real user complaints about Ginger: very expensive "X"/"Plus" subscription tiers, no free daily likes, and — important — **fake "someone liked you" notifications to pressure purchases**. Delbar's build plan already bans this exact dark pattern; don't reintroduce it.
- Ginger gates new accounts behind an async face-match liveness review before they can match at all — Delbar now does this for real (see Verification below), not as a stub.

## Architecture

pnpm + Turborepo monorepo:
- `apps/mobile` — Expo/React Native (bare/CNG workflow, not Expo Go). Farsi(RTL, default)/English via `packages/i18n`. Light theme: pomegranate `#B3273A` / saffron `#D98B1E` (see `apps/mobile/src/theme/tokens.ts`).
- `services/api` — NestJS + Prisma + PostgreSQL + Redis.
- `packages/shared-types`, `packages/i18n` — shared across both.
- `apps/mobile/android/` and `ios/` are **gitignored** — they're `expo prebuild` output (regenerate with `npx expo prebuild`), not source. Don't try to commit changes there; edit `app.json`/plugins instead, except where noted below.

Region-swappable provider pattern (OTP, billing, storage, photo moderation, liveness) — each has an interface + DI token in its module, e.g. `LIVENESS_PROVIDER` in `verification.module.ts`. Never call a vendor SDK directly from business logic.

## Current state of each piece

**Auth**: phone + OTP. No real SMS vendor configured (no Kavenegar account yet) — `KavenegarProvider` falls back to logging the code server-side and returning it as `devCode` in the response; the mobile `OtpScreen` auto-fills and auto-verifies when `devCode` is present. This is intentional for now, not a bug — replace by setting `KAVENEGAR_API_KEY` in the API's env when a real account exists.

**Onboarding**: full wizard built per `docs/research/ginger-onboarding-flow.md` — name, birthday (Jalali+Gregorian), notifications, location, gender, height, goals, partner-values, education, job, interests, 6 photos, prompts (+voice prompt), verification selfies, review. All wired to the real backend, no mocks.

**Location**: real geocoding, not free text. `GET /onboarding/location/search` proxies OpenStreetMap's free Nominatim API (no vendor key needed — chosen deliberately over a paid Places API). `LocationScreen` shows a debounced, tappable results list; both manual search and "use current location" (`expo-location`) always set real `latitude`/`longitude` on `Profile`, which future proximity-based matching will need.

**Photo upload**: multi-select — picking several library photos at once fills every empty slot in order. Continue is blocked until all 6 slots are filled. The primary (position 0) photo must pass a face-detection check — currently `StubFaceDetectionProvider`, which **always returns `hasFace: true`** (no real vendor configured; it's a placeholder gate, not a real check, unlike Verification below).

**Verification (identity/liveness)**: this one **is real**, not a stub. `FaceMatchLivenessProvider` runs locally on the server: `@vladmandic/face-api` + `@tensorflow/tfjs` on the **WASM** backend (deliberately not `tfjs-node` — that needs glibc and breaks on the `node:22-alpine` runtime image). It decodes JPEGs with pure-JS `jpeg-js` (no `canvas`/native deps at all), extracts face descriptors from the user's existing primary profile photo and compares each of the 3 verification selfies by Euclidean distance (threshold 0.6, face-api.js's own convention). **Only 1-of-3 selfies needs to match**, not a majority — testing showed the "turn left"/"turn right" angles are inherently less stable to match than the frontal one, so requiring a majority rejected real same-person submissions. Model weights (~7MB) are downloaded in their own Docker build stage (`face-models`) from `raw.githubusercontent.com/vladmandic/face-api`, not committed to git.

`GET /onboarding/verification/status` returns both `userStatus` and the latest `attemptStatus` (`pending`/`approved`/`rejected`). `ReviewScreen` handles all three — a real rejection shows a dedicated screen with a retry button back to the camera step (it used to hang forever on "under review" because the UI only knew about `active`/not-active).

**Mobile native fixes already made** (don't re-discover these):
- `expo-av` → `expo-audio` (ABI crash on real devices).
- `usesCleartextTraffic: true` via `expo-build-properties` (Android blocks plain HTTP by default; needed for the `http://` VPS API).
- `android.enableMinifyInReleaseBuilds=false` in `gradle.properties` (R8 was incompatible with the native modules at the time; revisit if ever worth re-testing).
- `android:allowBackup="false"` (both in `app.json`'s `android.allowBackup` and directly in the prebuilt `AndroidManifest.xml`) — Android's Auto Backup for Apps was silently restoring the saved login token after uninstall+reinstall, making "fresh install" testing impossible. This was a real bug, found and fixed during this project, not assumed.
- Safe-area: `Screen.tsx`'s footer applies `Math.max(insets.bottom, spacing.lg)` explicitly via `useSafeAreaInsets()` rather than relying only on `SafeAreaView`'s automatic edge handling — several modal screens (name/birthday/goals/prompts "why"/note dialogs) needed the same explicit treatment since React Native's `Modal` isn't inside the `Screen` wrapper's safe-area tree.
- axios client has a 10s timeout (`apps/mobile/src/api/client.ts`) — it didn't used to, which caused an infinite stuck UI on network failure.

**Not built at all yet** (Phase 2+, explicitly deferred by the user's own choice): swipe/match deck, chat, payments/paywall UI, Telegram Sign-In's actual widget wiring (backend HMAC verification exists, no bot token configured), `/onboarding/beliefs` step (never captured from Ginger, so not guessed at).

## Deployment

Backend runs on a **shared production VPS** (`vps1863481252.toshan.cloud`) that also hosts the user's other live businesses (garajivo, pyshro, codeloop, shop) — be careful with disk space and never touch `/srv/stack/` (their other projects' compose project). Delbar's own isolated docker-compose project lives at `/srv/delbar/` on that VPS (postgres + redis + api, own network, own volumes). **Get the VPS IP/SSH credentials from the user directly — never commit them to this repo or assume they're unchanged.**

Known operational gotcha: **the VPS's root disk is chronically near-full** (shared across all projects' Docker images). A `docker compose build` can genuinely push it to 100%, which makes the whole box briefly unresponsive (not just Docker — SSH too). Standard recovery: `docker builder prune -af` (safe, only build cache) + `docker image prune -f` (safe, only dangling/untagged images) frees a couple of GB. Never run `docker image prune -a` or touch any image/container not named `delbar-*` without the user's explicit go-ahead — those belong to their other businesses.

Deploy flow actually used (gitlab.com is reachable from a normal shell but was found to be **blocked entirely at the network level from the VPS itself** — probably a hosting-provider IP range block; even plain `curl https://gitlab.com` 403s from there):
```bash
# from a machine that CAN reach both the VPS and gitlab.com (not from inside the VPS):
rsync -az --delete --exclude node_modules --exclude .git \
  --exclude 'apps/mobile/android' --exclude 'apps/mobile/ios' \
  --exclude uploads --exclude docker-compose.yml --exclude remote_setup.sh \
  -e ssh /path/to/persian-dating-app/ root@<VPS_IP>:/srv/delbar/
ssh root@<VPS_IP> "cd /srv/delbar && docker compose build api && docker compose up -d api"
```
`docker-compose.yml`, `uploads/` (real user photo data), and `remote_setup.sh` exist only on the VPS, not in git — never let an rsync `--delete` remove them.

Android release APK: `EXPO_PUBLIC_API_URL=http://<VPS_IP>:4100 ./gradlew assembleRelease` from `apps/mobile/android/` (no `.env`/`eas.json` — the URL is just a shell env var at build time).

## Git remotes

Both exist and are kept in sync — push to both when making changes:
- `origin` → `https://gitlab.com/rezaShokri99/delbar.git` (the primary one, used throughout this project)
- `github` → `git@github.com:rezashokri99/delbar.git` (SSH, key already registered; added later to test Claude Code's "Continue in cloud" feature, which did not end up working — likely a platform-side limitation, not a repo problem. `main` tracks `github/main`.)

## Test/reset recipe

To reset a test account and try onboarding again from the phone-entry screen:
```bash
ssh root@<VPS_IP> "docker exec delbar-vps-postgres psql -U delbar -d delbar -c \"TRUNCATE users, profiles, photos, prompts, voice_prompts, verification_attempts, onboarding_progress RESTART IDENTITY CASCADE;\""
```
Also uninstall+reinstall the app on the test phone (now safe since `allowBackup=false` actually clears the session — it didn't before that fix).
