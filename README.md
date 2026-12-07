# JARVIS ULTRA V1

A starter full-stack voice assistant for Akash. Includes a web UI, server-side Gemini API integration, browser speech input/output, and an Android WebView companion source project.

## Important limitations
- This is a working starter, not a finished commercial assistant.
- The web app needs to be hosted on a server with Node.js and a Gemini API key.
- Never put the Gemini API key in `public/` or browser JavaScript.
- Browser speech recognition and speech synthesis vary by browser/device.
- The Android companion can launch a small allowlist of apps while its activity is visible. Android restricts arbitrary background app launches and background microphone access. It does not secretly listen.
- The ZIP contains Android source code, not a prebuilt APK. Build/signing requires Android Studio or a compatible Android build environment.

## 1. Configure Gemini
1. Create a Gemini API key in Google AI Studio.
2. Copy `.env.example` to `.env`.
3. Put your key after `GEMINI_API_KEY=`.
4. Keep `.env` private. Never upload it to GitHub.

## 2. Run the web app
Install Node.js 20 or newer on a computer/server:
```bash
npm install
npm start
```
Open `http://localhost:3000`. For phone testing, host the project on a trusted Node.js host and open its HTTPS URL in Chrome. Microphone access normally requires HTTPS or localhost.

## 3. Android companion
Open the `android` folder in Android Studio. In `MainActivity.kt`, replace `WEB_APP_URL` with your deployed HTTPS web app URL. Build > Build APK(s), then install the generated APK on your own phone. Grant notification permission if prompted.

## 4. Phone commands
In the Android companion, say or type:
- "Open YouTube"
- "Open Chrome"
- "Open WhatsApp"

Only these explicitly allowlisted apps are supported in this starter. Add other apps by their verified Android package names in `MainActivity.kt`.

## 5. Troubleshooting
- `API key is not configured`: create `.env` from `.env.example`.
- `model not found` or access error: check current model availability for your API project and update `model` in `server.js`.
- Voice button unavailable: use a browser that supports Web Speech API and allow microphone access.
- App shortcut opens browser instead: you are using the website, not the Android companion.

## Official references
- Gemini API: https://ai.google.dev/gemini-api/docs
- AI Studio Build mode: https://ai.google.dev/gemini-api/docs/aistudio-build-mode
- Android background restrictions: https://developer.android.com/develop/background-work/services/fgs/restrictions-bg-start
