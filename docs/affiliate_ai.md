
# Affiliate & Bonus Pools

- Admin can create partner pools via backend (AffiliatePool model).
- Users can opt into partner pools via the app (AffiliatePools screen). This creates a stake record and grants a small immediate bonus credit (configurable).
- Verified wallets can receive special bonuses when marked verified (demo endpoint /api/affiliate/verify-wallet). In production, implement signed message challenge or exchange with partner APIs (Bybit, MetaMask offers).

# AI Assistant

- Server-side includes simple rule-based AI assistant that generates suggestions per user in weekly reports.
- The frontend AI Assistant screen queries server-side earnings and displays actionable suggestions.
