# ByteBox

Zero-trust smart delivery locker — Adappt Hardware Challenge 2026.

This repo currently holds the owner web page (one responsive page, light/dark mode). It runs on sample data in `src/data/mockDeliveries.ts` until the API and hardware are ready.

## Stack

React 19 · Vite · TypeScript · Tailwind CSS v4

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
```

Other scripts: `npm run build`, `npm run preview`, `npm run typecheck`.

## Structure

```
src/
  App.tsx                    page layout
  components/ThemeToggle.tsx Light / Auto / Dark switch
  hooks/useTheme.ts          theme state (saved in localStorage)
  data/mockDeliveries.ts     sample data — replace with API calls later
  index.css                  Tailwind + brand colours
```

## Branching

Work on `feature/<scope>-<description>` and open a PR into `main`.
