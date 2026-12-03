import React, { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { Card } from './Card';
import { RemoteView } from '../porthole';
import remotes from '../../remotes.config';

// The only widget that is NOT native. The task list and the task details page
// are web screens from the separate myTasks app, loaded at run time.
export function TasksCard() {
  const [summary, setSummary] = useState('Loading...');
  const [error, setError] = useState<string | null>(null);

  return (
    <Card title="Tasks" right={summary}>
      {error ? <Text style={styles.error}>Could not load tasks: {error}</Text> : null}
      <RemoteView
        remotes={remotes}
        remote="myTasks"
        screen="./TasksScreen"
        autoHeight
        fallback={<Text style={styles.loading}>Loading tasks...</Text>}
        onRendered={({ ms, reactVersion }) => console.log(`[porthole] rendered in ${ms} ms, web React ${reactVersion}`)}
        onError={(e) => {
          console.log(`[porthole] ERROR ${e.code} ${e.message ?? ''}`);
          setError(e.message ?? e.code);
        }}
        onEvent={(name, detail) => {
          console.log(`[porthole] event ${name} ${JSON.stringify(detail)}`);
          if (name === 'tasks-changed') {
            const { total, done } = detail as { total: number; done: number };
            setSummary(`${done} of ${total} done`);
          }
        }}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  loading: { color: '#6c6c70', paddingVertical: 8 },
  error: { color: '#c62828', marginBottom: 8 },
});
