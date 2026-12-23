# SchoolLink — School Management System (Starter MVP)

A starter project with:
- Responsive web application (desktop, laptop, tablet and smartphone).
- Android application wrapper (minimum Android 8.0 / API 26).
- Shared REST API and SQLite database.
- One login screen with role-based access: Administrator, Lecturer and Student.
- Administrator dashboard and starter reports for attendance and results.

## Architecture

- `server/`: Node.js + Express API; SQLite database is created automatically at `server/data/schoollink.sqlite`.
- `web/`: responsive HTML/CSS/JavaScript client.
- `android/`: native Kotlin Android WebView shell that opens the same web application.
- `docs/`: API and setup notes.

The web and Android clients use the same backend, so they share users and school records when configured to point to the same server.

## Run locally

Requirements: Node.js 18 or newer.

```bash
cd server
npm install
npm start
```

Open `http://localhost:3000` in a browser. For a phone on the same Wi-Fi, open `http://YOUR_COMPUTER_LAN_IP:3000`.

### Demo accounts

All demo accounts use password `School@123`:
- Administrator: `admin@school.test`
- Lecturer: `lecturer@school.test`
- Student: `student@school.test`

Change these passwords and configure a strong `JWT_SECRET` before any real deployment.

## Android

Open the `android/` folder in Android Studio. Minimum SDK is 26 (Android 8.0).
Set the server address in `android/app/build.gradle` under `SERVER_URL` or change it in `MainActivity.kt`.

For a physical phone, use the computer's LAN IP, e.g. `http://192.168.1.10:3000`. The phone and computer must be on the same network. For production, use HTTPS and update the Android network security settings to disallow cleartext traffic.

A GitHub Actions workflow is included in `.github/workflows/android-build.yml`. Android Studio can also build the APK locally.

## Important

This is a development starter, not a production-ready school information system. Before using real student data, add HTTPS, secure secret management, password reset, stronger validation, audit logs, backups, database migration strategy, access-control testing, privacy controls and applicable education/data-protection compliance. SQLite is suitable for initial local testing; for multi-user production hosting, consider PostgreSQL.

## Current starter modules

- Role-based login and dashboards.
- Administrator overview cards.
- Student directory listing.
- Attendance register and attendance report.
- Student results register and results report.
- Lecturer course view.
- Sample records for testing.

The UI is intentionally easy to extend. See `docs/ROADMAP.md`.
