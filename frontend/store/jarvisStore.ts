import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface JarvisStore {
  sessionId: string;
  messages: Message[];
  isListening: boolean;
  isSpeaking: boolean;
  isProcessing: boolean;
  wakeWordEnabled: boolean;
  aiProvider: string;
  aiModel: string;
  showAISelector: boolean;
  setSessionId: (id: string) => void;
  addMessage: (message: Message) => void;
  setIsListening: (listening: boolean) => void;
  setIsSpeaking: (speaking: boolean) => void;
  setIsProcessing: (processing: boolean) => void;
  setWakeWordEnabled: (enabled: boolean) => void;
  setAIProvider: (provider: string) => void;
  setAIModel: (model: string) => void;
  setShowAISelector: (show: boolean) => void;
  clearMessages: () => void;
}

export const useJarvisStore = create<JarvisStore>((set) => ({
  sessionId: '',
  messages: [],
  isListening: false,
  isSpeaking: false,
  isProcessing: false,
  wakeWordEnabled: true,
  aiProvider: 'openai',
  aiModel: 'gpt-5.1',
  showAISelector: false,
  setSessionId: (id) => set({ sessionId: id }),
  addMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
  setIsListening: (listening) => set({ isListening: listening }),
  setIsSpeaking: (speaking) => set({ isSpeaking: speaking }),
  setIsProcessing: (processing) => set({ isProcessing: processing }),
  setWakeWordEnabled: (enabled) => set({ wakeWordEnabled: enabled }),
  setAIProvider: (provider) => set({ aiProvider: provider }),
  setAIModel: (model) => set({ aiModel: model }),
  setShowAISelector: (show) => set({ showAISelector: show }),
  clearMessages: () => set({ messages: [] }),
}));

// Initialize session ID
export const initializeSession = async () => {
  try {
    let sessionId = await AsyncStorage.getItem('jarvis_session_id');
    if (!sessionId) {
      sessionId = `session_${Date.now()}_${Math.random().toString(36).substring(7)}`;
      await AsyncStorage.setItem('jarvis_session_id', sessionId);
    }
    useJarvisStore.getState().setSessionId(sessionId);
    return sessionId;
  } catch (error) {
    console.error('Error initializing session:', error);
    const fallbackId = `session_${Date.now()}`;
    useJarvisStore.getState().setSessionId(fallbackId);
    return fallbackId;
  }
};
