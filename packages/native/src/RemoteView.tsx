// STATUS: first draft. It type-checks against the design but has NOT been run
// on a device or simulator yet. The browser spike only proves the shell side.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { WebView as RNWebView, type WebViewMessageEvent } from 'react-native-webview';
import { normalizeEntry, type RemotesConfig } from './remotes';
// @ts-ignore generated file (built from packages/shell)
import shellHtml from './shellHtml';

// The package types default the generic to `undefined`, which makes props `never` under strict mode.
const WebView = RNWebView<{}>;
type WebView = RNWebView<{}>;

const PROTOCOL = 1;

export type RemoteViewProps<R extends RemotesConfig, N extends keyof R & string> = {
  remotes: R;
  remote: N;
  screen: R[N]['screens'][number];
  /** Plain JSON data only. Functions cannot cross into the WebView. */
  props?: Record<string, unknown>;
  /** Called once the remote screen has drawn. `ms` counts from when this view mounted. */
  onRendered?: (info: { ms: number; reactVersion?: string }) => void;
  onEvent?: (name: string, detail: unknown) => void;
  onError?: (error: { code: string; message?: string }) => void;
  fallback?: React.ReactNode;
  /**
   * When true, the view is exactly as tall as the web content and does not
   * scroll by itself. Use this to place a remote screen inside a native
   * ScrollView. When false (default), the view fills its parent.
   */
  autoHeight?: boolean;
  /** Height used with `autoHeight` until the web content reports its size. */
  minHeight?: number;
  style?: StyleProp<ViewStyle>;
};

export function RemoteView<R extends RemotesConfig, N extends keyof R & string>({
  remotes,
  remote,
  screen,
  props,
  onRendered,
  onEvent,
  onError,
  fallback = null,
  autoHeight = false,
  minHeight = 120,
  style,
}: RemoteViewProps<R, N>) {
  const web = useRef<WebView>(null);
  const [shellReady, setShellReady] = useState(false);
  const [rendered, setRendered] = useState(false);
  const [contentHeight, setContentHeight] = useState(0);
  const entry = normalizeEntry(remotes[remote].entry);
  // "scheme://host[:port]" without relying on the URL class, which is incomplete in React Native.
  const origin = useMemo(() => (/^[a-z]+:\/\/[^/]+/i.exec(entry) || [''])[0], [entry]);
  // The shell is loaded from a string but told it lives on the remote's own
  // address. Then the remote's code, API calls and cookies are all same-origin.
  const baseUrl = `${origin}/__porthole__/`;
  const startedAt = useRef(Date.now());

  const post = useCallback((type: string, payload: unknown) => {
    const msg = JSON.stringify({ porthole: PROTOCOL, type, payload });
    web.current?.injectJavaScript(`window.__portholeReceive(${JSON.stringify(msg)});true;`);
  }, []);

  useEffect(() => {
    if (shellReady) post('mount', { name: remote, entry, module: screen, props: props ?? {} });
    // Props changes are sent separately below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shellReady, remote, entry, screen]);

  useEffect(() => {
    if (rendered) post('props', props ?? {});
  }, [rendered, props, post]);

  // Never leave the person staring at a loading state with no explanation.
  useEffect(() => {
    if (rendered) return;
    const timer = setTimeout(
      () => onError?.({ code: 'timeout', message: `The remote screen did not appear within 15 seconds (${entry})` }),
      15000,
    );
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rendered, entry]);

  const onMessage = useCallback(
    (e: WebViewMessageEvent) => {
      let msg: { porthole?: number; type?: string; payload?: any };
      try {
        msg = JSON.parse(e.nativeEvent.data);
      } catch {
        return;
      }
      if (msg.porthole !== PROTOCOL) return;
      if (msg.type === 'ready') setShellReady(true);
      if (msg.type === 'rendered') {
        setRendered(true);
        onRendered?.({ ms: Date.now() - startedAt.current, reactVersion: msg.payload?.reactVersion });
      }
      if (msg.type === 'size' && typeof msg.payload?.height === 'number') setContentHeight(msg.payload.height);
      if (msg.type === 'event') onEvent?.(msg.payload.name, msg.payload.detail);
      if (msg.type === 'error') onError?.(msg.payload);
    },
    [onEvent, onError, onRendered],
  );

  return (
    <View style={[autoHeight ? { height: Math.max(contentHeight, rendered ? 0 : minHeight) } : styles.fill, style]}>
      <WebView
        ref={web}
        source={{ html: shellHtml, baseUrl }}
        // The library opens any address outside this list in the phone's browser.
        // We never want that, so everything is let through here and checked below.
        originWhitelist={['*']}
        onMessage={onMessage}
        scrollEnabled={!autoHeight}
        onShouldStartLoadWithRequest={(req: { url: string }) => {
          const url = normalizeEntry(req.url);
          const allowed = url === origin || url.startsWith(`${origin}/`) || url.startsWith('about:');
          if (!allowed) onError?.({ code: 'navigation_blocked', message: `Blocked a page change to ${req.url}` });
          return allowed;
        }}
        onError={(e: { nativeEvent: { description?: string } }) =>
          onError?.({ code: 'webview_load_failed', message: e.nativeEvent.description })
        }
        onHttpError={(e: { nativeEvent: { statusCode?: number; url?: string } }) =>
          onError?.({ code: 'webview_http_error', message: `${e.nativeEvent.statusCode} ${e.nativeEvent.url}` })
        }
        style={[styles.fill, { opacity: rendered ? 1 : 0, backgroundColor: 'transparent' }]}
      />
      {!rendered && <View style={StyleSheet.absoluteFill}>{fallback}</View>}
    </View>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
