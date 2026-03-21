# React Native + FastAPI Hello World App

A full-stack Hello World application using **React Native** (frontend on iOS Simulator / Android / Web), **FastAPI** (backend), and **SQLite** (database). The dev server runs in a container or VS Code Server, and the iOS Simulator on the host machine connects to it.

## Project Structure

```
react-native-base/
├── backend/
│   ├── main.py          # FastAPI application with REST endpoints
│   └── database.py      # SQLite connection and table setup
├── frontend/
│   ├── App.js           # React Native UI (iOS + Android + Web)
│   ├── index.js         # Entry point
│   ├── app.json         # Expo configuration (iOS/Android/Web)
│   ├── babel.config.js  # Babel configuration
│   └── package.json     # Node.js dependencies
├── requirements.txt     # Python dependencies
├── install.sh           # One-command dependency installer
└── README.md
```

## Prerequisites

- **Python 3.10+**
- **Node.js 18+** and **npm**
- **macOS** with **Xcode** installed (for iOS Simulator)
- Optionally: **Expo Go** on an Android phone (for Android testing)

### Installing Xcode (required for iOS Simulator)

1. Install Xcode from the Mac App Store:
   ```bash
   # Opens the App Store page for Xcode
   open "https://apps.apple.com/us/app/xcode/id497799835"
   ```
   Or download it directly from [developer.apple.com/xcode](https://developer.apple.com/xcode/).

2. After installation, set the active developer directory and accept the license:
   ```bash
   sudo xcode-select -s /Applications/Xcode.app/Contents/Developer
   sudo xcodebuild -license accept
   ```

3. Verify the iOS Simulator is available:
   ```bash
   xcrun simctl list devices available
   ```
   You should see a list of iPhone/iPad simulators.

## Quick Start

### 1. Install all dependencies

```bash
cd react-native-base
bash install.sh
```

The script checks for Xcode, installs Python backend dependencies, and runs `npm install` for the frontend.

### 2. Start the backend server

```bash
cd react-native-base/backend
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

Verify:
```bash
curl http://localhost:8000/api/hello
```

### 3. Start the frontend on iOS Simulator

Open a **second terminal** and run:

```bash
cd react-native-base/frontend
npm run ios
```

This launches the iOS Simulator on your Mac and loads the app. The iOS Simulator uses `localhost` to reach the backend, so it works out of the box with no network configuration.

## Architecture: Dev Server in Container, Simulator on Host

```
┌──────────────────────────────────┐     ┌──────────────────────┐
│  Container / VS Code Server      │     │  Host macOS           │
│                                  │     │                       │
│  ┌──────────┐  ┌──────────────┐  │     │  ┌─────────────────┐ │
│  │ FastAPI   │  │ Expo Dev     │  │◄────┤  │ iOS Simulator   │ │
│  │ :8000     │  │ Server :8081 │  │     │  │ (runs natively) │ │
│  └──────────┘  └──────────────┘  │     │  └─────────────────┘ │
└──────────────────────────────────┘     └──────────────────────┘
```

The Expo dev server runs in your terminal (container or local). The iOS Simulator runs natively on macOS and connects to the dev server. Since the simulator shares the host's network stack, `localhost` reaches both servers directly.

## Running from VS Code Server (Remote)

When VS Code runs as a remote server accessed via browser:

### Step-by-step

1. **Open a terminal** inside VS Code Server.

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

4. **Start the frontend** in Terminal 2:
   ```bash
   cd react-native-base/frontend
   npm run ios
   ```
   If the VS Code Server is on the **same macOS machine**, the iOS Simulator will launch automatically.

   If the VS Code Server is **remote** (different machine), you have two options:
   - **Option A (recommended):** Run `npm start` on the remote server (tunnel mode), then on your local Mac run `npx expo start` and press `i` to open the simulator — it connects to the remote tunnel.
   - **Option B:** Run `npm run web` and use the web version in your browser.

5. **Port forwarding** (remote only): Forward port `8000` via the VS Code Ports panel so the simulator/browser can reach the backend.

### Network: How the Simulator Finds the Backend

| Scenario | `apiUrl` in app.json | Notes |
|----------|---------------------|-------|
| iOS Simulator (local) | `http://localhost:8000` (default) | Simulator shares host network |
| Android Emulator (local) | `http://10.0.2.2:8000` (auto) | Special emulator loopback |
| Real phone, same Wi-Fi | `http://<machine-ip>:8000` | Set in `app.json` → `extra.apiUrl` |
| Real phone, remote server | Forwarded public URL | Set in `app.json` → `extra.apiUrl` |

## All Available Scripts

| Command | What it does |
|---------|-------------|
| `npm run ios` | Starts Expo and opens iOS Simulator |
| `npm run android` | Starts Expo with tunnel for Android/Expo Go |
| `npm start` | Starts Expo in tunnel mode (scan QR with phone) |
| `npm run web` | Starts web version at localhost:19006 |

## API Endpoints

| Method   | Endpoint                 | Description             |
|----------|--------------------------|-------------------------|
| `GET`    | `/api/hello`             | Returns a hello message |
| `GET`    | `/api/messages`          | List all messages       |
| `POST`   | `/api/messages`          | Create a new message    |
| `DELETE`  | `/api/messages/{id}`     | Delete a message        |
