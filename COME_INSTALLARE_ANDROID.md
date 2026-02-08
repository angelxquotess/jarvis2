# 📱 Come Installare JARVIS su Android

## ⚠️ IMPORTANTE: Sintesi Vocale e Preview Web

**La sintesi vocale (Text-to-Speech) NON funziona nella preview web!**

La preview web che vedi su browser mostra solo il testo delle risposte di JARVIS, ma **non parla**. Questo è normale perché:
- `expo-speech` funziona SOLO su dispositivi mobili nativi (Android/iOS)
- `expo-speech-recognition` funziona SOLO su dispositivi mobili nativi
- Il browser web non supporta queste API native

**Per sentire JARVIS parlare, devi testare l'app su un dispositivo Android reale!**

---

## 🚀 Metodo 1: Expo Go (VELOCE - Consigliato per Test)

### Passaggi:

1. **Scarica Expo Go sul tuo Android**
   - Vai su Google Play Store
   - Cerca "Expo Go"
   - Installa l'app

2. **Scansiona il QR Code**
   - Apri Expo Go
   - Tocca "Scan QR Code"
   - Scansiona questo QR code dall'interfaccia Expo:
   
   ```
   URL Tunnel: exp://voice-butler-27.preview.emergentagent.com
   ```

3. **Apri l'App**
   - L'app JARVIS si caricherà automaticamente
   - Concedi i permessi per il microfono quando richiesto
   - JARVIS parlerà e ascolterà!

### ✅ Vantaggi:
- Veloce (pronta in 2 minuti)
- Aggiornamenti in tempo reale durante lo sviluppo
- Perfetto per testare tutte le funzionalità vocali

### ❌ Svantaggi:
- Richiede connessione internet
- Richiede l'app Expo Go installata

---

## 🏗️ Metodo 2: Build APK Standalone (Per Produzione)

Per creare un APK standalone che funziona senza Expo Go:

### Opzione A: Build Cloud con EAS (Consigliato)

```bash
# Installa EAS CLI
npm install -g eas-cli

# Login a Expo (crea account gratuito su expo.dev)
eas login

# Configura il progetto
cd /app/frontend
eas build:configure

# Avvia build APK per Android
eas build --platform android --profile preview

# Dopo ~15-20 minuti, scarica l'APK dal link fornito
```

### Opzione B: Build Locale (Richiede Android Studio)

```bash
cd /app/frontend

# Genera i file nativi Android
npx expo prebuild --platform android

# Build con Gradle (richiede JDK e Android SDK)
cd android
./gradlew assembleRelease

# APK sarà in: android/app/build/outputs/apk/release/
```

---

## 🎯 Come Usare JARVIS su Android

### Prima di Iniziare:
1. **Concedi Permessi**: Quando apri l'app, concedi tutti i permessi richiesti (microfono, ecc.)
2. **Connessione Internet**: Necessaria per l'AI (GPT-5.1)

### Modalità di Utilizzo:

#### 1️⃣ Wake Word Mode (Automatico)
- Assicurati che "Wake Word ON" sia attivo (pulsante in basso a sinistra)
- Tieni il pulsante centrale premuto o tocca una volta
- Di' "JARVIS" seguito dal tuo comando
- Esempio: **"JARVIS, come stai?"**

#### 2️⃣ Modalità Manuale
- Tocca il grande pulsante centrale (microfono)
- Inizia a parlare quando vedi "In ascolto..."
- JARVIS elaborerà e risponderà con la voce

### Comandi di Esempio:
```
✅ "JARVIS, ciao come stai?"
✅ "JARVIS, che ore sono?"
✅ "JARVIS, aiutami a programmare"
✅ "JARVIS, raccontami una barzelletta"
✅ "JARVIS, ricordami di chiamare Marco domani"
```

---

## 🔧 Risoluzione Problemi

### JARVIS non parla?
- ✅ Stai usando un dispositivo Android reale (NON il browser web)
- ✅ Hai concesso i permessi per il microfono
- ✅ Il volume del telefono è alto
- ✅ Non hai premuto "Mute"

### JARVIS non ascolta?
- ✅ Permessi microfono concessi
- ✅ "Wake Word" è ON se vuoi usare "JARVIS"
- ✅ Tocca il pulsante centrale per attivazione manuale

### Errore di connessione?
- ✅ Verifica connessione internet
- ✅ L'app ha permesso INTERNET
- ✅ Il backend è online: https://voice-butler-27.preview.emergentagent.com/api/

---

## 📊 QR Code per Expo Go

Se usi Expo Go, scansiona questo QR:

**Tunnel URL**: `exp://voice-butler-27.preview.emergentagent.com`

Oppure copia e incolla questo URL in Expo Go:
```
exp://voice-butler-27.preview.emergentagent.com
```

---

## 🎓 Note Tecniche

### Perché la Preview Web Non Parla?

La preview web usa l'API Web Speech, ma:
1. **expo-speech** è una libreria React Native nativa
2. Richiede API native Android/iOS (non disponibili nel browser)
3. Il browser ha la sua Web Speech API, ma non è compatibile con Expo

### Cosa Funziona su Web?
- ✅ Interfaccia UI
- ✅ Chat testuale con JARVIS
- ✅ Conversazione con AI
- ✅ Memoria e contesto
- ❌ Sintesi vocale (TTS)
- ❌ Riconoscimento vocale (STT)

### Cosa Funziona su Android Nativo?
- ✅ TUTTO! (UI, Chat, Voice, AI, Memoria)

---

## 🚀 Prossimi Passi

Dopo aver testato JARVIS su Android:

1. **Conferma che tutto funzioni**
2. **Fammi sapere se vuoi aggiungere:**
   - Controllo telefono (app, chiamate, impostazioni)
   - Invio messaggi WhatsApp/Telegram
   - Automazioni intelligenti
   - Notifiche proattive

---

**Sviluppato con ❤️ usando Expo + React Native + OpenAI GPT-5.1**

"Sir, I'm ready when you are." - JARVIS 🎙️
