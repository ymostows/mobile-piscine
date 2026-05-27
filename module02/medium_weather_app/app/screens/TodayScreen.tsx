import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { HourlyWeather, LocationInfo } from '../types';
import { weatherDescription } from '../utils/weather';

type Props = {
  location: LocationInfo | null;
  hourly: HourlyWeather | null;
  error: string | null;
};

export default function TodayScreen({ location, hourly, error }: Props) {
  const today = new Date().toISOString().slice(0, 10);
  const todayItems = hourly
    ? hourly.time
        .map((t, i) => ({
          time: t,
          temp: hourly.temperature_2m[i],
          wind: hourly.windspeed_10m[i],
          code: hourly.weathercode[i],
        }))
        .filter((item) => item.time.startsWith(today))
    : [];

  return (
    <View style={styles.screen}>
      {error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : hourly && location ? (
        <ScrollView style={styles.scrollContainer} contentContainerStyle={styles.scrollContent}>
          <Text style={styles.cityName}>{location.city}</Text>
          <Text style={styles.subText}>{location.region}</Text>
          <Text style={styles.subText}>{location.country}</Text>
          {todayItems.map((item) => (
            <View key={item.time} style={styles.hourRow}>
              <Text style={styles.hourTime}>{item.time.slice(11, 16)}</Text>
              <Text style={styles.hourTemp}>{item.temp.toFixed(1)}°C</Text>
              <Text style={styles.hourDesc}>{weatherDescription(item.code)}</Text>
              <Text style={styles.hourWind}>{item.wind.toFixed(1)} km/h</Text>
            </View>
          ))}
        </ScrollView>
      ) : (
        <Text style={styles.placeholderText}>Today</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#202020' },
  scrollContainer: { flex: 1 },
  scrollContent: { paddingHorizontal: 20, paddingVertical: 16 },
  placeholderText: { fontSize: 24, fontWeight: 'bold', color: '#fff', textAlign: 'center', marginTop: 'auto', marginBottom: 'auto' },
  errorText: { color: '#e74c3c', fontSize: 15, textAlign: 'center', paddingHorizontal: 24, marginTop: 'auto', marginBottom: 'auto' },
  cityName: { fontSize: 22, fontWeight: 'bold', color: '#fff', marginBottom: 4 },
  subText: { fontSize: 14, color: '#bbb', marginBottom: 2 },
  hourRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  hourTime: { color: '#fff', width: 50, fontSize: 13 },
  hourTemp: { color: '#fff', width: 60, fontSize: 13 },
  hourDesc: { color: '#ccc', flex: 1, fontSize: 13 },
  hourWind: { color: '#aaa', width: 70, fontSize: 13, textAlign: 'right' },
});
