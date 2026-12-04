import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { Card } from './Card';
import { latestEmail } from '../mock';

export function EmailCard() {
  return (
    <Card title="Latest email" right={`${latestEmail.unread} unread`}>
      <Text style={styles.subject} numberOfLines={2}>
        {latestEmail.subject}
      </Text>
      <Text style={styles.meta}>
        {latestEmail.from} · {latestEmail.receivedAt}
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  subject: { fontSize: 17, fontWeight: '600', color: '#1c1c1e' },
  meta: { fontSize: 13, color: '#6c6c70', marginTop: 4 },
});
