# Wound Wise

Mobile/web app (Expo React Native) with a FastAPI backend.

## Dependencies

### App (Expo / React Native)

Required:
- Node.js (LTS recommended) + npm
- Expo CLI (run via `npx expo`)

Key packages (from `package.json`):
- expo, expo-router, react, react-native
- expo-camera, expo-image, expo-image-picker, expo-image-manipulator
- @react-navigation/*, @expo/vector-icons
- onnxruntime-react-native, @tensorflow/tfjs

### API (FastAPI)

Required:
- Python 3.10+ recommended
- pip

Packages (from `api/requirements.txt`):
- fastapi
- uvicorn
- onnxruntime
- pillow
- numpy

## Download

Option A (git):
```bash
git clone <your-repo-url>
cd ulcer-app
```

Option B (zip):
1. Download the zip from your repo hosting.
2. Unzip it and open the `ulcer-app` folder.

## Install

App dependencies:
```bash
npm install
```

API dependencies:
```bash
cd api
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

## Run

Start the API (in `ulcer-app/api`):
EXAMPLE:
```bash
uvicorn server:app --reload --host 0.0.0.0 --port 8000
```

Start the app (in `ulcer-app`):
```bash
npx expo start
```

## Run on any device

- This app requires a custom dev client (native modules). Build it once, then use it to open the QR code from
 ` $env:EXPO_PUBLIC_API_BASE_URL="http://192.168.x.x:8000"; npx expo start`.
  - Android: `eas build --profile development --platform android`
  - iOS: `eas build --profile development --platform android`
- Android or iOS phone: install the dev client on the device, then scan the QR code from the Expo terminal.

## Notes

- The API binds to `0.0.0.0` so it listens on all interfaces; the app must use your host IP (for example `192.168.x.x`) as the base URL.
- If using a physical device, the API must be reachable from the phone (same Wi-Fi, no VPN conflicts).
- Open port `8000` in your firewall or security software so the device can reach the API.
