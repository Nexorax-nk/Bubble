# Bubble cloud voice on Android

## Backend and implementation plan

1. Register the Android client with Firebase AI Logic, select the Gemini Developer API, and configure App Check. Firebase is the managed gateway. Bubble does not need an Express server, a database, or a Gemini API key in the mobile bundle.
2. Each speaker holds their language button. Android SpeechRecognizer receives the selected locale. The recognition service may use the network. Partial captions and input levels depend on provider support.
3. On release, Firebase AI Logic translates the final transcript in the selected direction. Device text-to-speech plays the translation. Typed and edited turns use the same translation request. Transcript history stays in memory.

## First-time Firebase setup

1. Open the [Firebase console](https://console.firebase.google.com/), create a project, and wait for its dashboard.
2. Open **Firebase AI Logic → Get started**. Choose **Gemini Developer API**, complete the wizard and enable the requested APIs. Firebase manages the Gemini API key on the backend. Leave that key out of app code.
3. Open **Project settings → General → Your apps → Add app → Android**. Use the exact package name `app.bubble.interpreter`. Download `google-services.json` and place it beside this document in `apps/mobile/`. It is ignored by Git.
4. Under **App Check**, configure the Android app. The debug build uses the Firebase debug provider. For a release build register Play Integrity, including the SHA-256 fingerprint of the appropriate signing certificate, and configure its distribution requirements.
5. Start an Android emulator with microphone input enabled, or connect a physical phone with USB debugging. From the repository root in PowerShell run:

```powershell
cd apps/mobile
npx.cmd expo prebuild --platform android --no-install
npm.cmd run android
```

Run prebuild again after first adding or changing the Firebase config. The generated native project is local. The Android build needs Android Studio’s SDK, a compatible Java toolchain, and internet access to Gradle, Maven and Google’s repositories.

6. Tap the home mic and allow recording. For the first debug run, open **Android Studio → Logcat**, filter for `DebugAppCheckProvider`, and copy the generated debug token locally. In **Firebase console → App Check → your app’s menu → Manage debug tokens**, register it, then retry. Keep the token private. If quota or access is denied, check the project’s provider, App Check registration, enabled APIs and model access before retrying. [Firebase debug provider](https://firebase.google.com/docs/app-check/android/debug-provider)

## Cloud speech language catalogue

The picker contains 79 language and locale entries. Recognition and playback availability depend on the Android recognition service and installed voices.

| Language | Code | Language | Code |
| --- | --- | --- | --- |
| Afrikaans | af | Albanian | sq |
| Amharic | am | Armenian | hy |
| Azerbaijani | az | Basque | eu |
| Belarusian | be | Bengali | bn-BD |
| Bulgarian | bg | Burmese | my |
| Catalan | ca | Cebuano | ceb |
| Croatian | hr | Czech | cs |
| Danish | da | Dutch | nl-NL |
| Egyptian Arabic | ar-EG | English (India) | en-IN |
| English (US) | en-US | Estonian | et |
| Filipino | fil | Finnish | fi |
| French | fr-FR | Galician | gl |
| Georgian | ka | German | de-DE |
| Greek | el | Gujarati | gu |
| Haitian Creole | ht | Hebrew | he |
| Hindi | hi-IN | Hungarian | hu |
| Icelandic | is | Indonesian | id-ID |
| Italian | it-IT | Japanese | ja-JP |
| Javanese | jv | Kannada | kn |
| Konkani | kok | Korean | ko-KR |
| Lao | lo | Latin | la |
| Latvian | lv | Lithuanian | lt |
| Luxembourgish | lb | Macedonian | mk |
| Maithili | mai | Malagasy | mg |
| Malay | ms | Malayalam | ml |
| Mandarin Chinese | cmn | Marathi | mr-IN |
| Mongolian | mn | Nepali | ne |
| Norwegian Bokmål | nb | Norwegian Nynorsk | nn |
| Odia | or | Pashto | ps |
| Persian | fa | Polish | pl-PL |
| Portuguese (Brazil) | pt-BR | Punjabi | pa |
| Romanian | ro-RO | Russian | ru-RU |
| Serbian | sr | Sindhi | sd |
| Sinhala | si | Slovak | sk |
| Slovenian | sl | Spanish (US) | es-US |
| Swahili | sw | Swedish | sv |
| Tamil | ta-IN | Telugu | te-IN |
| Thai | th-TH | Turkish | tr-TR |
| Ukrainian | uk-UA | Urdu | ur |
| Vietnamese | vi-VN |  |  |

## Device acceptance run

- English → Japanese: ask a price, listen to the Japanese and inspect both captions. Reply in Japanese. Then repeat twice in the same language to verify each button keeps its selected direction.
- Try a second pair such as Tamil ↔ English, a proper name, a price and a negative quantity. Record the actual device, time to first audio, and any mistakes.
- Deny microphone permission and try typed input. Mute playback while checking captions. Interrupt an answer, change the pair, switch apps, and return. Check that the Android mic indicator turns off on exit.
- Disconnect the network during a turn. Verify the session ends with retry guidance and previous captions stay readable. Reconnect and speak a new sentence.
- Verify App Check on a registered debug build and a signed release before sharing judge access. Successful JavaScript bundling alone does not exercise credentials, native microphone capture, network quota, or model responses.

