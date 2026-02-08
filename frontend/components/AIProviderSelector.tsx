import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

interface AIModel {
  id: string;
  name: string;
}

interface AIProvider {
  id: string;
  name: string;
  models: string[];
  available: boolean;
}

interface AIProviderSelectorProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (provider: string, model: string) => void;
  currentProvider: string;
  currentModel: string;
}

export default function AIProviderSelector({
  visible,
  onClose,
  onSelect,
  currentProvider,
  currentModel,
}: AIProviderSelectorProps) {
  const [providers, setProviders] = useState<AIProvider[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState(currentProvider);
  const [selectedModel, setSelectedModel] = useState(currentModel);

  useEffect(() => {
    if (visible) {
      fetchProviders();
    }
  }, [visible]);

  const fetchProviders = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${BACKEND_URL}/api/ai/providers`);
      const data = await response.json();
      setProviders(data.providers || []);
    } catch (error) {
      console.error('Error fetching providers:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = () => {
    onSelect(selectedProvider, selectedModel);
    onClose();
  };

  const getProviderIcon = (providerId: string) => {
    switch (providerId) {
      case 'openai':
        return 'logo-openai';
      case 'anthropic':
        return 'analytics';
      case 'google':
        return 'logo-google';
      default:
        return 'cube';
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <LinearGradient
            colors={['#0a0a1a', '#0d0d1f', '#000000']}
            style={styles.modalGradient}
          >
            {/* Header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Seleziona AI</Text>
              <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                <Ionicons name="close" size={28} color="#00d4ff" />
              </TouchableOpacity>
            </View>

            {loading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#00d4ff" />
                <Text style={styles.loadingText}>Caricamento provider AI...</Text>
              </View>
            ) : (
              <>
                {/* Providers List */}
                <ScrollView style={styles.providersContainer}>
                  {providers.map((provider) => (
                    <View key={provider.id} style={styles.providerSection}>
                      <TouchableOpacity
                        style={[
                          styles.providerCard,
                          selectedProvider === provider.id &&
                            styles.providerCardSelected,
                        ]}
                        onPress={() => {
                          setSelectedProvider(provider.id);
                          setSelectedModel(provider.models[0]);
                        }}
                      >
                        <View style={styles.providerHeader}>
                          <Ionicons
                            name={getProviderIcon(provider.id) as any}
                            size={24}
                            color={
                              selectedProvider === provider.id
                                ? '#00d4ff'
                                : '#4a4a6a'
                            }
                          />
                          <Text
                            style={[
                              styles.providerName,
                              selectedProvider === provider.id &&
                                styles.providerNameSelected,
                            ]}
                          >
                            {provider.name}
                          </Text>
                          {selectedProvider === provider.id && (
                            <Ionicons
                              name="checkmark-circle"
                              size={24}
                              color="#00ff88"
                            />
                          )}
                        </View>
                      </TouchableOpacity>

                      {/* Models for selected provider */}
                      {selectedProvider === provider.id && (
                        <View style={styles.modelsContainer}>
                          {provider.models.map((model) => (
                            <TouchableOpacity
                              key={model}
                              style={[
                                styles.modelChip,
                                selectedModel === model && styles.modelChipSelected,
                              ]}
                              onPress={() => setSelectedModel(model)}
                            >
                              <Text
                                style={[
                                  styles.modelText,
                                  selectedModel === model &&
                                    styles.modelTextSelected,
                                ]}
                              >
                                {model}
                              </Text>
                              {selectedModel === model && (
                                <Ionicons
                                  name="checkmark"
                                  size={16}
                                  color="#00ff88"
                                  style={styles.modelCheckmark}
                                />
                              )}
                            </TouchableOpacity>
                          ))}
                        </View>
                      )}
                    </View>
                  ))}
                </ScrollView>

                {/* Confirm Button */}
                <TouchableOpacity
                  style={styles.confirmButton}
                  onPress={handleConfirm}
                >
                  <LinearGradient
                    colors={['#00d4ff', '#0066ff']}
                    style={styles.confirmGradient}
                  >
                    <Text style={styles.confirmText}>Conferma Selezione</Text>
                    <Ionicons name="arrow-forward" size={20} color="#ffffff" />
                  </LinearGradient>
                </TouchableOpacity>
              </>
            )}
          </LinearGradient>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    height: '80%',
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    overflow: 'hidden',
  },
  modalGradient: {
    flex: 1,
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 212, 255, 0.2)',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#00d4ff',
    letterSpacing: 2,
  },
  closeButton: {
    padding: 5,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#4a4a6a',
    marginTop: 15,
    fontSize: 14,
  },
  providersContainer: {
    flex: 1,
  },
  providerSection: {
    marginBottom: 20,
  },
  providerCard: {
    backgroundColor: 'rgba(26, 26, 58, 0.5)',
    borderRadius: 15,
    padding: 15,
    borderWidth: 2,
    borderColor: 'rgba(74, 74, 106, 0.3)',
  },
  providerCardSelected: {
    backgroundColor: 'rgba(0, 212, 255, 0.1)',
    borderColor: '#00d4ff',
  },
  providerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  providerName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#4a4a6a',
    flex: 1,
  },
  providerNameSelected: {
    color: '#00d4ff',
  },
  modelsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 15,
    paddingLeft: 10,
  },
  modelChip: {
    backgroundColor: 'rgba(26, 26, 58, 0.8)',
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(74, 74, 106, 0.5)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  modelChipSelected: {
    backgroundColor: 'rgba(0, 255, 136, 0.15)',
    borderColor: '#00ff88',
  },
  modelText: {
    color: '#4a4a6a',
    fontSize: 12,
    fontWeight: '500',
  },
  modelTextSelected: {
    color: '#00ff88',
  },
  modelCheckmark: {
    marginLeft: 2,
  },
  confirmButton: {
    marginTop: 15,
    borderRadius: 15,
    overflow: 'hidden',
    elevation: 5,
  },
  confirmGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 10,
  },
  confirmText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
