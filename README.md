# A Little World of Us

A responsive birthday experience for the 22nd birthday, built with React, TypeScript, Vite, React Router and Framer Motion. It includes a real server-verified password gate, six letters, photo-light memories, exactly 22 gifts, three small games, a persistent someday list and a final letter.

## Run locally

```sh
npm install
npm run dev
```

The local Vite server provides the same session endpoint used by the deployment function. Copy `.env.example` to `.env` and set both values:

```text
BIRTHDAY_PASSWORD=a-private-password
SESSION_SECRET=a-random-secret-at-least-32-characters-long
```

Never put them in frontend code, a `VITE_` variable, or a committed file. The signed, HTTP-only session cookie expires after eight hours. Use a long, unique `SESSION_SECRET` and a strong password.

## Make it yours

- Replace starter gifts, memory prompts, letters, quiz questions and the final note in `server/content.ts`.
- Update the final note in `src/App.tsx`.
- Add only real photos and media you have permission to share. For music, add your own licensed track as `public/music/birthday-song.mp3`; playback starts only after the user presses the music button.
- Gift discoveries, quiz best score, surprise picks and someday checklist are saved in that browser's local storage. They do not sync across devices.

The starter content is intentionally generic. It does not invent relationship stories, photos, names, dates, purchased gifts or personal messages. The server serves that content only after verifying the signed session; the client bundle does not contain gift, letter or memory text. All 22 gift entries are visible after unlock, can be opened in any order, revisited, and edited in `server/content.ts`.

## Deploy to Vercel

Import this repository into Vercel and deploy with the Vite preset. Add `BIRTHDAY_PASSWORD` and `SESSION_SECRET` as server environment variables for the deployment environments you use, then redeploy. The password is checked only in the server function at `api/session.ts`; protected routes fail closed if session verification fails.

The site ships no private user media by default. Do not put sensitive media in `public/`: Vite public assets are directly accessible even when app routes are password-gated. If you add private media, serve it through authenticated server-side storage instead.

## Build

```sh
npm run build
npm run preview
```
