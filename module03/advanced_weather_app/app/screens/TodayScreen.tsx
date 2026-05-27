import React from 'react';
import { View, Text, ScrollView, StyleSheet, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { LineChart } from 'react-native-chart-kit';
import { HourlyWeather, LocationInfo } from '../types';
import { weatherDescription, weatherIcon, weatherIconColor } from '../utils/weather';

type Props = {
  location: LocationInfo | null;
  hourly: HourlyWeather | null;
  error: string | null;
};

const SCREEN_WIDTH = Dimensions.get('window').width;

const CHART_CONFIG = {
  backgroundGradientFrom: '#2C6DB5',
  backgroundGradientTo: '#0E3D73',
  backgroundGradientFromOpacity: 0,
  backgroundGradientToOpacity: 0,
  color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
  labelColor: (opacity = 1) => `rgba(255, 255, 255, ${opacity * 0.6})`,
  decimalPlaces: 0,
  propsForDots: { r: '3', strokeWidth: '0', fill: '#ffffff' },
  propsForBackgroundLines: { stroke: 'rgba(255,255,255,0.08)', strokeDasharray: '' },
  strokeWidth: 2,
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

  const chartItems = todayItems.filter((_, i) => i % 3 === 0);
  const chartLabels = chartItems.map((item) => item.time.slice(11, 13) + 'h');
  const chartData = chartItems.length > 0 ? chartItems.map((item) => item.temp) : [0];

  return (
    <View style={styles.screen}>
      {error ? (
        <BlurView intensity={30} tint="dark" style={styles.errorCard}>
          <Ionicons name="warning-outline" size={20} color="rgba(255,100,100,0.9)" />
          <Text style={styles.errorText}>{error}</Text>
        </BlurView>
      ) : hourly && location ? (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <Text style={styles.cityName}>{location.city}</Text>
          <Text style={styles.region}>{[location.region, location.country].filter(Boolean).join(', ')}</Text>

          {/* Chart card */}
          <BlurView intensity={20} tint="light" style={styles.chartCard}>
            <Text style={styles.chartLabel}>Today temperatures</Text>
            <LineChart
              data={{ labels: chartLabels, datasets: [{ data: chartData }] }}
              width={SCREEN_WIDTH - 32}
              height={160}
              chartConfig={CHART_CONFIG}
              bezier
              withInnerLines={true}
              withOuterLines={false}
              withShadow={false}
              style={styles.chart}
            />
          </BlurView>

          {/* Hourly list */}
          <BlurView intensity={20} tint="light" style={styles.listCard}>
            {todayItems.map((item, index) => (
              <View key={item.time}>
                <View style={styles.row}>
                  <Text style={styles.rowTime}>{item.time.slice(11, 16)}</Text>
                  <Ionicons name={weatherIcon(item.code) as any} size={18} color={weatherIconColor(item.code)} />
                  <Text style={styles.rowTemp}>{item.temp.toFixed(0)}°</Text>
                  <View style={styles.rowWind}>
                    <Ionicons name="speedometer-outline" size={12} color="rgba(255,255,255,0.45)" />
                    <Text style={styles.rowWindText}>{item.wind.toFixed(0)} km/h</Text>
                  </View>
                </View>
                {index < todayItems.length - 1 && <View style={styles.rowDivider} />}
              </View>
            ))}
          </BlurView>
        </ScrollView>
      ) : (
        <View style={styles.emptyState}>
          <Ionicons name="today-outline" size={56} color="rgba(255,255,255,0.2)" />
          <Text style={styles.emptyText}>Search a city to see today's forecast</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: 'transparent' },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 16, paddingVertical: 16, paddingBottom: 32 },
  cityName: { fontSize: 22, fontWeight: '300', color: '#ffffff', textAlign: 'center', letterSpacing: 0.3 },
  region: { fontSize: 13, color: 'rgba(255,255,255,0.55)', textAlign: 'center', marginTop: 3, marginBottom: 16 },
  chartCard: {
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 0.5,
    borderColor: 'rgba(255,255,255,0.2)',
    marginBottom: 12,
    paddingTop: 14,
  },
  chartLabel: {
    color: 'rgba(255,255,255,0.55)',
    fontSize: 12,
    fontWeight: '500',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    textAlign: 'center',
    marginBottom: 4,
  },
  chart: { borderRadius: 0 },
  listCard: {
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 0.5,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 13,
    gap: 12,
  },
  rowTime: { color: 'rgba(255,255,255,0.7)', fontSize: 14, fontWeight: '400', width: 44 },
  rowTemp: { color: '#ffffff', fontSize: 16, fontWeight: '300', width: 44, textAlign: 'center' },
  rowWind: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 4 },
  rowWindText: { color: 'rgba(255,255,255,0.45)', fontSize: 12 },
  rowDivider: { height: 0.5, backgroundColor: 'rgba(255,255,255,0.1)', marginHorizontal: 18 },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 14 },
  emptyText: { fontSize: 15, color: 'rgba(255,255,255,0.3)', textAlign: 'center', paddingHorizontal: 40, fontWeight: '300' },
  errorCard: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, margin: 24, padding: 18, borderRadius: 16, overflow: 'hidden', borderWidth: 0.5, borderColor: 'rgba(255,100,100,0.3)' },
  errorText: { flex: 1, color: 'rgba(255,180,180,0.95)', fontSize: 14, lineHeight: 20 },
});
