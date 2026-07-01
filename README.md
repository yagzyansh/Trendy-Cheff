# 🍽️ Trendy Chef – Full Production Website

A complete ordering website for Trendy Chef by Chef Yogesh Dua.  
Built with **React + Vite + Supabase + EmailJS** — deployable as a web app AND installable as a mobile app (PWA).

---

## ✅ Features

- 🛒 Full online ordering with cart
- 📧 **Automatic emails** — Chef gets notified, customer gets confirmation
- 🗄️ **Real database** (Supabase) — orders, reviews, menu items all saved permanently
- ⭐ Customer reviews (submitted & saved live)
- 🍽️ Catering orders (multi-step form)
- 👨‍🍳 Admin dashboard at `/admin` — see & manage all orders in real-time
- 📱 Installable as a phone app (PWA)
- 🚀 Free to deploy on Vercel/Netlify

---

## 🚀 Setup (3 steps)

### Step 1 – Supabase (free database)

1. Go to **https://supabase.com** → Create a free account
2. Click **"New project"** → Name it `trendy-chef`
3. Go to **SQL Editor** → Click **"New Query"**
4. Copy the entire contents of `supabase/migrations/001_schema.sql` and run it
5. Go to **Settings → API** and copy:
   - **Project URL** → `VITE_SUPABASE_URL`
   - **anon public key** → `VITE_SUPABASE_ANON_KEY`

### Step 2 – EmailJS (free emails, 200/month free)

1. Go to **https://emailjs.com** → Create free account
2. **Add Email Service**: Email Services → Add Service → Choose Gmail → Connect your Gmail
3. Copy the **Service ID** → `VITE_EMAILJS_SERVICE_ID`
4. **Create Chef Template** (Email Templates → Create New):
   - Name: `chef_order_notification`
   - To Email: `yogidua1011@gmail.com`
   - Subject: `🍽️ New Order #{{order_id}} from {{customer_name}}`
   - Body:
     ```
     NEW ORDER RECEIVED!
     
     Order ID: #{{order_id}}
     Customer: {{customer_name}}
     Phone: {{customer_phone}}
     Email: {{customer_email}}
     
     Date: {{order_date}} at {{order_time}}
     Type: {{order_type}}
     
     ITEMS:
     {{items_list}}
     
     Subtotal: {{subtotal}}
     Delivery Fee: {{delivery_fee}}
     Tip: {{tip_amount}}
     TOTAL: {{total_amount}}
     
     Payment: {{payment_method}}
     Notes: {{notes}}
     ```
   - Copy the **Template ID** → `VITE_EMAILJS_CHEF_TEMPLATE_ID`

5. **Create Customer Template** (another new template):
   - Name: `customer_order_confirmation`
   - To Email: `{{to_email}}`
   - Subject: `✅ Order Confirmed #{{order_id}} – Trendy Chef`
   - Body:
     ```
     Hi {{to_name}}!
     
     Your order has been received. Chef Yogesh will contact you to confirm.
     
     Order #{{order_id}}
     Date: {{order_date}} at {{order_time}}
     Type: {{order_type}}
     
     YOUR ITEMS:
     {{items_list}}
     
     Subtotal: {{subtotal}}
     Tip: {{tip_amount}}
     TOTAL: {{total_amount}}
     
     — Trendy Chef's Kitchen
     ```
   - Copy the **Template ID** → `VITE_EMAILJS_CUSTOMER_TEMPLATE_ID`

6. Go to **Account → API Keys** → Copy **Public Key** → `VITE_EMAILJS_PUBLIC_KEY`

### Step 3 – Configure the app

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Fill in all values in `.env`:
   ```
   VITE_SUPABASE_URL=https://xxxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJxxx...
   VITE_EMAILJS_SERVICE_ID=service_xxx
   VITE_EMAILJS_CHEF_TEMPLATE_ID=template_xxx
   VITE_EMAILJS_CUSTOMER_TEMPLATE_ID=template_xxx
   VITE_EMAILJS_PUBLIC_KEY=xxx
   ```

---

## 💻 Run Locally

```bash
npm install
npm run dev
```
Open http://localhost:5173

---

## 🌐 Deploy to Vercel (free, recommended)

1. Push this folder to GitHub
2. Go to **https://vercel.com** → Import your GitHub repo
3. Add all your `.env` values in **Settings → Environment Variables**
4. Click **Deploy** — done! 🎉

Your site will be live at `https://your-project.vercel.app`

---

## 📱 Install as Phone App (PWA)

Once deployed:
- **iPhone**: Open site in Safari → Share button → "Add to Home Screen"
- **Android**: Open site in Chrome → Menu → "Install App" or "Add to Home Screen"

The app will install like a native app with its own icon!

---

## 🔐 Admin Panel

Go to `/admin` on your deployed site to see and manage all orders in real-time.

To secure it, you can add a simple password prompt in `src/pages/AdminOrders.jsx`.

---

## 📁 Project Structure

```
src/
  pages/
    Home.jsx          — Landing page with reviews + FAQ
    Menu.jsx          — Menu with cart
    Checkout.jsx      — Order form + payment + email
    Catering.jsx      — Multi-step catering form
    AboutChef.jsx     — Chef profile page
    Reviews.jsx       — Reviews page with submission
    AdminOrders.jsx   — Real-time order dashboard
  components/
    layout/Navbar.jsx — Navigation
  lib/
    supabase.js       — Database client
    email.js          — EmailJS email sending
  App.jsx             — Routes
  main.jsx            — Entry point
supabase/
  migrations/
    001_schema.sql    — Run this in Supabase SQL Editor
```

---

## 🆘 Need Help?

- Supabase docs: https://supabase.com/docs
- EmailJS docs: https://www.emailjs.com/docs
- Vercel docs: https://vercel.com/docs
