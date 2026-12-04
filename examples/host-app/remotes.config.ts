import { defineRemotes } from './src/porthole';
// Written by "npm run use-lan" so a real phone can reach this computer. Empty by default.
import devEntries from './dev-remote.json';

// Remotes are registered here, at build time. Only these can be loaded.
// NOTE: this example points at a local server. A real app would list https addresses.
export default defineRemotes(
  {
    myTasks: {
      // The myTasks web app (examples/remote-app), served on this computer by "npm run serve:remote".
      entry: 'http://localhost:4180/remoteEntry.js',
      screens: ['./TasksScreen'],
    },
  },
  // Development builds only. Ignored in release builds.
  { devEntries: devEntries as { myTasks?: string } },
);
