import { Platform, Linking, Alert } from 'react-native';
import * as IntentLauncher from 'expo-intent-launcher';
import * as SMS from 'expo-sms';
import * as Brightness from 'expo-brightness';
import * as Network from 'expo-network';

export class PhoneController {
  /**
   * Effettua una chiamata telefonica
   */
  static async makeCall(phoneNumber: string): Promise<boolean> {
    try {
      const url = `tel:${phoneNumber}`;
      const canOpen = await Linking.canOpenURL(url);
      
      if (canOpen) {
        await Linking.openURL(url);
        return true;
      } else {
        Alert.alert('Errore', 'Impossibile effettuare la chiamata');
        return false;
      }
    } catch (error) {
      console.error('Error making call:', error);
      return false;
    }
  }

  /**
   * Invia un SMS
   */
  static async sendSMS(phoneNumber: string, message: string): Promise<boolean> {
    try {
      const isAvailable = await SMS.isAvailableAsync();
      
      if (isAvailable) {
        await SMS.sendSMSAsync([phoneNumber], message);
        return true;
      } else {
        Alert.alert('Errore', 'SMS non disponibile su questo dispositivo');
        return false;
      }
    } catch (error) {
      console.error('Error sending SMS:', error);
      return false;
    }
  }

  /**
   * Invia un messaggio WhatsApp
   */
  static async sendWhatsApp(phoneNumber: string, message: string): Promise<boolean> {
    try {
      // Rimuovi caratteri speciali dal numero
      const cleanNumber = phoneNumber.replace(/[^0-9]/g, '');
      const url = `whatsapp://send?phone=${cleanNumber}&text=${encodeURIComponent(message)}`;
      
      const canOpen = await Linking.canOpenURL(url);
      
      if (canOpen) {
        await Linking.openURL(url);
        return true;
      } else {
        Alert.alert('Errore', 'WhatsApp non installato');
        return false;
      }
    } catch (error) {
      console.error('Error sending WhatsApp:', error);
      return false;
    }
  }

  /**
   * Invia un messaggio Telegram
   */
  static async sendTelegram(username: string, message: string): Promise<boolean> {
    try {
      const url = `tg://resolve?domain=${username}&text=${encodeURIComponent(message)}`;
      
      const canOpen = await Linking.canOpenURL(url);
      
      if (canOpen) {
        await Linking.openURL(url);
        return true;
      } else {
        Alert.alert('Errore', 'Telegram non installato');
        return false;
      }
    } catch (error) {
      console.error('Error sending Telegram:', error);
      return false;
    }
  }

  /**
   * Apre Instagram per inviare un messaggio
   */
  static async sendInstagram(username: string): Promise<boolean> {
    try {
      const url = `instagram://user?username=${username}`;
      
      const canOpen = await Linking.canOpenURL(url);
      
      if (canOpen) {
        await Linking.openURL(url);
        Alert.alert('Info', 'Instagram aperto. Invia manualmente il messaggio.');
        return true;
      } else {
        Alert.alert('Errore', 'Instagram non installato');
        return false;
      }
    } catch (error) {
      console.error('Error opening Instagram:', error);
      return false;
    }
  }

  /**
   * Invia un'email
   */
  static async sendEmail(recipient: string, subject: string, body: string): Promise<boolean> {
    try {
      const url = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      
      const canOpen = await Linking.canOpenURL(url);
      
      if (canOpen) {
        await Linking.openURL(url);
        return true;
      } else {
        Alert.alert('Errore', 'Client email non disponibile');
        return false;
      }
    } catch (error) {
      console.error('Error sending email:', error);
      return false;
    }
  }

  /**
   * Apre un'app specifica
   */
  static async openApp(packageName: string, appName: string): Promise<boolean> {
    try {
      if (Platform.OS === 'android') {
        // Lista di app comuni con i loro package names
        const commonApps: { [key: string]: string } = {
          'chrome': 'com.android.chrome',
          'youtube': 'com.google.android.youtube',
          'gmail': 'com.google.android.gm',
          'maps': 'com.google.android.apps.maps',
          'spotify': 'com.spotify.music',
          'netflix': 'com.netflix.mediaclient',
          'facebook': 'com.facebook.katana',
          'messenger': 'com.facebook.orca',
          'whatsapp': 'com.whatsapp',
          'telegram': 'org.telegram.messenger',
          'instagram': 'com.instagram.android',
          'twitter': 'com.twitter.android',
          'tiktok': 'com.zhiliaoapp.musically',
          'amazon': 'com.amazon.mShop.android.shopping',
          'uber': 'com.ubercab',
        };

        const finalPackageName = packageName || commonApps[appName.toLowerCase()] || packageName;

        if (finalPackageName) {
          await IntentLauncher.startActivityAsync('android.intent.action.MAIN', {
            packageName: finalPackageName,
          });
          return true;
        }
      } else {
        Alert.alert('Info', 'Apertura app non supportata su iOS');
        return false;
      }
      return false;
    } catch (error) {
      console.error('Error opening app:', error);
      Alert.alert('Errore', `Impossibile aprire ${appName}`);
      return false;
    }
  }

