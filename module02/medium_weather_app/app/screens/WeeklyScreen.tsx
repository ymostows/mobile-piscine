import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { DailyWeather, LocationInfo } from '../types';
import { weatherDescription } from '../utils/weather';

type Props = {
  location: LocationInfo | null;
  daily: DailyWeather | null;
  error: string | null;
};

export default function WeeklyScreen({ location, daily, error }: Props) {
  return (
    <View style={styles.screen}>
      {error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : daily && location ? (
        <ScrollView style={styles.scrollContainer} contentContainerStyle={styles.scrollContent}>
          <Text style={styles.cityName}>{location.city}</Text>
          <Text style={styles.subText}>{location.region}</Text>
          <Text style={styles.subText}>{location.country}</Text>
          {daily.time.map((date, i) => (
            <View key={date} style={styles.dayRow}>
              <Text style={styles.dayDate}>{date}</Text>
              <Text style={styles.dayTemp}>
                {daily.temperature_2m_min[i].toFixed(1)}°C {daily.temperature_2m_max[i].toFixed(1)}°C
              </Text>
              <Text style={styles.dayDesc}>{weatherDescription(daily.weathercode[i])}</Text>
            </View>
          ))}
        </ScrollView>
      ) : (
        <Text style={styles.placeholderText}>Weekly</Text>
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
  dayRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  dayDate: { color: '#fff', width: 90, fontSize: 13 },
  dayTemp: { color: '#fff', width: 100, fontSize: 13 },
  dayDesc: { color: '#ccc', flex: 1, fontSize: 13, textAlign: 'right' },
});
