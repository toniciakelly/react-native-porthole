# Porthole

Load existing React web screens into a React Native app at run time, using Module Federation inside a WebView.

**Status: early research prototype. Not ready for use.**

## The idea

- Your **web app** (Vite) adds the official `@module-federation/vite` plugin and lists the screens it shares.
- Your **mobile app** lists its remotes in a config file and renders `<RemoteView>`.
- Inside the WebView runs a small prebuilt web page, the **shell**. It is the federation host. It loads the screen, shares one copy of React 19 with it, and passes props and events over a message bridge.

The React Native app cannot be the federation host itself, because its JavaScript engine has no web page to draw on.

## Where remotes are registered

Remotes are registered at **build time**, in a config file in the mobile app:

```ts
// remotes.config.ts
import { defineRemotes } from 'react-native-porthole';

export default defineRemotes(
  {
    shop: { entry: 'https://app.example.com/remoteEntry.js', screens: ['./CartScreen'] },
  },
  // Used in development builds only. Ignored in release builds.
  { devEntries: { shop: 'http://localhost:4174/remoteEntry.js' } },
);
```

The names and addresses are fixed inside the app, so a shipped app can only load from that list. What happens at run time is the download of the screen's code, which is what lets the web team update a screen without an app release. The shell is told which registered remote to load when a `<RemoteView>` mounts. There is no way to add a new address at run time in a release build.

## What is in this repository

| Path | What it is | State |
| --- | --- | --- |
| `packages/native` | The plugin: the `<RemoteView>` component and `defineRemotes`. This is the only folder published to npm. | Works on the iOS simulator and a real iPhone. Android untested. |
| `packages/shell` | The federation host page that runs in the WebView. Builds to one self-contained HTML file. | Works |
| `examples/remote-app` | **myTasks**: a Vite + React 19 task app (list and details page), exposed as a remote | Works |
| `examples/host-app` | **myDay**: a React Native home screen with native weather, email and stock widgets, plus the myTasks screens loaded remotely | Works on the iOS simulator and a real iPhone. See its README. |
| `spikes/browser-federation.mjs` | Checks that the shell loads the remote and shares React, with and without CORS | Passing |
| `spikes/tasks-screens.mjs` | Checks every myTasks action through the shell | Passing |

## Run the experiment

```sh
npm install
npm run build
npm run spike:browser   # needs Playwright with Chromium
npm run spike:tasks
```

## What the experiment has shown so far (headless Chromium only)

- The prebuilt shell loads a screen from a separately built Vite remote that it knew nothing about at build time.
- Both share one React 19 instance. The remote does not download its own copy of `react-dom`.
- Props go in, events come out, state survives a props update, the remote's CSS applies, and a wrong protocol version is rejected.
- If shell and remote are on different addresses, the remote's server must send CORS headers. Without them loading fails.
- If the shell is served as if it lived on the remote's address, no CORS headers are needed. The shell is one HTML file with its JavaScript inlined, so a WebView can load it from a string with the remote's address as its base URL.

## First simulator result (iPhone 17 Pro simulator, iOS 26.3.1, development build)

- The remote screen rendered inside the native app, loaded from a string with the remote's address as base URL. No CORS headers were needed.
- Time from mount to rendered: 1379 ms on first open, about 890 ms on later launches. The remote was served from localhost, so real network time is not included.

## Not yet tested

- Taps and prop updates on the simulator, Android, and real phones
- A remote on a real https address
- Login cookie handoff
- How to serve the shell on the remote's address inside a real WebView
- A remote built against a different React 19 version than the shell
- Speed on real devices
