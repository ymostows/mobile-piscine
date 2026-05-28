import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { signOut } from '@firebase/auth';
import { auth, db } from '../firebase';
import { DiaryEntry, RootStackParamList } from '../types';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Diary'>;
};

export default function DiaryScreen({ navigation }: Props) {
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const insets = useSafeAreaInsets();

  const user = auth.currentUser;

  useEffect(() => {
    const userKey = user?.email ?? user?.uid ?? '';
    if (!userKey) {
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, 'notes'),
      where('useremail', '==', userKey),
      orderBy('date', 'desc')
    );

    const unsub = onSnapshot(q, (snap) => {
      const items: DiaryEntry[] = snap.docs.map((doc) => ({
        id: doc.id,
        ...(doc.data() as Omit<DiaryEntry, 'id'>),
      }));
      setEntries(items);
      setLoading(false);
    }, () => {
      setLoading(false);
    });

    return unsub;
  }, [user?.email]);

  async function handleSignOut() {
    await signOut(auth);
  }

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
              <Text style={styles.entryDate}>{formatDate(item.date)}</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="rgba(255,255,255,0.3)" />
          </View>
          {item.text ? (
            <Text style={styles.entryPreview} numberOfLines={2}>{item.text}</Text>
          ) : null}
        </BlurView>
      </TouchableOpacity>
    );
  }

  return (
    <LinearGradient colors={['#0F0C29', '#302B63', '#24243e']} style={styles.gradient}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 14 }]}>
        <View>
          <Text style={styles.greeting}>Hello,</Text>
          <Text style={styles.username} numberOfLines={1}>
            {user?.displayName || user?.email || 'Diarist'}
          </Text>
        </View>
        <TouchableOpacity onPress={handleSignOut} style={styles.signOutBtn}>
          <Ionicons name="log-out-outline" size={22} color="rgba(255,255,255,0.6)" />
        </TouchableOpacity>
      </View>

      {/* Content */}
      {loading ? (
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color="rgba(255,255,255,0.6)" />
        </View>
      ) : entries.length === 0 ? (
        <View style={styles.centerState}>
          <Ionicons name="journal-outline" size={60} color="rgba(255,255,255,0.15)" />
          <Text style={styles.emptyText}>No entries yet.{'\n'}Write your first one!</Text>
        </View>
      ) : (
        <FlatList
          data={entries}
          keyExtractor={(item) => item.id}
          renderItem={renderEntry}
          contentContainerStyle={[
            styles.list,
            { paddingBottom: insets.bottom + 100 },
          ]}
          showsVerticalScrollIndicator={false}
          ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        />
      )}

      {/* Add button */}
      <TouchableOpacity
        style={[styles.fab, { bottom: insets.bottom + 24 }]}
        onPress={() => navigation.navigate('Entry', {})}
        activeOpacity={0.85}
      >
        <BlurView intensity={60} tint="light" style={styles.fabInner}>
          <Ionicons name="add" size={28} color="#ffffff" />
        </BlurView>
      </TouchableOpacity>
    </LinearGradient>
  );
}

function formatDate(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
  } catch {
    return dateStr;
  }
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingBottom: 16,
  },
  greeting: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.4)',
    fontWeight: '300',
    letterSpacing: 0.3,
  },
  username: {
    fontSize: 22,
    color: '#ffffff',
    fontWeight: '300',
    letterSpacing: 0.2,
    maxWidth: 240,
  },
  signOutBtn: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  list: {
    paddingHorizontal: 20,
    paddingTop: 4,
  },
  entryCard: {
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 0.5,
    borderColor: 'rgba(255,255,255,0.15)',
    padding: 16,
    gap: 8,
  },
  entryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  entryIcon: { fontSize: 28 },
  entryMeta: { flex: 1 },
  entryTitle: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '500',
    letterSpacing: 0.1,
  },
  entryDate: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 12,
    marginTop: 2,
  },
  entryPreview: {
    color: 'rgba(255,255,255,0.45)',
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '300',
  },
  centerState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  emptyText: {
    color: 'rgba(255,255,255,0.3)',
    fontSize: 16,
    textAlign: 'center',
    fontWeight: '300',
    lineHeight: 24,
  },
  fab: {
    position: 'absolute',
    right: 24,
    width: 60,
    height: 60,
    borderRadius: 30,
    overflow: 'hidden',
    borderWidth: 0.5,
    borderColor: 'rgba(255,255,255,0.25)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  fabInner: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(99,91,255,0.6)',
  },
});
