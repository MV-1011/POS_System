// Configuration Service for White Label POS
import { useState, useEffect } from 'react';

export interface RestaurantConfig {
  tenantId: string;
  branding: {
    name: string;
    logo?: string;
    colors: {
      primary: string;
      secondary: string;
      accent: string;
      background: string;
      text: string;
    };
  };
  features: {
    loyaltyProgram: boolean;
    deliveryManagement: boolean;
    inventoryManagement: boolean;
    tableReservations: boolean;
    onlineOrdering: boolean;
    advancedAnalytics: boolean;
  };
  settings: {
    currency: string;
    currencySymbol: string;
    taxRate: number;
    tipOptions: number[];
  };
}

class ConfigurationService {
  private config: RestaurantConfig;
  private listeners: Array<(config: RestaurantConfig) => void> = [];

  constructor() {
    // Default configuration
    this.config = {
      tenantId: 'default',
      branding: {
        name: 'Restaurant POS',
        colors: {
          primary: '#007bff',
          secondary: '#6c757d',
          accent: '#28a745',
          background: '#ffffff',
          text: '#212529'
        }
      },
      features: {
        loyaltyProgram: false,
        deliveryManagement: false,
        inventoryManagement: false,
        tableReservations: false,
        onlineOrdering: false,
        advancedAnalytics: false
      },
      settings: {
        currency: 'GBP',
        currencySymbol: '£',
        taxRate: 0.08,
        tipOptions: [15, 18, 20, 25]
      }
    };
  }

  async loadConfiguration(tenantId: string): Promise<RestaurantConfig> {
    try {
      // For now, return default config with the tenantId
      // In real implementation, fetch from API
      this.config = { ...this.config, tenantId };
      this.notifyListeners();
      this.applyTheme();
      return this.config;
    } catch (error) {
      console.warn('Failed to load configuration, using defaults:', error);
      return this.config;
    }
  }

  getConfiguration(): RestaurantConfig {
    return this.config;
  }

  isFeatureEnabled(featureName: keyof RestaurantConfig['features']): boolean {
    return this.config.features[featureName] || false;
  }

  formatCurrency(amount: number): string {
    const { currencySymbol } = this.config.settings;
    if (isNaN(amount)) {
      amount = 0;
    }
    return `${currencySymbol}${amount.toFixed(2)}`;
  }

  private applyTheme(): void {
    const { colors } = this.config.branding;
    
    // Apply CSS variables
    const root = document.documentElement;
    root.style.setProperty('--color-primary', colors.primary);
    root.style.setProperty('--color-secondary', colors.secondary);
    root.style.setProperty('--color-accent', colors.accent);
    root.style.setProperty('--color-background', colors.background);
    root.style.setProperty('--color-text', colors.text);

    // Update page title
    document.title = this.config.branding.name;
  }

  subscribe(callback: (config: RestaurantConfig) => void): () => void {
    this.listeners.push(callback);
    
    // Return unsubscribe function
    return () => {
      const index = this.listeners.indexOf(callback);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  private notifyListeners(): void {
    this.listeners.forEach(callback => callback(this.config));
  }

  async updateConfiguration(updates: Partial<RestaurantConfig>): Promise<void> {
    try {
      // In real implementation, send to API
      this.config = { ...this.config, ...updates };
      this.notifyListeners();
      this.applyTheme();
    } catch (error) {
      console.error('Failed to update configuration:', error);
      throw error;
    }
  }
}

// Singleton instance
export const configService = new ConfigurationService();

// React Hook for using configuration
export const useConfig = () => {
  const [config, setConfig] = useState<RestaurantConfig>(
    configService.getConfiguration()
  );

  useEffect(() => {
    return configService.subscribe(setConfig);
  }, []);

  return {
    config,
    isFeatureEnabled: configService.isFeatureEnabled.bind(configService),
    formatCurrency: configService.formatCurrency.bind(configService),
    updateConfiguration: configService.updateConfiguration.bind(configService)
  };
};

// Feature flag hook
export const useFeature = (featureName: keyof RestaurantConfig['features']) => {
  const { isFeatureEnabled } = useConfig();
  
  return {
    isEnabled: isFeatureEnabled(featureName),
    canUse: isFeatureEnabled(featureName) // Simplified for now
  };
};