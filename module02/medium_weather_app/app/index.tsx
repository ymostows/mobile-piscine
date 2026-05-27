import React, { useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import * as Location from 'expo-location';

import { CityResult, LocationInfo, CurrentWeather, HourlyWeather, DailyWeather } from './types';
import { fetchWeather, reverseGeocode, searchCities } from './services/api';
import CurrentlyScreen from './screens/CurrentlyScreen';
import TodayScreen from './screens/TodayScreen';
import WeeklyScreen from './screens/WeeklyScreen';

const Tab = createMaterialTopTabNavigator();

export default function App() {
  const [searchText, setSearchText] = useState('');
  const [suggestions, setSuggestions] = useState<CityResult[]>([]);
  const [location, setLocation] = useState<LocationInfo | null>(null);
  const [current, setCurrent] = useState<CurrentWeather | null>(null);
  const [hourly, setHourly] = useState<HourlyWeather | null>(null);
  const [daily, setDaily] = useState<DailyWeather | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadingGeo, setLoadingGeo] = useState(false);
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const insets = useSafeAreaInsets();

  async function loadWeather(lat: number, lon: number, locationInfo: LocationInfo) {
    try {
      const data = await fetchWeather(lat, lon, locationInfo);
      setLocation(data.location);
      setCurrent(data.current);
      setHourly(data.hourly);
      setDaily(data.daily);
      setError(null);
    } catch {
      setError('The service connection is lost, please check your Internet connection or try again later.');
    }
  }

  async function handleGeolocation() {
    setLoadingGeo(true);
    setSuggestions([]);
    setSearchText('');
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setError('Geolocation is not available, please enable it in your App settings.');
        setCurrent(null);
        setHourly(null);
        setDaily(null);
        setLocation(null);
        return;
      }
      const position = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = position.coords;
      const locationInfo = await reverseGeocode(latitude, longitude);
      await loadWeather(latitude, longitude, locationInfo);
    } catch {
      setError('Could not retrieve your location. Please try again.');
    } finally {
      setLoadingGeo(false);
    }
  }

  const fetchSuggestions = useCallback(async (query: string) => {
    if (!query.trim()) { setSuggestions([]); return; }
    const results = await searchCities(query);
    setSuggestions(results);
  }, []);

  function handleSearchChange(text: string) {
    setSearchText(text);
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => fetchSuggestions(text), 400);
  }

  async function handleSelectCity(city: CityResult) {
    setSuggestions([]);
    setSearchText('');
    const locationInfo: LocationInfo = {
      city: city.name,
      region: city.admin1 || '',
      country: city.country || '',
    };
    await loadWeather(city.latitude, city.longitude, locationInfo);
  }

  async function handleSearchSubmit() {
    if (!searchText.trim()) return;
    setSuggestions([]);
    try {
      const results = await searchCities(searchText.trim(), 1);
      if (results.length === 0) {
        setError('Could not find any result for the supplied address or coordinates.');
        setCurrent(null);
        setHourly(null);
        setDaily(null);
        setLocation(null);
        return;
      }
      await handleSelectCity(results[0]);
    } catch {
      setError('The service connection is lost, please check your Internet connection or try again later.');
    }
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor="#303030" />

      <View style={styles.appBar}>
        <Ionicons name="search" size={20} color="#aaa" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search location..."
          placeholderTextColor="#aaa"
          value={searchText}
          onChangeText={handleSearchChange}
          onSubmitEditing={handleSearchSubmit}
          returnKeyType="search"
        />
        <TouchableOpacity onPress={handleGeolocation} style={styles.geoButton} disabled={loadingGeo}>
          {loadingGeo
            ? <ActivityIndicator size="small" color="#fff" />
            : <Ionicons name="navigate" size={22} color="#fff" />
          }
        </TouchableOpacity>
      </View>

      {suggestions.length > 0 && (
        <View style={styles.suggestionsContainer}>
          <FlatList
            data={suggestions}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => (
              <TouchableOpacity style={styles.suggestionRow} onPress={() => handleSelectCity(item)}>
                <Text style={styles.suggestionCity}>{item.name}</Text>
                <Text style={styles.suggestionSub}>
                  {[item.admin1, item.country].filter(Boolean).join(', ')}
                </Text>
              </TouchableOpacity>
            )}
            keyboardShouldPersistTaps="handled"
          />
        </View>
      )}

      <Tab.Navigator
        initialRouteName="Currently"
        tabBarPosition="bottom"
        screenOptions={{
          tabBarActiveTintColor: '#fff',
          tabBarInactiveTintColor: '#888',
          tabBarIndicatorStyle: { backgroundColor: '#fff', height: 2 },
          tabBarStyle: { backgroundColor: '#303030', paddingBottom: insets.bottom },
          tabBarLabelStyle: { fontSize: 12 },
          tabBarShowIcon: true,
        }}
      >
        <Tab.Screen
          name="Currently"
          options={{ tabBarIcon: ({ color }) => <Ionicons name="partly-sunny" size={22} color={color} /> }}
        >
          {() => <CurrentlyScreen location={location} current={current} error={error} />}
        </Tab.Screen>
        <Tab.Screen
          name="Today"
          options={{ tabBarIcon: ({ color }) => <MaterialIcons name="today" size={22} color={color} /> }}
        >
          {() => <TodayScreen location={location} hourly={hourly} error={error} />}
        </Tab.Screen>
        <Tab.Screen
          name="Weekly"
          options={{ tabBarIcon: ({ color }) => <MaterialIcons name="date-range" size={22} color={color} /> }}
        >
          {() => <WeeklyScreen location={location} daily={daily} error={error} />}
        </Tab.Screen>
      </Tab.Navigator>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#202020' },
  appBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#303030',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#444',
  },
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, color: '#fff', fontSize: 16, height: 40 },
  geoButton: { marginLeft: 8, padding: 4 },
  suggestionsContainer: {
    position: 'absolute',
    top: 57,
    left: 0,
    right: 0,
    backgroundColor: '#2a2a2a',
    zIndex: 100,
    maxHeight: 220,
    borderBottomWidth: 1,
    borderBottomColor: '#444',
  },
  suggestionRow: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#3a3a3a',
  },
  suggestionCity: { color: '#fff', fontSize: 15 },
  suggestionSub: { color: '#aaa', fontSize: 12, marginTop: 2 },
});
