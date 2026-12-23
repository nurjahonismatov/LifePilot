# LifePilot — Personal Productivity Platform

LifePilot is a multilingual (Uzbek, Russian, English), installable Progressive Web App (PWA) for managing daily tasks, future & recurring reminders, interactive calendars, daily time-block planning, habits, and live productivity analytics — synced privately per user via Firebase Authentication and Cloud Firestore.

## Stack Note
This workspace is built on **Vite + TypeScript + React 19 + Tailwind CSS v4** with `vite-plugin-pwa`, Recharts, Lucide icons, and Firebase Web SDK. The Firestore security rules and scheduled Cloud Functions dispatcher are included in the repository root and `backend/firebase-functions/`.

## Key Features
- **3-Column Responsive Dashboard**: Quick overview, recent notifications, upcoming events, interactive monthly calendar, daily progress, today's tasks, and upcoming reminders.
- **Task Management**: Priorities (Low/Normal/High/Urgent), categories, dates/times, notes, filters (All, Today, Tomorrow, This Week, Upcoming, Completed, Overdue), sorting, search, complete/restore, and delete confirmation.
- **Advanced Reminders**: Quick presets (+10m, Tomorrow, +7d, +15d, +30d), custom future dates, recurrence (none/daily/weekly/monthly/yearly/custom interval), pause/resume/complete, tone selector with Web Audio API preview, and browser notification permission handling.
- **Interactive Calendar**: Monthly, Weekly, and Daily views synchronized with tasks, reminders, and planner blocks.
- **Daily Planner**: Flexible hourly schedule builder with optional starter templates.
- **Habit Tracker**: Daily/weekly goals, live streak calculation, and 7-day completion history.
- **Statistics**: Real-time Recharts bar and area charts for weekly, monthly, category, and priority breakdowns.
- **Multi-Language & Dual Theme**: Instant switching between **O‘zbekcha (default)**, **Русский**, and **English** plus **Light / Dark / System** themes persisted in Firestore and `localStorage`.
- **PWA Install & Offline**: Web App Manifest, Service Worker precaching, maskable + iOS icons, offline banner, and in-app install button.

## Firebase Setup Instructions
1. Google Sign-In and Cloud Firestore are provisioned via `firebase-applet-config.json`.
2. **Enable Email/Password Auth** (optional, for email login/signup/reset): Open Firebase Console → Authentication → Sign-in method → Enable **Email/Password**.
3. **Security Rules**: `firestore.rules` enforces strict owner-only access (`email_verified == true`), immutable `ownerId`/`createdAt`, schema validation, bounded strings/arrays, and server timestamps. Review and harden further before broad production launch.
4. **Background Push Notifications (Closed Browser)**: Deploy `backend/firebase-functions/` on a Firebase Blaze plan (`firebase deploy --only functions`) and add your Web Push VAPID key in Firebase Console → Cloud Messaging.

### Sound / Ringtone Limitation
Web browsers and operating systems control notification sounds when the browser is closed. Custom tones (`chime`, `bell`, `pulse`, `soft`) play reliably inside the active LifePilot app via the Web Audio API; OS-closed push notifications use the device's system notification sound.

## Testing Checklist
- [x] Sidebar and mobile drawer navigation across all 8 views
- [x] Create, edit, complete, restore, filter, sort, search, and delete tasks
- [x] Schedule future reminders (including +30 days) and recurring intervals
- [x] Monthly / Weekly / Daily calendar views synced with tasks, reminders, and planner
- [x] Instant UZ / RU / EN language switching without reload
- [x] Instant Light / Dark / System theme switching across all views and modals
- [x] Data export (JSON), wipe data, and account deletion confirmations
- [x] PWA manifest, PNG icons (192, 512, maskable, 180 apple-touch-icon), and offline banner
