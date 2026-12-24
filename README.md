# Istakim

**Offline habit and promise tracker.** Istakim helps you commit to daily habits and covenants (promises), check in each day, review your history, and keep a ledger of kaffarah (penalties) when a promise is broken. It is a React + TypeScript web app packaged for Android and iOS with Capacitor.

## Overview

Istakim is organised around four screens, reachable from the bottom navigation:

| Screen | Route | Purpose |
| --- | --- | --- |
| **Mizaan** (Balance) | `/` | Home dashboard: a daily ayah reminder, active covenants, today's checklist, and a daily progress and streak summary |
| **Garden** | `/garden` | Covenant history with search, status filters, and an expandable habit-log timeline |
| **Ledger** | `/ledger` | Outstanding penalties (pending kaffarah) and a log of fulfilled penalties |
| **Vault** | `/vault` | Settings and help: dark mode, language (English / العربية / Français), help guide, contact, and app info |

The app has no backend API calls and no account system. Covenants, habit logs, and penalties are stored in an on-device SQLite database named `istakim_db` through `@capacitor-community/sqlite`; on the web build the same schema runs through `jeep-sqlite` / `sql.js` (with `public/assets/sql-wasm.wasm`). Theme and language preferences and the last daily-reset date are kept in `localStorage`. Web fonts are loaded from Google Fonts via the `@import` in `src/index.css`.

## Features

### Mizaan dashboard (`/`)

