// ----------------------
// Load environment config
// ----------------------
import dotenv from "dotenv";
dotenv.config({ path: ".env.production" });

// ----------------------
// Core dependencies
// ----------------------
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import mongoSanitize from "express-mongo-sanitize";
import axios from "axios";
import { ethers } from "ethers";
import admin from "firebase-admin";

// ----------------------
// Internal modules
// ----------------------
import { connect } from "./db/connection.js";
import User from "./models/User.js";
import { handleWebhook } from "./webhookHandler.js";

// Routes
import adminRoutes from "./routes/admin.js";
import chainlinkRoutes from "./routes/chainlink.js";
import defiRoutes from "./routes/defi.js";
import affiliateRoutes from "./routes/affiliate.js";

// ----------------------
// Express App
// ----------------------
const app = express();

// ----------------------
// Middleware
// ----------------------
app.use(express.json({ verify: (req, res, buf) => (req.rawBody = buf) }));
app.use(cors());
app.use(helmet());
app.use(cookieParser());
app.use(mongoSanitize());

// Security: Content Security Policy
app.use((req, res, next) => {
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; img-src 'self' data: https:; connect-src 'self' https://hysmartearn.com https://api.1inch.io https://api.yearn.finance https://api.compound.finance https://api.coingecko.com; script-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; frame-ancestors 'none'; upgrade-insecure-requests;"
  );
  next();
});

// Rate Limiter: 100 req/min per IP
const apiLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 100,
  message: "Too many requests, please try again later.",
});
app.use(apiLimiter);

// ----------------------
// Firebase Admin Init
// ----------------------
try {
  if (process.env.FIREBASE_SERVICE_ACCOUNT_BASE64) {
    const serviceAccount = JSON.parse(
      Buffer.from(process.env.FIREBASE_SERVICE_ACCOUNT_BASE64, "base64").toString("utf8")
    );
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });
    console.log("✅ Firebase Admin initialized");
  } else {
    console.warn("⚠️ FIREBASE_SERVICE_ACCOUNT_BASE64 missing");
  }
} catch (e) {
  console.warn("❌ Firebase admin init failed:", e.message);
}

// ----------------------
// MongoDB connection
// ----------------------
connect().catch((err) => console.error("MongoDB connection error:", err));

// ----------------------
// Routes
// ----------------------

// Webhook integration
app.post("/webhook/questn", handleWebhook);

// Admin, Chainlink, DeFi, Affiliate
app.use("/api/admin", adminRoutes);
app.use("/api/chainlink", chainlinkRoutes);
app.use("/api/defi", defiRoutes);
app.use("/api/affiliate", affiliateRoutes);

// ----------------------
// Environment Variables (Ankr + Infura)
// ----------------------
const ANKR_URL = process.env.ANKR_URL;
const INFURA_URL = process.env.INFURA_URL;
const ONEINCH_API = process.env.ONEINCH_API || "https://api.1inch.io/v5.0/1";
const YEARN_API = process.env.YEARN_API || "https://api.yearn.finance/v1/chains/1/vaults/all";

// ----------------------
// Utility Routes
// ----------------------

// Sync Firebase user into MongoDB
app.post("/sync-user", async (req, res) => {
  try {
    const { uid, email, displayName } = req.body;
    if (!uid) return res.status(400).json({ error: "uid required" });
    let user = await User.findOne({ firebaseUid: uid });
    if (!user) {
      user = new User({ firebaseUid: uid, email, displayName });
      await user.save();
    }
    res.json({ user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Health check
app.get("/health", (req, res) => res.json({ ok: true, uptime: process.uptime() }));

// ----------------------
// 1inch DeFi Routes
// ----------------------
app.get("/api/1inch/quote", async (req, res) => {
  try {
    const { fromTokenAddress, toTokenAddress, amount } = req.query;
    if (!fromTokenAddress || !toTokenAddress || !amount)
      return res.status(400).json({ error: "fromTokenAddress,toTokenAddress,amount required" });
    const url = `${ONEINCH_API}/quote?fromTokenAddress=${fromTokenAddress}&toTokenAddress=${toTokenAddress}&amount=${amount}`;
    const r = await axios.get(url);
    res.json(r.data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get("/api/1inch/swap-data", async (req, res) => {
  try {
    const { fromTokenAddress, toTokenAddress, amount, fromAddress, slippage } = req.query;
    if (!fromTokenAddress || !toTokenAddress || !amount || !fromAddress)
      return res.status(400).json({ error: "missing params" });
    const url = `${ONEINCH_API}/swap?fromTokenAddress=${fromTokenAddress}&toTokenAddress=${toTokenAddress}&amount=${amount}&fromAddress=${fromAddress}&slippage=${slippage || 1}`;
    const r = await axios.get(url);
    res.json(r.data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ----------------------
// Compound & Yearn
// ----------------------
app.get("/api/yield/compound-apy", (req, res) => {
  res.json({ supplyApy: 0.02, borrowApy: 0.04, updatedAt: new Date() });
});

app.get("/api/yield/yearn-vaults", async (req, res) => {
  try {
    const r = await axios.get(YEARN_API);
    res.json(r.data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ----------------------
// ERC20 approve tx builder
// ----------------------
app.get("/api/erc20/approve-data", async (req, res) => {
  try {
    const { tokenAddress, spender, amount } = req.query;
    if (!tokenAddress || !spender || !amount)
      return res.status(400).json({ error: "tokenAddress, spender, amount required" });

    const erc20Abi = ["function approve(address spender, uint256 amount) public returns (bool)"];
    const iface = new ethers.utils.Interface(erc20Abi);
    const data = iface.encodeFunctionData("approve", [spender, ethers.BigNumber.from(amount).toString()]);
    res.json({ to: tokenAddress, data, value: "0" });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ----------------------
// Start Server
// ----------------------
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`✅ Backend running on port ${PORT}`));
