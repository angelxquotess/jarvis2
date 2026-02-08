# 📱 Come Creare l'APK di JARVIS

## 🎯 Metodo Consigliato: EAS Build (Expo Application Services)

EAS Build è il modo ufficiale e più semplice per creare APK professionali per Android.

### 📋 Prerequisiti

1. **Account Expo** (gratuito)
   - Vai su https://expo.dev
   - Crea un account gratuito

2. **EAS CLI installato**
   ```bash
   npm install -g eas-cli
   ```

---

## 🚀 Procedura Completa per Creare l'APK

### Step 1: Login a Expo

```bash
cd /app/frontend
eas login
```

Inserisci le credenziali del tuo account Expo.

### Step 2: Configura il Progetto

```bash
eas build:configure
```

Questo creerà il file `eas.json` se non esiste già.

### Step 3: Aggiorna eas.json

Assicurati che il file `/app/frontend/eas.json` abbia questa configurazione:

```json
{
  "cli": {
    "version": ">= 13.2.0"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal",
      "android": {
        "buildType": "apk"
      }
    },
    "production": {
      "android": {
        "buildType": "app-bundle"
      }
    }
  },
  "submit": {
    "production": {}
  }
}
```

### Step 4: Avvia il Build APK

Per un APK di test/preview (consigliato):

```bash
eas build --platform android --profile preview
```

Per un APK di produzione (per Play Store):

```bash
eas build --platform android --profile production
```

### Step 5: Attendi il Completamento

- Il build viene eseguito sui server di Expo (non sul tuo PC)
- Tempo stimato: **15-25 minuti**
- Puoi chiudere il terminale, il build continua sul cloud
- Riceverai una email quando è pronto

### Step 6: Scarica l'APK

Dopo il completamento:
1. Riceverai un link diretto per scaricare l'APK
2. Oppure vai su https://expo.dev/accounts/YOUR_USERNAME/projects/jarvis-ai/builds
3. Clicca sul build completato e scarica l'APK

### Step 7: Installa l'APK su Android

1. **Trasferisci l'APK sul telefono**
   - Via email, Google Drive, o cavo USB
   
2. **Abilita "Installazione da fonti sconosciute"**
   - Impostazioni → Sicurezza → Fonti sconosciute
   - Oppure concedi permesso quando richiesto

3. **Apri il file APK**
   - Tocca il file APK scaricato
   - Segui le istruzioni di installazione
   - Concedi i permessi richiesti

4. **Apri JARVIS**
   - Trova l'app JARVIS nel drawer
   - Concedi permessi microfono
   - Inizia a usare JARVIS!

---

## 🔧 Alternativa: Build Locale (Advanced)

### Requisiti
- Android Studio installato
- Java JDK 17+
- Android SDK e NDK

### Comandi

```bash
cd /app/frontend

# 1. Genera file nativi Android
npx expo prebuild --platform android

# 2. Build APK
cd android
./gradlew assembleRelease

# 3. L'APK sarà in:
# android/app/build/outputs/apk/release/app-release.apk
```

---

## 📦 Dimensioni APK Stimate

- **APK Preview**: ~40-60 MB
- **APK Production (ottimizzato)**: ~30-50 MB
- **App Bundle (Google Play)**: ~20-35 MB

---

## 🔑 Firma dell'APK (Per Produzione)

### Genera Keystore

```bash
cd /app/frontend/android/app

keytool -genkeypair -v -storetype PKCS12 \
  -keystore jarvis-release.keystore \
  -alias jarvis-key \
  -keyalg RSA -keysize 2048 -validity 10000
```

### Configura in eas.json

```json
{
  "build": {
    "production": {
      "android": {
        "buildType": "apk",
        "credentialsSource": "local"
      }
    }
  }
}
```

---

## ✅ Checklist Pre-Build

Prima di creare l'APK, verifica:

- [✅] File `.env` compilati con le tue chiavi API
- [✅] `app.json` ha i permessi corretti
- [✅] `package.json` ha tutte le dipendenze
- [✅] Backend è accessibile (URL in `.env`)
- [✅] MongoDB è connesso
- [✅] Testato su Expo Go

---

## 🎯 Comandi Rapidi

### Build APK Preview (più veloce)
```bash
cd /app/frontend
eas build --platform android --profile preview --non-interactive
```

### Build APK Production
```bash
cd /app/frontend
eas build --platform android --profile production
```

### Verifica Stato Build
```bash
eas build:list
```

### Cancella Build Cache (se errori)
```bash
eas build --platform android --profile preview --clear-cache
```

---

## 🐛 Troubleshooting

### Errore: "Credentials not configured"
```bash
eas credentials
```
Seleziona "Android" → "Generate new keystore"

### Errore: "Build failed"
Controlla i log:
```bash
eas build:view [BUILD_ID]
```

### Errore: "App not signed"
Assicurati di aver configurato le credenziali con `eas credentials`

---

## 📱 Testare l'APK

1. **Installa su dispositivo reale Android**
2. **Testa tutte le funzionalità**:
   - ✅ Riconoscimento vocale
   - ✅ Sintesi vocale
   - ✅ Wake word "JARVIS"
   - ✅ Selezione AI
   - ✅ Controllo telefono (chiamate, app, impostazioni)
   - ✅ Messaggistica (WhatsApp, Telegram, Instagram, SMS)
   - ✅ Funzionalità intelligenti

---

## 🚀 Pubblicare su Google Play Store

1. **Crea account Google Play Console** ($25 una tantum)
2. **Crea un nuovo App nel console**
3. **Usa EAS Submit**:
   ```bash
   eas submit --platform android
   ```
4. **Segui il processo di revisione Google**

---

## 📊 Monitoraggio Build

### Via Web
https://expo.dev/accounts/YOUR_USERNAME/projects/jarvis-ai/builds

### Via CLI
```bash
eas build:list --platform android
```

---

## 💡 Consigli

1. **Usa il profilo "preview" per test rapidi**
2. **Usa il profilo "production" solo per rilascio finale**
3. **Testa sempre l'APK su dispositivo reale prima di distribuire**
4. **Mantieni il keystore al sicuro** (backup!)
5. **Abilita ProGuard per ottimizzare dimensioni** (già attivo in production)

---

## 📝 Note Importanti

- **L'APK funziona solo su dispositivi Android reali**
- **Non funziona su emulatore AVD** (problemi con permessi microfono)
- **Richiede Android 5.0+ (API 21+)**
- **Richiede connessione internet** (per AI e backend)

---

## 🎉 Risultato Finale

Dopo aver seguito questa guida, avrai:
- ✅ Un APK installabile su qualsiasi Android
- ✅ App JARVIS completamente funzionante
- ✅ Tutte le funzionalità implementate
- ✅ Pronto per essere distribuito!

---

**Sviluppato con ❤️ usando Expo + React Native + FastAPI + MongoDB**

*"Sir, the APK is ready for deployment."* - JARVIS 🚀
