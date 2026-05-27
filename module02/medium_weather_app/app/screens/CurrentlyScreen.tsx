import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { CurrentWeather, LocationInfo } from '../types';
import { weatherDescription } from '../utils/weather';

type Props = {
  location: LocationInfo | null;
  current: CurrentWeather | null;
  error: string | null;
};

export default function CurrentlyScreen({ location, current, error }: Props) {
  return (
    <View style={styles.screen}>
      {error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : current && location ? (
        <View style={styles.dataContainer}>
          <Text style={styles.cityName}>{location.city}</Text>
          <Text style={styles.subText}>{location.region}</Text>
          <Text style={styles.subText}>{location.country}</Text>
          <Text style={styles.temperature}>{current.temperature.toFixed(1)}°C</Text>
          <Text style={styles.description}>{weatherDescription(current.weathercode)}</Text>
          <Text style={styles.subText}>{current.windspeed.toFixed(1)} km/h</Text>
        </View>
      ) : (
        <Text style={styles.placeholderText}>Currently</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#202020' },
  dataContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  placeholderText: { fontSize: 24, fontWeight: 'bold', color: '#fff', textAlign: 'center', marginTop: 'auto', marginBottom: 'auto' },
  errorText: { color: '#e74c3c', fontSize: 15, textAlign: 'center', paddingHorizontal: 24, marginTop: 'auto', marginBottom: 'auto' },
  cityName: { fontSize: 22, fontWeight: 'bold', color: '#fff', marginBottom: 4 },
  subText: { fontSize: 14, color: '#bbb', marginBottom: 2 },
  temperature: { fontSize: 48, fontWeight: 'bold', color: '#fff', marginTop: 16 },
  description: { fontSize: 18, color: '#ccc', marginTop: 4 },
});
