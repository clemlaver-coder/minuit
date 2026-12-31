import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.minuit.app',
  appName: 'Minuit',
  webDir: 'dist',
  plugins: {
    SystemBars: {
      // L'application est toujours sombre : icônes claires dans les barres système.
      style: 'DARK',
      // Les marges de sécurité sont appliquées en CSS via --safe-area-inset-*.
      insetsHandling: 'css',
      initialViewportFitValueHint: 'cover',
    },
  },
};

export default config;
