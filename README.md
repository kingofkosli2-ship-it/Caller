# Call Me Agent

A personal utility that schedules a real phone call to yourself. The browser handles the countdown timer; when it fires, a Netlify Serverless Function places the call via Twilio.

No users. No authentication. No database. No storage. No Express server.

## How It Works

1. Enter your phone number, set a delay in minutes, and optionally customize the spoken message.
2. Click **Schedule Call** — the browser starts a `setTimeout` countdown.
3. When the timer reaches zero, the frontend POSTs to `/.netlify/functions/call`.
4. The Netlify Function uses the Twilio SDK to place an outbound call that speaks your message via TwiML.

**Keep the browser tab open** until the call is placed. Refreshing the page cancels the timer.

## Tech Stack

- React + Vite + TypeScript
- TailwindCSS
- Netlify Functions
- Twilio SDK
- Axios

## Project Structure

```
├── netlify/
│   └── functions/
│       └── call.ts          # Serverless function — calls Twilio
├── src/
│   ├── api/
│   │   └── call.ts            # Axios client for the function
│   ├── components/
│   │   ├── Button.tsx
│   │   ├── CallForm.tsx
│   │   ├── Countdown.tsx
│   │   ├── Input.tsx
│   │   └── Textarea.tsx
│   ├── hooks/
│   │   └── useTimer.ts        # setTimeout + countdown logic
│   ├── utils/
│   │   └── validation.ts
│   ├── App.tsx
│   └── main.tsx
├── netlify.toml
├── .env.example
└── README.md
```

## Twilio Setup

1. Create a [Twilio account](https://www.twilio.com/try-twilio).
2. In the Twilio Console, note your **Account SID** and **Auth Token**.
3. Buy or provision a phone number with voice capability.
4. Set the three environment variables (see below).

The function generates TwiML like:

```xml
<Response>
  <Say>Hello. This is your scheduled call.</Say>
</Response>
```

## Environment Variables

| Variable | Description |
|---|---|
| `TWILIO_ACCOUNT_SID` | Your Twilio Account SID |
| `TWILIO_AUTH_TOKEN` | Your Twilio Auth Token |
| `TWILIO_PHONE_NUMBER` | Your Twilio phone number (e.g. `+15551234567`) |

Copy `.env.example` to `.env` for local development. **Never commit `.env` or expose secrets in the frontend.**

## Local Development

### Prerequisites

- Node.js 18+
- Twilio account with a voice-capable phone number

### Setup

```bash
# Install dependencies
npm install

# Copy and fill in Twilio credentials
cp .env.example .env
```

### Run locally

```bash
npm run dev
```

This starts **Netlify Dev**, which runs Vite and the serverless function together. Open the URL shown in the terminal (usually `http://localhost:8888`).

> **Important:** Do not use `npm run dev:client` for testing calls — it only starts Vite and cannot reach the Netlify function. Use `npm run dev` instead.

For frontend-only work (no Twilio calls):

```bash
npm run dev:client
```

### Build

```bash
npm run build
```

## Netlify Deployment

1. Push this repository to GitHub.
2. In [Netlify](https://app.netlify.com/), click **Add new site → Import an existing project**.
3. Connect your GitHub repo.
4. Build settings are read from `netlify.toml` automatically:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
   - **Functions directory:** `netlify/functions`
5. Go to **Site settings → Environment variables** and add:
   - `TWILIO_ACCOUNT_SID`
   - `TWILIO_AUTH_TOKEN`
   - `TWILIO_PHONE_NUMBER`
6. Deploy.

That's it — one GitHub repo, one Netlify deployment, zero backend infrastructure.

## API

### `POST /.netlify/functions/call`

**Request body:**

```json
{
  "phoneNumber": "+15551234567",
  "message": "Hello. This is your scheduled call."
}
```

**Success response:**

```json
{
  "success": true,
  "callSid": "CAxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
}
```

**Error response:**

```json
{
  "success": false,
  "error": "Error description"
}
```

## License

Private personal utility — use as you see fit.
