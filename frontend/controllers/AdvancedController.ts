import { Platform, Alert } from 'react-native';
import * as Battery from 'expo-battery';
import * as Clipboard from 'expo-clipboard';
import * as FileSystem from 'expo-file-system';
import * as Device from 'expo-device';
import NetInfo from '@react-native-community/netinfo';

export class AdvancedController {
  /**
   * Ottiene informazioni sulla batteria
   */
  static async getBatteryInfo(): Promise<string> {
    try {
      const batteryLevel = await Battery.getBatteryLevelAsync();
      const batteryState = await Battery.getBatteryStateAsync();
      const isCharging = batteryState === Battery.BatteryState.CHARGING;
      
      const percentage = Math.round(batteryLevel * 100);
      const status = isCharging ? 'in carica' : 'scarica';
      
      return `La batteria è al ${percentage}% e ${status}.`;
    } catch (error) {
      console.error('Error getting battery info:', error);
      return 'Impossibile ottenere informazioni sulla batteria.';
    }
  }

  /**
   * Ottiene informazioni sul dispositivo
   */
  static async getDeviceInfo(): Promise<string> {
    try {
      const deviceName = Device.deviceName || 'Sconosciuto';
      const osVersion = Device.osVersion || 'Sconosciuto';
      const brand = Device.brand || 'Sconosciuto';
      const model = Device.modelName || 'Sconosciuto';
      
      return `Stai usando un ${brand} ${model} con Android ${osVersion}.`;
    } catch (error) {
      console.error('Error getting device info:', error);
      return 'Impossibile ottenere informazioni sul dispositivo.';
    }
  }

  /**
   * Ottiene informazioni sullo storage
   */
  static async getStorageInfo(): Promise<string> {
    try {
      const diskCapacity = await FileSystem.getTotalDiskCapacityAsync();
      const freeDiskStorage = await FileSystem.getFreeDiskStorageAsync();
      
      const totalGB = (diskCapacity / (1024 * 1024 * 1024)).toFixed(2);
      const freeGB = (freeDiskStorage / (1024 * 1024 * 1024)).toFixed(2);
      const usedGB = ((diskCapacity - freeDiskStorage) / (1024 * 1024 * 1024)).toFixed(2);
      
      return `Hai ${freeGB} GB liberi su ${totalGB} GB totali. Usati: ${usedGB} GB.`;
    } catch (error) {
      console.error('Error getting storage info:', error);
      return 'Impossibile ottenere informazioni sullo storage.';
    }
  }

  /**
   * Ottiene informazioni sulla rete
   */
  static async getNetworkInfo(): Promise<string> {
    try {
      const netInfo = await NetInfo.fetch();
      const isConnected = netInfo.isConnected;
      const type = netInfo.type;
      
      if (!isConnected) {
        return 'Non sei connesso a internet.';
      }
      
      let connectionType = 'sconosciuto';
      if (type === 'wifi') {
        connectionType = 'WiFi';
      } else if (type === 'cellular') {
        connectionType = 'rete mobile';
      } else if (type === 'ethernet') {
        connectionType = 'Ethernet';
      }
      
      return `Sei connesso tramite ${connectionType}.`;
    } catch (error) {
      console.error('Error getting network info:', error);
      return 'Impossibile ottenere informazioni sulla rete.';
    }
  }

  /**
   * Copia testo negli appunti
   */
  static async copyToClipboard(text: string): Promise<boolean> {
    try {
      await Clipboard.setStringAsync(text);
      return true;
    } catch (error) {
      console.error('Error copying to clipboard:', error);
      return false;
    }
  }

  /**
   * Leggi dagli appunti
   */
  static async readFromClipboard(): Promise<string> {
    try {
      const text = await Clipboard.getStringAsync();
      return text || 'Gli appunti sono vuoti.';
    } catch (error) {
      console.error('Error reading from clipboard:', error);
      return 'Impossibile leggere gli appunti.';
    }
  }

