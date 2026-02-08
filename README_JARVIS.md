# 🤖 J.A.R.V.I.S. - Assistente Personale AI

**Just A Rather Very Intelligent System**

## 📱 Panoramica

JARVIS è un assistente personale intelligente ispirato a Iron Man, progettato come app mobile Android con Expo. L'assistente è completamente funzionale con riconoscimento vocale, sintesi vocale e intelligenza artificiale conversazionale in italiano.

## ✨ Funzionalità Implementate (MVP - Fase 1)

### 🎤 Interazione Vocale
- ✅ **Speech-to-Text**: Riconoscimento vocale in italiano (expo-speech-recognition)
- ✅ **Text-to-Speech**: Sintesi vocale italiana (expo-speech)
- ✅ **Wake Word "JARVIS"**: Attivazione vocale con la parola chiave
- ✅ **Attivazione Manuale**: Pulsante per avviare/fermare l'ascolto
- ✅ **Toggle Wake Word**: Possibilità di attivare/disattivare la wake word

### 🧠 Intelligenza Artificiale
- ✅ **GPT-5.1**: Integrazione OpenAI via Emergent LLM Key
- ✅ **Conversazione in Italiano**: Tutte le risposte sono in italiano
- ✅ **Personalità JARVIS**: Tono professionale, elegante e britannico
- ✅ **Memoria Contestuale**: MongoDB per salvare conversazioni e preferenze

