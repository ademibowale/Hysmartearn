// rate_limiters.js - per-route rate limiters using express-rate-limit
const rateLimit = require('express-rate-limit');

// Generic options examples - tune per your needs
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // limit each IP to 10 requests per windowMs
  message: { success: false, error: 'Too many auth requests, please try again later.' }
});

const chainlinkLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 60, // 60 requests per minute per IP
  message: { success: false, error: 'Too many requests to Chainlink endpoints.' }
});

const tradeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { success: false, error: 'Too many trade requests, slow down.' }
});

const publicLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: { success: false, error: 'Too many requests.' }
});

module.exports = {
  authLimiter,
  chainlinkLimiter,
  tradeLimiter,
  publicLimiter
};
