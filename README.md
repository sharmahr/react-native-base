# React Native + FastAPI Hello World App

A full-stack Hello World application using **React Native** (frontend on Android via Expo Go), **FastAPI** (backend), and **SQLite** (database). The backend runs in VS Code Server and the Android app connects to it over the network.

## Project Structure

```
react-native-base/
├── backend/
│   ├── main.py          # FastAPI application with REST endpoints
│   └── database.py      # SQLite connection and table setup
├── frontend/
│   ├── App.js           # React Native UI (Android + Web)
│   ├── index.js         # Entry point
│   ├── app.json         # Expo configuration (Android enabled)
│   ├── babel.config.js  # Babel configuration
│   └── package.json     # Node.js dependencies
├── requirements.txt     # Python dependencies
├── install.sh           # One-command dependency installer
└── README.md
```

## Prerequisites

- **Python 3.10+**
- **Node.js 18+** and **npm**
- **Expo Go** app installed on your Android phone (free from Google Play Store)

## Do I Need a VS Code Extension?

**No.** You do **not** need any VS Code extension to run the app on Android. The setup uses **Expo Go**, which is a standalone app on your Android phone. Here's how it works:

1. The Expo dev server runs in VS Code Server's terminal and creates a **tunnel** (via ngrok) so your phone can reach it over the internet.
2. You scan the QR code shown in the terminal with the Expo Go app.
3. The app loads on your phone — no emulator, USB cable, or VS Code extension required.

## Quick Start

### 1. Install all dependencies

```bash
cd react-native-base
bash install.sh
```

### 2. Start the backend server

```bash
cd react-native-base/backend
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

Verify it works:

```bash
curl http://localhost:8000/api/hello
```

### 3. Start the frontend (Android)

Open a **second terminal** and run:

```bash
cd react-native-base/frontend
npm start
```

This starts Expo in **tunnel mode** (via ngrok), which generates a public URL so your Android phone can connect even if the server is remote. A QR code will appear in the terminal.

### 4. Open on your Android phone

1. Open the **Expo Go** app on your Android phone.
2. Tap **"Scan QR code"** and scan the QR code from the terminal.
3. The app loads on your phone and connects to the FastAPI backend.

## Running on Android from VS Code Server (Browser)

When your VS Code runs as a remote server accessed via browser (e.g., code-server, Codespaces):

### Step-by-step

1. **Open a terminal** inside VS Code Server (`Ctrl+\`` or Terminal → New Terminal).

2. **Install dependencies**:
   ```bash
   cd react-native-base
   bash install.sh
   ```

3. **Start the backend** in Terminal 1:
   ```bash
   cd react-native-base/backend
   uvicorn main:app --host 0.0.0.0 --port 8000 --reload
   ```
   Forward port `8000` if VS Code Server prompts you (or do it manually in the Ports tab).

4. **Start the frontend** in Terminal 2:
   ```bash
   cd react-native-base/frontend
   npm start
   ```
   Expo will create a tunnel and display a QR code. Since you're on a remote server, tunnel mode ensures your phone can reach the dev server.

5. **Update the backend URL** for your phone:
   - By default, the app tries `http://10.0.2.2:8000` on Android (emulator loopback).
   - For a **real phone connecting to a remote VS Code Server**, you need to set the backend URL to the forwarded/public URL of port `8000`.
   - Edit `app.json` → `expo.extra.apiUrl` to point to your server's public address:
     ```json
     "extra": {
       "apiUrl": "https://your-codespace-8000.app.github.dev"
     }
     ```
   - Or if on the same Wi-Fi network as a local server, use `http://<your-machine-ip>:8000`.

6. **Scan the QR code** with Expo Go on your Android phone. The app loads natively.

### Port Forwarding (for the backend)

The **frontend** uses Expo's built-in tunnel — no manual port forwarding needed.

For the **backend** (port 8000):
- Open the **Ports** panel in VS Code (View → Ports).
- Forward port `8000` and set visibility to **Public** if your phone is outside the local network.
- Copy the forwarded URL and set it in `app.json` → `expo.extra.apiUrl`.

### Network Troubleshooting

| Scenario | `apiUrl` value |
|----------|---------------|
| Android emulator on same machine | `http://10.0.2.2:8000` (default) |
| Phone on same Wi-Fi as server | `http://<server-lan-ip>:8000` |
| Phone connecting to remote VS Code Server | Forwarded public URL for port 8000 |

## Running on Web (Fallback)

The app still supports web if needed:

```bash
cd react-native-base/frontend
npm run web
```

Opens at `http://localhost:19006`. On web, the API URL is auto-detected from the browser origin.

## API Endpoints

| Method   | Endpoint                 | Description             |
|----------|--------------------------|-------------------------|
| `GET`    | `/api/hello`             | Returns a hello message |
| `GET`    | `/api/messages`          | List all messages       |
| `POST`   | `/api/messages`          | Create a new message    |
| `DELETE`  | `/api/messages/{id}`     | Delete a message        |
