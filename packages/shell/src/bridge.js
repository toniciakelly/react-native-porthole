// The message bridge between the shell (web) and the React Native app.
// Only plain JSON crosses. Every message carries the protocol version.
export const PROTOCOL = 1;

const listeners = new Set();

export function send(type, payload) {
  const msg = JSON.stringify({ porthole: PROTOCOL, type, payload });
  if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(msg);
  // Kept for tests that run in a normal browser.
  (window.__portholeOutbox ||= []).push(JSON.parse(msg));
}

export function onMessage(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

// The native side calls this through injectJavaScript.
window.__portholeReceive = (raw) => {
  const msg = typeof raw === 'string' ? JSON.parse(raw) : raw;
  if (!msg || msg.porthole !== PROTOCOL) {
    send('error', { code: 'protocol_mismatch', expected: PROTOCOL, got: msg && msg.porthole });
    return;
  }
  listeners.forEach((fn) => fn(msg));
};
