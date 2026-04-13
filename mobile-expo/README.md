# Assistant Educatif Mobile (Expo)

## Start

Install dependencies:

```bash
npm install
```

Run Expo:

```bash
npm run start
```

If Expo CLI shows a startup `fetch failed` message on a restricted or offline network, run:

```bash
npx expo start --offline
```

## API base URL

The app reads `EXPO_PUBLIC_API_BASE_URL` from `.env`.

Use the right value for your target:

- Same computer / iOS simulator: `http://127.0.0.1:8000/api/v1`
- Android emulator: `http://10.0.2.2:8000/api/v1`
- Real phone on same Wi-Fi: `http://YOUR_COMPUTER_LAN_IP:8000/api/v1`

Example:

```env
EXPO_PUBLIC_API_BASE_URL=http://192.168.1.20:8000/api/v1
```

## FastAPI

Make sure the backend is running before logging in or loading session data:

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```
