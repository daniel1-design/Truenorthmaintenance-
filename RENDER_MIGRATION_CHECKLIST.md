# True North Render migration checklist

## Current state

- GitHub repository: `daniel1-design/Truenorthmaintenance-`
- Branch: `main`
- Render service: `Truenorthmaintenance-`
- Temporary Render URL: `https://truenorthmaintenance.onrender.com`
- Current Manus hosting and `truenorthmaintenance.ca` remain untouched.
- Existing database is external MySQL/TiDB and must be reused; do not create a replacement database or run a destructive reset.

## Render service settings

- Runtime: Node
- Region: Ohio
- Plan: Free for initial verification
- Build command: `npm install --global pnpm@10.4.1 && pnpm install --frozen-lockfile && pnpm run build`
- Start command: `node dist/index.js`
- Health check: `/healthz`
- Auto-deploy: enabled

## Private environment variables

Enter values only in Render's private Environment settings. Never commit values to GitHub.

- `NODE_ENV=production`
- `DATABASE_URL` — existing production MySQL/TiDB connection string
- `JWT_SECRET` — existing session-signing secret; preserve it so current sessions are not unexpectedly invalidated
- `VITE_APP_ID` — existing Manus OAuth application ID
- `OAUTH_SERVER_URL` — existing Manus OAuth server URL
- `OWNER_OPEN_ID` — existing owner identity used for admin access
- `BUILT_IN_FORGE_API_URL` — existing storage/Forge API URL used by current images and Grinder uploads
- `BUILT_IN_FORGE_API_KEY` — existing storage/Forge API key
- `RESEND_API_KEY` — existing Resend API key for `info@truenorthmaintenance.ca`

## Verification order

1. Confirm Render build and `/healthz` return HTTP 200.
2. Confirm `/` loads the public site and the calculator.
3. Add the private environment variables without printing them.
4. Confirm database reads work without migrations that delete or reset data.
5. Confirm OAuth login and approved-worker access using the temporary Render URL.
6. Confirm Grinder photo upload and signed photo links through the existing Forge storage.
7. Confirm Resend routing: True North operations go only to `info.truenorthmaintenance.ca@gmail.com`; `daniellembelembe70@gmail.com` remains payment-only; `homecrew.ca@gmail.com` remains absent.
8. Configure the OAuth provider callback for `https://truenorthmaintenance.onrender.com/api/oauth/callback` if the provider requires an explicit callback allowlist.
9. Add `truenorthmaintenance.ca` to Render, review the DNS records, and change DNS only after all temporary-URL checks pass.
10. Keep Manus hosting available until the Render deployment is confirmed stable.
