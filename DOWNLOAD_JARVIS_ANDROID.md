# 🎙️ JARVIS - Istruzioni Download Android

## ⚠️ IMPORTANTE: Perché JARVIS Non Parla nella Preview Web?

**La preview web (browser) non supporta la sintesi vocale!**

JARVIS nella preview web mostra solo le risposte testuali perché:
- ✅ Le API vocali native di Expo funzionano SOLO su dispositivi Android/iOS
- ❌ Il browser web NON ha accesso a expo-speech e expo-speech-recognition
- ✅ Per sentire JARVIS PARLARE, devi usare l'app su un telefono Android reale

---

## 📱 METODO 1: EXPO GO (Veloce - 2 minuti) 🚀

### Passo 1: Installa Expo Go
1. Apri **Google Play Store** sul tuo Android
2. Cerca **"Expo Go"**
3. Installa l'app (è gratuita)

### Passo 2: Scansiona il QR Code
Hai 2 opzioni:

**Opzione A: Scansiona QR Code**
- Apri Expo Go
- Tocca "Scan QR Code"
- Scansiona il QR code generato da Expo (vedi sotto per generarlo)

**Opzione B: Inserisci URL Manualmente**
- Apri Expo Go
- Tocca "Enter URL manually"
- Incolla questo URL:
  ```
  exp://voice-butler-27.preview.emergentagent.com
  ```

### Passo 3: Testa JARVIS!
- L'app si caricherà (potrebbero volerci 10-30 secondi)
- Concedi i permessi per il microfono quando richiesto
- Tocca il pulsante centrale del microfono
- Di' **"JARVIS, ciao!"**
- 🎉 JARVIS ti risponderà CON LA VOCE!

---

## 🏗️ METODO 2: APK STANDALONE (Per Distribuzione)

