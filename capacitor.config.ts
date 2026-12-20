import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.hancheo.passtape',
  appName: 'PassTape',
  webDir: 'dist',
  plugins: {
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#141a16',
    },
    LocalNotifications: {
      iconColor: '#c9a853',
    },
  },
};

export default config;
