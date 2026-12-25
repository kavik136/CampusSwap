# CampusSwap

**Your Campus. Your Marketplace.**

CampusSwap is a college-exclusive peer-to-peer student marketplace built as a frontend-only React + Vite + TypeScript + Tailwind CSS application with persistent `localStorage` data.

## Features

- **Editorial Marketplace UI** — Warm Ivory (`#F7F3E9`), Soft Sand (`#EFE9DC`), Terracotta (`#D97857`), Sage Green (`#87977A`), Plum (`#493044`), and Marigold (`#E7B85B`) palette with Playfair Display + DM Sans typography.
- **Full Listing Lifecycle** — Create, preview, edit, delete, reserve, mark sold, or reactivate listings with multi-image uploads (stored as data URLs) and Zod validation.
- **Search & Multi-Filter Explore** — Filter by category (10 categories), listing type (`sale`, `exchange`, `free`, `rental`), condition, price range, and sort order.
- **BookMatch** — Dedicated textbook finder supporting title, author, subject, ISBN, and edition filters.
- **Semester Clearance** — Curated move-out collection for graduating seniors and hostel transitions.
- **Exchange Offers & Rentals** — Propose swapping your own listing for another item, or request to borrow/rent with owner approval flows.
- **Price Insights (Estimate)** — Suggests a campus resale estimate from comparable listings (median, average, and range).
- **Messaging & Notifications** — Student-to-student conversation threads tied to listings, unread badges, and in-app notifications.
- **Student Profiles & Reviews** — College verification badges, active/sold listings, recently viewed items, and community ratings.
- **Admin Moderation Panel** — Role-checked dashboard with category chart (Recharts), report triage, listing removal, and user suspension.

## Quick Start

```bash
npm install
npm run dev
```

Sample accounts (one-click switcher available in the top banner or Login page):
- **Student**: `ananya.sharma@campus.edu` / `password123`
- **Admin**: `admin@campus.edu` / `admin123`

## Build & Verify

```bash
npm run typecheck
npm run build
```

## Configuration

Copy `.env.example` to `.env` to customize the college name and allowed email domain:

```env
VITE_COLLEGE_NAME="Campus University"
VITE_ALLOWED_EMAIL_DOMAIN="campus.edu"
```
