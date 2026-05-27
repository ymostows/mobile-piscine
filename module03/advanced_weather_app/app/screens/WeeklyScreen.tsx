import React from 'react';
import { View, Text, ScrollView, StyleSheet, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { LineChart } from 'react-native-chart-kit';
import { DailyWeather, LocationInfo } from '../types';
import { weatherDescription, weatherIcon, weatherIconColor } from '../utils/weather';

type Props = {
  location: LocationInfo | null;
  daily: DailyWeather | null;
  error: string | null;
};

const SCREEN_WIDTH = Dimensions.get('window').width;
const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function dayLabel(dateStr: string): string {
  return DAY_NAMES[new Date(dateStr + 'T12:00:00').getDay()];
}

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

export default function WeeklyScreen({ location, daily, error }: Props) {
  const chartLabels = daily ? daily.time.map(dayLabel) : [];
  const minData = daily && daily.temperature_2m_min.length > 0 ? daily.temperature_2m_min : [0];
  const maxData = daily && daily.temperature_2m_max.length > 0 ? daily.temperature_2m_max : [0];

  return (
    <View style={styles.screen}>
      {error ? (
        <BlurView intensity={30} tint="dark" style={styles.errorCard}>
          <Ionicons name="warning-outline" size={20} color="rgba(255,100,100,0.9)" />
          <Text style={styles.errorText}>{error}</Text>
        </BlurView>
      ) : daily && location ? (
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
            <Text style={styles.chartLabel}>Weekly temperatures</Text>
            <LineChart
              data={{
                labels: chartLabels,
                datasets: [
                  { data: minData, color: (opacity = 1) => `rgba(120, 210, 255, ${opacity})`, strokeWidth: 2 },
                  { data: maxData, color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`, strokeWidth: 2 },
                ],
                legend: ['Min', 'Max'],
              }}
              width={SCREEN_WIDTH - 32}
              height={180}
              chartConfig={CHART_CONFIG}
              bezier
              withInnerLines={true}
              withOuterLines={false}
              withShadow={false}
              style={styles.chart}
            />
          </BlurView>

          {/* Daily list */}
          <BlurView intensity={20} tint="light" style={styles.listCard}>
            {daily.time.map((date, i) => (
              <View key={date}>
                <View style={styles.row}>
                  <View style={styles.dayBlock}>
                    <Text style={styles.dayName}>{dayLabel(date)}</Text>
                    <Text style={styles.dayDate}>{date.slice(5).replace('-', '/')}</Text>
                  </View>
                  <Ionicons name={weatherIcon(daily.weathercode[i]) as any} size={20} color={weatherIconColor(daily.weathercode[i])} />
                  <Text style={styles.rowDesc} numberOfLines={1}>{weatherDescription(daily.weathercode[i])}</Text>
                  <View style={styles.tempsBlock}>
                    <Text style={styles.minTemp}>{daily.temperature_2m_min[i].toFixed(0)}°</Text>
                    <Text style={styles.tempSlash}>/</Text>
                    <Text style={styles.maxTemp}>{daily.temperature_2m_max[i].toFixed(0)}°</Text>
                  </View>
                </View>
                {i < daily.time.length - 1 && <View style={styles.rowDivider} />}
              </View>
            ))}
          </BlurView>
        </ScrollView>
      ) : (
        <View style={styles.emptyState}>
          <Ionicons name="calendar-outline" size={56} color="rgba(255,255,255,0.2)" />
          <Text style={styles.emptyText}>Search a city to see the weekly forecast</Text>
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
    paddingVertical: 14,
    gap: 10,
  },
  dayBlock: { width: 48 },
  dayName: { color: '#ffffff', fontSize: 14, fontWeight: '500' },
  dayDate: { color: 'rgba(255,255,255,0.45)', fontSize: 11, marginTop: 1 },
  rowDesc: { flex: 1, color: 'rgba(255,255,255,0.55)', fontSize: 13, fontWeight: '300' },
  tempsBlock: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  minTemp: { color: 'rgba(120,210,255,0.9)', fontSize: 15, fontWeight: '300' },
  tempSlash: { color: 'rgba(255,255,255,0.25)', fontSize: 14, marginHorizontal: 1 },
  maxTemp: { color: 'rgba(255,255,255,0.9)', fontSize: 15, fontWeight: '300' },
  rowDivider: { height: 0.5, backgroundColor: 'rgba(255,255,255,0.1)', marginHorizontal: 18 },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 14 },
  emptyText: { fontSize: 15, color: 'rgba(255,255,255,0.3)', textAlign: 'center', paddingHorizontal: 40, fontWeight: '300' },
  errorCard: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, margin: 24, padding: 18, borderRadius: 16, overflow: 'hidden', borderWidth: 0.5, borderColor: 'rgba(255,100,100,0.3)' },
  errorText: { flex: 1, color: 'rgba(255,180,180,0.95)', fontSize: 14, lineHeight: 20 },
});
