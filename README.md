# SPS Property (Next.js)

Property listing website for the SPS Property team in Chonburi, Thailand, built with Next.js (App Router) and Firebase.

**Live site:** https://sps-property-nextjs.vercel.app

Related repos: [`sps-property-project`](https://github.com/kittisakjitmon-tech/sps-property-project) (React + Vite version with the admin back office).

## Pages
Home, property search and detail, favorites, blog, portfolio, loan services, contact, privacy and data-deletion pages, LINE LIFF entry, and share/OG image routes.

## Stack
- Next.js 16, React 19, TypeScript, Tailwind CSS
- Firebase (Firestore, Admin SDK) for data
- LINE LIFF integration, Facebook Messenger integration
- TanStack Query, React Hook Form + Zod, Radix UI, Recharts, Swiper

## Run
```bash
npm install
cp .env.example .env.local   # optional: contact phone, LINE URL, site URL
npm run dev                  # http://localhost:3000
```

Scripts: `npm run build`, `npm start`, `npm run lint`.
