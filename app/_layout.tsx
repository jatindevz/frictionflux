import { 
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  Inter_800ExtraBold,
  useFonts 
} from '@expo-google-fonts/inter';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ErrorBoundary } from '../components/common/ErrorBoundary';
import { supabase } from '../lib/supabase';
import { initializeSyncEngine } from '../lib/sync/syncEngine';
import { useHabitStore } from '../store/habitStore';
import { useChatStore } from '../store/chatStore';
import { useEmergencyStore } from '../store/emergencyStore';
import Colors from '../constants/colors';

// Keep the splash screen visible while we fetch resources
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const initializeDefaults = useHabitStore((state) => state.initializeDefaults);

  const [fontsLoaded, fontError] = useFonts({
    'Inter-Regular': Inter_400Regular,
    'Inter-Medium': Inter_500Medium,
    'Inter-SemiBold': Inter_600SemiBold,
    'Inter-Bold': Inter_700Bold,
    'Inter-ExtraBold': Inter_800ExtraBold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  useEffect(() => {
    initializeDefaults();

    let cleanupSync: (() => void) | undefined;

    // Sign in anonymously to enable cloud sync for guest users
    const setupAuthAndSync = async () => {
      try {
        // Trigger store migrations
        useHabitStore.getState().initializeDefaults();
        useChatStore.getState().initialize();
        useEmergencyStore.getState().initialize();

        const { data: { session } } = await supabase.auth.getSession();
        if (!session) {
          console.log("No session found. Signing in anonymously...");
          const { data, error } = await supabase.auth.signInAnonymously();
          if (error) throw error;
          console.log("✅ Anonymous Sign-in Successful. User ID:", data.user?.id);
        } else {
          console.log("✅ Active Session Found. User ID:", session.user.id);
        }
        
        // Initialize the cloud sync engine
        cleanupSync = initializeSyncEngine();
      } catch (e) {
        console.error("Auth/Sync initialization failed:", e);
      }
    };

    setupAuthAndSync();
    return () => cleanupSync?.();
  }, [initializeDefaults]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <ErrorBoundary>
      <SafeAreaProvider>
        <GestureHandlerRootView style={{ flex: 1, backgroundColor: Colors.background }}>
          <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }}>
            <StatusBar style="light" />
            <Stack screenOptions={{ 
              headerShown: false, 
              contentStyle: { backgroundColor: Colors.background },
              animation: 'fade'
            }}>
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
              <Stack.Screen name="index" options={{ headerShown: false }} />
              <Stack.Screen name="(modals)/emergency" options={{ presentation: 'fullScreenModal', animation: 'fade_from_bottom' }} />
              <Stack.Screen name="(modals)/journal" options={{ presentation: 'modal' }} />
              <Stack.Screen name="(modals)/checkin" options={{ presentation: 'modal' }} />
              <Stack.Screen name="(modals)/workout" options={{ presentation: 'modal' }} />
              <Stack.Screen name="(modals)/diet" options={{ presentation: 'modal' }} />
              <Stack.Screen name="(modals)/breathe" options={{ presentation: 'fullScreenModal', animation: 'fade' }} />
              <Stack.Screen name="(modals)/settings" options={{ presentation: 'modal' }} />
              <Stack.Screen name="(modals)/habits" options={{ presentation: 'modal' }} />
            </Stack>
          </SafeAreaView>
        </GestureHandlerRootView>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}
