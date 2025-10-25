Production Hardening Checklist
- Use managed secret store for FIREBASE_SERVICE_ACCOUNT_JSON and PRIVATE_KEY.
- Replace Sequelize sync() with migrations in production; run migrations via CI/CD.
- Use HTTPS and a web application firewall.
- Implement rate limiting (done), input validation (done), and logging (morgan added).
- Consider separating on-chain signer into a dedicated service; do not store private keys in app memory in production.
