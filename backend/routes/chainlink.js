// =====================
// 🔗 Chainlink Route (ESM)
// =====================

import express from "express";
import axios from "axios";
import NodeCache from "node-cache";
import { readAggregatorPrice, getProvider } from "../utils/chainlinkOnchain.js";

const router = express.Router();
const cache = new NodeCache({ stdTTL: 60 * 5 }); // cache for 5 minutes

// 🔧 Aggregator Map (Update as needed)
const aggregatorMap = {
  "eth-usd": process.env.ETH_USD_FEED, // ETH / USD
  "btc-usd": "0xf4030086522a5beea4988f8ca5b36dbc97bee88c", // BTC / USD
};

// =====================
// 💲 Get Price by Pair
// Endpoint: GET /api/chainlink/price/:pair
// =====================
router.get("/price/:pair", async (req, res) => {
  try {
    const pair = (req.params.pair || "").toLowerCase();
    const cacheKey = `price_${pair}`;

    // ✅ Check cache first
    const cached = cache.get(cacheKey);
    if (cached) return res.json({ ok: true, cached: true, ...cached });

    // ✅ Try On-Chain first
    const provider = getProvider();
    const aggregatorAddr = aggregatorMap[pair];

    if (provider && aggregatorAddr) {
      try {
        const onChainData = await readAggregatorPrice(aggregatorAddr);
        cache.set(cacheKey, onChainData);
        return res.json({ ok: true, source: "onchain", pair, ...onChainData });
      } catch (err) {
        console.warn("⚠️ On-chain read failed:", err.message);
        // fallback to CoinGecko below
      }
    }

    // ✅ Fallback to CoinGecko API
    const mapping = {
      "eth-usd": "ethereum",
      "btc-usd": "bitcoin",
      "usdc-usd": "usd-coin",
      "dai-usd": "dai",
    };
    const id = mapping[pair] || pair.split("-")[0];

    const cg = await axios.get(
      `https://api.coingecko.com/api/v3/simple/price?ids=${id}&vs_currencies=usd`
    );

    const price = cg.data?.[id]?.usd ?? null;
    const result = { price, source: "coingecko", pair };

    cache.set(cacheKey, result);
    return res.json({ ok: true, ...result });
  } catch (error) {
    console.error("❌ Chainlink price error:", error.message);
    res.status(500).json({ ok: false, error: error.message });
  }
});

// =====================
// 📡 Get Aggregator Address
// Endpoint: GET /api/chainlink/aggregator/:symbol
// =====================
router.get("/aggregator/:symbol", async (req, res) => {
  const symbol = (req.params.symbol || "").toLowerCase();
  const addr = aggregatorMap[symbol] || null;
  return res.json({ ok: true, symbol, aggregator: addr });
});

export default router;
