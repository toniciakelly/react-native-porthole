import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { federation } from '@module-federation/vite';

// The shell is the federation HOST. It is built once and shipped inside the
// React Native package. Remotes are registered at run time, so the list here
// is empty.
export default defineConfig({
  base: './',
  plugins: [
    react(),
    federation({
      name: 'porthole_shell',
      dts: false,
      remotes: {},
      shared: {
        react: { singleton: true },
        'react-dom': { singleton: true },
      },
    }),
  ],
  build: { target: 'esnext' },
});
