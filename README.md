<div align="center">
  <img src="apps/mobile/assets/launch/bubble_launch_icon.png" width="110" alt="Bubble Logo" />
  <h1>Bubble</h1>
  <h3>AI-Powered Hybrid Communication &amp; Travel Interpreter</h3>
  <p><b>Speak your language. Connect with anyone — powered by Firebase AI Logic hybrid inference.</b></p>

  <p>
    <a href="https://firebasehybridaihackathon.devpost.com/"><img src="https://img.shields.io/badge/Google_Hackathon-%23BuildHybridAI_2026-FF6F00?style=for-the-badge&logo=firebase" alt="#BuildHybridAI 2026"/></a>
    <a href="#-how-firebase-ai-logic-hybrid-inference-works"><img src="https://img.shields.io/badge/Platform-Android_(Kotlin_%2B_Expo)-3DDC84?style=for-the-badge&logo=android" alt="Android Platform"/></a>
    <a href="#-hybrid-inference-workflow"><img src="https://img.shields.io/badge/AI-Firebase_AI_Logic_(Hybrid)-4285F4?style=for-the-badge&logo=google" alt="Firebase AI Logic"/></a>
    <a href="#-open-source-license"><img src="https://img.shields.io/badge/License-MIT-success?style=for-the-badge&logo=opensourceinitiative" alt="MIT License"/></a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/Firebase_BOM-35.2.0_(AI_Logic_%2B_App_Check)-FFCA28?style=flat-square&logo=firebase" alt="Firebase BOM"/>
    <img src="https://img.shields.io/badge/Models-Gemini_Nano_%7C_Gemini_3.5_Flash_Lite-8E75B2?style=flat-square&logo=googlegemini" alt="Gemini Models"/>
    <img src="https://img.shields.io/badge/React_Native-0.88.1_(React_19.3)-61DAFB?style=flat-square&logo=react" alt="React Native"/>
    <img src="https://img.shields.io/badge/Expo-SDK_58-000020?style=flat-square&logo=expo" alt="Expo SDK 58"/>
    <img src="https://img.shields.io/badge/Offline_ASR-Vosk_0.3.75-00897B?style=flat-square&logo=android" alt="Vosk Offline ASR"/>
    <img src="https://img.shields.io/badge/Offline_NMT-Google_ML_Kit_17.0.3-34A853?style=flat-square&logo=googletranslate" alt="ML Kit Translate"/>
  </p>
</div>

<br/>

<div align="center">
  <a href="https://youtu.be/eiwPxIess7g">
    <img src="https://img.shields.io/badge/▶_Watch_Demo_Video_on_YouTube-FF0000?style=for-the-badge&logo=youtube&logoColor=white" alt="Watch Demo Video on YouTube"/>
  </a>
</div>

<br/>

<div align="center">
  <table>
    <tr>
      <td align="center" width="520">
        <a href="https://youtu.be/eiwPxIess7g">
          <img src="https://img.youtube.com/vi/eiwPxIess7g/hqdefault.jpg" alt="Bubble #BuildHybridAI 2026 Video Demo" width="480" style="border-radius: 14px; box-shadow: 0 8px 24px rgba(0,0,0,0.28);"/>
        </a>
        <br/>
        <i>📺 Click above to watch the full demo walkthrough on YouTube: <a href="https://youtu.be/eiwPxIess7g">https://youtu.be/eiwPxIess7g</a></i>
      </td>
      <td align="center" width="260">
        <img src="apps/mobile/assets/attach.png" alt="Bubble Home Screen Interface" width="200" style="border-radius: 16px; box-shadow: 0 8px 24px rgba(0, 110, 104, 0.25);"/>
        <br/>
        <i>📱 Bubble Home Hub — Live Voice, Hybrid Type, Camera &amp; Offline Phrases</i>
      </td>
    </tr>
  </table>
</div>

<br/>

---

## 🌐 Quick Links & Project Overview

