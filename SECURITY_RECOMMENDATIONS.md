Security recommendations applied and extra steps to protect users from phishing and attacks:

1. Admin routes are protected by Firebase ID token verification and ADMIN_EMAILS env list or custom claim 'admin'.
2. Rate limiting (express-rate-limit) added to backend to mitigate brute force and abusive requests.
3. express-mongo-sanitize added to prevent NoSQL injection attacks.
4. Use HTTPS in production and enable HSTS. Terminate TLS at load balancer.
5. Restrict MongoDB Atlas IP access to your server's IPs and use strong DB users / passwords.
6. Encourage users to enable email verification in Firebase and do not accept off-app wallet connections without explicit user action.
7. Consider adding Content Security Policy (CSP) and security headers (helmet) for the frontend.
