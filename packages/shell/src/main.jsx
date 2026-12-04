import { Component, Suspense, lazy, useEffect, useState, version as reactVersion } from 'react';
import { createRoot } from 'react-dom/client';
import { loadScreen } from './federation.js';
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
    cache.set(
      key,
      lazy(async () => {
        const mod = await loadScreen(name, entry, module);
        if (!mod) throw new Error(`Remote ${name}/${module} did not load`);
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
    // Measure the content itself, not the page, so the height can also shrink.
    const root = document.getElementById('porthole-root');
    const ro = new ResizeObserver(() => send('size', { height: Math.ceil(root.getBoundingClientRect().height) }));
    ro.observe(root);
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
