import { defineRemotes } from './src/porthole';

// Remotes are registered here, at build time. Only these can be loaded.
export default defineRemotes({
  shop: {
    // The sample web app, served on this computer by "npm run serve:remote".
    entry: 'http://localhost:4174/remoteEntry.js',
    screens: ['./CartScreen'],
  },
});
