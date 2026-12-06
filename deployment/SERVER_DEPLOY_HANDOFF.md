# Server Deploy Handoff — Shared Ubuntu VPS

Use this as the single source of truth for a new agent deploying an app on this machine.

## Pregnancy store — mandatory after every deploy

Live paid app with ads: `https://pregnancy.trustexpertz.com` / API `https://api-pregnancy.trustexpertz.com`.

**Never announce a deploy as done until this passes:**

```bash
bun run verify:live
# or: bash deployment/verify-live.sh
```

Frontend `NEXT_PUBLIC_*` is baked at **build** time. Always:

```bash
bun run build:fe:prod
```

A Nov 2026 incident baked `localhost:3091` into production JS → checkout `Failed to fetch` → real buyer lost. Do not repeat.

After every FE extract on the VPS, merge static assets for Clarity:

```bash
bash deployment/merge-static-archive.sh
```

`/_next/static/` is served from `/var/www/pregnancy-guide/static-archive` with CORS so Microsoft Clarity can replay sessions with CSS. Wiping old hashes makes Clarity look like “unstyled HTML”.

---

## 1. Server identity

| Field | Value |
|---|---|
| **Public IP** | `210.79.128.247` |
| **Hostname** | `ip-10-0-0-11` |
| **SSH user** | `ubuntu` |
| **OS** | Ubuntu (nginx 1.24.0) |
| **Node** | `v20.20.2` |
| **Bun** | `1.3.14` |
| **Process manager** | PM2 under **`root`** (always use `sudo pm2 …`) |
| **Reverse proxy** | Nginx → local Node ports |
| **TLS** | Let's Encrypt / Certbot |
| **Postgres** | localhost `:5432` (local only) |

---

## 2. SSH / PEM

### Key location (this workspace)

| File | Path |
|---|---|
| Private key (PEM) | `/home/abhi-singh/Workarea/Business/Resume-builder/keys/id_ed25519` |
| Public key | `/home/abhi-singh/Workarea/Business/Resume-builder/keys/id_ed25519.pub` |
| Older Windows copy note | `c:\Users\AbhiSingh\Pictures\builder\keys\id_ed25519` |

### Public key (authorized on server)

```text
ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIJWg/c97r72sHslePB7pi4IBXhc4jpN5oLgY3tZUsbbV Abhi-Windows
```

Fingerprint: `SHA256:Ek306d7dRBNRmMfvHN1p7d/3BV9HUXcDpmWy/m627/g`

### Connect

```bash
chmod 600 /home/abhi-singh/Workarea/Business/Resume-builder/keys/id_ed25519

ssh -i /home/abhi-singh/Workarea/Business/Resume-builder/keys/id_ed25519 \
  -o StrictHostKeyChecking=no \
  ubuntu@210.79.128.247
```

### SCP upload

```bash
KEY=/home/abhi-singh/Workarea/Business/Resume-builder/keys/id_ed25519
scp -i "$KEY" -o StrictHostKeyChecking=no ./artifact.tar.gz ubuntu@210.79.128.247:/tmp/
```

---

## 3. DNS A records (from Spaceship screenshot — trustexpertz.com)

All point to this VPS IP. TTL shown as **30 min**.

| Host | FQDN | Type | Value | TTL |
|---|---|---|---|---|
| `@` | `trustexpertz.com` | A | `210.79.128.247` | 30 min |
| `api` | `api.trustexpertz.com` | A | `210.79.128.247` | 30 min |
| `pregnancy` | `pregnancy.trustexpertz.com` | A | `210.79.128.247` | 30 min |
| `api-pregnancy` | `api-pregnancy.trustexpertz.com` | A | `210.79.128.247` | 30 min |
| `quiz` | `quiz.trustexpertz.com` | A | `210.79.128.247` | 30 min |
| `api-quiz` | `api-quiz.trustexpertz.com` | A | `210.79.128.247` | 30 min |
| `iq` | `iq.trustexpertz.com` | A | `210.79.128.247` | 30 min |
| `api-iq` | `api-iq.trustexpertz.com` | A | `210.79.128.247` | 30 min |