  /**
   * Calcola espressione matematica
   */
  static calculate(expression: string): string {
    try {
      // Rimuovi spazi e sostituisci parole con operatori
      let cleanExpression = expression
        .toLowerCase()
        .replace(/\s+/g, '')
        .replace(/più/g, '+')
        .replace(/meno/g, '-')
        .replace(/per/g, '*')
        .replace(/diviso/g, '/')
        .replace(/x/g, '*')
        .replace(/,/g, '.');
      
      // Sicurezza: permetti solo numeri e operatori
      if (!/^[0-9+\-*/.()]+$/.test(cleanExpression)) {
        return 'Espressione non valida. Usa solo numeri e operatori matematici.';
      }
      
      // Calcola
      const result = eval(cleanExpression);
      return `Il risultato è ${result}.`;
    } catch (error) {
      console.error('Error calculating:', error);
      return 'Impossibile calcolare l\'espressione.';
    }
  }

  /**
   * Converti valute (approssimativo - richiede API per tassi reali)
   */
  static convertCurrency(amount: number, from: string, to: string): string {
    // Tassi di cambio approssimativi (dovrebbero essere ottenuti da API)
    const rates: { [key: string]: number } = {
      'EUR-USD': 1.10,
      'USD-EUR': 0.91,
      'EUR-GBP': 0.86,
      'GBP-EUR': 1.16,
      'USD-GBP': 0.78,
      'GBP-USD': 1.28,
    };
    
    const key = `${from.toUpperCase()}-${to.toUpperCase()}`;
    const rate = rates[key];
    
    if (!rate) {
      return `Conversione da ${from} a ${to} non disponibile.`;
    }
    
    const result = (amount * rate).toFixed(2);
    return `${amount} ${from.toUpperCase()} sono circa ${result} ${to.toUpperCase()}.`;
  }

  /**
   * Converti unità di misura
   */
  static convertUnit(value: number, fromUnit: string, toUnit: string): string {
    const conversions: { [key: string]: number } = {
      // Lunghezza
      'km-m': 1000,
      'm-km': 0.001,
      'm-cm': 100,
      'cm-m': 0.01,
      'km-mi': 0.621371,
      'mi-km': 1.60934,
      
      // Peso
      'kg-g': 1000,
      'g-kg': 0.001,
      'kg-lb': 2.20462,
      'lb-kg': 0.453592,
      
      // Temperatura
      'c-f': (val: number) => (val * 9/5) + 32,
      'f-c': (val: number) => (val - 32) * 5/9,
    };
    
    const key = `${fromUnit.toLowerCase()}-${toUnit.toLowerCase()}`;
    const conversion = conversions[key];
    
    if (!conversion) {
      return `Conversione da ${fromUnit} a ${toUnit} non disponibile.`;
    }
    
    let result: number;
    if (typeof conversion === 'function') {
      result = conversion(value);
    } else {
      result = value * conversion;
    }
    
    return `${value} ${fromUnit} sono ${result.toFixed(2)} ${toUnit}.`;
  }

