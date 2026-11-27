# Healthy Pregnancy — digital guide store

Monorepo for the Pregnancy Nutrition Guide storefront.

- **Frontend:** `fe/` (Next.js) → https://pregnancy.trustexpertz.com
- **Backend:** `be/` (NestJS + Postgres + Razorpay) → https://api-pregnancy.trustexpertz.com
- **PDF asset:** `assets/pdf-to-deliver/pregnancy-nutrition.pdf`
- **Deploy notes:** `deployment/SERVER_DEPLOY_HANDOFF.md`

## Local

```bash
# DB
createdb pregnancy_store   # or use DATABASE_URL in be/.env

# API
cd be && cp .env.example .env && bun install && bun run start:dev

# Web
cd fe && cp .env.example .env.local && bun install && bun run dev -- --port 3090
```

Admin UI: http://localhost:3090/admin (Basic Auth from `ADMIN_USER` / `ADMIN_PASS`).

## Production (this VPS)

| Piece | Value |
|---|---|
| App root | `/var/www/pregnancy-guide` |
| FE port | `3090` |
| BE port | `3091` |
| PM2 | `pregnancy-frontend`, `pregnancy-backend` |
| DB | `pregnancy_db` |

Before taking real money, set on the server backend `.env` + PM2 ecosystem:

- `RAZORPAY_KEY_ID`
- `RAZORPAY_KEY_SECRET`
- `RAZORPAY_WEBHOOK_SECRET`
- `DEMO_PAYMENTS=false`
- SMTP vars for download emails

Webhook URL for Razorpay dashboard:

`https://api-pregnancy.trustexpertz.com/api/v1/webhooks/razorpay`
