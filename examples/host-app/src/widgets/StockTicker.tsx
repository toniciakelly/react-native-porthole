import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Card } from './Card';
import { stocks } from '../mock';

type Quote = { symbol: string; price: number; open: number };

// A mock ticker: prices drift a little every two seconds.
export function StockTicker() {
  const [quotes, setQuotes] = useState<Quote[]>(() => stocks.map((s) => ({ ...s, open: s.price })));

  useEffect(() => {
    const timer = setInterval(() => {
      setQuotes((qs) => qs.map((q) => ({ ...q, price: Math.max(1, q.price * (1 + (Math.random() - 0.5) * 0.01)) })));
    }, 2000);
    return () => clearInterval(timer);
  }, []);

  return (
    <Card title="Stocks" right="Mock data">
      <View style={styles.row}>
        {quotes.map((q) => {
          const change = ((q.price - q.open) / q.open) * 100;
          const up = change >= 0;
          return (
            <View key={q.symbol} style={styles.quote}>
              <Text style={styles.symbol}>{q.symbol}</Text>
              <Text style={styles.price}>{q.price.toFixed(2)}</Text>
              <Text style={[styles.change, { color: up ? '#1a7f37' : '#c62828' }]}>
                {up ? '▲' : '▼'} {Math.abs(change).toFixed(2)}%
              </Text>
            </View>
          );
        })}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  quote: { alignItems: 'flex-start' },
  symbol: { fontSize: 13, fontWeight: '700', color: '#1c1c1e' },
  price: { fontSize: 16, color: '#1c1c1e', marginTop: 2, fontVariant: ['tabular-nums'] },
  change: { fontSize: 12, marginTop: 2, fontVariant: ['tabular-nums'] },
});
