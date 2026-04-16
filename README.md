# KANZEN — 完全
### Naruto Hand Sign AR Web App

Perform real Naruto jutsu hand sign sequences with your camera. Lightning-fast hand tracking via MediaPipe, AR effects rendered directly on your hand, synthesized sound effects, Google Auth via Supabase.

---

## Tech Stack
- **React 18 + Vite + TypeScript**
- **Tailwind CSS** — dark anime-style UI
- **MediaPipe Hands** — 21-point hand landmark detection (via CDN)
- **Web Audio API** — synthesized jutsu sounds, no audio files needed
- **Supabase** — Google OAuth authentication
- **React Router v6** — SPA routing

---

## Local Setup

### 1. Clone & install
```bash
git clone https://github.com/YOUR_USERNAME/kanzen.git
cd kanzen
npm install
```

### 2. Set up Supabase
1. Go to [supabase.com](https://supabase.com) → New project
2. In **SQL Editor** → paste the entire contents of `supabase/schema.sql` → Run
3. In **Authentication → Providers** → enable **Google**
   - You'll need a Google OAuth Client ID & Secret from [console.cloud.google.com](https://console.cloud.google.com)
   - Add `http://localhost:5173` to Authorized origins
   - Add `https://YOUR_PROJECT.supabase.co/auth/v1/callback` to Authorized redirect URIs
4. Copy your project URL and anon key from **Settings → API**

### 3. Configure environment
```bash
cp .env.example .env
```
Fill in your `.env`:
```
VITE_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here
```

### 4. Run locally
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) — allow camera access when prompted.

---

## Deploy to Vercel

### 1. Push to GitHub
```bash
git init
git add .
git commit -m "feat: initial kanzen build"
git remote add origin https://github.com/YOUR_USERNAME/kanzen.git
git push -u origin main
```

### 2. Import on Vercel
1. Go to [vercel.com](https://vercel.com) → Add New Project → Import your GitHub repo
2. Framework preset: **Vite** (auto-detected)
3. Add environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Deploy!

### 3. Update Supabase redirect URL
In Supabase → Authentication → URL Configuration:
- Add your Vercel URL to **Redirect URLs**: `https://kanzen.vercel.app`

And in Google Cloud Console → OAuth client → Authorized redirect URIs:
- Add: `https://YOUR_PROJECT.supabase.co/auth/v1/callback`

---

## Jutsu Sequences

| Jutsu | Signs | Character |
|-------|-------|-----------|
| ⚡ Chidori | Ox → Rabbit → Monkey → Open Palm | Sasuke |
| 🌀 Rasengan | Open Palm → Half Curl → Fist | Naruto |
| 🔥 Fireball | Snake → Ram → Monkey → Boar → Horse → Tiger | Sasuke |
| 💨 Shadow Clone | Cross Seal (hold 2s) | Naruto |

---

## How Detection Works

MediaPipe gives 21 hand landmarks per frame. The app:
1. Maps landmark positions to named gestures (e.g. `ox`, `fist`, `open_palm`)
2. Checks if the current gesture matches the next step in the selected jutsu sequence
3. Requires you to hold each sign for a set duration before advancing
4. Triggers AR canvas effects + synthesized sound on sequence completion

---

## Project Structure
```
src/
├── components/
│   ├── Camera.tsx          # webcam + MediaPipe loop
│   ├── JutsuEffect.tsx     # AR particle/effect canvas
│   ├── JutsuCard.tsx       # jutsu selector UI
│   ├── SequenceTracker.tsx # gesture sequence state machine
│   └── AuthModal.tsx       # Google login modal
├── lib/
│   ├── supabase.ts         # Supabase client
│   ├── gestures.ts         # 21-landmark gesture math
│   ├── jutsuConfig.ts      # all jutsu definitions
│   └── soundEngine.ts      # Web Audio synthesizer
├── pages/
│   ├── Home.tsx            # main AR experience
│   └── Profile.tsx         # user profile
├── App.tsx                 # routing + auth state
└── index.css               # global styles + scanlines
```
