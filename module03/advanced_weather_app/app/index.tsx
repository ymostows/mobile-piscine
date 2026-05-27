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
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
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
        setCurrent(null); setHourly(null); setDaily(null); setLocation(null);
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
    await loadWeather(city.latitude, city.longitude, {
      city: city.name,
      region: city.admin1 || '',
      country: city.country || '',
    });
  }

  async function handleSearchSubmit() {
    if (!searchText.trim()) return;
    setSuggestions([]);
    try {
      const results = await searchCities(searchText.trim(), 1);
      if (results.length === 0) {
        setError('Could not find any result for the supplied address or coordinates.');
        setCurrent(null); setHourly(null); setDaily(null); setLocation(null);
        return;
      }
      await handleSelectCity(results[0]);
    } catch {
      setError('The service connection is lost, please check your Internet connection or try again later.');
    }
  }

  const searchBarBottom = insets.top + 64;

  return (
    <LinearGradient colors={['#4A90D9', '#2C6DB5', '#0E3D73']} style={styles.gradient}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* Search bar */}
      <View style={[styles.searchBarWrapper, { paddingTop: insets.top + 10 }]}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={16} color="rgba(255,255,255,0.6)" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search for a city..."
            placeholderTextColor="rgba(255,255,255,0.45)"
            value={searchText}
            onChangeText={handleSearchChange}
            onSubmitEditing={handleSearchSubmit}
            returnKeyType="search"
            selectionColor="rgba(255,255,255,0.8)"
          />
          <TouchableOpacity onPress={handleGeolocation} disabled={loadingGeo} style={styles.geoButton}>
            {loadingGeo
              ? <ActivityIndicator size="small" color="rgba(255,255,255,0.8)" />
              : <Ionicons name="navigate-outline" size={20} color="rgba(255,255,255,0.85)" />
            }
          </TouchableOpacity>
        </View>
      </View>

      {/* Suggestions */}
      {suggestions.length > 0 && (
        <BlurView intensity={60} tint="dark" style={[styles.suggestions, { top: searchBarBottom }]}>
          <FlatList
            data={suggestions}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => (
              <TouchableOpacity style={styles.suggestionItem} onPress={() => handleSelectCity(item)}>
                <Ionicons name="location-outline" size={15} color="rgba(255,255,255,0.5)" style={styles.suggestionPin} />
                <View style={styles.suggestionTexts}>
                  <Text style={styles.suggestionName}>{item.name}</Text>
                  <Text style={styles.suggestionSub}>{[item.admin1, item.country].filter(Boolean).join(', ')}</Text>
                </View>
              </TouchableOpacity>
            )}
            keyboardShouldPersistTaps="handled"
            ItemSeparatorComponent={() => <View style={styles.suggestionDivider} />}
          />
        </BlurView>
      )}

      {/* Tabs */}
      <Tab.Navigator
        initialRouteName="Currently"
        tabBarPosition="bottom"
        screenOptions={{
          sceneStyle: { backgroundColor: 'transparent' },
          tabBarActiveTintColor: '#ffffff',
          tabBarInactiveTintColor: 'rgba(255,255,255,0.4)',
          tabBarIndicatorStyle: { backgroundColor: 'rgba(255,255,255,0.9)', height: 1.5, borderRadius: 1 },
          tabBarStyle: {
            backgroundColor: 'rgba(10,30,70,0.75)',
            paddingBottom: insets.bottom,
            borderTopWidth: 0.5,
            borderTopColor: 'rgba(255,255,255,0.15)',
            elevation: 0,
          },
          tabBarLabelStyle: { fontSize: 11, fontWeight: '500', letterSpacing: 0.3 },
          tabBarShowIcon: true,
        }}
      >
        <Tab.Screen
          name="Currently"
          options={{ tabBarIcon: ({ color }) => <Ionicons name="partly-sunny-outline" size={20} color={color} /> }}
        >
          {() => <CurrentlyScreen location={location} current={current} error={error} />}
        </Tab.Screen>
        <Tab.Screen
          name="Today"
          options={{ tabBarIcon: ({ color }) => <MaterialIcons name="today" size={20} color={color} /> }}
        >
          {() => <TodayScreen location={location} hourly={hourly} error={error} />}
        </Tab.Screen>
        <Tab.Screen
          name="Weekly"
          options={{ tabBarIcon: ({ color }) => <MaterialIcons name="date-range" size={20} color={color} /> }}
        >
          {() => <WeeklyScreen location={location} daily={daily} error={error} />}
        </Tab.Screen>
      </Tab.Navigator>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  searchBarWrapper: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: 14,
    borderWidth: 0.5,
    borderColor: 'rgba(255,255,255,0.3)',
    paddingHorizontal: 12,
    height: 44,
  },
  searchIcon: { marginRight: 8 },
  searchInput: {
    flex: 1,
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '400',
  },
  geoButton: { padding: 4, marginLeft: 4 },
  suggestions: {
    position: 'absolute',
    left: 0,
    right: 0,
    zIndex: 999,
    maxHeight: 280,
    borderBottomWidth: 0.5,
    borderBottomColor: 'rgba(255,255,255,0.15)',
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 13,
  },
  suggestionPin: { marginRight: 12 },
  suggestionTexts: { flex: 1 },
  suggestionName: { color: '#ffffff', fontSize: 15, fontWeight: '500' },
  suggestionSub: { color: 'rgba(255,255,255,0.5)', fontSize: 12, marginTop: 1 },
  suggestionDivider: { height: 0.5, backgroundColor: 'rgba(255,255,255,0.1)', marginLeft: 47 },
});
