# StudioSpace Backend

Express + MongoDB Atlas API. Runs locally with Node.js and on Vercel as a serverless function.

## Local setup (Windows PowerShell)

```powershell
npm install
Copy-Item .env.example .env
# Edit .env and set real MongoDB credentials and a new JWT_SECRET
npm run check
npm run dev
```

Open `http://localhost:5000/api` or `http://localhost:5000/api/health`.

## Required environment variables

- `MONGODB_URI`: MongoDB Atlas connection string.
- `MONGODB_DB`: database name (for example `studiospace`).
- `JWT_SECRET`: unique random secret, at least 32 characters.
- `CLIENT_ORIGIN`: exact frontend origin(s), comma-separated. Example: `http://localhost:3000,https://your-frontend.vercel.app`.
- `NODE_ENV`: set to `production` on Vercel.
- `COOKIE_SECURE`: `true` in production.
- `COOKIE_SAMESITE`: `lax` for same-site frontend/API; `none` only for genuinely cross-site deployment, with `COOKIE_SECURE=true`.

Optional seed variables: `SEED_HOST_EMAIL`, `SEED_HOST_PASSWORD`.

## Deploy to Vercel

1. Push this backend folder to a GitHub repository (or deploy the folder as the project root).
2. In Vercel, import the backend repository. Set **Root Directory** to this backend folder if it is inside a monorepo.
3. Add the environment variables above in Vercel Project Settings → Environment Variables for Production (and Preview if needed).
4. Ensure the MongoDB Atlas Network Access rules allow connections from Vercel. For a quick deployment test, Atlas may require `0.0.0.0/0`; this permits access from any IP, so use strong DB credentials and least-privilege DB user permissions. Prefer a restricted network setup where available.
5. Deploy. Test `https://YOUR-BACKEND.vercel.app/api` and `/api/health`.

`api/index.js` exports the Express app for Vercel. `src/index.js` remains the local server entry point. Do not use `npm run dev` as the Vercel start command.

## Frontend configuration

Set the frontend's `NEXT_PUBLIC_API_URL` to `https://YOUR-BACKEND.vercel.app/api` and enable the API integration using the frontend's existing setting (if applicable). The frontend must send requests with `credentials: "include"` for cookie sessions.

If frontend and backend use different sites/domains, configure:
- `COOKIE_SECURE=true`
- `COOKIE_SAMESITE=none`

Then set `CLIENT_ORIGIN` to the exact frontend URL (including `https://`, no trailing slash). For multiple preview/custom origins, separate exact origins with commas. Avoid broad wildcard origins when using cookies.

## API health and routes

- `GET /api`
- `GET /api/health`
- Auth: `/api/auth/register`, `/api/auth/login`, `/api/auth/me`, `/api/auth/logout`
- Studios: `/api/studios`, `/api/studios/mine`, `/api/studios/:id`
- Bookings: `/api/bookings`, `/api/bookings/host`, `/api/bookings/:id/cancel`, `/api/bookings/:id/confirm`
- Wishlist: `/api/wishlist`, `/api/wishlist/:studioId`

## Database notes

The API creates required indexes during connection. Booking confirmation uses MongoDB transactions, which require a replica-set deployment such as MongoDB Atlas. Run `npm run seed` locally only when you intentionally want demo records.

## Important scope

This backend uses JWT in HTTP-only cookies. It does not implement BetterAuth, Google OAuth, or third-party image uploads. Studio image fields accept image URLs. These features need separate implementation if required by the assignment.
