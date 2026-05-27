import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
} from 'react-native';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';

const Tab = createMaterialTopTabNavigator();

function CurrentlyScreen({ locationText }: { locationText: string }) {
  return (
    <View style={styles.screen}>
      <Text style={styles.tabTitle}>Currently</Text>
      {locationText ? <Text style={styles.locationText}>{locationText}</Text> : null}
    </View>
  );
}

function TodayScreen({ locationText }: { locationText: string }) {
  return (
    <View style={styles.screen}>
      <Text style={styles.tabTitle}>Today</Text>
      {locationText ? <Text style={styles.locationText}>{locationText}</Text> : null}
    </View>
  );
}

function WeeklyScreen({ locationText }: { locationText: string }) {
  return (
    <View style={styles.screen}>
      <Text style={styles.tabTitle}>Weekly</Text>
      {locationText ? <Text style={styles.locationText}>{locationText}</Text> : null}
    </View>
  );
}

export default function App() {
  const [searchText, setSearchText] = useState('');
  const [locationText, setLocationText] = useState('');
  const insets = useSafeAreaInsets();

  function handleSearch() {
    if (searchText.trim()) {
      setLocationText(searchText.trim());
    }
  }

  function handleGeolocation() {
    setLocationText('Geolocation');
    setSearchText('');
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor="#303030" />

      {/* AppBar */}
      <View style={styles.appBar}>
        <Ionicons name="search" size={20} color="#aaa" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search location..."
          placeholderTextColor="#aaa"
          value={searchText}
          onChangeText={setSearchText}
          onSubmitEditing={handleSearch}
          returnKeyType="search"
        />
        <TouchableOpacity onPress={handleGeolocation} style={styles.geoButton}>
          <Ionicons name="navigate" size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* BottomBar Tab Navigator */}
      <Tab.Navigator
        initialRouteName="Currently"
        tabBarPosition="bottom"
        screenOptions={{
          tabBarActiveTintColor: '#fff',
          tabBarInactiveTintColor: '#888',
          tabBarIndicatorStyle: { backgroundColor: '#fff', height: 2 },
          tabBarStyle: {
            backgroundColor: '#303030',
            paddingBottom: insets.bottom,
          },
          tabBarLabelStyle: { fontSize: 12 },
          tabBarShowIcon: true,
        }}
      >
        <Tab.Screen
          name="Currently"
          options={{
            tabBarIcon: ({ color }) => (
              <Ionicons name="partly-sunny" size={22} color={color} />
            ),
          }}
        >
          {() => <CurrentlyScreen locationText={locationText} />}
        </Tab.Screen>
        <Tab.Screen
          name="Today"
          options={{
            tabBarIcon: ({ color }) => (
              <MaterialIcons name="today" size={22} color={color} />
            ),
          }}
        >
          {() => <TodayScreen locationText={locationText} />}
        </Tab.Screen>
        <Tab.Screen
          name="Weekly"
          options={{
            tabBarIcon: ({ color }) => (
              <MaterialIcons name="date-range" size={22} color={color} />
            ),
          }}
        >
          {() => <WeeklyScreen locationText={locationText} />}
        </Tab.Screen>
      </Tab.Navigator>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#202020',
  },
  appBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#303030',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#444',
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    color: '#fff',
    fontSize: 16,
    height: 40,
  },
  geoButton: {
    marginLeft: 8,
    padding: 4,
  },
  screen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#202020',
  },
  tabTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  locationText: {
    fontSize: 20,
    color: '#fff',
    marginTop: 4,
  },
});
