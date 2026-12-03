import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { federation } from '@module-federation/vite';

// This is the ONLY build change a web app needs: add the federation plugin
// and list the screens it shares.
export default defineConfig({
  plugins: [
    react(),
    federation({
      name: 'shop',
      dts: false,
      filename: 'remoteEntry.js',
      exposes: {
        './CartScreen': './src/porthole/CartScreen.jsx',
      },
      shared: {
        react: { singleton: true },
        'react-dom': { singleton: true },
      },
    }),
  ],
  build: { target: 'esnext' },
});
