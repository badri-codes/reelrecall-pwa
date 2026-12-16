# ReelRecall

Save social media reels from your mobile Share Sheet, organize them in one tap, and actually follow through.

**Live App:** https://badri-codes.github.io/reelrecall-pwa/

**Test Share Target Flow:** https://badri-codes.github.io/reelrecall-pwa/?text=Check%20https://www.instagram.com/reel/abc123/&title=High%20Protein%20Soya%20Bowl

---

## Features

- **Native Share Sheet Integration (PWA Web Share Target API):** Extracts links from `url`, `text`, or `title`, detects the platform (`Instagram`, `YouTube`, `X`, `Web`), and opens an instant quick-save sheet.
- **Adaptive Layout:**
  - **Desktop (`>= 1024px`):** Fixed left sidebar (smart views, categories with live counts, inline category creation), fluid center workspace with search & segmented filter (`Pending | Done | All`), and a slide-in right detail pane.
  - **Mobile (`< 768px`):** Collapsing translucent iOS header, fixed bottom tab bar (`Inbox`, `Categories`, `Nudges`, `+`), and native-style bottom sheets.
- **Action-First Organization:** 6 categories (`Food`, `Learning`, `Places`, `Fitness`, `Wishlist`, `Ideas`) + custom categories, priority levels (`High`, `Medium`, `Low`), time estimates (`2m`, `5m`, `15m`, `30m`), and auto-suggested next-step notes.
- **Pick One For Me & Nudges:** Surface one matching high-priority reel based on available time (`5m`, `15m`, `30m+`), or walk through pending high-priority reels with browser Notifications support.
- **Dark & Light Themes:** Apple HIG dark mode by default with an instant Light/Dark toggle persisted in `localStorage`.

## Local Development

```bash
npm install
npm run dev
```

Run tests and production build:

```bash
npm test
npm run build
```
