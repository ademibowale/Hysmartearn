# HySmartEarn - Deployment & Build Guide (Production)

This guide covers backend Docker deployment, PWA deployment (Vercel or Firebase Hosting), and React Native mobile build steps for Android (Play Store) and iOS (App Store).

---
## Prerequisites
- Node.js 18+ and npm
- Docker & docker-compose (for backend containerization)
- MongoDB Atlas account (or managed MongoDB) and a connection URI
- Firebase project with Authentication & Cloud Messaging enabled
- 1inch API access (public endpoints used by default)
- WalletConnect v2 setup for production (project id / keys)
- Apple Developer & Google Play Developer accounts for mobile publishing

---
## 1) Backend - Docker (Recommended)
1. Copy `.env.example` to `.env` and fill in values:
   - MONGODB_URI, FIREBASE_SERVICE_ACCOUNT_BASE64, ONEINCH_API, CHAIN_ID, REACT_APP_API_BASE
2. Build and run with docker-compose:
   ```bash
   docker-compose up --build -d
   ```
   The backend will be available at `http://localhost:4000`

3. Alternatively use the Dockerfile to build an image:
   ```bash
   cd backend
   docker build -t hysmartearn-backend:latest .
   docker run -p 4000:4000 --env-file ../.env hysmartearn-backend:latest
   ```

4. Deploy options:
   - **Railway / Render / Heroku**: Use `npm start` script and set env vars in service settings.
   - **Docker on VPS**: Use the Dockerfile and docker-compose as above.
   - **Kubernetes**: create a deployment referencing the Docker image and provide secrets via K8s secrets.

---
## 2) PWA (Web) Deployment - Vercel (recommended) or Firebase Hosting

### Vercel
1. Install dependencies and build locally to test:
   ```bash
   cd frontend
   npm install
   npm run build
   ```
2. Create a Vercel project and connect your Git repo. In Vercel settings add environment variables:
   - REACT_APP_API_BASE (e.g., https://api.yourdomain.com/api)
   - REACT_APP_ONEINCH_ROUTER_ADDRESS
3. Deploy from Vercel dashboard or `vercel` CLI.

### Firebase Hosting
1. Install Firebase CLI and login:
   ```bash
   npm install -g firebase-tools
   firebase login
   firebase init hosting
   ```
2. Build the frontend and deploy:
   ```bash
   cd frontend
   npm run build
   firebase deploy --only hosting
   ```

---
## 3) Mobile (React Native) - Android & iOS Production Build

### Common Steps
1. Install dependencies for mobile:
   ```bash
   cd mobile
   npm install
   npx pod-install ios
   ```
2. Configure environment variables for mobile build or use runtime config to point to backend API.

### Android (Play Store)
1. Generate a release keystore if you don't have one:
   ```bash
   keytool -genkey -v -keystore release-key.keystore -alias hysmartearn -keyalg RSA -keysize 2048 -validity 10000
   ```
2. Add `key.properties` and configure `android/app/build.gradle` for signingConfigs.
3. Build release APK / AAB:
   ```bash
   cd android
   ./gradlew assembleRelease   # APK
   ./gradlew bundleRelease     # AAB (recommended)
   ```
4. Test the release build on device, then upload AAB to Google Play Console.

### iOS (App Store)
1. Open `ios/HySmartEarn.xcworkspace` in Xcode.
2. Set your Apple Developer team, bundle identifier, and provisioning profile.
3. Increment version and build numbers.
4. Archive and upload to App Store Connect via Xcode Organizer.
5. Follow Apple guidelines for app privacy and crypto disclosures.

---
## 4) WalletConnect & MetaMask Production Notes
- Use **WalletConnect v2** for reliability. Configure project id and relay on their dashboard.
- For mobile, MetaMask Mobile uses WalletConnect deep linking; ensure your app's manifest/entitlements allow deep links.
- For web, support injected MetaMask (window.ethereum) and a web WalletConnect provider as fallback.

---
## 5) Testing & Staging Recommendations
- Use a mainnet fork or testnet before moving to mainnet to verify funds flows.
- Use small amounts for initial live tests to ensure approve/swap/deposit flows are correct.
- Consider security audit for any backend code interacting with APIs that influence user funds.

---
## 6) Troubleshooting
- If you encounter `CORS` errors, ensure backend has proper CORS headers for your frontend domain.
- For mobile WalletConnect issues, consult `@walletconnect/react-native-dapp` docs and ensure correct manifest entries.

---
## 7) CI/CD Suggestions
- Build backend Docker image in CI and push to registry (Docker Hub / GitHub Packages).
- Use Vercel or Netlify for frontend automatic deployments on push to `main`.
- Use fastlane for iOS and Gradle signing for Android automated releases.

---
If you want, I can produce `Dockerfile` for the frontend deployment (Node static server) and a `k8s` manifest as well.
