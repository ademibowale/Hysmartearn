HySmartEarn Backend - Setup for DB and Firebase

Environment variables supported:
- DATABASE_URL or POSTGRES_URL : PostgreSQL connection string (preferred for production)
- If not provided, the app will use SQLite at backend/data/dev.sqlite
- FIREBASE_SERVICE_ACCOUNT_PATH : path to Firebase service account JSON file on disk
- FIREBASE_SERVICE_ACCOUNT_JSON : JSON string of Firebase service account (alternative to path)
- To seed initial pools and demo user run: `node backend/seed.js` after installing dependencies

Auth:
- If Firebase Admin credentials are provided, incoming requests with `Authorization: Bearer <idToken>`
  will be decoded and `req.user` will be populated for protected endpoints.
- For local testing you can set header `x-user-uid: demo` to simulate an authenticated user.

Notes:
- The code is designed to be safe: if Firebase or Postgres aren't configured it falls back to SQLite.
- Always secure your production DB credentials and Firebase service account.