| Resource | Link / Value | Description |
| :--- | :--- | :--- |
| **Demo Video (YouTube)** | [https://youtu.be/eiwPxIess7g](https://youtu.be/eiwPxIess7g) | End-to-end demonstration of Bubble online & offline |
| **Android Standalone APK** | [Download Bubble-v1.0.0.apk](https://drive.google.com/file/d/1PKpBgYUOSZgQ_JNczeU2qZQQClGkTI-5/view?usp=sharing) | Ready-to-install Android build for judge evaluation (testing token provided privately on Devpost) |
| **Source Repository** | [https://github.com/Nexorax-nk/Bubble](https://github.com/Nexorax-nk/Bubble) | Public monorepo containing the React Native mobile app and native Android Kotlin bridge |
| **Open Source License** | [MIT License](LICENSE) | Visible at the top of this repository |
| **Android Package** | `app.bubble.interpreter` | Android 8.0+ (`minSdk 26`, `targetSdk 36`, `compileSdk 37`) |
| **Hackathon Track** | **#BuildHybridAI 2026 — Android** | Built with **Firebase AI Logic** (`firebase-ai`, `firebase-ai-ondevice`, `firebase-appcheck`) |

---

## 📋 Table of Contents

1. [💡 Inspiration](#-inspiration)
2. [✨ What it does](#-what-it-does)
3. [🔥 How Firebase AI Logic Hybrid Inference Works](#-how-firebase-ai-logic-hybrid-inference-works)
4. [🔄 Hybrid Inference Workflow](#-hybrid-inference-workflow)
5. [📱 Runtime Integration in Code](#-runtime-integration-in-code)
6. [🎯 3-Tier Fallback Matrix](#-3-tier-fallback-matrix)
7. [🔒 Privacy & On-Device Storage](#-privacy--on-device-storage)
8. [📈 Impact & Architecture Metrics](#-impact--architecture-metrics)
9. [📊 Cloud-Only Translators vs. Bubble Hybrid](#-cloud-only-translators-vs-bubble-hybrid)
10. [🧪 Judge Testing Walkthrough](#-judge-testing-walkthrough)
11. [📄 Open Source License](#-open-source-license)
12. [📂 Project Structure](#-project-structure)
13. [🚀 Local Setup & Reproducibility](#-local-setup--reproducibility)

---

## 💡 Inspiration

Traveling to a new country is exciting — until you find yourself standing in front of someone, wanting to communicate but unable to understand a single word they say.

I experienced this firsthand during my trip to Japan. Although I didn't speak Japanese, I was confident that knowing English would be enough to get around. That confidence quickly disappeared when I walked into a local shop. The shopkeeper spoke only Japanese, and neither of us could understand what the other was saying.

I took out my phone, opened Google Translate, recorded my voice, and played the translated audio to the shopkeeper. Then, we had to repeat the entire process for his response. What should have been a simple conversation turned into an awkward and frustrating experience.

That moment made me realize something: **the problem isn't just the language barrier. It's the experience of trying to communicate across it.**

Thinking about the millions of travelers who face similar challenges every day, whether asking for directions, seeking help, or navigating emergencies without reliable internet access, I wanted to build something that wouldn't just translate words but bring people together through meaningful and enjoyable conversations.

**That's how Bubble was born.**

---

## ✨ What it does

Bubble is an AI-powered communication companion that makes conversations across different languages feel natural, effortless, and enjoyable, even without an internet connection.

Instead of repeatedly selecting languages, typing sentences or recording audio and manually playing translations, Bubble simplifies the entire experience into a single tap.

**Just tap, speak, and connect.**

Powered by **Hybrid AI**, Bubble combines the intelligence of cloud models with the accessibility of on-device inference, allowing supported translations to work even when you're offline. Because the ability to communicate shouldn't depend on the strength of your internet connection.

| Feature | What it brings to the experience |
| :--- | :--- |
| **Voice-to-Voice Translation** | Speak naturally in your own language and let others hear your words in theirs. |
| **Two-Way Conversations** | Enjoy back-and-forth conversations without interrupting the natural flow of communication. |
| **Text Translation** | Translate written messages instantly when speaking isn't convenient. |
| **Camera Translation** | Understand unfamiliar menus, street signs, and written information through your camera. |
| **Smart Phrasebook** | Access essential everyday phrases for travel, shopping, dining, and emergencies, even offline. |
| **Hybrid AI Inference** | Combine on-device and cloud intelligence to deliver an adaptive translation experience. |
| **Offline Translation** | Stay connected to the people around you through supported on-device translations, even without internet access. |

What makes Bubble meaningful is not simply its ability to translate languages, but its ability to reduce the friction between two people who want to understand each other.

---

## 🔥 How Firebase AI Logic Hybrid Inference Works

Bubble connects directly to **Firebase AI Logic** through a custom native Android Expo module ([`BubbleLive`](apps/mobile/modules/bubble-live)) built with Kotlin and the official Firebase Android BOM (`35.2.0`). There is **no custom backend server** and **no API key shipped in JavaScript** — Firebase manages authentication, App Check verification, and hybrid model routing on-device and in the cloud.

### 1. Adaptive Hybrid Mode (`PREFER_ON_DEVICE` + Cloud Fallback)
In [`HybridTranslator.kt`](apps/mobile/modules/bubble-live/android/src/main/java/app/bubble/live/HybridTranslator.kt), Bubble initializes `gemini-3.5-flash-lite` with `OnDeviceConfig`:

```kotlin
private fun model(local: Boolean) = firebase().generativeModel(
  modelName = "gemini-3.5-flash-lite",
  onDeviceConfig = OnDeviceConfig(
    mode = if (local) InferenceMode.ONLY_ON_DEVICE else InferenceMode.PREFER_ON_DEVICE,
    modelOption = OnDeviceModelOption.PREVIEW
  )
)
```

- **When `Offline only` is OFF (Default Hybrid Mode):** Firebase AI Logic checks whether **Gemini Nano** is available on the device (`InferenceMode.PREFER_ON_DEVICE`). If ready, it runs locally on-device; if unavailable on the phone, the SDK seamlessly falls back to **Cloud Gemini**.
- **When `Offline only` is ON:** Bubble forces `InferenceMode.ONLY_ON_DEVICE` so no request ever leaves the phone.
- **Real SDK Source Attribution:** Every response reads `result.inferenceSource` and surfaces the exact engine badge in the UI:
  - `On device · Gemini Nano` (`InferenceSource.ON_DEVICE`)
  - `Cloud · Gemini` (`InferenceSource.IN_CLOUD`)
  - `On device · Language pack` (ML Kit local fallback for devices without Gemini Nano)

### 2. Streaming Cloud Voice & Multimodal Camera AI
- **Live Voice Streaming ([`BubbleLiveModule.kt`](apps/mobile/modules/bubble-live/android/src/main/java/app/bubble/live/BubbleLiveModule.kt)):** Streams real-time speech recognition captions (`SpeechRecognizer`) into `generateContentStream()` with `ThinkingLevel.MINIMAL`, preserving numbers, prices, names, and politeness, while a 30-second JavaScript watchdog automatically shifts any dropped turn to local fallback.
- **Multimodal Camera Translation ([`CameraTranslation.kt`](apps/mobile/modules/bubble-live/android/src/main/java/app/bubble/live/CameraTranslation.kt)):** Captures photos, corrects EXIF rotation, downsamples bitmaps up to 2560px, and sends the image to `gemini-3.5-flash-lite` with `responseMimeType = "application/json"` to extract and translate menus, signs, and prices cleanly.

### 3. Universal Offline Resilience (Vosk + Google ML Kit + Phrasebook)
To ensure **every** traveler stays connected even on Android phones that do not yet have Gemini Nano / AICore enabled:
- **Offline Speech Input ([`OfflineSpeech.kt`](apps/mobile/modules/bubble-live/android/src/main/java/app/bubble/live/OfflineSpeech.kt)):** Captures 16kHz mono PCM microphone audio via `AudioRecord` into a Kotlin coroutine `Channel` feeding **Vosk** (`vosk-android:0.3.75`), so the speaker's first words are never dropped while the model loads.
- **Downloadable Language Packs (`TranslationDownloads.js`):** Downloads bidirectional **Google ML Kit** (`com.google.mlkit:translate:17.0.3`) models and Vosk speech packs with live progress tracking.
- **Built-In Travel Phrasebook (`phrasebookData.js` & `phrasebookPacks.js`):** **99 verified phrases** across **6 categories** (`Basics`, `Travel`, `Food`, `Shopping`, `Stay`, `Emergency`) in **14 built-in languages** plus **11 downloadable packs**, always available with zero network required.

---

## 🔄 Hybrid Inference Workflow

```mermaid
flowchart TD
    classDef user fill:#0F766E,stroke:#134E4A,stroke-width:2px,color:#FFFFFF,font-weight:bold;
    classDef ui fill:#1E293B,stroke:#2DD4BF,stroke-width:2px,color:#F8FAFC;
    classDef decision fill:#0F172A,stroke:#38BDF8,stroke-width:2px,color:#E0F2FE;
    classDef firebase fill:#EA580C,stroke:#7C2D12,stroke-width:2px,color:#FFFFFF,font-weight:bold;
    classDef local fill:#312E81,stroke:#818CF8,stroke-width:2px,color:#FFFFFF;
    classDef output fill:#065F46,stroke:#34D399,stroke-width:2px,color:#ECFDF5;

    Start(["Traveler Taps Mic, Types Text, or Captures Photo"]):::user

    Start --> InputMode{"Input Mode"}:::decision

    %% Voice Path
    InputMode -->|"Hold Mic (Conversation)"| NetCheck{"Online & Auto Mode?"}:::decision
    NetCheck -->|"Yes"| LiveSpeech["Android SpeechRecognizer<br/>(Live Partial Captions + Waveform)"]:::ui
    NetCheck -->|"No (Offline / Airplane Mode)"| VoskASR["OfflineSpeech.kt (Vosk ASR)<br/>16kHz PCM Buffered Capture"]:::local

    LiveSpeech --> StreamGemini["Firebase AI Logic<br/>generateContentStream()<br/>gemini-3.5-flash-lite"]:::firebase
    StreamGemini -->|"Success"| OutputVoice["Display Text + Speak via TTS<br/>(Cloud · Gemini)"]:::output
    StreamGemini -->|"30s Timeout / Signal Drop"| HybridRouter

    VoskASR --> HybridRouter

    %% Text / Hybrid Path
    InputMode -->|"Type Text"| HybridRouter{"HybridTranslator.kt<br/>Firebase AI Logic OnDeviceConfig"}:::firebase

    HybridRouter -->|"Offline Mode:<br/>ONLY_ON_DEVICE"| NanoLocal["Try Gemini Nano<br/>(AICore On-Device)"]:::local
    HybridRouter -->|"Auto / Online Mode:<br/>PREFER_ON_DEVICE"| NanoPrefer{"Gemini Nano<br/>Available on Phone?"}:::decision

    NanoPrefer -->|"Yes"| OutputNano["Display Translation<br/>Badge: On device · Gemini Nano"]:::output
    NanoPrefer -->|"No (Unavailable)"| CloudFallback["Cloud Fallback<br/>Firebase AI Logic (Gemini Cloud)"]:::firebase
    CloudFallback --> OutputCloud["Display Translation<br/>Badge: Cloud · Gemini"]:::output

    NanoLocal -->|"Available"| OutputNano
    NanoLocal -->|"Unavailable on Device"| MLKitCheck{"Downloaded ML Kit<br/>Language Pack Ready?"}:::decision
    MLKitCheck -->|"Yes"| MLKitRun["Google ML Kit Translate<br/>100% On-Device Execution"]:::local
    MLKitRun --> OutputMLKit["Display Translation<br/>Badge: On device · Language pack"]:::output
    MLKitCheck -->|"No"| Phrasebook["Built-In Smart Phrasebook<br/>99 Phrases · 14 Base Languages"]:::local

    %% Camera Path
    InputMode -->|"Camera Photo"| CamCheck{"Online?"}:::decision
    CamCheck -->|"Yes"| CamGemini["CameraTranslation.kt<br/>Bitmap + EXIF -> gemini-3.5-flash-lite<br/>Structured JSON Output"]:::firebase
    CamGemini --> OutputCam["Show Original + Translated Menu / Sign"]:::output
    CamCheck -->|"No"| CamNote["Prompt Offline Text / Phrasebook"]:::ui
```

---

## 📱 Runtime Integration in Code

Every core screen invokes Firebase AI Logic and hybrid fallback pipelines directly at runtime:

| Layer | File | Runtime Responsibility |
| :--- | :--- | :--- |
| **Native SDK Dependencies** | [`apps/mobile/modules/bubble-live/android/build.gradle`](apps/mobile/modules/bubble-live/android/build.gradle) | Imports `firebase-bom:35.2.0`, `firebase-ai`, `firebase-ai-ondevice:16.0.0-beta08`, `firebase-appcheck`, `mlkit:translate:17.0.3`, and `vosk-android:0.3.75`. |
| **Native Bridge & Streaming** | [`BubbleLiveModule.kt`](apps/mobile/modules/bubble-live/android/src/main/java/app/bubble/live/BubbleLiveModule.kt) | Initializes `FirebaseAppCheck` and `FirebaseAI.getInstance(app)`, streams voice translations, exposes `hybridStatus`, `hybridTranslate`, `translateCameraPhoto`, and `setupLanguage`. |
| **Hybrid Inference Engine** | [`HybridTranslator.kt`](apps/mobile/modules/bubble-live/android/src/main/java/app/bubble/live/HybridTranslator.kt) | Executes `InferenceMode.PREFER_ON_DEVICE` & `ONLY_ON_DEVICE`, reads `result.inferenceSource`, manages Gemini Nano preview downloads, and executes ML Kit offline fallback. |
| **Multimodal Camera Engine** | [`CameraTranslation.kt`](apps/mobile/modules/bubble-live/android/src/main/java/app/bubble/live/CameraTranslation.kt) | Extracts and translates text from camera photos via `gemini-3.5-flash-lite` JSON mode. |
| **Offline Speech Engine** | [`OfflineSpeech.kt`](apps/mobile/modules/bubble-live/android/src/main/java/app/bubble/live/OfflineSpeech.kt) | Runs Vosk 16kHz PCM offline speech recognition (`en-US`, `en-IN`, `ja-JP`, `hi-IN`). |
| **Hybrid UI Console** | [`apps/mobile/HybridTranslate.js`](apps/mobile/HybridTranslate.js) | Displays real-time Gemini Nano & language pack readiness, **Offline only** switch, offline dictation, and SDK inference badge. |
| **Live Conversation Hook** | [`apps/mobile/useLiveInterpreter.js`](apps/mobile/useLiveInterpreter.js) | Coordinates two-way hold-to-talk turns, 64-turn LRU cache, progressive TTS playback, and automatic 30s fallback to `hybridTranslate(..., true)` on connection loss. |
| **Camera UI** | [`apps/mobile/CameraTranslate.js`](apps/mobile/CameraTranslate.js) | Launches camera capture, shows target language selector (`79` locales), and renders translated signs/menus. |
| **Travel Phrasebook & Settings** | [`PhrasebookScreen.js`](apps/mobile/PhrasebookScreen.js), [`ProfileScreen.js`](apps/mobile/ProfileScreen.js) | Provides `99` offline phrases (`6` categories × `14` base + `11` downloadable packs), `196` countries, `79` native-script locales, and AI mode controls (`Automatic`, `Online Only`, `Offline Only`). |

---

## 🎯 3-Tier Fallback Matrix

| Device & Network Condition | Execution Tier | Reported UI Label | User Experience |
| :--- | :--- | :--- | :--- |
| **AICore / Gemini Nano Device** *(Online or Offline)* | **Tier 1:** Firebase AI Logic `PREFER_ON_DEVICE` / `ONLY_ON_DEVICE` | `On device · Gemini Nano` | Zero cloud latency; works online and in Airplane Mode. |
| **Standard Android Device** *(Online)* | **Tier 2:** Firebase AI Logic Cloud Fallback (`gemini-3.5-flash-lite`) | `Cloud · Gemini` | Streaming voice & multimodal camera translation across `79` locales. |
| **Standard Android Device** *(Offline / Signal Lost)* | **Tier 3A:** Google ML Kit `TranslateRemoteModel` + Vosk ASR | `On device · Language pack` | Seamless mid-conversation fallback + offline speech dictation. |
| **Zero Setup / Emergency Backup** *(Offline)* | **Tier 3B:** Bundled Smart Phrasebook (`phrasebookData.js`) | `Built-in` / `Offline Pack` | Instant access to `99` essential travel & emergency phrases. |

---

## 🔒 Privacy & On-Device Storage

- **No Remote Conversation Database:** Active conversation transcripts and the 64-turn cache stay strictly in device memory inside [`useLiveInterpreter.js`](apps/mobile/useLiveInterpreter.js).
- **Protected Gateway:** All Firebase AI Logic calls are gated by **Firebase App Check**, with zero Gemini API keys stored inside the JavaScript bundle.
- **Local User Control:** Profile preferences, AI Processing mode (`Automatic`, `Online Only`, `Offline Only`), and downloaded offline packs reside privately on-device in `AsyncStorage` and Android `noBackupFilesDir`, with one-tap cache clearing in **Profile → Settings → Privacy & Data**.

---

## 📈 Impact & Architecture Metrics

Bubble is built to make cross-language communication accessible anywhere in the world — without requiring expensive hardware, backend infrastructure, or constant cellular connectivity:

### 🌍 Real-World Travel Impact
- **Zero-Friction Human Connection:** Replaces the slow, awkward copy-paste / pass-the-phone loop with single-screen, dual push-to-talk spheres tailored for face-to-face exchanges in shops, transit hubs, hotels, and clinics.
- **Resilient During Connectivity Blackouts:** Subways, rural trains, basements, and international roaming zones no longer end a conversation — Bubble preserves prior context and automatically switches to on-device models.
- **Accessible Across Device Tiers:** Designed with `PREFER_ON_DEVICE` for flagship Gemini Nano (AICore) devices **and** native ML Kit + Vosk ASR fallback so travelers on everyday mid-range Android phones still get 100% offline capability.
- **Safe & Accurate Critical Details:** Explicit prompt engineering and structured camera JSON mode preserve **prices, numbers, proper names, negation, and politeness** during commercial and emergency conversations.

### ⚙️ Technical & Engineering Metrics (Codebase Verified)

| Metric / Capability | Measured Implementation Value | Source Reference |
| :--- | :--- | :--- |
| **Speech & Translation Locales** | **79 BCP-47 locales** with native scripts & country flags | [`liveLanguages.js`](apps/mobile/liveLanguages.js) |
| **Traveler Country Directory** | **196 searchable countries** | [`countriesData.js`](apps/mobile/countriesData.js) |
| **Built-In Offline Phrasebook** | **99 phrases** × **6 categories** × **14 built-in languages** (+ **11 downloadable packs**) | [`phrasebookData.js`](apps/mobile/phrasebookData.js), [`phrasebookPacks.js`](apps/mobile/phrasebookPacks.js) |
| **Offline Translation & ASR** | **59+ ML Kit language models** + **4 Vosk 16kHz PCM models** (`en-US`, `en-IN`, `ja-JP`, `hi-IN`) | [`HybridTranslator.kt`](apps/mobile/modules/bubble-live/android/src/main/java/app/bubble/live/HybridTranslator.kt), [`OfflineSpeech.kt`](apps/mobile/modules/bubble-live/android/src/main/java/app/bubble/live/OfflineSpeech.kt) |
| **Streaming & Fallback Watchdog** | **25s** Gemini streaming timeout, **30s** automatic local fallback watchdog, **64-turn** LRU cache | [`BubbleLiveModule.kt`](apps/mobile/modules/bubble-live/android/src/main/java/app/bubble/live/BubbleLiveModule.kt), [`useLiveInterpreter.js`](apps/mobile/useLiveInterpreter.js) |
| **Low-Latency Voice Tuning** | `ThinkingLevel.MINIMAL` + **90ms** RMS audio meter sampling + sentence-boundary progressive TTS | [`BubbleLiveModule.kt`](apps/mobile/modules/bubble-live/android/src/main/java/app/bubble/live/BubbleLiveModule.kt), [`useLiveInterpreter.js`](apps/mobile/useLiveInterpreter.js) |
| **Camera Payload Optimization** | Automatic EXIF orientation + downsampling up to **2560px** max edge | [`CameraTranslation.kt`](apps/mobile/modules/bubble-live/android/src/main/java/app/bubble/live/CameraTranslation.kt) |
| **Backend Server Footprint** | **0 custom servers** & **0 API keys in JS** (100% Firebase AI Logic + App Check) | [`build.gradle`](apps/mobile/modules/bubble-live/android/build.gradle) |

---

## 📊 Cloud-Only Translators vs. Bubble Hybrid

| Experience Dimension | Traditional Cloud-Only Translators | Bubble (Hybrid AI) |
| :--- | :--- | :--- |
| **Turn-Taking Flow** | Tap language dropdown, speak, play, pass phone, repeat. | Single-screen dual push-to-talk spheres pre-bound to each speaker. |
| **Signal Loss Mid-Conversation** | Fails with network error and interrupts the exchange. | 30s watchdog & `isOffline()` keep the conversation alive locally. |
| **AI Execution Transparency** | Black-box cloud calls with no local status visibility. | Live Gemini Nano / Language Pack readiness + exact `inferenceSource` badge. |
| **Menus & Street Signs** | Often loses price formatting or breaks offline. | Structured JSON camera translation preserving names, prices, and line breaks. |
| **Zero-Network Backup** | Unusable without downloaded packs or active data. | Triple fallback: Gemini Nano ➔ ML Kit + Vosk ➔ 99-phrase built-in Phrasebook. |

---

## 🧪 Judge Testing Walkthrough

Follow these **4 simple phases in order** to experience every online, hybrid, and offline capability on your Android device or emulator (Android 8.0+ / API 26+).

> **Judge Access Code:** Supplied privately inside our **Devpost Testing Instructions** (kept out of this public repository for Firebase App Check security).

### Phase 1 — Install & First-Launch Unlock *(Online)*
1. Download **`Bubble-v1.0.0.apk`** from the [Google Drive link](https://drive.google.com/file/d/1PKpBgYUOSZgQ_JNczeU2qZQQClGkTI-5/view?usp=sharing) and install it on your Android phone or emulator.
2. Keep Wi-Fi or mobile data **ON** and open **Bubble**.
3. On the **"Bubble judge access"** screen, paste the **Judge Access Code** from Devpost and tap **Open Bubble**.
   - *Bubble verifies the token once with Firebase App Check and permanently unlocks the app.*
4. Complete or skip the quick onboarding cards to reach the Home hub.

### Phase 2 — Test Cloud & Hybrid AI Features *(While Online)*
1. **Two-Way Live Voice Conversation:**
   - Tap the **3D Microphone Sphere** in the center of the Home screen to enter **Conversation**.
   - Verify the top pill reads **`Online`**.
   - Hold the first speaker button (e.g., `English`), say *"How much does this cost?"*, and release.
   - Watch live partial captions stream into a **Cloud Gemini** (`gemini-3.5-flash-lite`) translation and play automatically via speech synthesis.
   - Hold the partner speaker button (e.g., `Japanese`) and speak a reply to test effortless back-and-forth turns.
2. **Hybrid Text Translation (`PREFER_ON_DEVICE` vs. Cloud Fallback):**
   - Return Home and tap **Type** to open the Hybrid Translate sheet.
   - Observe the live capability status at the bottom: `Gemini Nano · <status> | Language pack · <status>`.
   - Type any sentence and tap **Translate**:
     - On **AICore / Gemini Nano** devices, it runs on-device and displays **`On device · Gemini Nano`**.
     - On **standard Android** devices, Firebase AI Logic automatically routes via cloud fallback and displays **`Cloud · Gemini`**.
3. **Multimodal Camera Sign & Menu Translation:**
   - Return Home and tap **Camera**.
   - Choose a target language, tap **Take photo**, and snap any printed sign, product label, or menu.
   - Bubble extracts the readable text and displays both **Original text** and the **Translation** while keeping prices and line breaks intact.

### Phase 3 — Download Offline Language Packs *(Important: Do This While Still Online!)*
Before disconnecting from the internet, download the language pair(s) you want to test offline:
- **Option A — Inside `Type` (for Hybrid Text & Vosk Speech):**
  1. Tap **Type** on the Home screen and select your language pair (use **Swap** or change languages in Profile/Settings).
  2. If **`Prepare Gemini Nano`** is available on your device, tap it while connected and wait for **`ready`**.
  3. Tap **`Download offline pair`** (downloads the bidirectional Google ML Kit on-device pack) and tap **`Download <Language> speech`** (downloads the Vosk 16kHz offline microphone model).
- **Option B — Inside `Profile → Settings → Offline Languages` (for Phrasebook & Model Manager):**
  1. Go to **Profile** (bottom-right tab) → **Settings (gear icon)** → **Offline Languages**.
  2. Tap **Download Pack** next to any additional language you want saved permanently to device storage.

### Phase 4 — Test 100% Offline Mode *(Turn On Airplane Mode)*
1. Enable **Airplane Mode** on your phone (both Wi-Fi and mobile data **OFF**).
2. Confirm Bubble's top connectivity badge automatically switches to **`Offline`**.
3. **Test Offline Dictation & On-Device Translation:**
   - Open **Type**, toggle **Offline only** ON (or keep it in Airplane Mode), tap **Dictate offline** (powered by **Vosk**), speak a sentence, and tap **Translate**.
   - Verify the translation succeeds with **zero internet** and reports **`On device · Gemini Nano`** or **`On device · Language pack`**.
4. **Test Offline Travel Phrasebook:**
   - Open the **Phrases** tab and browse all **6 categories** (`Basics`, `Travel`, `Food`, `Shopping`, `Stay`, `Emergency`) with **99 essential phrases** and one-tap audio playback across the **14 built-in languages** and your downloaded packs.

---

## 📄 Open Source License

Bubble is licensed under the permissive **[MIT License](LICENSE)** and meets all **#BuildHybridAI 2026** open-source repository requirements.

---

## 📂 Project Structure

```text
Bubble/
├── apps/mobile/
│   ├── modules/bubble-live/                   # Custom Expo Kotlin Native Module
│   │   └── android/
│   │       ├── build.gradle                   # Firebase AI Logic, On-Device, ML Kit, Vosk, App Check
│   │       └── src/
│   │           ├── main/java/app/bubble/live/
│   │           │   ├── BubbleLiveModule.kt    # Expo bridge, streaming voice & App Check init
│   │           │   ├── HybridTranslator.kt    # Gemini Nano (PREFER_ON_DEVICE) + Cloud + ML Kit
│   │           │   ├── CameraTranslation.kt   # Multimodal camera OCR + JSON translation
│   │           │   └── OfflineSpeech.kt       # Vosk 16kHz PCM AudioRecord offline dictation
│   │           ├── debug/.../AppCheckProvider.kt
│   │           ├── release/.../AppCheckProvider.kt
│   │           └── judge/.../AppCheckProvider.kt
│   │
│   ├── assets/                                # WebP scenes, 3D spheres, launch icons & demo GIF
│   ├── App.js                                 # Root navigation, onboarding & first-launch gate
│   ├── TranslatorHome.js                      # Main hub (Mic orb, Type, Camera, Phrases)
│   ├── ConversationScreen.js                  # Two-way split conversation screen & TTS
│   ├── HybridTranslate.js                     # Hybrid AI text + Gemini Nano + offline Vosk UI
│   ├── CameraTranslate.js                     # Camera photo menu & sign translation UI
│   ├── PhrasebookScreen.js                    # 6-category offline phrasebook with search & TTS
│   ├── ProfileScreen.js                       # Settings, AI Processing mode & Offline Pack Manager
│   ├── ProfileSetup.js                        # Traveler onboarding setup
│   ├── TranslationDownloads.js                # Unified ML Kit & Vosk model download screen
│   ├── useLiveInterpreter.js                  # Streaming voice hook & 30s fallback watchdog
│   ├── useOfflinePreference.js                # Persisted AI mode hook
│   ├── ModeBadge.js                           # Live Online / Offline connectivity pill
│   ├── Waveform.js                            # Harmonic audio waveform visualizer
│   ├── liveLanguages.js                       # 79 BCP-47 locales with native scripts & flags
│   ├── countriesData.js                       # 196 countries directory
│   ├── phrasebookData.js                      # 99 travel phrases across 14 built-in languages
│   ├── phrasebookPacks.js                     # 11 downloadable offline phrasebook packs
│   ├── phrasebookStorage.js                   # AsyncStorage offline pack manager
│   ├── CLOUD_VOICE.md                         # Detailed Firebase setup & Android test checklist
│   ├── app.config.js                          # Dynamic Expo Android permissions & Firebase plugin
│   └── package.json                           # Expo 58, React 19.3, React Native 0.88.1
│
├── BUBBLE_PROJECT_GUIDE.md                    # Product & design specification
├── LICENSE                                    # MIT Open Source License
├── package.json                               # Monorepo root manifest
└── README.md                                  # Project documentation
```

---

## 🚀 Local Setup & Reproducibility

Follow this step-by-step guide to set up Firebase, compile the native Android project, and run Bubble locally from source.

### 1. System Prerequisites

| Requirement | Recommended Version / Configuration |
| :--- | :--- |
| **Node.js & npm** | Node.js `v18+` and npm `v9+` |
| **Java Toolchain (JDK)** | **JDK 17 or JDK 21** (Android Studio's bundled JBR works out of the box) |
| **Android Studio & SDK** | Android SDK Platform **API 36 / 37**, Build Tools `37.0.0`, NDK `27.1.12297006`, CMake `3.22.1` |
| **Test Device** | Physical Android 8.0+ phone (USB Debugging enabled) **or** Android Emulator with virtual microphone enabled |
| **Firebase Project** | Active Firebase project with **Firebase AI Logic** and **Firebase App Check** enabled |

---

### 2. Clone & Install Workspace Dependencies
```bash
git clone https://github.com/Nexorax-nk/Bubble.git
cd Bubble
npm ci
```
> **Note:** Bubble uses npm workspaces (`apps/mobile`). Always run `npm ci` from the repository root so shared React Native (`0.88.1`) and Expo (`~58.0.26`) packages align with `package-lock.json`.

---

### 3. Configure Firebase AI Logic & App Check
1. Open the [Firebase Console](https://console.firebase.google.com/), create or select your project.
2. Go to **Build → Firebase AI Logic → Get started**, select **Gemini Developer API**, and finish enabling the Google Generative Language APIs.
3. Go to **Project Settings → General → Your apps → Add app → Android**:
   - **Android package name:** `app.bubble.interpreter` *(must match `apps/mobile/app.json` exactly)*
   - Download **`google-services.json`** and place it at:
     ```text
     apps/mobile/google-services.json
     ```
     *(This file is listed in `.gitignore` and picked up dynamically by `apps/mobile/app.config.js`.)*
4. Enable **Firebase App Check**:
   - Open **Build → App Check → Apps**, select `app.bubble.interpreter`.
   - Click **⋮ → Manage debug tokens** and register a debug token UUID for your local debug / testing builds.

---

### 4. Generate Native Project & Run on Android
From the `apps/mobile` directory, run Expo Prebuild to link the `BubbleLive` Kotlin module and launch the Android build:

```powershell
cd apps/mobile
npx.cmd expo prebuild --platform android --no-install
```

Ensure `JAVA_HOME` points to JDK 17/21 (for example, Android Studio's JBR on Windows), then build and launch on your connected device/emulator:

```powershell
# PowerShell (Windows)
$env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"
npm.cmd run android
```

```bash
# macOS / Linux
npm run android
```

#### Registering Your Local Debug Token (First Debug Launch)
1. Launch Bubble on your Android device/emulator and tap the mic button once.
2. Open **Android Studio → Logcat** and filter by `DebugAppCheckProvider`.
3. Copy the printed debug secret UUID and add it under **Firebase Console → App Check → `app.bubble.interpreter` → Manage debug tokens**.

---

### 5. Building a Standalone Release APK (Windows & macOS/Linux)
If you want to compile an installable standalone release APK with the bundled JS assets:

**On Windows (avoiding CMake 260-char path errors):**
```powershell
subst X: C:\path\to\Bubble
$env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"
cd X:\apps\mobile\android
.\gradlew.bat assembleRelease -PbubbleJudge=true
```
> *Tip: Omit `-PbubbleJudge=true` if building for Google Play Store distribution with Play Integrity configured.*

**On macOS / Linux:**
```bash
cd apps/mobile/android
./gradlew assembleRelease -PbubbleJudge=true
```
Output APK path: `apps/mobile/android/app/build/outputs/apk/release/app-release.apk`.

---

### 6. UI-Only Browser Preview (Without Native AI Modules)
To inspect the React Native screens, typography, and layout in a desktop browser without compiling Android Kotlin code:
```bash
npm run preview
```
> *Note: Native features (`Firebase AI Logic`, `Vosk`, `ML Kit`, and `Camera`) require the Android native build.*

---

### 7. Common Troubleshooting

| Issue | Root Cause | Quick Fix |
| :--- | :--- | :--- |
| **`Gradle requires JVM 17 or later`** | System `JAVA_HOME` points to JDK 8/11 | Set `$env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"` before running Gradle or `npm run android`. |
| **`ninja: error: mkdir ... No such file or directory`** | Windows CMake object path exceeds 220/260 characters | Mount the repo to a short virtual drive (`subst X: C:\path\to\Bubble`) and build from `X:\apps\mobile\android`. |
| **Cloud translations fail with App Check error** | Unregistered debug token or missing `google-services.json` | Confirm `apps/mobile/google-services.json` exists and the UUID is saved in Firebase Console → App Check → Manage debug tokens. |
| **Offline translation reports unavailable** | Language pack not downloaded before disconnecting | Reconnect once, download the pair in **Type → Download offline pair** or **Settings → Offline Languages**, then re-test offline. |

---

<div align="center">
  <b>Built with ❤️ by Naveen Kumar for #BuildHybridAI 2026.</b><br/>
  <i>Speak your language. Connect with anyone — online or offline.</i>
</div>
