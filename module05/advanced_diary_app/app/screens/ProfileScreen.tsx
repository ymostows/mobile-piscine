import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  StatusBar,
  ActivityIndicator,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { signOut } from '@firebase/auth';
import { auth, db } from '../firebase';
import { DiaryEntry, RootStackParamList } from '../types';
import { FEELINGS } from '../constants';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type NavProp = NativeStackNavigationProp<RootStackParamList>;

function getInitials(name: string | null, email: string | null): string {
  if (name) return name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2);
  if (email) return email[0].toUpperCase();
  return '?';
}

function formatEntryDate(iso: string): { day: string; month: string } {
  const d = new Date(iso);
  return {
    day: String(d.getDate()),
    month: d.toLocaleDateString(undefined, { month: 'short' }),
  };
}

export default function ProfileScreen() {
  const navigation = useNavigation<NavProp>();
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [loading, setLoading] = useState(true);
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

  const total = entries.length;
  const lastTwo = entries.slice(0, 2);
  const feelingStats = FEELINGS.map((f) => {
    const count = entries.filter((e) => e.icon === f.icon).length;
    return { ...f, pct: total > 0 ? Math.round((count / total) * 100) : 0 };
  });

  const displayName = user?.displayName || user?.email || 'User';

  return (
    <LinearGradient colors={['#0F0C29', '#302B63', '#24243e']} style={styles.gradient}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 80 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.avatarWrap}>
            {user?.photoURL ? (
              <Image source={{ uri: user.photoURL }} style={styles.avatar} />
            ) : (
              <View style={[styles.avatar, styles.avatarFallback]}>
                <Text style={styles.avatarInitials}>
                  {getInitials(user?.displayName ?? null, user?.email ?? null)}
                </Text>
              </View>
            )}
          </View>
          <View style={styles.nameWrap}>
            <Text style={styles.displayName} numberOfLines={1}>{displayName}</Text>
            {user?.email && user.displayName ? (
              <Text style={styles.emailText} numberOfLines={1}>{user.email}</Text>
            ) : null}
          </View>
          <TouchableOpacity onPress={() => signOut(auth)} style={styles.logoutBtn}>
            <Ionicons name="log-out-outline" size={22} color="rgba(255,255,255,0.6)" />
          </TouchableOpacity>
        </View>

        {/* Last 2 entries */}
        <BlurView intensity={15} tint="light" style={styles.card}>
          <Text style={styles.cardTitle}>Your last diary entries</Text>
          {loading ? (
            <ActivityIndicator size="small" color="rgba(255,255,255,0.5)" style={{ marginVertical: 12 }} />
          ) : lastTwo.length === 0 ? (
            <Text style={styles.emptyText}>No entries yet.</Text>
          ) : (
            lastTwo.map((item) => {
              const { day, month } = formatEntryDate(item.date);
              return (
                <TouchableOpacity
                  key={item.id}
                  style={styles.entryRow}
                  onPress={() => navigation.navigate('Entry', { entry: item })}
                  activeOpacity={0.8}
                >
                  <View style={styles.dateBox}>
                    <Text style={styles.dateDay}>{day}</Text>
                    <Text style={styles.dateMonth}>{month}</Text>
                  </View>
                  <Text style={styles.entryIcon}>{item.icon}</Text>
                  <View style={styles.divider} />
                  <Text style={styles.entryTitle} numberOfLines={1}>{item.title}</Text>
                  <Ionicons name="chevron-forward" size={14} color="rgba(255,255,255,0.25)" />
                </TouchableOpacity>
              );
            })
          )}
        </BlurView>

        {/* Feelings stats */}
        <BlurView intensity={15} tint="light" style={styles.card}>
          <Text style={styles.cardTitle}>
            Your feel for your {total} {total === 1 ? 'entry' : 'entries'}
          </Text>
          {FEELINGS.map((f) => {
            const stat = feelingStats.find((s) => s.icon === f.icon)!;
            return (
              <View key={f.icon} style={styles.feelRow}>
                <Text style={styles.feelEmoji}>{f.icon}</Text>
                <View style={styles.feelTrack}>
                  <View style={[styles.feelFill, { width: `${stat.pct}%` as any }]} />
                </View>
                <Text style={styles.feelPct}>{stat.pct}%</Text>
              </View>
            );
          })}
        </BlurView>

        {/* Add entry button */}
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => navigation.navigate('Entry', {})}
          activeOpacity={0.85}
        >
          <BlurView intensity={40} tint="light" style={styles.addBtnInner}>
            <Ionicons name="add" size={20} color="#ffffff" />
            <Text style={styles.addBtnText}>New diary entry</Text>
          </BlurView>
        </TouchableOpacity>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  scroll: { paddingHorizontal: 20, gap: 16 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 4,
  },
  avatarWrap: {
    shadowColor: '#635BFF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 6,
  },
  avatar: {
    width: 62,
    height: 62,
    borderRadius: 31,
  },
  avatarFallback: {
    backgroundColor: 'rgba(99,91,255,0.4)',
    borderWidth: 1,
    borderColor: 'rgba(99,91,255,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarInitials: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '300',
  },
  nameWrap: { flex: 1 },
  displayName: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '300',
    letterSpacing: 0.2,
  },
  emailText: {
    color: 'rgba(255,255,255,0.35)',
    fontSize: 12,
    marginTop: 2,
  },
  logoutBtn: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  card: {
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 0.5,
    borderColor: 'rgba(255,255,255,0.15)',
    padding: 18,
    gap: 12,
  },
  cardTitle: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.4)',
    fontWeight: '600',
    letterSpacing: 0.9,
    textTransform: 'uppercase',
  },
  emptyText: {
    color: 'rgba(255,255,255,0.3)',
    fontSize: 14,
    fontWeight: '300',
    textAlign: 'center',
    paddingVertical: 8,
  },
  entryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 6,
    borderTopWidth: 0.5,
    borderTopColor: 'rgba(255,255,255,0.08)',
  },
  dateBox: { alignItems: 'center', width: 30 },
  dateDay: { color: '#ffffff', fontSize: 16, fontWeight: '300' },
  dateMonth: { color: 'rgba(255,255,255,0.4)', fontSize: 10, fontWeight: '400' },
  entryIcon: { fontSize: 22 },
  divider: { width: 0.5, height: 24, backgroundColor: 'rgba(255,255,255,0.2)' },
  entryTitle: { flex: 1, color: '#ffffff', fontSize: 15, fontWeight: '400' },
  feelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  feelEmoji: { fontSize: 20, width: 28 },
  feelTrack: {
    flex: 1,
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 2,
  },
  feelFill: {
    height: 4,
    backgroundColor: '#635BFF',
    borderRadius: 2,
  },
  feelPct: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 12,
    fontWeight: '400',
    width: 36,
    textAlign: 'right',
  },
  addBtn: {
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 0.5,
    borderColor: 'rgba(99,91,255,0.5)',
    marginTop: 4,
  },
  addBtnInner: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 16,
    backgroundColor: 'rgba(99,91,255,0.5)',
  },
  addBtnText: { color: '#ffffff', fontSize: 15, fontWeight: '500' },
});
