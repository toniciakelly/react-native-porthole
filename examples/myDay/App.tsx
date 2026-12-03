import React from 'react';
import { ScrollView, StatusBar, StyleSheet, Text } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { WeatherCard } from './src/widgets/WeatherCard';
import { EmailCard } from './src/widgets/EmailCard';
import { StockTicker } from './src/widgets/StockTicker';
import { TasksCard } from './src/widgets/TasksCard';

// myDay: a native React Native home screen. Weather, email and stocks are
// native widgets with mock data. The task list is a web screen from the
// separate myTasks app, loaded at run time by Porthole.
export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      <Day />
    </SafeAreaProvider>
  );
}

function Day() {
  const insets = useSafeAreaInsets();
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: insets.bottom + 24, paddingHorizontal: 16 }}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.date}>{today}</Text>
      <Text style={styles.heading}>My Day</Text>
      <WeatherCard />
      <EmailCard />
      <StockTicker />
      <TasksCard />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f2f2f7' },
  date: { fontSize: 13, color: '#6c6c70', textTransform: 'uppercase', fontWeight: '600' },
  heading: { fontSize: 32, fontWeight: '700', color: '#1c1c1e', marginBottom: 14 },
});
