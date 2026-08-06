# Catalog App

A simple online catalog: customers browse products, see prices and stock
status, and order by tapping "WhatsApp" or "Call". You (the shop owner)
manage everything from a private `/admin` page — no coding needed after setup.

## What you get

- **Public catalog page** (`/`) — product cards with photo, price, and a
  stock badge: **In stock**, **Only X left**, or **Out of stock**.
- **Admin page** (`/admin`) — password protected. Add products, edit price
  and description, update stock quantity, delete products.
- Ordering buttons send customers straight to WhatsApp (pre-filled message)
  or dial your number.

## One-time setup (about 10 minutes)

### 1. Create a free GitHub account and upload this project
1. Go to github.com and sign up (skip if you already have an account).
2. Click **New repository**, name it `catalog-app`, keep it Private, click
   **Create repository**.
3. On the new repo page, click **uploading an existing file** and drag in
   everything from this folder (or use GitHub Desktop if you prefer).

### 2. Create a Vercel account and import the project
1. Go to vercel.com and **sign up with GitHub** (this connects them
   automatically).
2. Click **Add New → Project**, choose the `catalog-app` repo, click
   **Import**.
3. Don't click Deploy yet — first add the environment variables below.

### 3. Add environment variables
In the Vercel import screen (or later under **Project → Settings →
Environment Variables**), add:

| Name | Value |
|---|---|
| `ADMIN_PASSWORD` | any password you'll use to log into `/admin` |
| `WHATSAPP_NUMBER` | your WhatsApp number, digits only, country code first, e.g. `919876543210` (no `+`, no spaces) |
| `CALL_NUMBER` | your phone number as you want it dialed, e.g. `+91 98765 43210` |
| `SHOP_NAME` | your shop's name, e.g. `Sharma General Store` |

Click **Deploy**.

### 4. Add a database (for storing your products)
1. In your Vercel project, open the **Storage** tab.
2. Click **Create Database**, choose **Postgres** (powered by Neon), and
   follow the prompts to connect it to this project.
3. Vercel automatically adds the `DATABASE_URL` variable for you — nothing
   to copy-paste.
4. Go to **Deployments**, click the three dots on the latest deployment,
   choose **Redeploy** so the app picks up the new database.

That's it — your site is live at the `.vercel.app` link Vercel gives you.
You can later connect a custom domain from **Project → Settings → Domains**.

## Using it day to day

- **Add/edit products:** go to `yoursite.vercel.app/admin`, log in with the
  password you set, fill in the form.
- **Update stock quickly:** on the admin page, each product row has a
  quantity box — change the number and click outside it to save.
- **Low stock warning:** each product has a "low stock warning at" number
  (default 3). When quantity drops to that number or below, customers see
  "Only X left" instead of "In stock". Set it to 0 to only show
  "Out of stock" once you're fully sold out.
- **Ordering:** when quantity is 0, the WhatsApp/Call buttons are disabled
  automatically so customers can't order something you don't have.

## Running it on your own computer (optional, for testing)

Requires [Node.js](https://nodejs.org) installed.

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev
```

Open http://localhost:3000. Note: you'll still need a Postgres database
connection string in `.env.local` (`DATABASE_URL=...`) — easiest is to
create the database on Vercel first, then copy its connection string from
the Storage tab into your local `.env.local`.

## Changing the design

- Colors and fonts live in `app/globals.css` at the top (`:root` section).
- Text on the site lives in `app/page.js` and `app/admin/page.js`.
