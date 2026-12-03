import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { federation } from '@module-federation/vite';

// myTasks is a normal Vite web app. The federation plugin is the only build
// change needed to share its task screens with a mobile app.
export default defineConfig({
  plugins: [
    react(),
    federation({
      name: 'myTasks',
      dts: false,
      filename: 'remoteEntry.js',
      exposes: {
        './TasksScreen': './src/porthole/TasksScreen.jsx',
      },
      shared: {
        react: { singleton: true },
        'react-dom': { singleton: true },
      },
    }),
  ],
  build: { target: 'esnext' },
});
