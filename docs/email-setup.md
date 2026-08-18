# Email setup and SendGrid

This document explains how to configure SendGrid for TenderHub to support magic link sign-in and password reset emails.

Required env vars
- SENDGRID_API_KEY — your SendGrid API key
- SENDGRID_FROM — the sender address visible in emails (e.g., TenderHub <no-reply@tenderhub.com>)
- NEXTAUTH_URL — public URL of the app (e.g., https://app.tenderhub.com)

DNS
- Add SPF and DKIM records for your sending domain to improve deliverability.
- Verify your sending domain in SendGrid.

Notes
- The app sends magic link emails using SendGrid via a custom sendVerificationRequest handler in NextAuth.
- Password reset requests create a VerificationToken stored in the database and send a reset link to the user.
- Tokens expire after 1 hour by default.
- For production, consider hashing tokens in the DB and using Redis-backed rate limiting for the forgot-password endpoint.
