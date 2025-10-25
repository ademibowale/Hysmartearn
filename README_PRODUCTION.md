HySmartEarn - Production Docker Compose (auto-generated)

Files added:
- docker-compose.prod.yml  (builds backend, frontend, nginx)
- nginx.conf               (nginx config to serve PWA and proxy /api to backend)
- backend/Dockerfile       (if missing)
- frontend/Dockerfile      (if missing)

How to run (on your machine):
1. Place your production env vars in a .env file or export them in the shell.
   Example .env:
     DATABASE_URL=postgres://user:pass@db:5432/hysmartearn
     FIREBASE_SERVICE_ACCOUNT_PATH=/run/secrets/firebase.json
     RPC_URL=https://mainnet.infura.io/v3/YOUR_KEY
     PRIVATE_KEY=your_private_key

2. Build and run (Docker & docker-compose required):
   docker compose -f docker-compose.prod.yml up --build -d

3. The frontend will be served on port 80 and backend on port 4000.

Notes:
- The frontend Dockerfile builds the React app (npm run build). This requires node and npm during image build.
- Ensure secret values (PRIVATE_KEY, FIREBASE service account) are supplied securely using docker secrets or environment injection.


CI & Migrations
- A GitHub Actions workflow has been added at .github/workflows/ci.yml to run backend tests, build frontend, and build Docker images.
- Use `npm run migrate` in backend to run Sequelize migrations before deploying to production.


Final update: Task Dashboard and Trade Dashboard implemented with backend endpoints and models. Use node backend/seed.js to seed tasks and sample trades.


Seeding & AI Insights
- To seed sample data: SEED=true node backend/seed.js  OR npm run seed
- To enable AI insights auto-refresh every 24h: set AI_INSIGHTS_REFRESH=true in env when starting the server (e.g., AI_INSIGHTS_REFRESH=true npm start)


Enhanced seeding & verification
- To seed multiple demo users and data: cd backend && npm run seed
- To verify seed locally: start backend (node server.js) then run: npm run verify-smoke
- CI will run seed and smoke verification automatically.
