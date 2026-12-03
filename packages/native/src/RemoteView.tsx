// STATUS: first draft. It type-checks against the design but has NOT been run
// on a device or simulator yet. The browser spike only proves the shell side.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import type { RemotesConfig } from './remotes';

const PROTOCOL = 1;

export type RemoteViewProps<R extends RemotesConfig, N extends keyof R & string> = {
  remotes: R;
  remote: N;
  screen: R[N]['screens'][number];
  /** Plain JSON data only. Functions cannot cross into the WebView. */
  props?: Record<string, unknown>;
  /** Address of the shell page. Device testing will decide how this is served. */
  shellUri: string;
  onEvent?: (name: string, detail: unknown) => void;
  onError?: (error: { code: string; message?: string }) => void;
  fallback?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
};

export function RemoteView<R extends RemotesConfig, N extends keyof R & string>({
  remotes,
  remote,
  screen,
  props,
  shellUri,
  onEvent,
  onError,
  fallback = null,
  style,
}: RemoteViewProps<R, N>) {
  const web = useRef<WebView>(null);
  const [shellReady, setShellReady] = useState(false);
  const [rendered, setRendered] = useState(false);
  const entry = remotes[remote].entry;
  const origin = useMemo(() => new URL(entry).origin, [entry]);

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
      if (msg.type === 'rendered') setRendered(true);
      if (msg.type === 'event') onEvent?.(msg.payload.name, msg.payload.detail);
      if (msg.type === 'error') onError?.(msg.payload);
    },
    [onEvent, onError],
  );

  return (
    <View style={[styles.fill, style]}>
      <WebView
        ref={web}
        source={{ uri: shellUri }}
        originWhitelist={[origin]}
        onMessage={onMessage}
        // Any address outside the remote's own origin is refused.
        onShouldStartLoadWithRequest={(req) => req.url.startsWith(origin) || req.url === shellUri}
        style={[styles.fill, { opacity: rendered ? 1 : 0, backgroundColor: 'transparent' }]}
      />
      {!rendered && <View style={StyleSheet.absoluteFill}>{fallback}</View>}
    </View>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
