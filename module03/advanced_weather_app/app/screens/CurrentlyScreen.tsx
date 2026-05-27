import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { CurrentWeather, LocationInfo } from '../types';
import { weatherDescription, weatherIcon, weatherIconColor } from '../utils/weather';

type Props = {
  location: LocationInfo | null;
  current: CurrentWeather | null;
  error: string | null;
};

export default function CurrentlyScreen({ location, current, error }: Props) {
  return (
    <View style={styles.screen}>
      {error ? (
        <BlurView intensity={30} tint="dark" style={styles.errorCard}>
          <Ionicons name="warning-outline" size={20} color="rgba(255,100,100,0.9)" />
          <Text style={styles.errorText}>{error}</Text>
        </BlurView>
      ) : current && location ? (
        <View style={styles.content}>
          {/* Location */}
          <View style={styles.locationBlock}>
            <Text style={styles.cityName}>{location.city}</Text>
            <Text style={styles.region}>
              {[location.region, location.country].filter(Boolean).join(', ')}
            </Text>
          </View>

          {/* Temperature */}
          <Text style={styles.temperature}>{current.temperature.toFixed(1)}°</Text>

          {/* Condition + icon */}
          <Text style={styles.condition}>{weatherDescription(current.weathercode)}</Text>
          <Ionicons
            name={weatherIcon(current.weathercode) as any}
            size={72}
            color={weatherIconColor(current.weathercode)}
            style={styles.weatherIcon}
          />

          {/* Wind pill */}
          <BlurView intensity={25} tint="light" style={styles.windPill}>
            <Ionicons name="speedometer-outline" size={15} color="rgba(255,255,255,0.75)" />
            <Text style={styles.windText}>{current.windspeed.toFixed(1)} km/h</Text>
          </BlurView>
        </View>
      ) : (
        <View style={styles.emptyState}>
          <Ionicons name="cloud-outline" size={56} color="rgba(255,255,255,0.2)" />
          <Text style={styles.emptyText}>Search a city or use geolocation</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  locationBlock: {
    alignItems: 'center',
    marginBottom: 8,
  },
  cityName: {
    fontSize: 32,
    fontWeight: '300',
    color: '#ffffff',
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  region: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.65)',
    marginTop: 4,
    textAlign: 'center',
  },
  temperature: {
    fontSize: 96,
    fontWeight: '100',
    color: '#ffffff',
    letterSpacing: -4,
    marginTop: 8,
    lineHeight: 110,
  },
  condition: {
    fontSize: 20,
    fontWeight: '300',
    color: 'rgba(255,255,255,0.85)',
    letterSpacing: 0.3,
    marginTop: 4,
  },
  weatherIcon: {
    marginVertical: 28,
  },
  windPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 0.5,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  windText: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.8)',
    fontWeight: '400',
  },
  emptyState: {
    alignItems: 'center',
    gap: 14,
  },
  emptyText: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.3)',
    textAlign: 'center',
    paddingHorizontal: 40,
    fontWeight: '300',
  },
  errorCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    margin: 24,
    padding: 18,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 0.5,
    borderColor: 'rgba(255,100,100,0.3)',
  },
  errorText: {
    flex: 1,
    color: 'rgba(255,180,180,0.95)',
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400',
  },
});
