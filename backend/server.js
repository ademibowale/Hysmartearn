// =====================
// 🌐 HySmartEarn Backend (Production-Ready)
// =====================

/**
 * Environment Configuration
 * Loads from .env.production automatically
 */
import dotenv from "dotenv";
dotenv.config({ path: ".env.production" });

import express from "express";
import bodyParser from "body-parser";
import cors from "cors";
import fetch from "node-fetch";
import admin from "firebase-admin";
import mongoose from "mongoose";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

// Fix __dirname for ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// =====================
// 🚀 Initialize Express
// =====================
const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// =====================
// 🧩 Database Connection (MongoDB Atlas)
// =====================
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/hysmartearn";

mongoose
  .connect(MONGO_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("❌ MongoDB connection failed:", err.message));

// =====================
// 🔥 Firebase Admin Initialization
// =====================
try {
  const serviceAccountPath =
    process.env.FIREBASE_SERVICE_ACCOUNT || "./config/serviceAccountKey.json";

  if (fs.existsSync(serviceAccountPath)) {
    const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, "utf8"));
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });
    console.log("✅ Firebase Admin initialized");
  } else {
    console.warn("⚠️ Firebase service account file not found:", serviceAccountPath);
  }
} catch (error) {
  console.warn("⚠️ Firebase Admin initialization failed:", error.message);
}

// =====================
// 🔗 Chainlink + RPC Setup
// =====================
const RPC_BNB = process.env.BNB_MAINNET_RPC_URL;
const RPC_ETH = process.env.ETH_MAINNET_RPC_URL || process.env.INFURA_MAINNET_URL;

console.log("🌐 RPC Config:");
console.log(" - BNB RPC:", RPC_BNB ? "Loaded ✅" : "Missing ❌");
console.log(" - ETH RPC:", RPC_ETH ? "Loaded ✅" : "Missing ❌");

// =====================
// ✅ Health Endpoint
// =====================
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    uptime: process.uptime(),
    timestamp: Math.floor(Date.now() / 1000),
  });
});

// =====================
// 🔌 Load Routes (ES Module Import)
// =====================
const loadRoute = async (routePath, routeName, base) => {
  try {
    const module = await import(routePath);
    app.use(base, module.default);
    console.log(`✅ ${routeName} route loaded`);
  } catch (e) {
    console.warn(`⚠️ ${routeName} route not loaded:`, e.message);
  }
};

await loadRoute("./chainlink_route.js", "Chainlink", "/api/chainlink");
await loadRoute("./affiliate_routes.js", "Affiliate", "/api/affiliate");

// =====================
// 🚀 Start Server
// =====================
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 HySmartEarn backend running on port ${PORT}`);
});





// // =====================
// // 🌐 HySmartEarn Backend (Production-Ready)
// // =====================

// /**
//  * Environment Configuration
//  * Loads from .env.production automatically
//  */
// import dotenv from "dotenv";
// dotenv.config({ path: ".env.production" });

// import express from "express";
// import bodyParser from "body-parser";
// import cors from "cors";
// import fetch from "node-fetch";
// import admin from "firebase-admin";
// import mongoose from "mongoose";

// // Initialize Express
// const app = express();
// app.use(cors());
// app.use(bodyParser.json());
// app.use(bodyParser.urlencoded({ extended: true }));

// // =====================
// // 🧩 Database Connection (MongoDB Atlas)
// // =====================
// const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/hysmartearn";
// mongoose
//   .connect(MONGO_URI, {
//     useNewUrlParser: true,
//     useUnifiedTopology: true,
//   })
//   .then(() => console.log("✅ MongoDB connected"))
//   .catch((err) => console.error("❌ MongoDB connection failed:", err.message));

// // =====================
// // 🔥 Firebase Admin
// // =====================
// if (process.env.FIREBASE_SERVICE_ACCOUNT) {
//   try {
//     const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
//     admin.initializeApp({
//       credential: admin.credential.cert(serviceAccount),
//     });
//     console.log("✅ Firebase Admin initialized");
//   } catch (e) {
//     console.warn("⚠️ Invalid or missing FIREBASE_SERVICE_ACCOUNT in .env.production");
//   }
// } else {
//   console.warn("⚠️ FIREBASE_SERVICE_ACCOUNT not set. Skipping Firebase Admin init.");
// }

// // =====================
// // 🔗 Chainlink + RPC Setup
// // =====================
// const RPC_BNB = process.env.BNB_MAINNET_RPC_URL;
// const RPC_ETH = process.env.ETH_MAINNET_RPC_URL || process.env.INFURA_MAINNET_URL;

// console.log("🌐 RPC Config:");
// console.log(" - BNB RPC:", RPC_BNB ? "Loaded ✅" : "Missing ❌");
// console.log(" - ETH RPC:", RPC_ETH ? "Loaded ✅" : "Missing ❌");

// // =====================
// // ✅ Health Endpoint
// // =====================
// app.get("/api/health", (req, res) => {
//   res.json({
//     status: "ok",
//     uptime: process.uptime(),
//     timestamp: Math.floor(Date.now() / 1000),
//   });
// });

// // =====================
// // 🔌 Load Routes
// // =====================
// try {
//   const chainlinkRoute = require("./chainlink_route");
//   app.use("/api/chainlink", chainlinkRoute);
//   console.log("✅ Chainlink route mounted");
// } catch (e) {
//   console.warn("⚠️ Chainlink route not loaded:", e.message);
// }

// try {
//   const affiliateRoutes = require("./affiliate_routes");
//   app.use("/api/affiliate", affiliateRoutes);
//   console.log("✅ Affiliate routes loaded");
// } catch (e) {
//   console.warn("⚠️ Affiliate routes failed:", e.message);
// }

// // (Load remaining routes as before…)