  /**
   * Imposta la luminosità
   */
  static async setBrightness(level: number): Promise<boolean> {
    try {
      // level deve essere tra 0 e 1
      const normalizedLevel = Math.max(0, Math.min(1, level));
      await Brightness.setBrightnessAsync(normalizedLevel);
      return true;
    } catch (error) {
      console.error('Error setting brightness:', error);
      return false;
    }
  }

  /**
   * Ottiene la luminosità corrente
   */
  static async getBrightness(): Promise<number> {
    try {
      return await Brightness.getBrightnessAsync();
    } catch (error) {
      console.error('Error getting brightness:', error);
      return 0.5;
    }
  }

  /**
   * Apre le impostazioni WiFi
   */
  static async openWiFiSettings(): Promise<boolean> {
    try {
      if (Platform.OS === 'android') {
        await IntentLauncher.startActivityAsync('android.settings.WIFI_SETTINGS');
        return true;
      } else {
        await Linking.openSettings();
        return true;
      }
    } catch (error) {
      console.error('Error opening WiFi settings:', error);
      return false;
    }
  }

  /**
   * Apre le impostazioni Bluetooth
   */
  static async openBluetoothSettings(): Promise<boolean> {
    try {
      if (Platform.OS === 'android') {
        await IntentLauncher.startActivityAsync('android.settings.BLUETOOTH_SETTINGS');
        return true;
      } else {
        await Linking.openSettings();
        return true;
      }
    } catch (error) {
      console.error('Error opening Bluetooth settings:', error);
      return false;
    }
  }

  /**
   * Apre le impostazioni del telefono
   */
  static async openSettings(): Promise<boolean> {
    try {
      await Linking.openSettings();
      return true;
    } catch (error) {
      console.error('Error opening settings:', error);
      return false;
    }
  }

  /**
   * Ottiene lo stato della rete
   */
  static async getNetworkState(): Promise<any> {
    try {
      const networkState = await Network.getNetworkStateAsync();
      return networkState;
    } catch (error) {
      console.error('Error getting network state:', error);
      return null;
    }
  }

  /**
   * Apre Google Maps con una destinazione
   */
  static async openMaps(destination: string): Promise<boolean> {
    try {
      const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(destination)}`;
      
      const canOpen = await Linking.canOpenURL(url);
      
      if (canOpen) {
        await Linking.openURL(url);
        return true;
      } else {
        Alert.alert('Errore', 'Impossibile aprire le mappe');
        return false;
      }
    } catch (error) {
      console.error('Error opening maps:', error);
      return false;
    }
  }

  /**
   * Crea un promemoria (apre l'app calendario/promemoria)
   */
  static async createReminder(title: string): Promise<boolean> {
    try {
      if (Platform.OS === 'android') {
        await IntentLauncher.startActivityAsync('android.intent.action.INSERT', {
          data: 'content://com.android.calendar/events',
          extra: {
            title: title,
          },
        });
        return true;
      } else {
        Alert.alert('Info', 'Funzionalità non disponibile su iOS');
        return false;
      }
    } catch (error) {
      console.error('Error creating reminder:', error);
      return false;
    }
  }

  /**
   * Imposta una sveglia
   */
  static async setAlarm(hour: number, minute: number): Promise<boolean> {
    try {
      if (Platform.OS === 'android') {
        await IntentLauncher.startActivityAsync('android.intent.action.SET_ALARM', {
          extra: {
            'android.intent.extra.alarm.HOUR': hour,
            'android.intent.extra.alarm.MINUTES': minute,
            'android.intent.extra.alarm.SKIP_UI': false,
          },
        });
        return true;
      } else {
        Alert.alert('Info', 'Funzionalità non disponibile su iOS');
        return false;
      }
    } catch (error) {
      console.error('Error setting alarm:', error);
      return false;
    }
  }
}
