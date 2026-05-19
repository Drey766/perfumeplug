# 🌸 Perfume Plug Kenya — Full-Stack E-Commerce

A luxury perfume e-commerce platform built with Next.js 14, Supabase, Tailwind CSS.

## ✨ Features

| Category | Details |
|---|---|
| **Shop** | 151 products (21 women's · 79 men's · 51 unisex), full-text search with debounce, multi-filter sidebar (category, scent family, volume, type, price range), pagination, sort by price / rating / featured |
| **Product Page** | Animated floating bottle image, scent notes pyramid (top / middle / base), WhatsApp enquiry CTA, related products, wishlist toggle, qty selector |
| **Cart** | Slide-in cart drawer, localStorage persistence, qty controls, shipping estimator by county |
| **Checkout** | Multi-step form → M-Pesa STK Push → WhatsApp order notification to shop owner |
| **M-Pesa** | Full Daraja API v1 STK Push + callback handler (payment confirmation updates order status) |
| **Blog** | Journal / fragrance guides with rich HTML content |
| **Admin** | Protected dashboard — live stats, order management with status updates, product featured/stock toggles |
| **Auth** | Supabase Auth — email/password, auto-profile creation, role-based admin access |
| **Design** | Dark luxury aesthetic — Cormorant Garamond display font, gold/purple accent palette, animated hero, scent marquee, CSS-only floating bottle silhouettes |

---

## 🗂️ Project Structure

```
src/
├── app/
│   ├── page.tsx                # Home — hero, featured products, gender cards
│   ├── shop/
│   │   ├── page.tsx            # Shop with search + filters (useDebounce)
│   │   └── [slug]/page.tsx     # Product detail page
│   ├── blog/
│   │   ├── page.tsx            # Blog list
│   │   └── [slug]/page.tsx     # Blog post
│   ├── cart/page.tsx           # Cart with shipping estimator
│   ├── wishlist/page.tsx       # Wishlist
│   ├── checkout/page.tsx       # Multi-step checkout + M-Pesa
│   ├── contact/page.tsx        # Contact form + WhatsApp CTA
│   ├── admin/page.tsx          # Admin dashboard (role-protected)
│   └── api/
│       ├── orders/route.ts     # Order creation + M-Pesa STK Push
│       ├── mpesa/callback/     # M-Pesa payment confirmation callback
│       └── products/route.ts   # Admin product CRUD
├── components/
│   ├── layout/                 # Navbar, Footer
│   ├── home/                   # HeroSection, HomeSections
│   ├── shop/                   # ProductCard
│   ├── cart/                   # CartDrawer
│   └── ui/                     # AuthModal
├── context/
│   ├── CartContext.tsx          # useReducer cart with localStorage
│   ├── WishlistContext.tsx      # useState wishlist with localStorage
│   └── AuthContext.tsx          # Supabase auth + profile + isAdmin
├── hooks/
│   └── useDebounce.ts          # Delays search query to reduce DB calls
├── lib/
│   ├── supabase.ts             # Supabase browser client
│   └── utils.ts                # formatPrice, slugify, parseScentNotes, etc.
└── types/index.ts              # All TypeScript interfaces
```
