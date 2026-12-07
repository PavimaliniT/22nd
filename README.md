# A Little World of Us

A password-protected Tamil/Tanglish birthday experience for Raj Kishore's 22nd birthday, built with React, TypeScript, Vite, Tailwind CSS, React Router, Framer Motion and Lucide. It includes original inline cartoon illustrations, an interactive 22-candle cake, blooming bouquet, nine illustrated memories, six letters, exactly 22 status-labelled gifts, games and a persistent someday checklist.

## Run locally

```sh
npm install
npm run dev
```

Copy `.env.example` to `.env` (`Copy-Item .env.example .env` in PowerShell, or `cp .env.example .env` in bash), then set both values before opening the local site:

```text
BIRTHDAY_PASSWORD=a-private-password
SESSION_SECRET=a-random-secret-at-least-32-characters-long
```

Use a unique, strong password and a random `SESSION_SECRET` of at least 32 characters. Never put either in frontend code, a `VITE_` variable, source control, or chat. The password is checked by the server; a signed, HTTP-only, same-site session expires after eight hours. Local progress stays in the current browser and does not sync to another device.

## Personalize the protected content

Edit [`server/content.ts`](./server/content.ts). It contains the recipient and creator names, Tamil/Tanglish copy, supplied memories and travel places, six letters, all 22 gifts and their `ready` / `planned` / `idea` status, game clues and choices, the someday categories, and the final letter.

- Replace stories, captions, text, gift details and status only with facts/plans the creator wants to share. `planned` and `idea` labels intentionally do not claim a purchase, reservation or confirmed date.
- The three quiz answer keys are `null` because the creator must choose the real answers. Set each `answer` to the zero-based index of the correct option before publishing; the website will not guess.
- `Gift.image`, `Gift.mediaUrl`, `Memory.image`, and `Letter.audioUrl` are optional media slots. The supplied stories use original cartoon artwork instead of invented couple photos. Add only media you own or have permission to share.
- Audio and video have native controls and never autoplay. Optional background music is played only after the visitor presses the music button. Sound effects are muted by default.
- For the cake microphone interaction, permission is requested only after the visitor taps the optional mic button. Sound level is checked locally; audio is never recorded, saved or uploaded. Tapping the candles or using the blow button works without a microphone.
- The words/layout for the locked screen, navigation and visual interactions are in [`src/App.tsx`](./src/App.tsx), [`src/BirthdayExperiences.tsx`](./src/BirthdayExperiences.tsx), and [`src/styles.css`](./src/styles.css).

Do not put private photos, voice notes or videos in `public/`: those assets are directly accessible even when app routes are password-gated. If media should remain private, host it behind authenticated storage and put only its protected URL in the server content. Do not paste private media links into public issue trackers.

## Deploy to Vercel

Import this repository into Vercel and use the Vite preset. Configure `BIRTHDAY_PASSWORD` and `SESSION_SECRET` as server environment variables for the deployment environments, then redeploy. Keep the password and session secret out of client-prefixed environment variables and committed files.

## Build and preview

```sh
npm run build
npm run preview
```
