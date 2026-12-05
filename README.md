# Metro Saathi — Pune Metro companion

Full-stack hackathon build: a heritage **peacock** UI, a real deterministic route + fare engine, a Gemini trip planner with function calling, camera sign-reading, and a 3-language experience.

## Run

```bash
npm install
npm run dev
```

- Web app: **http://localhost:5173**
- API: **http://localhost:8080**

`npm run dev` starts both the Vite app and the Express API. The `.env` in this workspace is already configured with the Gemini key; it is ignored by git (`.gitignore`). For production:

```bash
npm run build
npm start   # serves dist/ + /api on :8080
```

## What is real

- **Routing and fares** come from the imported engine (`packages/engine` + `packages/shared`) using the official station network and pair-fare matrix. No LLM invents routes.
  - Example: Hinjewadi Ph I → Mandai = **49 min, ₹49 Puneri + ₹15 Maha = ₹64**, two tickets, one payment.
  - Closed stations are avoided; alternatives are returned.
  - Tickets are generated per operator from the actual route, and the wallet, payment totals and live journey all use that same plan.
- **Gemini** uses the OpenAI-compatible endpoint at `generativelanguage.googleapis.com/v1beta/openai` with model `gemini-3.5-flash-lite`.
  - Function calling: `plan_trip(from, to, stepFree)`.
  - Common routes and FAQs are answered by **local fast paths** with **zero Gemini calls**, then cached; general questions use at most **one** Gemini call.
  - Rate limit + 10-minute response cache protect the key.
- **Language**: first launch asks English / हिंदी / मराठी, saves the choice to `localStorage`, and skips the chooser next time. Change it anytime from the globe pill on Home or **Profile → App language**. AI replies, the staff card and the UI follow the language.
- **Voice**: Web Speech input on Ask and speech synthesis for reading directions, AI answers and the staff card (browser dependent).
- **Camera**: live camera preview, one Gemini vision frame per shutter tap, confidence-gated station identification, and a full-screen staff fallback. A **Use demo sign** button works without a camera. This is on-demand rather than a continuous Live API stream, deliberately to protect the quota.

## Mocked (clearly labelled)

- UPI payments, ticket QR payloads, the staff QR and cab prices/ETAs are **DEMO**.
- Cabs open external Uber / Ola / Rapido links; Uber uses the universal dropoff link, Ola/Rapido open their booking sites.
- Tickets are not valid for travel.

## Screens

| Route | Screen |
|---|---|
| `/` | Home / planner + live fare summary |
| `/map` | Full network map |
| `/results` | Dynamic journey timeline, fare split, last-mile cabs |
| `/pay` | Unified payment + UPI QR |
| `/tickets` | Two operator tickets, offline wallet |
| `/journey` | Live journey, next station, platform |
| `/indoor` | District Court indoor guide + step-free mode |
| `/ask` | Gemini chat, voice, route cards |
| `/lost` | Live camera + Gemini vision + staff card |
| `/staff` | Trilingual show-to-staff card |
| `/profile` | Trips, spend, language & accessibility |

## API

- `GET /api/health`
- `GET /api/stations`
- `POST /api/route` `{ from, to, stepFree }` → route + tickets + cabs
- `POST /api/ai` `{ text, language, stepFree, fromId }` → reply / route / tickets / cabs
- `POST /api/lost` `{ imageBase64, mimeType, language }` → identified station or an honest “unsure”
- `GET /api/indoor/:id`

## Data

- Pune Metro route map (punemetrorail.org) + Puneri Metro Line 3 station list.
- 52 station records / 51 hand-drawn map nodes (District Court has separate Maha/Puneri records joined by a 150 m transfer).
- 5 opening-soon stations: Range Hill, Baner Gaon, Baner Pashan Link Rd, Bhosale Nagar, Shivaji Nagar (L3).
- The zip's UI and original server code were **not** copied; only the engine/shared packages and station/fare/indoor data.

## Deploy on Google Cloud Run

The repo ships a `Dockerfile`, so Cloud Run can build it directly from GitHub.

1. Push this repo to GitHub (branch `main`).
2. In the Google Cloud Console go to **Cloud Run → Create service → Deploy one revision from an existing container image** is *not* what you want — instead use **Continuously deploy from a repository** and connect this GitHub repo with the **Cloud Build** GitHub app. Branch: `^main$`, build type: **Dockerfile** (auto-detected).
3. Allow unauthenticated invocations (the app is public), region `asia-south1` (Mumbai).
4. Add environment variables under **Container(s) → Variables**:
   - `GEMINI_API_KEY` – your Gemini key (never commit it; `.env` is ignored)
   - `GEMINI_MODEL_TEXT` – e.g. `gemini-3.5-flash-lite`
   - `GEMINI_MODEL_VISION` – defaults to the text model
   - `NODE_ENV=production`
5. Set **Container port** to `8080` (the server reads `PORT`, which Cloud Run injects).
6. Deploy. Every push to `main` rebuilds and ships a new revision.

CLI equivalent (after `gcloud auth login` and `gcloud config set project <PROJECT_ID>`):

```bash
gcloud run deploy metro-saathi \
  --source . \
  --region asia-south1 \
  --allow-unauthenticated \
  --port 8080 \
  --set-env-vars GEMINI_API_KEY=YOUR_KEY,NODE_ENV=production
```

## Next

- Streaming Gemini Live API (ephemeral tokens) for continuous camera guidance.
- Polish the full network map and station plans (the user flagged this as the next visual task).
