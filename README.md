# ReelVault Lite — Single-Repo Vercel Edition (Google Drive Delivery)

A simplified, single-deployment version of ReelVault built for **Vercel** (React + Tailwind frontend + Vercel Serverless `/api/*` backend), **MongoDB Atlas**, **Razorpay Standard Checkout**, and **instant Google Drive link delivery**.

## How It Works
1. Upload your videos/folder to **Google Drive** → set sharing to *"Anyone with the link → Viewer"*.
2. Paste that Drive link in **`/admin/products`** (stored hidden with `select: false` — never leaked on public APIs).
3. Customer pays via Razorpay UPI/Card → `/api/verify-payment` verifies HMAC-SHA256 on the server → **only then** unlocks & reveals the Google Drive link!
4. Customers can also re-access their Drive link anytime in **`/my-orders`** with their Order ID + checkout email.

## Run Locally (Single Command!)
```bash
npm install
npm run seed    # seeds reelvault_lite database on MongoDB Atlas
npm run dev     # runs frontend + all /api/* serverless functions at http://localhost:5174
```

Default Admin Login: `http://localhost:5174/admin/login` (`admin@reelvault.in` / `ChangeMe@12345`).

## Deploy to Vercel
Import the repo in Vercel (no root-directory change needed — it's one repo!) and set:
- `MONGODB_URI`
- `JWT_SECRET`
- `ORDER_TOKEN_SECRET`
- `RAZORPAY_KEY_ID`
- `RAZORPAY_KEY_SECRET`
- `RAZORPAY_WEBHOOK_SECRET` *(optional for webhook safety net at `/api/webhook`)*
- `VITE_RAZORPAY_KEY_ID` *(same public key ID only!)*
- `APP_URL` *(your Vercel domain)*
- Optional: `RESEND_API_KEY` + `EMAIL_FROM` (auto-emails Drive links when set)
