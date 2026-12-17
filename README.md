# Rafiq

A Flutter companion app for daily Islamic practice, with an optional Node.js and
MongoDB backend for accounts.

## Features

- **Quran:** surah list and reader, with translation, audio and text-to-speech
- **Prayer times:** calculated on the device from your location (adhan)
- **Qibla:** compass direction to the Kaaba
- **Hadith:** collections loaded from a public hadith API
- **Duas, azkar and tasbih counter**
- **Hijri calendar and fasting tracker**
- **Zakat calculator**
- **Bookmarks:** saved offline with SQLite
- **Account:** sign up and log in through the backend. The rest of the app works
  without an account.

Password reset, achievements and study groups are shown as "coming soon".

## Run the app

```bash
flutter pub get
flutter run
```

## Run the backend

It needs Node 18+ and MongoDB.

```bash
cd server
cp .env.example .env   # set JWT_SECRET to a long random string
npm install
npm start              # http://localhost:3000
```

The app reaches the backend at `10.0.2.2:3000` on the Android emulator and at
`localhost:3000` on the web. For a physical phone:

```bash
flutter run --dart-define=API_URL=http://192.168.1.20:3000/api
```

Debug builds allow plain HTTP for this. A release build needs an HTTPS backend.

### Endpoints

| Method | Path | Auth |
|---|---|---|
| `POST` | `/api/auth/signup` | |
| `POST` | `/api/auth/login` | |
| `GET` | `/api/auth/me` | Bearer token |
| `GET` | `/api/auth/verify` | Bearer token |
| `PUT` | `/api/auth/preferences` | Bearer token |
| `GET` | `/api/health` | |

## Checks

```bash
flutter analyze && flutter test
cd server && npm test   # runs against a temporary in-memory MongoDB
```
