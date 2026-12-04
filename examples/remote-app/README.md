# remote-app: the myTasks example

myTasks is a normal Vite + React 19 web app: a task list and a task details page. All data is mocked and kept in the browser's local storage.

It is also a federation **remote**. Two things make its screens loadable inside a mobile app:

1. `vite.config.js` adds the official `@module-federation/vite` plugin and exposes `./TasksScreen`.
2. `src/porthole/TasksScreen.jsx` is a small wrapper that supplies what the website normally wraps around the screens (the data store and a router). The screens themselves are not changed.

## Run it

From the repository root:

```sh
npm install
npm run build
npm run serve:remote     # http://localhost:4180
```

Open http://localhost:4180 to use it as a website. The mobile example in `examples/host-app` loads the same screens at run time.
