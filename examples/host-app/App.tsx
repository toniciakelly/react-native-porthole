import React, { useState } from 'react';
import { Button, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { RemoteView } from './src/porthole';
import remotes from './remotes.config';

// Test app: a native header and footer with a remote web screen in between.
export default function App() {
  const [cartId, setCartId] = useState('A-42');
  const [log, setLog] = useState<string[]>(['waiting for the remote screen...']);
  const add = (line: string) => {
    console.log(`[porthole] ${line}`);
    setLog((l) => [line, ...l].slice(0, 4));
  };

  return (
    <SafeAreaView style={styles.fill}>
      <Text style={styles.title}>Native header (React Native)</Text>
      <View style={styles.fill}>
        <RemoteView
          remotes={remotes}
          remote="shop"
          screen="./CartScreen"
          props={{ cartId }}
          onRendered={({ ms, reactVersion }) => add(`rendered in ${ms} ms, web React ${reactVersion}`)}
          onEvent={(name, detail) => add(`event ${name} ${JSON.stringify(detail)}`)}
          onError={(e) => add(`ERROR ${e.code} ${e.message ?? ''}`)}
          fallback={<Text style={styles.loading}>Loading remote screen...</Text>}
        />
      </View>
      <View style={styles.footer}>
        <Button title="Native button: change cart" onPress={() => setCartId((c) => (c === 'A-42' ? 'B-7' : 'A-42'))} />
        {log.map((line, i) => (
          <Text key={i} style={styles.log}>
            {line}
          </Text>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  title: { fontSize: 18, fontWeight: '600', padding: 12 },
  loading: { padding: 16 },
  footer: { padding: 12, borderTopWidth: 1, borderColor: '#ccc' },
  log: { fontSize: 12, color: '#333', marginTop: 4 },
});
