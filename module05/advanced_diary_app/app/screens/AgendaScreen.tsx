import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import { Calendar, DateData } from 'react-native-calendars';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { DiaryEntry, RootStackParamList } from '../types';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type NavProp = NativeStackNavigationProp<RootStackParamList>;

function toLocalDateStr(iso: string): string {
  const d = new Date(iso);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-');
}

function todayStr(): string {
  return toLocalDateStr(new Date().toISOString());
}

const CALENDAR_THEME = {
  backgroundColor: 'transparent',
  calendarBackground: 'transparent',
  textSectionTitleColor: 'rgba(255,255,255,0.4)',
  selectedDayBackgroundColor: '#635BFF',
  selectedDayTextColor: '#ffffff',
  todayTextColor: '#635BFF',
  dayTextColor: 'rgba(255,255,255,0.8)',
  textDisabledColor: 'rgba(255,255,255,0.2)',
  dotColor: '#635BFF',
  selectedDotColor: '#ffffff',
  arrowColor: 'rgba(255,255,255,0.6)',
  monthTextColor: '#ffffff',
  textDayFontWeight: '300' as const,
  textMonthFontWeight: '600' as const,
  textDayHeaderFontWeight: '400' as const,
  textDayFontSize: 14,
  textMonthFontSize: 16,
};

export default function AgendaScreen() {
  const navigation = useNavigation<NavProp>();
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(todayStr());
  const insets = useSafeAreaInsets();
  const user = auth.currentUser;

  const userKey = user?.email ?? user?.uid ?? '';

  useEffect(() => {
    if (!userKey) {
      setLoading(false);
      return;
    }
    const q = query(
      collection(db, 'notes'),
      where('useremail', '==', userKey),
      orderBy('date', 'desc')
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        setEntries(
          snap.docs.map((doc) => ({ id: doc.id, ...(doc.data() as Omit<DiaryEntry, 'id'>) }))
        );
        setLoading(false);
      },
      () => setLoading(false)
    );
    return unsub;
  }, [userKey]);

  const markedDates = useMemo(() => {
    const marks: Record<string, any> = {};
    entries.forEach((e) => {
      const d = toLocalDateStr(e.date);
      marks[d] = { marked: true, dotColor: '#635BFF' };
    });
    marks[selectedDate] = {
      ...marks[selectedDate],
      selected: true,
      selectedColor: '#635BFF',
    };
    return marks;
  }, [entries, selectedDate]);

  const dayEntries = useMemo(
    () => entries.filter((e) => toLocalDateStr(e.date) === selectedDate),
    [entries, selectedDate]
  );

  const formattedSelectedDate = new Date(selectedDate + 'T12:00:00').toLocaleDateString(undefined, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  function renderEntry({ item }: { item: DiaryEntry }) {
    return (
      <TouchableOpacity
        onPress={() => navigation.navigate('Entry', { entry: item })}
        activeOpacity={0.85}
      >
        <BlurView intensity={15} tint="light" style={styles.entryCard}>
          <View style={styles.entryHeader}>
            <Text style={styles.entryIcon}>{item.icon}</Text>
            <View style={styles.entryMeta}>
              <Text style={styles.entryTitle} numberOfLines={1}>{item.title}</Text>
              {item.text ? (
                <Text style={styles.entryPreview} numberOfLines={1}>{item.text}</Text>
              ) : null}
            </View>
            <Ionicons name="chevron-forward" size={16} color="rgba(255,255,255,0.3)" />
          </View>
        </BlurView>
      </TouchableOpacity>
    );
  }

  return (
    <LinearGradient colors={['#0F0C29', '#302B63', '#24243e']} style={styles.gradient}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      <View style={[styles.container, { paddingTop: insets.top + 8 }]}>
        {/* Calendar */}
        <BlurView intensity={10} tint="light" style={styles.calendarCard}>
          <Calendar
            current={selectedDate}
            onDayPress={(day: DateData) => setSelectedDate(day.dateString)}
            markedDates={markedDates}
            theme={CALENDAR_THEME}
            enableSwipeMonths
          />
        </BlurView>

        {/* Selected date label */}
        <Text style={styles.dateLabel}>{formattedSelectedDate}</Text>

        {/* Entries for selected date */}
        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color="rgba(255,255,255,0.5)" />
          </View>
        ) : dayEntries.length === 0 ? (
          <View style={styles.center}>
            <Ionicons name="calendar-outline" size={48} color="rgba(255,255,255,0.12)" />
            <Text style={styles.emptyText}>No entries for this day.</Text>
          </View>
        ) : (
          <FlatList
            data={dayEntries}
            keyExtractor={(item) => item.id}
            renderItem={renderEntry}
            contentContainerStyle={[
              styles.list,
              { paddingBottom: insets.bottom + 80 },
            ]}
            showsVerticalScrollIndicator={false}
            ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
          />
        )}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  container: { flex: 1, gap: 12 },
  calendarCard: {
    marginHorizontal: 16,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 0.5,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  dateLabel: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 13,
    fontWeight: '400',
    letterSpacing: 0.3,
    textAlign: 'center',
  },
  list: { paddingHorizontal: 16, paddingTop: 4 },
  entryCard: {
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 0.5,
    borderColor: 'rgba(255,255,255,0.12)',
    padding: 14,
  },
  entryHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  entryIcon: { fontSize: 26 },
  entryMeta: { flex: 1 },
  entryTitle: { color: '#ffffff', fontSize: 15, fontWeight: '500' },
  entryPreview: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 12,
    marginTop: 2,
    fontWeight: '300',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  emptyText: {
    color: 'rgba(255,255,255,0.25)',
    fontSize: 15,
    fontWeight: '300',
  },
});
