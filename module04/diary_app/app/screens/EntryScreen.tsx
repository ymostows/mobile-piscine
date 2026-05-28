import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  StatusBar,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { collection, addDoc, deleteDoc, doc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { RootStackParamList } from '../types';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Entry'>;
  route: RouteProp<RootStackParamList, 'Entry'>;
};

const FEELINGS = [
  { icon: '😎', label: 'Cool' },
  { icon: '🔥', label: 'Hyped' },
  { icon: '💪', label: 'Strong' },
  { icon: '😐', label: 'Neutral' },
  { icon: '😴', label: 'Tired' },
  { icon: '😤', label: 'Grind' },
  { icon: '🤔', label: 'Thinking' },
  { icon: '😡', label: 'Angry' },
];

export default function EntryScreen({ navigation, route }: Props) {
  const existing = route.params?.entry;
  const isView = Boolean(existing);

  const [title, setTitle] = useState(existing?.title ?? '');
  const [text, setText] = useState(existing?.text ?? '');
  const [icon, setIcon] = useState(existing?.icon ?? '😊');
  const [saving, setSaving] = useState(false);
  const insets = useSafeAreaInsets();

  async function handleSave() {
    if (!title.trim()) {
      Alert.alert('Missing title', 'Please add a title for your entry.');
      return;
    }
    setSaving(true);
    try {
      await addDoc(collection(db, 'notes'), {
        title: title.trim(),
        text: text.trim(),
        icon,
        date: new Date().toISOString(),
        useremail: auth.currentUser?.email ?? auth.currentUser?.uid ?? '',
      });
      navigation.goBack();
    } catch (e: any) {
      Alert.alert('Error', e.message ?? 'Could not save entry.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!existing) return;
    Alert.alert('Delete entry', 'Are you sure you want to delete this entry?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteDoc(doc(db, 'notes', existing.id));
            navigation.goBack();
          } catch (e: any) {
            Alert.alert('Error', e.message ?? 'Could not delete entry.');
          }
        },
      },
    ]);
  }

  return (
    <LinearGradient colors={['#0F0C29', '#302B63', '#24243e']} style={styles.gradient}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 14 }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color="rgba(255,255,255,0.8)" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{isView ? 'Entry' : 'New Entry'}</Text>
        {isView ? (
          <TouchableOpacity onPress={handleDelete} style={styles.deleteBtn}>
            <Ionicons name="trash-outline" size={20} color="rgba(255,120,120,0.85)" />
          </TouchableOpacity>
        ) : (
          <View style={{ width: 40 }} />
        )}
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        {/* Feeling picker */}
        <Text style={styles.label}>How are you feeling?</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.feelingRow}
        >
          {FEELINGS.map((f) => (
            <TouchableOpacity
              key={f.icon}
              onPress={() => !isView && setIcon(f.icon)}
              style={[
                styles.feelingBtn,
                icon === f.icon && styles.feelingBtnActive,
              ]}
              activeOpacity={isView ? 1 : 0.7}
            >
              <Text style={styles.feelingEmoji}>{f.icon}</Text>
              <Text style={[styles.feelingLabel, icon === f.icon && styles.feelingLabelActive]}>
                {f.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Title */}
        <Text style={styles.label}>Title</Text>
        <BlurView intensity={15} tint="light" style={styles.inputCard}>
          <TextInput
            style={styles.titleInput}
            value={title}
            onChangeText={setTitle}
            placeholder="Give your entry a title..."
            placeholderTextColor="rgba(255,255,255,0.25)"
            editable={!isView}
            maxLength={80}
          />
        </BlurView>

        {/* Content */}
        <Text style={styles.label}>What's on your mind?</Text>
        <BlurView intensity={15} tint="light" style={styles.inputCard}>
          <TextInput
            style={styles.textInput}
            value={text}
            onChangeText={setText}
            placeholder="Write your thoughts here..."
            placeholderTextColor="rgba(255,255,255,0.25)"
            multiline
            textAlignVertical="top"
            editable={!isView}
          />
        </BlurView>

        {/* Date (view mode only) */}
        {isView && existing?.date ? (
          <Text style={styles.dateText}>
            {new Date(existing.date).toLocaleString(undefined, {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </Text>
        ) : null}

        {/* Save button (create mode only) */}
        {!isView && (
          <TouchableOpacity
            style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
            onPress={handleSave}
            disabled={saving}
            activeOpacity={0.8}
          >
            <BlurView intensity={40} tint="light" style={styles.saveBtnInner}>
              {saving ? (
                <ActivityIndicator size="small" color="#ffffff" />
              ) : (
                <>
                  <Ionicons name="checkmark" size={20} color="#ffffff" />
                  <Text style={styles.saveBtnText}>Save Entry</Text>
                </>
              )}
            </BlurView>
          </TouchableOpacity>
        )}
      </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  backBtn: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  deleteBtn: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255,80,80,0.12)',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '400',
    color: '#ffffff',
    letterSpacing: 0.2,
  },
  scroll: {
    paddingHorizontal: 20,
    paddingTop: 8,
    gap: 10,
  },
  label: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.4)',
    fontWeight: '500',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginTop: 10,
    marginBottom: 2,
  },
  feelingRow: {
    gap: 10,
    paddingVertical: 4,
  },
  feelingBtn: {
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
    borderWidth: 0.5,
    borderColor: 'rgba(255,255,255,0.12)',
    backgroundColor: 'rgba(255,255,255,0.05)',
    minWidth: 72,
  },
  feelingBtnActive: {
    borderColor: 'rgba(99,91,255,0.8)',
    backgroundColor: 'rgba(99,91,255,0.2)',
  },
  feelingEmoji: { fontSize: 26 },
  feelingLabel: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.35)',
    fontWeight: '400',
  },
  feelingLabelActive: { color: 'rgba(255,255,255,0.85)' },
  inputCard: {
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 0.5,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  titleInput: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: '400',
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  textInput: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '300',
    paddingHorizontal: 18,
    paddingVertical: 14,
    minHeight: 180,
    lineHeight: 22,
  },
  dateText: {
    color: 'rgba(255,255,255,0.3)',
    fontSize: 13,
    textAlign: 'center',
    fontWeight: '300',
    marginTop: 8,
  },
  saveBtn: {
    marginTop: 16,
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 0.5,
    borderColor: 'rgba(99,91,255,0.5)',
  },
  saveBtnDisabled: { opacity: 0.5 },
  saveBtnInner: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 16,
    backgroundColor: 'rgba(99,91,255,0.5)',
  },
  saveBtnText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '500',
  },
});