### Perché APK Standalone?
- Non richiede Expo Go
- Funziona offline (tranne per l'AI)
- Può essere distribuito su Play Store
- Più professionale

### Come Creare APK:

#### Con EAS Build (Cloud - Raccomandato)
```bash
# 1. Installa EAS CLI globalmente
npm install -g eas-cli

# 2. Login a Expo (crea account gratuito su expo.dev)
eas login

# 3. Vai nella cartella frontend
cd /app/frontend

# 4. Configura EAS
eas build:configure

# 5. Avvia build APK
eas build --platform android --profile preview

# 6. Aspetta ~15-20 minuti
# 7. Scarica l'APK dal link fornito via email/dashboard
```

#### Build Locale (Richiede Android Studio + JDK)
```bash
cd /app/frontend

# Genera file nativi Android
npx expo prebuild --platform android

# Build con Gradle
cd android
./gradlew assembleRelease

# APK in: android/app/build/outputs/apk/release/app-release.apk
```

---

## 🎯 COME GENERARE IL QR CODE

Per ottenere il QR code per Expo Go:

1. **Apri il terminale** nella cartella frontend:
   ```bash
   cd /app/frontend
   npx expo start --tunnel
   ```

2. **Cerca nel terminale** il QR code ASCII o l'URL che inizia con `exp://`

3. **Scansiona con Expo Go** sul tuo telefono Android

**OPPURE** usa direttamente questo URL in Expo Go:
```
exp://voice-butler-27.preview.emergentagent.com
```

---

## ✅ COSA FUNZIONA DOVE?

### 🌐 Preview Web (Browser)
- ✅ Interfaccia UI futuristica
- ✅ Chat testuale con JARVIS
- ✅ AI conversazionale (GPT-5.1)
- ✅ Memoria contestuale
- ❌ **SINTESI VOCALE (non parla)**
- ❌ **RICONOSCIMENTO VOCALE (non ascolta)**

### 📱 Android Nativo (Expo Go / APK)
- ✅ Interfaccia UI futuristica
- ✅ Chat testuale con JARVIS
- ✅ AI conversazionale (GPT-5.1)
- ✅ Memoria contestuale
- ✅ **SINTESI VOCALE (parla in italiano!)**
- ✅ **RICONOSCIMENTO VOCALE (ascolta!)**
- ✅ **WAKE WORD "JARVIS"**

---

## 🎤 COME USARE JARVIS SU ANDROID

### 1️⃣ Prima Apertura
- Concedi permesso MICROFONO quando richiesto
- Attendi che l'interfaccia si carichi
- Vedrai il cerchio blu pulsante centrale

### 2️⃣ Modalità Wake Word (Automatica)
1. Assicurati che **"Wake Word ON"** sia attivo (in basso a sinistra)
2. Tocca il pulsante centrale per iniziare l'ascolto
3. Di' **"JARVIS"** seguito dal comando
4. Esempio: **"JARVIS, che ore sono?"**

### 3️⃣ Modalità Manuale
1. Tocca il grande **pulsante centrale (microfono)**
2. Aspetta "In ascolto..."
3. Parla normalmente in italiano
4. JARVIS elabora e risponde con la voce

### 4️⃣ Comandi Esempio
```
"JARVIS, ciao come stai?"
"JARVIS, raccontami una barzelletta"
"JARVIS, aiutami a programmare in Python"
"JARVIS, che tempo fa?"
"JARVIS, ricordami di chiamare Marco"
```

---

## 🔧 RISOLUZIONE PROBLEMI

### ❌ JARVIS non parla?
**Soluzione:**
- ✅ Sei su dispositivo Android REALE (non browser web)
- ✅ Hai installato l'app via Expo Go o APK
- ✅ Permessi microfono concessi
- ✅ Volume telefono alzato
- ✅ Pulsante "Mute" NON premuto

### ❌ JARVIS non ascolta?
**Soluzione:**
- ✅ Permessi microfono concessi nell'app
- ✅ "Wake Word ON" se vuoi usare "JARVIS"
- ✅ Tocca manualmente il pulsante centrale
- ✅ Microfono del telefono funzionante

### ❌ Errore connessione?
**Soluzione:**
- ✅ Connessione internet attiva
- ✅ Backend online: https://voice-butler-27.preview.emergentagent.com/api/
- ✅ Riavvia l'app

### ❌ App non si carica su Expo Go?
**Soluzione:**
- ✅ Verifica che Expo Dev Server sia attivo
- ✅ Usa URL corretto: `exp://voice-butler-27.preview.emergentagent.com`
- ✅ Telefono e server sulla stessa rete (o usa tunnel)

---

## 📊 URL IMPORTANTI

**Backend API:**
```
https://voice-butler-27.preview.emergentagent.com/api/
```

**Expo Go URL:**
```
exp://voice-butler-27.preview.emergentagent.com
```

**Web Preview (solo UI, no voce):**
```
https://voice-butler-27.preview.emergentagent.com
```

---

## 🚀 PROSSIMI PASSI

Dopo aver testato JARVIS su Android, puoi richiedere:

### Fase 2: Controllo Telefono
- Aprire/chiudere app
- Gestire chiamate
- Impostare sveglie e promemoria
- Controllare WiFi, Bluetooth, volume

### Fase 3: Comunicazioni
- Inviare messaggi WhatsApp
- Inviare SMS e email
- Leggere messaggi ad alta voce

### Fase 4: Intelligenza Proattiva
- Suggerimenti basati su abitudini
- Automazioni ("quando esco di casa...")
- Notifiche intelligenti

---

## 💡 TIPS

1. **Usa Cuffie Bluetooth** per miglior esperienza audio
2. **Connessione WiFi stabile** per risposte veloci
3. **Parla chiaramente** per miglior riconoscimento
4. **Ambiente silenzioso** per wake word accuracy

---

## 📞 SUPPORTO

Se hai problemi:
1. Verifica che l'app sia su dispositivo Android reale
2. Riavvia l'app
3. Controlla permessi microfono nelle impostazioni Android
4. Verifica connessione internet

---

**Sviluppato con ❤️**
- Frontend: React Native + Expo
- Backend: FastAPI + MongoDB
- AI: OpenAI GPT-5.1
- Voice: Expo Speech Recognition & Speech

**"Sir, I'm fully operational and ready to assist."** - JARVIS 🎙️
