import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.souza.iptv',
  appName: 'Souza IPTV',
  webDir: 'dist',
  server: {
    // Permite conexões HTTP puras no Android (essencial para streams IPTV antigos)
    cleartext: true,
    androidScheme: 'https',
  },
  android: {
    allowMixedContent: true,
    captureInput: true,
    webContentsDebuggingEnabled: true,
  },
};

export default config;
