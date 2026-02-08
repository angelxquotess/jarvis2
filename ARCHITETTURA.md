# 🏗️ Architettura JARVIS v2.0

```
┌─────────────────────────────────────────────────────────────────┐
│                      📱 JARVIS AI ASSISTANT                      │
│                  "Just A Rather Very Intelligent System"         │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                       🎤 FRONTEND LAYER                          │
│                    (React Native + Expo)                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              /app/index.tsx (Main App)                   │  │
│  │  • Speech Recognition (STT) - Italiano                   │  │
│  │  • Text-to-Speech (TTS) - Italiano                       │  │
│  │  • Wake Word Detection "JARVIS"                          │  │
│  │  • Voice Command Parser                                  │  │
│  │  • UI Futuristica (Cyan #00d4ff)                        │  │
│  └──────────────────────────────────────────────────────────┘  │
│                              ▼                                   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │         components/AIProviderSelector.tsx                │  │
│  │  • Modal selezione AI                                    │  │
│  │  • Provider: OpenAI | Claude | Gemini                   │  │
│  │  • Models: 9+ modelli disponibili                       │  │
│  └──────────────────────────────────────────────────────────┘  │
│                              ▼                                   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │         controllers/PhoneController.ts                   │  │
│  │  • makeCall() - Chiamate                                 │  │
│  │  • sendSMS() / sendWhatsApp() / sendTelegram()          │  │
│  │  • sendInstagram() / sendEmail()                         │  │
│  │  • openApp() - 15+ app supportate                        │  │
│  │  • setBrightness() / openWiFiSettings()                  │  │
│  │  • openBluetoothSettings() / setAlarm()                  │  │
│  │  • openMaps() / createReminder()                         │  │
│  └──────────────────────────────────────────────────────────┘  │
│                              ▼                                   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              store/jarvisStore.ts (Zustand)              │  │
│  │  • State Management Globale                              │  │
│  │  • sessionId, messages, isListening                      │  │
│  │  • aiProvider, aiModel, wakeWordEnabled                  │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
                               ▼ HTTP/HTTPS
┌─────────────────────────────────────────────────────────────────┐
│                       🌐 API GATEWAY                             │
│                   (FastAPI + Uvicorn)                            │
│                   Port: 8001 (Internal)                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                    /api/ Endpoints                        │  │
│  │                                                           │  │
│  │  GET  /api/                       → Health Check         │  │
│  │  GET  /api/ai/providers           → Lista AI             │  │
│  │  POST /api/chat                   → Chat con AI          │  │
│  │  GET  /api/chat/history/{id}      → Cronologia           │  │
│  │  POST /api/memory                 → Crea memoria         │  │
│  │  GET  /api/memory/{id}            → Recupera memorie     │  │
│  │  POST /api/phone/action           → Azione telefono      │  │
│  │  POST /api/phone/sms              → Prepara SMS          │  │
│  │  POST /api/phone/email            → Invia Email          │  │
│  │  POST /api/translate              → Traduci testo        │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
            ▼                 ▼                   ▼
┌─────────────────┐  ┌──────────────────┐  ┌──────────────────┐
│  🧠 AI LAYER    │  │  💾 DATA LAYER   │  │  📧 SERVICES     │
├─────────────────┤  ├──────────────────┤  ├──────────────────┤
│                 │  │                  │  │                  │
│ emergent-       │  │    MongoDB       │  │  SMTP Server     │
│ integrations    │  │    Port: 27017   │  │  (Gmail)         │
│                 │  │                  │  │                  │
│ ┌─────────────┐ │  │  Collections:    │  │  Telegram Bot    │
│ │  OpenAI     │ │  │  • messages      │  │  API             │
│ │  GPT-5.2    │ │  │  • memories      │  │                  │
│ │  GPT-5.1    │ │  │  • phone_actions │  │                  │
│ │  GPT-4o     │ │  │                  │  │                  │
│ └─────────────┘ │  │  Features:       │  │                  │
│                 │  │  • Async driver  │  │                  │
│ ┌─────────────┐ │  │  • Motor 3.3.1   │  │                  │
│ │  Claude     │ │  │  • UUID keys     │  │                  │
│ │  Sonnet 4.5 │ │  │  • No ObjectID   │  │                  │
│ │  Opus 4.5   │ │  │                  │  │                  │
│ │  Haiku 4.5  │ │  └──────────────────┘  └──────────────────┘
│ └─────────────┘ │
│                 │
│ ┌─────────────┐ │
│ │  Gemini     │ │
│ │  3 Flash    │ │
│ │  3 Pro      │ │
│ └─────────────┘ │
│                 │
└─────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                    📱 ANDROID NATIVE LAYER                       │
│                   (via React Native Modules)                     │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                   Native Modules                          │  │
│  │                                                           │  │
│  │  • expo-speech              → TTS (Sintesi Vocale)       │  │
│  │  • expo-speech-recognition  → STT (Riconoscimento)       │  │
│  │  • expo-linking             → Deep Links                 │  │
│  │  • expo-intent-launcher     → Android Intents            │  │
│  │  • expo-sms                 → SMS Nativi                 │  │
│  │  • expo-brightness          → Luminosità                 │  │
│  │  • expo-network             → Stato Rete                 │  │
│  └──────────────────────────────────────────────────────────┘  │
│                              ▼                                   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              Android System Services                      │  │
│  │                                                           │  │
│  │  • TelephonyManager     → Chiamate                       │  │
│  │  • SmsManager           → SMS                            │  │
│  │  • AlarmManager         → Sveglie                        │  │
│  │  • ContentResolver      → Calendario/Contatti            │  │
│  │  • ConnectivityManager  → WiFi/Bluetooth                 │  │
│  │  • LocationManager      → GPS                            │  │
│  │  • AudioManager         → Volume                         │  │
│  │  • Settings.System      → Impostazioni Sistema          │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                    🔐 SECURITY & PERMISSIONS                     │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Android Permissions (app.json):                                │
│  ✓ RECORD_AUDIO             ✓ CALL_PHONE                        │
│  ✓ INTERNET                 ✓ SEND_SMS / READ_SMS               │
│  ✓ WAKE_LOCK                ✓ READ/WRITE_CALENDAR               │
│  ✓ MODIFY_AUDIO_SETTINGS    ✓ READ/WRITE_CONTACTS               │
│  ✓ BLUETOOTH / BLUETOOTH_ADMIN                                  │
│  ✓ ACCESS_WIFI_STATE / CHANGE_WIFI_STATE                        │
│  ✓ ACCESS_FINE_LOCATION / ACCESS_COARSE_LOCATION                │
│                                                                  │
│  API Keys (.env):                                               │
│  • EMERGENT_LLM_KEY (Universal)                                 │
│  • OPENAI_API_KEY / ANTHROPIC_API_KEY / GOOGLE_API_KEY          │
│  • SMTP_USER / SMTP_PASSWORD (Email)                            │
│  • TELEGRAM_BOT_TOKEN (Telegram)                                │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                       🎯 DATA FLOW EXAMPLE                       │
│                   "JARVIS, apri YouTube"                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  1. 🎤 User says: "JARVIS, apri YouTube"                        │
│      ▼                                                           │
│  2. expo-speech-recognition converts to text                    │
│      ▼                                                           │
│  3. index.tsx detects wake word "JARVIS"                        │
│      ▼                                                           │
│  4. handlePhoneCommands() recognizes "apri youtube"             │
│      ▼                                                           │
│  5. PhoneController.openApp('com.google.android.youtube')       │
│      ▼                                                           │
│  6. expo-intent-launcher sends Android Intent                   │
│      ▼                                                           │
│  7. Android opens YouTube app                                   │
│      ▼                                                           │
│  8. JARVIS responds: "Apertura YouTube..."                      │
│      ▼                                                           │
│  9. expo-speech speaks response in Italian                      │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                       🎯 DATA FLOW EXAMPLE 2                     │
│                "JARVIS, che tempo fa a Roma?"                    │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  1. 🎤 User says: "JARVIS, che tempo fa a Roma?"                │
│      ▼                                                           │
│  2. STT converts to text                                        │
│      ▼                                                           │
│  3. Not a phone command → sends to backend                      │
│      ▼                                                           │
│  4. POST /api/chat with ai_provider="openai", model="gpt-5.1"  │
│      ▼                                                           │
│  5. Backend fetches memories from MongoDB                       │
│      ▼                                                           │
│  6. emergentintegrations sends to OpenAI GPT-5.1                │
│      ▼                                                           │
│  7. GPT-5.1 responds in Italian about Rome weather              │
│      ▼                                                           │
│  8. Backend saves message to MongoDB                            │
│      ▼                                                           │
│  9. Response sent back to frontend                              │
│      ▼                                                           │
│  10. TTS speaks response                                        │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                      🚀 DEPLOYMENT OPTIONS                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Option 1: Expo Go (Development/Testing)                        │
│  ┌────────────────────────────────────────────────────┐        │
│  │  1. Install Expo Go from Play Store                │        │
│  │  2. Run: yarn start in /app/frontend               │        │
│  │  3. Scan QR code with Expo Go                      │        │
│  │  4. App loads instantly                            │        │
│  │  ✓ Fast iteration                                  │        │
│  │  ✓ Hot reload                                      │        │
│  │  ✓ No build needed                                 │        │
│  └────────────────────────────────────────────────────┘        │
│                                                                  │
│  Option 2: APK Build (Production)                              │
│  ┌────────────────────────────────────────────────────┐        │
│  │  1. Run: eas build --platform android --profile preview     │
│  │  2. Wait 15-25 minutes for cloud build            │        │
│  │  3. Download APK from expo.dev                     │        │
│  │  4. Install APK on Android device                  │        │
│  │  ✓ Standalone app                                  │        │
│  │  ✓ No Expo Go needed                               │        │
│  │  ✓ Distributable                                   │        │
│  └────────────────────────────────────────────────────┘        │
│                                                                  │
│  Option 3: Google Play Store                                   │
│  ┌────────────────────────────────────────────────────┐        │
│  │  1. Create Google Play Console account ($25)       │        │
│  │  2. Run: eas build --platform android --profile production  │
│  │  3. Run: eas submit --platform android             │        │
│  │  4. Wait for Google review (1-7 days)              │        │
│  │  ✓ Public distribution                             │        │
│  │  ✓ Automatic updates                               │        │
│  │  ✓ Professional                                    │        │
│  └────────────────────────────────────────────────────┘        │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                         📊 TECH STACK                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Frontend:                                                       │
│  • React Native 0.81.5                                          │
│  • Expo SDK 54.0.33                                             │
│  • TypeScript 5.9.3                                             │
│  • Zustand 5.0.11 (State)                                       │
│                                                                  │
│  Backend:                                                        │
│  • Python 3.11                                                  │
│  • FastAPI 0.110.1                                              │
│  • Motor 3.3.1 (MongoDB async)                                  │
│  • Emergent Integrations 0.1.0                                  │
│                                                                  │
│  Database:                                                       │
│  • MongoDB 4.5.0 (via pymongo)                                  │
│                                                                  │
│  AI Providers:                                                  │
│  • OpenAI API (GPT-5.2, 5.1, 4o)                               │
│  • Anthropic API (Claude Sonnet, Opus, Haiku 4.5)              │
│  • Google AI API (Gemini 3 Flash, Pro)                         │
│                                                                  │
│  Infrastructure:                                                 │
│  • Supervisor (Process Manager)                                 │
│  • Uvicorn (ASGI Server)                                        │
│  • Nginx (Reverse Proxy)                                        │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                       ✨ KEY FEATURES                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  🎤 Voice Interaction                                           │
│   • Wake word detection ("JARVIS")                              │
│   • Continuous speech recognition                               │
│   • Natural Italian TTS                                          │
│   • Manual & automatic activation                               │
│                                                                  │
│  🧠 Multi-AI Intelligence                                       │
│   • Dynamic provider selection                                  │
│   • 9+ models available                                         │
│   • Context-aware conversations                                 │
│   • Memory persistence                                          │
│                                                                  │
│  📱 Phone Control                                               │
│   • Make calls                                                  │
│   • Open 15+ apps                                               │
│   • Control brightness, WiFi, Bluetooth                         │
│   • Set alarms, create reminders                                │
│                                                                  │
│  💬 Multi-Platform Messaging                                    │
│   • WhatsApp, Telegram, Instagram                              │
│   • Native SMS                                                  │
│   • Email via SMTP                                              │
│   • Voice confirmation before send                              │
│                                                                  │
│  🌍 Smart Features                                              │
│   • Real-time translation                                       │
│   • Programming assistance                                      │
│   • Proactive suggestions                                       │
│   • Navigation integration                                      │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                     📈 PERFORMANCE METRICS                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Response Times:                                                │
│  • Voice recognition: ~1-2s                                     │
│  • AI response: ~2-4s (depends on model)                        │
│  • Voice synthesis: ~1-2s                                       │
│  • Total turn: ~5-8s                                            │
│                                                                  │
│  Resource Usage:                                                │
│  • RAM: 150-250 MB                                              │
│  • CPU: 10-20% (during listening)                               │
│  • Storage: 40-60 MB (APK)                                      │
│  • Battery: Moderate (optimizable)                              │
│                                                                  │
│  Network:                                                        │
│  • API call: ~1-5 KB up, ~1-10 KB down                         │
│  • No data for local commands                                   │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘

```

---

**🎯 Quick Reference**

| Component | Location | Purpose |
|-----------|----------|---------|
| Main App | `/app/frontend/app/index.tsx` | UI & Voice Control |
| AI Selector | `/app/frontend/components/AIProviderSelector.tsx` | Provider Selection |
| Phone Control | `/app/frontend/controllers/PhoneController.ts` | Native Actions |
| Backend API | `/app/backend/server.py` | REST API |
| State | `/app/frontend/store/jarvisStore.ts` | Global State |
| Config BE | `/app/backend/.env` | API Keys |
| Config FE | `/app/frontend/.env` | App Settings |

---

*"Sir, the architecture is optimized and ready for scale."* - JARVIS 🏗️
