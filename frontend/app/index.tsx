import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Animated,
  Dimensions,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import * as Speech from 'expo-speech';
import {
  useSpeechRecognitionEvent,
  ExpoSpeechRecognitionModule,
} from 'expo-speech-recognition';
import { Ionicons } from '@expo/vector-icons';
import { useJarvisStore, initializeSession } from '../store/jarvisStore';
import AIProviderSelector from '../components/AIProviderSelector';
import { PhoneController } from '../controllers/PhoneController';
import { AdvancedController } from '../controllers/AdvancedController';
import { CommandHandler } from '../controllers/CommandHandler';

const { width, height } = Dimensions.get('window');
const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

export default function Index() {
  const {
    sessionId,
    messages,
    isListening,
    isSpeaking,
    isProcessing,
    wakeWordEnabled,
    aiProvider,
    aiModel,
    showAISelector,
    addMessage,
    setIsListening,
    setIsSpeaking,
    setIsProcessing,
    setWakeWordEnabled,
    setAIProvider,
    setAIModel,
    setShowAISelector,
  } = useJarvisStore();

  const [recognizing, setRecognizing] = useState(false);
  const [transcript, setTranscript] = useState('');
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const scrollViewRef = useRef<ScrollView>(null);

  // Initialize session
  useEffect(() => {
    initializeSession();
    startPulseAnimation();
    requestPermissions();
  }, []);

  const requestPermissions = async () => {
    try {
      const result = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (!result.granted) {
        Alert.alert(
          'Permessi Necessari',
          'JARVIS ha bisogno dei permessi per il microfono per funzionare.',
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      console.error('Error requesting permissions:', error);
    }
  };

  const startPulseAnimation = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.3,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    ).start();
  };

  // Speech recognition event handlers
  useSpeechRecognitionEvent('start', () => {
    setRecognizing(true);
    setIsListening(true);
  });

  useSpeechRecognitionEvent('end', () => {
    setRecognizing(false);
    setIsListening(false);
  });

  useSpeechRecognitionEvent('result', (event) => {
    const transcriptText = event.results[0]?.transcript || '';
    setTranscript(transcriptText);

    // Check for wake word "JARVIS"
    if (
      wakeWordEnabled &&
      transcriptText.toLowerCase().includes('jarvis')
    ) {
      handleVoiceInput(transcriptText);
    }
  });

  useSpeechRecognitionEvent('error', (event) => {
    console.error('Speech recognition error:', event.error);
    setRecognizing(false);
    setIsListening(false);
  });

  const startListening = async () => {
    try {
      await ExpoSpeechRecognitionModule.start({
        lang: 'it-IT',
        interimResults: true,
        maxAlternatives: 1,
        continuous: false,
        requiresOnDeviceRecognition: false,
        addsPunctuation: true,
        contextualStrings: ['JARVIS', 'Jarvis'],
      });
    } catch (error: any) {
      console.error('Error starting speech recognition:', error);
      Alert.alert('Errore', 'Impossibile avviare il riconoscimento vocale');
    }
  };

  const stopListening = async () => {
    try {
      await ExpoSpeechRecognitionModule.stop();
    } catch (error) {
      console.error('Error stopping speech recognition:', error);
    }
  };

  const handleVoiceInput = async (text: string) => {
    if (!text.trim()) return;

    // Remove "jarvis" from the beginning if present
    const cleanText = text.toLowerCase().replace(/^jarvis,?\s*/i, '').trim();
    
    if (!cleanText) {
      speakResponse('Sì, signore?');
      return;
    }

    // Analizza mood dell'utente
    const mood = AdvancedController.analyzeMood(cleanText);
    const empatheticResponse = AdvancedController.getEmpatheticResponse(mood);

    // Check for advanced commands
    const commandHandled = await CommandHandler.handleCommand(cleanText, sessionId, speakResponse);
    
    if (commandHandled) {
      return;
    }

    // Add user message
    const userMessage = {
      id: Date.now().toString(),
      role: 'user' as const,
      content: cleanText,
      timestamp: new Date(),
    };
    addMessage(userMessage);

    // Send to backend with mood context
    await sendMessageToJarvis(cleanText, mood);
    setTranscript('');
  };

  const sendMessageToJarvis = async (messageText: string, mood: string = 'neutral') => {
    setIsProcessing(true);

    try {
      // Aggiunta contesto mood
      const contextualMessage = mood !== 'neutral' 
        ? `[Mood utente: ${mood}] ${messageText}` 
        : messageText;

      const response = await fetch(`${BACKEND_URL}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          session_id: sessionId,
          message: contextualMessage,
          ai_provider: aiProvider,
          ai_model: aiModel,
        }),
      });

      if (!response.ok) {
        throw new Error('Network response was not ok');
      }

      const data = await response.json();

      // Add assistant message
      const assistantMessage = {
        id: data.message_id,
        role: 'assistant' as const,
        content: data.response,
        timestamp: new Date(data.timestamp),
      };
      addMessage(assistantMessage);

      // Speak the response
      await speakResponse(data.response);
    } catch (error) {
      console.error('Error sending message:', error);
      Alert.alert('Errore', 'Impossibile connettersi a JARVIS');
    } finally {
      setIsProcessing(false);
    }
  };

  const speakResponse = async (text: string) => {
    setIsSpeaking(true);
    
    // Check if running on web - Speech doesn't work on web
    if (Platform.OS === 'web') {
      console.log('🔊 JARVIS (web mode - no audio):', text);
      Alert.alert('JARVIS (Web Mode)', text);
      setIsSpeaking(false);
      return;
    }
    
    return new Promise<void>((resolve) => {
      Speech.speak(text, {
        language: 'it-IT',
        pitch: 1.0,
        rate: 0.95,
        onDone: () => {
          setIsSpeaking(false);
          resolve();
        },
        onError: (error) => {
          console.error('Speech error:', error);
          setIsSpeaking(false);
          resolve();
        },
      });
    });
  };

  const toggleWakeWord = () => {
    setWakeWordEnabled(!wakeWordEnabled);
    if (!wakeWordEnabled) {
      startListening();
    } else {
      stopListening();
    }
  };

  const handleAISelection = (provider: string, model: string) => {
    setAIProvider(provider);
    setAIModel(model);
    speakResponse(`AI selezionata: ${provider} ${model}`);
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <LinearGradient
        colors={['#000000', '#0a0a1a', '#000000']}
        style={styles.gradient}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>J.A.R.V.I.S.</Text>
          <Text style={styles.headerSubtitle}>
            Just A Rather Very Intelligent System
          </Text>
          <TouchableOpacity
            style={styles.aiSelectorButton}
            onPress={() => setShowAISelector(true)}
          >
            <Ionicons name="settings" size={20} color="#00d4ff" />
            <Text style={styles.aiSelectorText}>
              {aiProvider} - {aiModel}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Main Circle Visualizer */}
        <View style={styles.visualizerContainer}>
          <Animated.View
            style={[
              styles.outerCircle,
              {
                transform: [{ scale: pulseAnim }],
                opacity: isListening || isSpeaking ? 0.8 : 0.3,
              },
            ]}
          >
            <LinearGradient
              colors={
                isListening
                  ? ['#00d4ff', '#0099cc']
                  : isSpeaking
                  ? ['#00ff88', '#00cc66']
                  : ['#1a1a3a', '#0d0d1f']
              }
              style={styles.circleGradient}
            />
          </Animated.View>

          <View style={styles.innerCircle}>
            {isProcessing ? (
              <ActivityIndicator size="large" color="#00d4ff" />
            ) : (
              <Ionicons
                name={
                  isListening
                    ? 'mic'
                    : isSpeaking
                    ? 'volume-high'
                    : 'power'
                }
                size={60}
                color={isListening || isSpeaking ? '#00d4ff' : '#4a4a6a'}
              />
            )}
          </View>
        </View>

        {/* Status Text */}
        <Text style={styles.statusText}>
          {isListening
            ? 'In ascolto...'
            : isSpeaking
            ? 'Parlando...'
            : isProcessing
            ? 'Elaborazione...'
            : 'Pronto'}
        </Text>

        {/* Transcript Display */}
        {transcript && !isProcessing && (
          <View style={styles.transcriptContainer}>
            <Text style={styles.transcriptText}>{transcript}</Text>
          </View>
        )}

        {/* Messages */}
        <ScrollView
          ref={scrollViewRef}
          style={styles.messagesContainer}
          contentContainerStyle={styles.messagesContent}
          onContentSizeChange={() =>
            scrollViewRef.current?.scrollToEnd({ animated: true })
          }
        >
          {messages.slice(-6).map((message) => (
            <View
              key={message.id}
              style={[
                styles.messageItem,
                message.role === 'user'
                  ? styles.userMessage
                  : styles.assistantMessage,
              ]}
            >
              <Text
                style={[
                  styles.messageText,
                  message.role === 'user'
                    ? styles.userMessageText
                    : styles.assistantMessageText,
                ]}
              >
                {message.content}
              </Text>
            </View>
          ))}
        </ScrollView>

        {/* Controls */}
        <View style={styles.controls}>
          <TouchableOpacity
            style={[
              styles.controlButton,
              wakeWordEnabled && styles.controlButtonActive,
            ]}
            onPress={toggleWakeWord}
          >
            <Ionicons
              name={wakeWordEnabled ? 'ear' : 'ear-outline'}
              size={24}
              color={wakeWordEnabled ? '#00d4ff' : '#4a4a6a'}
            />
            <Text style={styles.controlButtonText}>
              Wake Word {wakeWordEnabled ? 'ON' : 'OFF'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.mainButton, isListening && styles.mainButtonActive]}
            onPress={isListening ? stopListening : startListening}
            disabled={isProcessing}
          >
            <LinearGradient
              colors={
                isListening ? ['#00d4ff', '#0066ff'] : ['#1a1a3a', '#0d0d1f']
              }
              style={styles.mainButtonGradient}
            >
              <Ionicons
                name={isListening ? 'stop' : 'mic'}
                size={32}
                color="#ffffff"
              />
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.controlButton}
            onPress={() => {
              Speech.stop();
              setIsSpeaking(false);
            }}
            disabled={!isSpeaking}
          >
            <Ionicons
              name="volume-mute"
              size={24}
              color={isSpeaking ? '#ff4444' : '#4a4a6a'}
            />
            <Text style={styles.controlButtonText}>Mute</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {/* AI Provider Selector Modal */}
      <AIProviderSelector
        visible={showAISelector}
        onClose={() => setShowAISelector(false)}
        onSelect={handleAISelection}
        currentProvider={aiProvider}
        currentModel={aiModel}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  gradient: {
    flex: 1,
    paddingTop: 60,
  },
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#00d4ff',
    letterSpacing: 4,
  },
  headerSubtitle: {
    fontSize: 10,
    color: '#4a4a6a',
    marginTop: 4,
    letterSpacing: 2,
  },
  aiSelectorButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    paddingHorizontal: 15,
    paddingVertical: 8,
    backgroundColor: 'rgba(0, 212, 255, 0.1)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.3)',
    gap: 8,
  },
  aiSelectorText: {
    color: '#00d4ff',
    fontSize: 12,
    fontWeight: '500',
  },
  visualizerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 220,
    marginVertical: 15,
  },
  outerCircle: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    overflow: 'hidden',
  },
  circleGradient: {
    flex: 1,
    borderRadius: 100,
  },
  innerCircle: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: '#0a0a1a',
    borderWidth: 2,
    borderColor: '#1a1a3a',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
    shadowColor: '#00d4ff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
  },
  statusText: {
    textAlign: 'center',
    fontSize: 18,
    color: '#00d4ff',
    marginBottom: 10,
    fontWeight: '500',
  },
  transcriptContainer: {
    marginHorizontal: 20,
    padding: 15,
    backgroundColor: 'rgba(0, 212, 255, 0.1)',
    borderRadius: 15,
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.3)',
    marginBottom: 10,
  },
  transcriptText: {
    color: '#00d4ff',
    fontSize: 14,
    textAlign: 'center',
  },
  messagesContainer: {
    flex: 1,
    marginHorizontal: 20,
  },
  messagesContent: {
    paddingBottom: 20,
  },
  messageItem: {
    marginVertical: 6,
    padding: 12,
    borderRadius: 15,
    maxWidth: '85%',
  },
  userMessage: {
    alignSelf: 'flex-end',
    backgroundColor: 'rgba(0, 100, 255, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(0, 100, 255, 0.4)',
  },
  assistantMessage: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(0, 212, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.3)',
  },
  messageText: {
    fontSize: 14,
    lineHeight: 20,
  },
  userMessageText: {
    color: '#ffffff',
  },
  assistantMessageText: {
    color: '#00d4ff',
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
    paddingBottom: 40,
  },
  controlButton: {
    alignItems: 'center',
    padding: 10,
  },
  controlButtonActive: {
    backgroundColor: 'rgba(0, 212, 255, 0.1)',
    borderRadius: 10,
  },
  controlButtonText: {
    color: '#4a4a6a',
    fontSize: 10,
    marginTop: 4,
  },
  mainButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    overflow: 'hidden',
    elevation: 5,
  },
  mainButtonActive: {
    elevation: 8,
  },
  mainButtonGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