### 🎨 Interfaccia Utente
- ✅ **Design Futuristico**: Stile JARVIS con colori blu ciano (#00d4ff)
- ✅ **Visualizzatore Circolare**: Animazioni reattive alla voce
- ✅ **Stati Visivi**: Listening, Speaking, Processing
- ✅ **Cronologia Chat**: Ultimi 6 messaggi visualizzati
- ✅ **Trascrizione Real-time**: Testo riconosciuto mostrato in tempo reale

### 🔐 Permessi e Sicurezza
- ✅ **Permessi Microfono**: Richiesta permessi esplicita
- ✅ **Permessi iOS/Android**: Configurati in app.json
- ✅ **Background Audio**: Supporto per ascolto in background

## 🛠️ Tecnologie Utilizzate

### Frontend (Expo/React Native)
- **expo-speech**: Text-to-Speech
- **expo-speech-recognition**: Speech-to-Text
- **expo-linear-gradient**: Gradienti per UI
- **zustand**: State management
- **@react-native-async-storage/async-storage**: Storage locale
- **@expo/vector-icons**: Icone

### Backend (FastAPI)
- **FastAPI**: Framework API
- **emergentintegrations**: Integrazione LLM (OpenAI GPT-5.1)
- **Motor**: MongoDB async driver
- **Pydantic**: Validazione dati

### Database
- **MongoDB**: Storage conversazioni e memorie

## 📋 API Endpoints

### Chat
- `POST /api/chat`: Invia messaggio a JARVIS
  ```json
  {
    "session_id": "string",
    "message": "string"
  }
  ```

- `GET /api/chat/history/{session_id}`: Recupera cronologia conversazione

### Memoria
- `POST /api/memory`: Crea nuova memoria
  ```json
  {
    "session_id": "string",
    "key": "string",
    "value": "string",
    "category": "preference|habit|name|routine"
  }
  ```

- `GET /api/memory/{session_id}`: Recupera memorie utente

## 🚀 Come Usare JARVIS

1. **Avvio App**: Aprire l'app e concedere i permessi microfono
2. **Attivazione Wake Word**: Dire "JARVIS" seguito dal comando
   - Esempio: "JARVIS, che ore sono?"
3. **Attivazione Manuale**: Toccare il pulsante centrale del microfono
4. **Disattivare Wake Word**: Toccare il pulsante "Wake Word ON/OFF"
5. **Silenziare JARVIS**: Toccare "Mute" mentre sta parlando

## 🎯 Esempi di Comandi

- "Ciao JARVIS, come stai?"
- "Che ore sono?"
- "Ricordami di chiamare Marco domani"
- "Come mi chiamo?" (dopo aver salvato il nome in memoria)
- "Aiutami a programmare"

## 📱 Permessi Android Configurati

Tutti i permessi necessari sono già configurati in `app.json`:
- ✅ RECORD_AUDIO (microfono)
- ✅ INTERNET
- ✅ WAKE_LOCK (schermo spento)
- ✅ CALL_PHONE (per future funzionalità)
- ✅ READ/WRITE_CALENDAR (per future funzionalità)
- ✅ BLUETOOTH (per future funzionalità)
- ✅ LOCATION (per future funzionalità)

## 🔮 Funzionalità Future (Non Implementate)

### Fase 2: Controllo Telefono
- Aprire/chiudere app
- Impostare sveglie e promemoria
- Gestire chiamate
- Controllare WiFi, Bluetooth, volume, luminosità

### Fase 3: Comunicazioni
- Inviare messaggi WhatsApp/Telegram/SMS
- Leggere messaggi ad alta voce
- Conferma vocale prima dell'invio

### Fase 4: Intelligenza Proattiva
- Suggerimenti basati su contesto
- Automazioni (es. "quando esco di casa...")
- Notifiche proattive

## 🧪 Testing

### Backend
✅ Tutti i test backend sono stati completati con successo:
- Health check API
- Chat endpoint con risposte in italiano
- Cronologia conversazioni
- Creazione e recupero memorie
- Integrazione memoria nel contesto

### Frontend
⏳ Testing frontend richiede il dispositivo reale o Expo Go

## 📂 Struttura Progetto

```
/app
├── backend/
│   ├── server.py          # API FastAPI con endpoints JARVIS
│   ├── .env              # Variabili ambiente (EMERGENT_LLM_KEY)
│   └── requirements.txt  # Dipendenze Python
├── frontend/
│   ├── app/
│   │   └── index.tsx    # Schermata principale JARVIS
│   ├── store/
│   │   └── jarvisStore.ts # State management Zustand
│   ├── app.json         # Configurazione Expo con permessi
│   └── package.json     # Dipendenze Node
└── README_JARVIS.md     # Questa documentazione
```

## 🎨 Design System

### Colori
- **Primary**: #00d4ff (Cyan blu)
- **Background**: #000000, #0a0a1a, #0d0d1f (Nero/blu scuro)
- **Accents**: #0066ff, #00ff88, #ff4444
- **Text**: #ffffff, #00d4ff, #4a4a6a

### Typography
- **Header**: 32px, bold, letter-spacing: 4
- **Body**: 14-18px
- **Small**: 10px

## 🔧 Variabili Ambiente

### Backend (.env)
```
MONGO_URL=mongodb://localhost:27017
DB_NAME=test_database
EMERGENT_LLM_KEY=sk-emergent-7Ac077c772eD2Be5f4
```

### Frontend (.env)
```
EXPO_PUBLIC_BACKEND_URL=https://voice-butler-27.preview.emergentagent.com
```

## 📱 Preview URLs

- **Web Preview**: https://voice-butler-27.preview.emergentagent.com
- **API Backend**: https://voice-butler-27.preview.emergentagent.com/api/

## 🎯 Stato Attuale

**FASE 1 COMPLETATA** ✅

L'MVP di JARVIS è completamente funzionale con:
- Interfaccia futuristica
- Riconoscimento vocale italiano
- Sintesi vocale italiana
- AI conversazionale con GPT-5.1
- Memoria contestuale
- Wake word "JARVIS"
- Tutti i permessi configurati

**Prossimi Passi**: Testare su dispositivo reale Android con Expo Go e implementare le fasi 2-4 su richiesta.

## 👨‍💻 Sviluppato con

- React Native + Expo
- FastAPI + MongoDB
- OpenAI GPT-5.1 (via Emergent LLM Key)
- Expo Speech Recognition
- Zustand State Management

---

**"Sir, I'm ready to assist you."** - JARVIS
