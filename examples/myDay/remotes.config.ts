import { defineRemotes } from './src/porthole';

// Remotes are registered here, at build time. Only these can be loaded.
export default defineRemotes({
  myTasks: {
    // The myTasks web app, served on this computer by "npm run serve:my-tasks".
    entry: 'http://localhost:4180/remoteEntry.js',
    screens: ['./TasksScreen'],
  },
});