- **Daily reminder** — shows a random ayah from `src/data/ayahs.json` (28 entries) with its Arabic text, English translation, and surah/ayah reference.
- **Active covenants** — horizontal carousel of active, non-expired covenants (up to four shown, with a "See all" modal). Each card shows whether the habit is being built or broken, a progress ring computed from the creation date to the deadline, days left, and the current streak.
- **Today's checklist** — lists today's active, non-expired covenants (the first four, with "See all" when there are more). Choosing **Done** writes a `done` habit log and increments the streak; choosing **I Break It** writes a `broken` log, marks the covenant broken, and adds its penalty to the ledger if one is set. Each action modal also links to the covenant's details.
- **Daily balance** — progress bar for today's completion, total streak across active covenants, and today's completed count.
- **New covenant** — opened from the floating action button or "Add New". The bottom sheet collects an intention/title, optional constraint tags, habit type (`Gain Good Habit` / `Stop Bad Habit`), a deadline date and time, a kaffarah penalty (Feed 10 Masakeen, Fast 3 Days, Give Charity (10), Pray 4 Raka'at, or a custom penalty), and a signature name.
- **Covenant details** — a bottom sheet showing the covenant's constraints, habit type, deadline date and time, kaffarah, and signature.
- **Automatic status checks** — when the app loads or regains focus, active covenants whose deadline has passed are marked `broken`, and active covenants with no habit log for the previous day are marked `broken` at 23:59. In both cases a `broken` habit log is written and, if the covenant has a penalty, an unpaid entry is added to the penalty ledger.

### Garden (`/garden`)

- Search covenants by title, penalty, or constraints.
- Filter results by `All`, `Active`, `Completed`, or `Broken`.
- Expand a result to load its `habit_logs` rows and display them as a timeline with date, time, and `Kept` / `Broken` status.

### Ledger (`/ledger`)

- Summary card with the number of unpaid penalties.
- **Pending penalties** — paginated list (4 per page) of unpaid entries; press and hold an entry for one second to fulfill it, which marks it paid with a paid date.
- **Repentance Log** — paginated list (4 per page) of fulfilled penalties with the covenant title and paid date.

### Vault (`/vault`)

- **Help & Guide** modal explaining Mizaan, Garden, and Ledger.
- **Contact Developer** modal with a `mailto:` link.
- **Dark mode** toggle, persisted as `istakim-theme` in `localStorage` and applied as a `dark` class on the document root.
- **Language** selection (English, Arabic, French), loaded from `public/locales/{en,ar,fr}/translation.json` via `i18next-http-backend` and persisted as `istakim-language`. Selecting Arabic sets the document direction to RTL (`dir="rtl"`).
- **App info** — app name, tagline ("Offline Habit & Promise Tracker"), and version 1.0.0.

### Mobile builds (Capacitor)

- `capacitor.config.ts` defines app ID `com.istakim.app`, app name `Istakim`, and web directory `dist`.
- `android/` contains the Capacitor Android project (application ID `com.istakim.app`, `minSdkVersion` 24, `compileSdkVersion` / `targetSdkVersion` 36, Gradle wrapper and Android Gradle Plugin 8.13.0).
- `ios/` contains the Capacitor iOS project (`App.xcodeproj` plus the `CapApp-SPM` Swift package, targeting iOS 15+ and `capacitor-swift-pm` 8.0.2).

## Tech stack

| Area | Technology |
| --- | --- |
| UI | React 18.3, TypeScript 5.8, Vite 5.4 (`@vitejs/plugin-react-swc`), Tailwind CSS 3.4, shadcn/ui components with Radix UI primitives (`src/components/ui`) |
| Animation and icons | Framer Motion 12, `lucide-react` |
| Routing and app state | React Router 6, React Context (`src/contexts/AppContext.tsx`), TanStack React Query 5 (`QueryClientProvider` in `src/App.tsx`) |
| Local data | `@capacitor-community/sqlite` 8 on native; `jeep-sqlite` with `sql.js` WASM on web; `localStorage` for preferences |
| Mobile | Capacitor 8 (`@capacitor/core`, `@capacitor/cli`, `@capacitor/android`, `@capacitor/ios`) |
| Internationalization | i18next 25, react-i18next 16, i18next-http-backend 3 (English, Arabic, French) |
| Dates | `date-fns` 3 |
| Testing and linting | Vitest 3, Testing Library, jsdom, ESLint 9 with TypeScript ESLint |

## Getting started

### Prerequisites

- Node.js 18+ and npm (the repository does not pin a Node version; both `package-lock.json` and `bun.lockb` are committed, and the commands below use npm).
- No environment variables are required — there are no `.env` references in the source.
- For native builds: Android Studio with the Android SDK for Android, and Xcode on macOS for iOS.

### Install and run

```bash
npm install
npm run dev
```

The Vite dev server is configured in `vite.config.ts` on port **8080** (`server.host: "::"`), so the web app is available at `http://localhost:8080`.

### Build and check

```bash
npm run build       # production build -> dist/
npm run preview     # preview the production build
npm run build:dev   # development-mode build
npm run lint        # ESLint
npm test            # Vitest run (currently a single placeholder test in src/test/example.test.ts)
npm run test:watch  # Vitest in watch mode
```

On first launch the SQLite layer creates the `covenants`, `penalty_ledger`, and `habit_logs` tables and seeds a starting "Daily Ayah" covenant.

### Android and iOS (Capacitor)

No npm scripts wrap the Capacitor CLI, but `@capacitor/cli` is installed as a dependency. The standard Capacitor workflow after a web build is:

```bash
npm run build
npx cap sync
npx cap open android   # or: npx cap open ios
```

`npx cap sync` copies the compiled web assets from `dist/` into the native projects and updates native dependencies. No build outputs or release artifacts are committed to this repository, and there is no CI or deployment configuration.

## Project structure

```text
istakim/
|-- src/
|   |-- main.tsx                     # entry: initializes jeep-sqlite (web) and DatabaseService, renders App
|   |-- App.tsx                      # providers and routes for /, /garden, /ledger, /vault, and 404
|   |-- i18n.ts                      # i18next setup (en/ar/fr) and RTL handling
|   |-- index.css                    # Tailwind layers, fonts, custom utility classes
|   |-- pages/
|   |   |-- HomePage.tsx             # Mizaan dashboard (/)
|   |   |-- GardenPage.tsx           # covenant history search, filters, expandable logs (/garden)
|   |   |-- LedgerPage.tsx           # pending penalties and repentance log (/ledger)
|   |   |-- VaultPage.tsx            # settings, help, contact, language, theme (/vault)
|   |   `-- NotFound.tsx
|   |-- components/
|   |   |-- layout/                  # AppLayout, BottomNavigation, FloatingActionButton
|   |   |-- home/                    # DailyAyahCard, CovenantCarousel, DailyChecklist,
|   |   |                            # ChecklistActionModal, DailyBalanceCard
|   |   |-- covenant/                # NewCovenantModal, CovenantDetailsModal
|   |   |-- garden/                  # HabitTreeTimeline
|   |   |-- ledger/                  # PendingPenalties, RepentanceLog
|   |   |-- shared/                  # ListModal
|   |   `-- ui/                      # shadcn/ui primitives (Radix), DatePicker, TimePicker
|   |-- contexts/AppContext.tsx      # app state, SQLite queries, streak/penalty logic, expiry and daily reset
|   |-- services/databaseService.ts  # SQLite connection, schema creation, seed data
|   |-- data/ayahs.json              # 28 Arabic/English ayah entries with surah and number
|   |-- types/index.ts               # Covenant, HabitLog, PenaltyLedgerEntry, and related types
|   |-- utils/gardenLogic.ts         # garden status helper (not imported by current screens)
|   |-- hooks/ and lib/              # shared hooks and the shadcn `cn` utility
|   `-- test/                        # Vitest setup and placeholder test
|-- public/
|   |-- locales/{en,ar,fr}/translation.json
|   |-- assets/                      # web app icons (.webp) and sql-wasm.wasm
|   |-- manifest.webmanifest
|   `-- favicon.ico, placeholder.svg, robots.txt
|-- assets/                          # icon-only.png and splash.png source images
|-- android/                         # Capacitor Android project (Gradle)
|-- ios/                             # Capacitor iOS project (Xcode + CapApp-SPM)
|-- capacitor.config.ts
|-- vite.config.ts / vitest.config.ts / eslint.config.js
|-- tailwind.config.ts / postcss.config.js / components.json
|-- package.json / package-lock.json / bun.lockb
`-- README.md
```

Some garden and encouragement components (`DigitalGarden`, `StreakMatrix`, `CompletedHonors`, `EncouragementZone`) and `GradientCard` exist under `src/components/` but are not imported by the current screens.

## Fork note

This repository is a fork of [mohamedHamzi/istakim](https://github.com/mohamedHamzi/istakim) and carries the upstream commit history. The project began from a Lovable Vite + React + shadcn/ui template (`b331aa1`) in the upstream repository, where the Istakim screens, local SQLite layer, translations, and Android/iOS projects were then built on top of it.