  /**
   * Crea nota vocale
   */
  static async createNote(sessionId: string, content: string, backendUrl: string): Promise<boolean> {
    try {
      const response = await fetch(`${backendUrl}/api/notes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: sessionId,
          content: content,
          timestamp: new Date().toISOString(),
        }),
      });
      
      return response.ok;
    } catch (error) {
      console.error('Error creating note:', error);
      return false;
    }
  }

  /**
   * Leggi note
   */
  static async readNotes(sessionId: string, backendUrl: string): Promise<string[]> {
    try {
      const response = await fetch(`${backendUrl}/api/notes/${sessionId}`);
      const data = await response.json();
      return data.notes || [];
    } catch (error) {
      console.error('Error reading notes:', error);
      return [];
    }
  }

  /**
   * Timer e cronometro management
   */
  static timers: { [key: string]: any } = {};
  
  static setTimer(name: string, seconds: number, callback: () => void): string {
    if (this.timers[name]) {
      clearTimeout(this.timers[name]);
    }
    
    this.timers[name] = setTimeout(() => {
      callback();
      delete this.timers[name];
    }, seconds * 1000);
    
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    const timeStr = minutes > 0 ? `${minutes} minuti e ${secs} secondi` : `${secs} secondi`;
    
    return `Timer impostato per ${timeStr}.`;
  }

  static cancelTimer(name: string): string {
    if (this.timers[name]) {
      clearTimeout(this.timers[name]);
      delete this.timers[name];
      return 'Timer cancellato.';
    }
    return 'Nessun timer attivo.';
  }

  /**
   * Ottiene meteo (richiede API - qui mock)
   */
  static async getWeather(city: string, backendUrl: string): Promise<string> {
    try {
      const response = await fetch(`${backendUrl}/api/weather?city=${encodeURIComponent(city)}`);
      const data = await response.json();
      
      if (data.weather) {
        return data.weather;
      }
      
      // Fallback se API non disponibile
      return `Servizio meteo non disponibile. Controlla online per il meteo a ${city}.`;
    } catch (error) {
      console.error('Error getting weather:', error);
      return 'Impossibile ottenere informazioni sul meteo.';
    }
  }

  /**
   * Ottiene news (richiede API - qui mock)
   */
  static async getNews(category: string, backendUrl: string): Promise<string> {
    try {
      const response = await fetch(`${backendUrl}/api/news?category=${encodeURIComponent(category)}`);
      const data = await response.json();
      
      if (data.news && data.news.length > 0) {
        return data.news.slice(0, 3).join('. ');
      }
      
      return `Notizie non disponibili al momento per la categoria ${category}.`;
    } catch (error) {
      console.error('Error getting news:', error);
      return 'Impossibile ottenere le notizie.';
    }
  }

  /**
   * Analizza sentiment/mood dell'utente
   */
  static analyzeMood(text: string): string {
    const lowerText = text.toLowerCase();
    
    // Parole positive
    const positiveWords = ['felice', 'contento', 'bene', 'ottimo', 'fantastico', 'super', 'perfetto', 'allegro'];
    const negativeWords = ['triste', 'male', 'arrabbiato', 'stanco', 'annoiato', 'depresso', 'frustrato'];
    
    let positiveCount = 0;
    let negativeCount = 0;
    
    positiveWords.forEach(word => {
      if (lowerText.includes(word)) positiveCount++;
    });
    
    negativeWords.forEach(word => {
      if (lowerText.includes(word)) negativeCount++;
    });
    
    if (positiveCount > negativeCount) {
      return 'positive';
    } else if (negativeCount > positiveCount) {
      return 'negative';
    }
    
    return 'neutral';
  }

  /**
   * Ottiene risposta empatica basata sul mood
   */
  static getEmpatheticResponse(mood: string): string {
    const responses: { [key: string]: string[] } = {
      positive: [
        'Sono felice di sentirti così positivo!',
        'È fantastico sentirti così bene!',
        'Mi rallegra molto il tuo entusiasmo!',
      ],
      negative: [
        'Mi dispiace che tu non stia bene. Sono qui per aiutarti.',
        'Capisco che non sia un momento facile. Posso fare qualcosa per te?',
        'Sono qui se hai bisogno di parlare o di aiuto.',
      ],
      neutral: [
        'Capisco. Come posso esserti utile?',
        'Va bene. Dimmi cosa posso fare per te.',
        'Perfetto. Sono a tua disposizione.',
      ],
    };
    
    const moodResponses = responses[mood] || responses.neutral;
    return moodResponses[Math.floor(Math.random() * moodResponses.length)];
  }

  /**
   * Ottiene informazioni complete del sistema
   */
  static async getSystemInfo(): Promise<string> {
    const battery = await this.getBatteryInfo();
    const storage = await this.getStorageInfo();
    const network = await this.getNetworkInfo();
    const device = await this.getDeviceInfo();
    
    return `${device} ${battery} ${storage} ${network}`;
  }
}
