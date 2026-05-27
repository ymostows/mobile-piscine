import 'dotenv/config';

export default {
  expo: {
    name: 'diary_app',
    slug: 'diary_app',
    version: '1.0.0',
    orientation: 'portrait',
    icon: './assets/icon.png',
    userInterfaceStyle: 'light',
    scheme: 'diaryapp',
    ios: {
      supportsTablet: true,
      bundleIdentifier: 'com.diaryapp.app',
    },
    android: {
      adaptiveIcon: {
        backgroundColor: '#0F0C29',
        foregroundImage: './assets/android-icon-foreground.png',
        backgroundImage: './assets/android-icon-background.png',
        monochromeImage: './assets/android-icon-monochrome.png',
      },
      predictiveBackGestureEnabled: false,
      package: 'com.diaryapp.app',
    },
    web: {
      favicon: './assets/favicon.png',
    },
    plugins: ['expo-asset'],
    extra: {
      expoUsername: process.env.EXPO_USERNAME,
      firebaseApiKey: process.env.FIREBASE_API_KEY,
      firebaseAuthDomain: process.env.FIREBASE_AUTH_DOMAIN,
      firebaseProjectId: process.env.FIREBASE_PROJECT_ID,
      firebaseStorageBucket: process.env.FIREBASE_STORAGE_BUCKET,
      firebaseMessagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
      firebaseAppId: process.env.FIREBASE_APP_ID,
      googleWebClientId: process.env.GOOGLE_WEB_CLIENT_ID,
      githubClientId: process.env.GITHUB_CLIENT_ID,
      githubClientSecret: process.env.GITHUB_CLIENT_SECRET,
    },
  },
};
