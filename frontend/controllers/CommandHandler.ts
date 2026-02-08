import { PhoneController } from './PhoneController';
import { AdvancedController } from './AdvancedController';

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

export class CommandHandler {
  static async handleCommand(
    command: string,
    sessionId: string,
    speakResponse: (text: string) => Promise<void>
  ): Promise<boolean> {
    const lowerCommand = command.toLowerCase();

    // ============================================================
    // SYSTEM INFO COMMANDS
    // ============================================================
    
    // Batteria
    if (lowerCommand.includes('batteria') || lowerCommand.includes('carica')) {
      const batteryInfo = await AdvancedController.getBatteryInfo();
      await speakResponse(batteryInfo);
      return true;
    }

    // Storage/Spazio
    if (lowerCommand.includes('spazio') || lowerCommand.includes('storage') || lowerCommand.includes('memoria')) {
      const storageInfo = await AdvancedController.getStorageInfo();
      await speakResponse(storageInfo);
      return true;
    }

    // Device info
    if (lowerCommand.includes('che telefono') || lowerCommand.includes('dispositivo') || lowerCommand.includes('versione android')) {
      const deviceInfo = await AdvancedController.getDeviceInfo();
      await speakResponse(deviceInfo);
      return true;
    }

    // Network info
    if (lowerCommand.includes('connessione') || lowerCommand.includes('che rete')) {
      const networkInfo = await AdvancedController.getNetworkInfo();
      await speakResponse(networkInfo);
      return true;
    }

    // System info completo
    if (lowerCommand.includes('info sistema') || lowerCommand.includes('stato sistema')) {
      const systemInfo = await AdvancedController.getSystemInfo();
      await speakResponse(systemInfo);
      return true;
    }

    // ============================================================
    // CALCOLI E CONVERSIONI
    // ============================================================

    // Calcoli matematici
    if (lowerCommand.includes('calcola') || lowerCommand.includes('quanto fa')) {
      const expression = command.replace(/calcola|quanto fa|quanto è/gi, '').trim();
      const result = AdvancedController.calculate(expression);
      await speakResponse(result);
      return true;
    }

    // Conversione valute
    if (lowerCommand.includes('converti') && (lowerCommand.includes('euro') || lowerCommand.includes('dollari') || lowerCommand.includes('sterline'))) {
      const match = command.match(/(\d+(?:\.\d+)?)\s*(euro|dollari|sterline)\s*in\s*(euro|dollari|sterline)/i);
      if (match) {
        const amount = parseFloat(match[1]);
        const from = match[2].substring(0, 3).toUpperCase();
        const to = match[3].substring(0, 3).toUpperCase();
        const result = AdvancedController.convertCurrency(amount, from, to);
        await speakResponse(result);
        return true;
      }
    }

    // Conversione unità
    if (lowerCommand.includes('converti') && (lowerCommand.includes('metri') || lowerCommand.includes('chilometri') || lowerCommand.includes('gradi'))) {
      const match = command.match(/(\d+(?:\.\d+)?)\s*(\w+)\s*in\s*(\w+)/i);
      if (match) {
        const value = parseFloat(match[1]);
        const from = match[2];
        const to = match[3];
        const result = AdvancedController.convertUnit(value, from, to);
        await speakResponse(result);
        return true;
      }
    }

    // ============================================================
    // NOTE VOCALI
    // ============================================================

    // Crea nota
    if (lowerCommand.includes('prendi nota') || lowerCommand.includes('annota') || lowerCommand.includes('scrivi nota')) {
      const noteContent = command.replace(/prendi nota|annota|scrivi nota/gi, '').replace(/:/g, '').trim();
      if (noteContent) {
        const success = await AdvancedController.createNote(sessionId, noteContent, BACKEND_URL || '');
        if (success) {
          await speakResponse('Nota salvata con successo.');
        } else {
          await speakResponse('Impossibile salvare la nota.');
        }
        return true;
      }
    }

    // Leggi note
    if (lowerCommand.includes('leggi note') || lowerCommand.includes('le mie note') || lowerCommand.includes('mostra note')) {
      const notes = await AdvancedController.readNotes(sessionId, BACKEND_URL || '');
      if (notes.length > 0) {
        const notesText = `Hai ${notes.length} note. ${notes.slice(0, 3).join('. ')}`;
        await speakResponse(notesText);
      } else {
        await speakResponse('Non hai note salvate.');
      }
      return true;
    }

    // ============================================================
    // TIMER E CRONOMETRO
    // ============================================================

    // Timer
    if (lowerCommand.includes('timer') || lowerCommand.includes('imposta timer')) {
      const minuteMatch = command.match(/(\d+)\s*minut/i);
      const secondMatch = command.match(/(\d+)\s*second/i);
      
      let totalSeconds = 0;
      if (minuteMatch) totalSeconds += parseInt(minuteMatch[1]) * 60;
      if (secondMatch) totalSeconds += parseInt(secondMatch[1]);
      
      if (totalSeconds > 0) {
        const message = AdvancedController.setTimer('main', totalSeconds, async () => {
          await speakResponse('Timer scaduto!');
        });
        await speakResponse(message);
        return true;
      }
    }

    // Cancella timer
    if (lowerCommand.includes('cancella timer') || lowerCommand.includes('ferma timer')) {
      const message = AdvancedController.cancelTimer('main');
      await speakResponse(message);
      return true;
    }

    // ============================================================
    // METEO E NEWS
    // ============================================================

    // Meteo
    if (lowerCommand.includes('che tempo fa') || lowerCommand.includes('meteo') || lowerCommand.includes('previsioni')) {
      let city = 'Roma'; // Default
      const cityMatch = command.match(/(?:a|in)\s+([a-zàèéìòù\s]+)/i);
      if (cityMatch) {
        city = cityMatch[1].trim();
      }
      
      const weather = await AdvancedController.getWeather(city, BACKEND_URL || '');
      await speakResponse(weather);
      return true;
    }

    // News/Notizie
    if (lowerCommand.includes('notizie') || lowerCommand.includes('news') || lowerCommand.includes('ultime novità')) {
      let category = 'general';
      if (lowerCommand.includes('tecnologia')) category = 'tecnologia';
      if (lowerCommand.includes('sport')) category = 'sport';
      if (lowerCommand.includes('politica')) category = 'politica';
      
      const news = await AdvancedController.getNews(category, BACKEND_URL || '');
      await speakResponse(news);
      return true;
    }

    // ============================================================
    // APPUNTI/CLIPBOARD
    // ============================================================

    // Copia negli appunti
    if (lowerCommand.includes('copia') && !lowerCommand.includes('leggi')) {
      const textToCopy = command.replace(/copia/gi, '').trim();
      if (textToCopy) {
        const success = await AdvancedController.copyToClipboard(textToCopy);
        if (success) {
          await speakResponse('Testo copiato negli appunti.');
        } else {
          await speakResponse('Impossibile copiare negli appunti.');
        }
        return true;
      }
    }

    // Leggi appunti
    if (lowerCommand.includes('leggi appunti') || lowerCommand.includes('cosa ho copiato')) {
      const clipboardText = await AdvancedController.readFromClipboard();
      await speakResponse(`Negli appunti c'è: ${clipboardText}`);
      return true;
    }

    // ============================================================
    // TELEFONO - CHIAMATE
    // ============================================================

    // Chiamate
    if (lowerCommand.includes('chiama') || lowerCommand.includes('telefona')) {
      const phoneMatch = command.match(/\d{9,}/);
      if (phoneMatch) {
        await speakResponse(`Sto chiamando il numero ${phoneMatch[0]}`);
        await PhoneController.makeCall(phoneMatch[0]);
        return true;
      }
    }

    // ============================================================
    // MESSAGGISTICA
    // ============================================================

    // WhatsApp
    if (lowerCommand.includes('whatsapp')) {
      await speakResponse('Apertura WhatsApp...');
      await PhoneController.openApp('com.whatsapp', 'WhatsApp');
      return true;
    }

    // Telegram
    if (lowerCommand.includes('telegram')) {
      await speakResponse('Apertura Telegram...');
      await PhoneController.openApp('org.telegram.messenger', 'Telegram');
      return true;
    }

    // Instagram
    if (lowerCommand.includes('instagram')) {
      await speakResponse('Apertura Instagram...');
      await PhoneController.openApp('com.instagram.android', 'Instagram');
      return true;
    }

    // ============================================================
    // APERTURA APP
    // ============================================================

    if (lowerCommand.includes('apri')) {
      const appMatches = [
        { name: 'youtube', packageName: 'com.google.android.youtube' },
        { name: 'chrome', packageName: 'com.android.chrome' },
        { name: 'gmail', packageName: 'com.google.android.gm' },
        { name: 'mappe', packageName: 'com.google.android.apps.maps' },
        { name: 'maps', packageName: 'com.google.android.apps.maps' },
        { name: 'spotify', packageName: 'com.spotify.music' },
        { name: 'netflix', packageName: 'com.netflix.mediaclient' },
        { name: 'facebook', packageName: 'com.facebook.katana' },
        { name: 'messenger', packageName: 'com.facebook.orca' },
        { name: 'twitter', packageName: 'com.twitter.android' },
        { name: 'tiktok', packageName: 'com.zhiliaoapp.musically' },
        { name: 'amazon', packageName: 'com.amazon.mShop.android.shopping' },
        { name: 'uber', packageName: 'com.ubercab' },
      ];

      for (const app of appMatches) {
        if (lowerCommand.includes(app.name)) {
          await speakResponse(`Apertura ${app.name}...`);
          await PhoneController.openApp(app.packageName, app.name);
          return true;
        }
      }
    }

    // ============================================================
    // CONTROLLO IMPOSTAZIONI
    // ============================================================

    // Luminosità
    if (lowerCommand.includes('luminosità') || lowerCommand.includes('luce')) {
      if (lowerCommand.includes('aumenta') || lowerCommand.includes('alza')) {
        await PhoneController.setBrightness(1.0);
        await speakResponse('Luminosità al massimo');
        return true;
      } else if (lowerCommand.includes('diminuisci') || lowerCommand.includes('abbassa')) {
        await PhoneController.setBrightness(0.2);
        await speakResponse('Luminosità ridotta');
        return true;
      } else if (lowerCommand.includes('media')) {
        await PhoneController.setBrightness(0.5);
        await speakResponse('Luminosità media');
        return true;
      }
    }

    // WiFi
    if (lowerCommand.includes('wifi') || lowerCommand.includes('wi-fi')) {
      await speakResponse('Apertura impostazioni WiFi...');
      await PhoneController.openWiFiSettings();
      return true;
    }

    // Bluetooth
    if (lowerCommand.includes('bluetooth')) {
      await speakResponse('Apertura impostazioni Bluetooth...');
      await PhoneController.openBluetoothSettings();
      return true;
    }

    // Impostazioni generali
    if (lowerCommand.includes('impostazioni') || lowerCommand.includes('settings')) {
      await speakResponse('Apertura impostazioni...');
      await PhoneController.openSettings();
      return true;
    }

    // ============================================================
    // SVEGLIE E PROMEMORIA
    // ============================================================

    // Sveglia
    if (lowerCommand.includes('sveglia')) {
      const hourMatch = command.match(/(\d{1,2})[:.]?(\d{2})?/);
      if (hourMatch) {
        const hour = parseInt(hourMatch[1]);
        const minute = hourMatch[2] ? parseInt(hourMatch[2]) : 0;
        await speakResponse(`Imposto sveglia per le ${hour}:${minute.toString().padStart(2, '0')}`);
        await PhoneController.setAlarm(hour, minute);
        return true;
      }
    }

    // Promemoria
    if (lowerCommand.includes('ricordami') || lowerCommand.includes('promemoria')) {
      const reminderText = command.replace(/ricordami|promemoria/gi, '').replace(/di/gi, '').trim();
      if (reminderText) {
        await speakResponse(`Creo promemoria: ${reminderText}`);
        await PhoneController.createReminder(reminderText);
        return true;
      }
    }

    // ============================================================
    // NAVIGAZIONE E MAPPE
    // ============================================================

    // Mappe
    if (lowerCommand.includes('mappa') || lowerCommand.includes('navigazione') || lowerCommand.includes('portami a')) {
      const destination = command
        .replace(/apri|mappa|navigazione|vai a|per|portami a/gi, '')
        .trim();
      if (destination) {
        await speakResponse(`Apertura mappe per ${destination}`);
        await PhoneController.openMaps(destination);
        return true;
      }
    }

    // ============================================================
    // RICERCA WEB
    // ============================================================

    // Cerca su Google
    if (lowerCommand.includes('cerca') || lowerCommand.includes('google')) {
      const query = command.replace(/cerca|google|su google/gi, '').trim();
      if (query) {
        await speakResponse(`Cerco ${query} su Google`);
        const url = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
        await PhoneController.openApp('com.android.chrome', 'Chrome');
        // Note: Opening with URL requires Linking
        return true;
      }
    }

    // Nessun comando riconosciuto
    return false;
  }
}