After DNS propagates, issue certs with Certbot (HTTP-01 or nginx plugin).

---

## 4. Existing apps already on this VPS (do not collide)

### Web roots under `/var/www/`

Examples already present: `hyper-resume`, `fourth-coffee-latest`, `physio-b`, `physio-f`, `srb`, `web-matrix`, `mahesh-appliances`, …

### HyperResume (reference production app)

| Piece | Value |
|---|---|
| Root | `/var/www/hyper-resume` |
| Frontend | `/var/www/hyper-resume/frontend` (Next standalone `server.js`) |
| Backend | `/var/www/hyper-resume/backend` (`dist/main.js`) |
| Ecosystem | `/var/www/hyper-resume/ecosystem.config.cjs` |
| Frontend domain | `https://hype-resume.com` (also legacy `resume.fourth-coffee.shop` → redirects) |
| API domain | `https://api.hype-resume.com` |
| Frontend port | `3082` |
| Backend port | `3002` |
| PM2 names | `hyper-resume-frontend` (id 14), `hyper-resume-backend` (id 13) |
| DB name | `hyper_resume_db` (user `postgres`, host `localhost`) |

### Live PM2 processes (as of handoff)

Always: `sudo pm2 list`

Includes: `hyper-resume-*`, `fourth-coffee-*`, `physio-*`, `valefar-*`, `srb*`, `webmatrix-frontend`, …

### Nginx sites-enabled (examples)

`hype-resume.com`, `api.hype-resume.com`, `resume.fourth-coffee.shop`, `resume-api.fourth-coffee.shop`, `fourth-coffee.shop`, `physio.web-matrix.in`, `valefar.in`, `srbelevators.com`, …

### Ports already in use (pick free ones)

In use includes: `80`, `443`, `22`, `5432` (local), `3000–3002`, `3081–3082`, `4173–4175`, `5020–5022`, `5051–5052`, `7001`.

**For a new app:** choose unused ports, e.g. `3090` (web) + `3091` (api), then proxy via Nginx.

---

## 5. Recipe — deploy a NEW app on this server

### A. Local build

```bash
# Frontend (Next standalone example)
cd frontend && bun install && bun run build
# Backend (Nest example)
cd backend && bun install && bun run build
```

### B. Create remote dirs

```bash
ssh -i "$KEY" ubuntu@210.79.128.247 '
  sudo mkdir -p /var/www/YOUR_APP/{frontend,backend}
  sudo chown -R ubuntu:ubuntu /var/www/YOUR_APP
'
```

### C. Upload

```bash
# Frontend standalone packaging pattern used for HyperResume:
# standalone lives at .next/standalone/frontend/server.js
rm -rf /tmp/fe-deploy && mkdir -p /tmp/fe-deploy
cp -a frontend/.next/standalone/frontend/. /tmp/fe-deploy/
mkdir -p /tmp/fe-deploy/.next
cp -a frontend/.next/static /tmp/fe-deploy/.next/static
cp -a frontend/public /tmp/fe-deploy/public
tar -czf /tmp/frontend-dist.tar.gz -C /tmp/fe-deploy .

tar -czf /tmp/backend-dist.tar.gz -C backend dist package.json bun.lock

scp -i "$KEY" /tmp/frontend-dist.tar.gz ubuntu@210.79.128.247:/var/www/YOUR_APP/frontend/
scp -i "$KEY" /tmp/backend-dist.tar.gz ubuntu@210.79.128.247:/var/www/YOUR_APP/backend/
# Also scp .env files carefully (never commit them)
```

### D. Extract + install deps + start with PM2

