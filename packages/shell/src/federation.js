import { createInstance } from '@module-federation/runtime';
import * as React from 'react';
import * as ReactDOM from 'react-dom';
import * as ReactDOMClient from 'react-dom/client';
import * as JsxRuntime from 'react/jsx-runtime';

// The shell offers its own React to every remote, so React downloads once.
const share = (lib) => ({
  version: React.version,
  scope: 'default',
  lib: () => lib,
  shareConfig: { singleton: true, requiredVersion: `^${React.version}` },
});

export const federation = createInstance({
  name: 'porthole_shell',
  remotes: [],
  shared: {
    react: share(React),
    'react-dom': share(ReactDOM),
    'react-dom/client': share(ReactDOMClient),
    'react/jsx-runtime': share(JsxRuntime),
  },
});

export function loadScreen(name, entry, module) {
  federation.registerRemotes([{ name, entry, type: 'module' }]);
  return federation.loadRemote(`${name}/${module.replace(/^\.\//, '')}`);
}
