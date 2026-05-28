import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  StatusBar,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView, WebViewNavigation } from 'react-native-webview';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import {
  GoogleAuthProvider,
  GithubAuthProvider,
  signInWithCredential,
} from '@firebase/auth';
import Constants from 'expo-constants';
import { auth } from '../firebase';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';

const { expoUsername, googleWebClientId, githubClientId, githubClientSecret } =
  Constants.expoConfig!.extra!;

const GOOGLE_CLIENT_ID: string = googleWebClientId;
const GITHUB_CLIENT_ID: string = githubClientId;
const GITHUB_CLIENT_SECRET: string = githubClientSecret;

// Single stable redirect URI registered in both GitHub and Google Cloud Console
const REDIRECT_URI = `https://auth.expo.io/@${expoUsername}/diary_app`;

type OAuthFlow = { url: string; provider: 'google' | 'github' } | null;

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Login'>;
};

export default function LoginScreen({ navigation }: Props) {
  const [loading, setLoading] = useState<'google' | 'github' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [oauthFlow, setOauthFlow] = useState<OAuthFlow>(null);

  function openGoogle() {
    setError(null);
    setLoading('google');
    const url =
      `https://accounts.google.com/o/oauth2/v2/auth` +
      `?client_id=${GOOGLE_CLIENT_ID}` +
      `&redirect_uri=${encodeURIComponent(REDIRECT_URI)}` +
      `&response_type=token` +
      `&scope=openid%20email%20profile` +
      `&prompt=select_account`;
    setOauthFlow({ url, provider: 'google' });
  }

  function openGitHub() {
    setError(null);
    setLoading('github');
    const url =
      `https://github.com/login/oauth/authorize` +
      `?client_id=${GITHUB_CLIENT_ID}` +
      `&redirect_uri=${encodeURIComponent(REDIRECT_URI)}` +
      `&scope=read:user,user:email`;
    setOauthFlow({ url, provider: 'github' });
  }

  function closeOAuth() {
    setOauthFlow(null);
    setLoading(null);
  }

  async function handleNavigationChange(navState: WebViewNavigation) {
    const url = navState.url;
    if (!url.startsWith(REDIRECT_URI)) return;

    // Stop the WebView from loading the redirect page
    setOauthFlow(null);

    try {
      if (oauthFlow?.provider === 'google') {
        // Google implicit flow puts access_token in the URL fragment
        const fragment = url.includes('#') ? url.split('#')[1] : url.split('?')[1] ?? '';
        const params = new URLSearchParams(fragment);
        const accessToken = params.get('access_token');
        if (!accessToken) throw new Error('No access token from Google');
        const credential = GoogleAuthProvider.credential(null, accessToken);
        await signInWithCredential(auth, credential);

      } else if (oauthFlow?.provider === 'github') {
        // GitHub code flow puts the code in the query string
        const query = url.includes('?') ? url.split('?')[1] : '';
        const params = new URLSearchParams(query);
        const code = params.get('code');
        if (!code) throw new Error('No code from GitHub');

        const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            client_id: GITHUB_CLIENT_ID,
            client_secret: GITHUB_CLIENT_SECRET,
            code,
            redirect_uri: REDIRECT_URI,
          }),
        });
        const tokenData = await tokenRes.json();
        if (!tokenData.access_token) throw new Error('Could not get access token from GitHub');

        const credential = GithubAuthProvider.credential(tokenData.access_token);
        await signInWithCredential(auth, credential);
      }
    } catch (e: any) {
      setError(e.message ?? 'Sign-in failed. Please try again.');
    } finally {
      setLoading(null);
    }
  }

  return (
    <LinearGradient colors={['#0F0C29', '#302B63', '#24243e']} style={styles.gradient}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      <View style={styles.container}>
        {/* Logo */}
        <View style={styles.header}>
          <View style={styles.iconCircle}>
            <Ionicons name="book-outline" size={44} color="rgba(255,255,255,0.9)" />
          </View>
          <Text style={styles.title}>Diary</Text>
          <Text style={styles.subtitle}>Your private journal</Text>
        </View>

        {/* Auth buttons */}
        <BlurView intensity={20} tint="light" style={styles.card}>
          <Text style={styles.cardTitle}>Sign in to continue</Text>

          <TouchableOpacity
            style={[styles.button, loading === 'google' && styles.buttonDisabled]}
            onPress={openGoogle}
            disabled={loading !== null}
            activeOpacity={0.8}
          >
            <View style={styles.buttonInner}>
              {loading === 'google' ? (
                <ActivityIndicator size="small" color="#ffffff" />
              ) : (
                <Ionicons name="logo-google" size={20} color="#ffffff" />
              )}
              <Text style={styles.buttonText}>Continue with Google</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.buttonGitHub, loading === 'github' && styles.buttonDisabled]}
            onPress={openGitHub}
            disabled={loading !== null}
            activeOpacity={0.8}
          >
            <View style={styles.buttonInner}>
              {loading === 'github' ? (
                <ActivityIndicator size="small" color="#ffffff" />
              ) : (
                <Ionicons name="logo-github" size={20} color="#ffffff" />
              )}
              <Text style={styles.buttonText}>Continue with GitHub</Text>
            </View>
          </TouchableOpacity>

          {error && (
            <View style={styles.errorRow}>
              <Ionicons name="alert-circle-outline" size={15} color="rgba(255,120,120,0.9)" />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}
        </BlurView>
      </View>

      {/* OAuth WebView modal */}
      <Modal visible={oauthFlow !== null} animationType="slide" onRequestClose={closeOAuth}>
        <SafeAreaView style={styles.webviewContainer}>
          <View style={styles.webviewHeader}>
            <TouchableOpacity onPress={closeOAuth} style={styles.closeBtn}>
              <Ionicons name="close" size={24} color="#333" />
            </TouchableOpacity>
            <Text style={styles.webviewTitle}>
              {oauthFlow?.provider === 'google' ? 'Sign in with Google' : 'Sign in with GitHub'}
            </Text>
            <View style={{ width: 40 }} />
          </View>
          {oauthFlow && (
            <WebView
              source={{ uri: oauthFlow.url }}
              onNavigationStateChange={handleNavigationChange}
              startInLoadingState
              userAgent="Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1"
              renderLoading={() => (
                <View style={styles.webviewLoading}>
                  <ActivityIndicator size="large" color="#635BFF" />
                </View>
              )}
            />
          )}
        </SafeAreaView>
      </Modal>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 28,
    gap: 40,
  },
  header: { alignItems: 'center', gap: 14 },
  iconCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: { fontSize: 42, fontWeight: '200', color: '#ffffff', letterSpacing: 2 },
  subtitle: { fontSize: 15, color: 'rgba(255,255,255,0.45)', fontWeight: '300', letterSpacing: 0.5 },
  card: {
    width: '100%',
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 0.5,
    borderColor: 'rgba(255,255,255,0.2)',
    padding: 28,
    gap: 14,
  },
  cardTitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.45)',
    fontWeight: '500',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    textAlign: 'center',
    marginBottom: 6,
  },
  button: {
    backgroundColor: 'rgba(99,91,255,0.7)',
    borderRadius: 14,
    borderWidth: 0.5,
    borderColor: 'rgba(255,255,255,0.25)',
    paddingVertical: 14,
    paddingHorizontal: 20,
  },
  buttonGitHub: { backgroundColor: 'rgba(40,40,60,0.8)' },
  buttonDisabled: { opacity: 0.5 },
  buttonInner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12 },
  buttonText: { color: '#ffffff', fontSize: 15, fontWeight: '500' },
  errorRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginTop: 4 },
  errorText: { flex: 1, color: 'rgba(255,160,160,0.9)', fontSize: 13, lineHeight: 18 },
  webviewContainer: { flex: 1, backgroundColor: '#fff' },
  webviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: '#e0e0e0',
  },
  closeBtn: { padding: 8 },
  webviewTitle: { fontSize: 16, fontWeight: '500', color: '#333' },
  webviewLoading: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, justifyContent: 'center', alignItems: 'center' },
});