```bash
ssh -i "$KEY" ubuntu@210.79.128.247 '
  set -e
  cd /var/www/YOUR_APP/frontend
  tar -xzf frontend-dist.tar.gz
  # PORT must match nginx upstream
  # echo "PORT=3090" >> .env   (or set in ecosystem)

  cd /var/www/YOUR_APP/backend
  tar -xzf backend-dist.tar.gz
  bun install --production

  sudo pm2 start /var/www/YOUR_APP/frontend/server.js --name your-app-frontend --cwd /var/www/YOUR_APP/frontend
  sudo pm2 start /var/www/YOUR_APP/backend/dist/main.js --name your-app-backend --cwd /var/www/YOUR_APP/backend
  sudo pm2 save
'
```

### E. Nginx site (template)

Create `/etc/nginx/sites-available/your-app.com`:

```nginx
server {
    listen 80;
    server_name your-app.com;
    location / {
        proxy_pass http://127.0.0.1:3090;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}

server {
    listen 80;
    server_name api.your-app.com;
    location / {
        proxy_pass http://127.0.0.1:3091;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Enable + SSL:

```bash
sudo ln -s /etc/nginx/sites-available/your-app.com /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d your-app.com -d api.your-app.com
```

### F. Next.js cache gotcha (frontend redeploys)

Always clear before restarting frontend:

```bash
rm -rf /var/www/YOUR_APP/frontend/.next/server/route-cache \
       /var/www/YOUR_APP/frontend/.next/cache
sudo pm2 restart your-app-frontend
sudo systemctl reload nginx
```

---

## 6. HyperResume redeploy cheatsheet (existing)

```bash
KEY=/home/abhi-singh/Workarea/Business/Resume-builder/keys/id_ed25519

# Backend
cd backend && bun run build
tar -czf /tmp/backend-dist.tar.gz dist package.json
scp -i "$KEY" /tmp/backend-dist.tar.gz ubuntu@210.79.128.247:/var/www/hyper-resume/backend/
ssh -i "$KEY" ubuntu@210.79.128.247 '
  cd /var/www/hyper-resume/backend && tar -xzf backend-dist.tar.gz &&
  sudo pm2 restart hyper-resume-backend --update-env
'

# Frontend
cd frontend && bun run build
# package standalone/frontend + static + public → /tmp/frontend-dist.tar.gz
scp -i "$KEY" /tmp/frontend-dist.tar.gz ubuntu@210.79.128.247:/var/www/hyper-resume/frontend/
ssh -i "$KEY" ubuntu@210.79.128.247 '
  cd /var/www/hyper-resume/frontend && tar -xzf frontend-dist.tar.gz &&
  sudo rm -rf .next/server/route-cache .next/cache &&
  sudo systemctl reload nginx &&
  sudo pm2 restart hyper-resume-frontend
'
```

DB connect on server:

```bash
sudo -u postgres psql -d hyper_resume_db
```

---

## 7. Diagnostics

```bash
sudo pm2 status
sudo pm2 logs your-app-frontend --lines 100
sudo pm2 logs your-app-backend --lines 100
sudo nginx -t
sudo systemctl status nginx
sudo ss -tlnp | head -50
curl -I http://127.0.0.1:3090
curl -I http://127.0.0.1:3091/api/v1/health
sudo certbot renew --dry-run
```

---

## 8. Hard rules for agents

1. **Never** force-overwrite another app’s `/var/www/...` or PM2 name.
2. **Always** `sudo pm2` (daemon is root).
3. Pick **free ports**; verify with `ss -tlnp`.
4. Point DNS **A records** to `210.79.128.247` before Certbot.
5. Keep secrets in remote `.env` only — do not commit `.env`.
6. After Next deploy, delete `route-cache` or users see stale pages.
7. Prefer `bun` for installs on this box (`bun install --production`).

---

## 9. Related files in this repo

- `keys/id_ed25519` / `keys/id_ed25519.pub`
- `keys/DEPLOYMENT_GUIDE.md` (HyperResume-focused, partially outdated domain/DB names)
- This file: `keys/SERVER_DEPLOY_HANDOFF.md` (current handoff)
