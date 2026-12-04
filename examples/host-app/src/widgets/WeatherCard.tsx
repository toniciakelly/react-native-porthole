import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Card } from './Card';
import { weather } from '../mock';

export function WeatherCard() {
  return (
    <Card title="Weather" right={weather.city}>
      <View style={styles.row}>
        <Text style={styles.temp}>{weather.temperature}°</Text>
        <View>
          <Text style={styles.condition}>{weather.condition}</Text>
          <Text style={styles.range}>
            High {weather.high}° · Low {weather.low}°
          </Text>
        </View>
      </View>
      <View style={styles.hours}>
        {weather.hourly.map((h) => (
          <View key={h.time} style={styles.hour}>
            <Text style={styles.hourTime}>{h.time}</Text>
            <Text style={styles.hourTemp}>{h.temp}°</Text>
          </View>
        ))}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  temp: { fontSize: 44, fontWeight: '300', color: '#1c1c1e' },
  condition: { fontSize: 17, color: '#1c1c1e' },
  range: { fontSize: 13, color: '#6c6c70', marginTop: 2 },
  hours: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  hour: { alignItems: 'center' },
  hourTime: { fontSize: 12, color: '#6c6c70' },
  hourTemp: { fontSize: 15, color: '#1c1c1e', marginTop: 2 },
});
