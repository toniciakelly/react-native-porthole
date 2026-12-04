import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export function Card({ title, right, children }: { title: string; right?: string; children: React.ReactNode }) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        {right ? <Text style={styles.right}>{right}</Text> : null}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#fff', borderRadius: 14, padding: 14, marginBottom: 12 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  title: { fontSize: 13, fontWeight: '600', color: '#6c6c70', textTransform: 'uppercase', letterSpacing: 0.5 },
  right: { fontSize: 13, color: '#6c6c70' },
});
