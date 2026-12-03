import { Component, Suspense, lazy, useEffect, useState, version as reactVersion } from 'react';
import { createRoot } from 'react-dom/client';
import { loadRemote, registerRemotes } from '@module-federation/runtime';
import { PROTOCOL, onMessage, send } from './bridge.js';

class ErrorBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error) {
    send('error', { code: 'render_failed', message: String(error && error.message) });
  }
  render() {
    return this.state.error ? null : this.props.children;
  }
}

const cache = new Map();
function remoteComponent(name, entry, module) {
  const key = `${name}|${entry}|${module}`;
  if (!cache.has(key)) {
    registerRemotes([{ name, entry, type: 'module' }], { force: false });
    const id = `${name}/${module.replace(/^\.\//, '')}`;
    cache.set(
      key,
      lazy(async () => {
        const mod = await loadRemote(id);
        if (!mod) throw new Error(`Remote ${id} did not load`);
        return mod;
      }),
    );
  }
  return cache.get(key);
}

const host = {
  emit: (name, detail) => send('event', { name, detail }),
};

function Ready({ children }) {
  useEffect(() => {
    send('rendered', { reactVersion });
  }, []);
  return children;
}

function App() {
  // { name, entry, module, props } sent by the native side.
  const [view, setView] = useState(window.__portholeInitial || null);

  useEffect(
    () =>
      onMessage((msg) => {
        if (msg.type === 'mount') setView(msg.payload);
        if (msg.type === 'props') setView((v) => (v ? { ...v, props: msg.payload } : v));
      }),
    [],
  );

  useEffect(() => {
    const ro = new ResizeObserver(() => send('size', { height: document.documentElement.scrollHeight }));
    ro.observe(document.documentElement);
    send('ready', { protocol: PROTOCOL, reactVersion });
    return () => ro.disconnect();
  }, []);

  if (!view) return null;
  const Remote = remoteComponent(view.name, view.entry, view.module);
  return (
    <ErrorBoundary key={`${view.name}/${view.module}`}>
      <Suspense fallback={null}>
        <Ready>
          <Remote {...view.props} host={host} />
        </Ready>
      </Suspense>
    </ErrorBoundary>
  );
}

createRoot(document.getElementById('porthole-root')).render(<App />);
