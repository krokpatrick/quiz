import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { NavigationContainer} from '@react-navigation/native';
import { RootNavigator } from './navigation/RootNavigator.tsx';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useEffect, useState } from 'react';

import WelcomeScreen from './screens/WelcomeScreen';
import { hasAcceptedTerms, acceptTerms } from './storage/storage.ts';

import { useFonts } from 'expo-font';
import { LibreCaslonCondensed_700Bold } from '@expo-google-fonts/libre-caslon-condensed';
import { Roboto_400Regular } from '@expo-google-fonts/roboto';
import { FONTS } from './styles/fonts.ts';

import { TestsProvider } from './data/TestsContext';
import { initializeDatabase } from './db/database';

export default function App() {

  const [accepted, setAccepted] = useState<boolean | null>(null);
  const [dbReady, setDbReady] = useState(false);
  const [dbError, setDbError] = useState(false);

  const [fontsReady] = useFonts({
    [FONTS.heading]: LibreCaslonCondensed_700Bold,
    [FONTS.body]: Roboto_400Regular,
  });

useEffect(() => {
  initializeDatabase()
    .then(() => setDbReady(true))
    .catch(error => {
      console.error('Database initialization failed:', error);
      setDbError(true);
    });
}, []);

useEffect(() => {
  async function checkAcceptance() {
    try {
      console.log('Checking terms acceptance...');

      const result = await hasAcceptedTerms();

      console.log('Acceptance result:', result);

      setAccepted(result);
    } catch (error) {
      console.error('Error checking acceptance:', error);
    }
  }

  checkAcceptance();
}, []);

  async function handleAccept() {
    try {
      console.log('Saving acceptance...');

      await acceptTerms();

      console.log('Acceptance saved!');

      setAccepted(true);
    } catch (error) {
      console.error('Error saving acceptance:', error);
    }
  }

  if (dbError) {
    return <View style={styles.loading}><Text>Could not initialize the local database.</Text></View>;
  }

  if (accepted === null || !fontsReady || !dbReady) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      {!accepted ? (
        <WelcomeScreen onAccept={handleAccept} />
      ) : (
        <NavigationContainer>
            <TestsProvider>
                <RootNavigator />
            </TestsProvider>
        </NavigationContainer>

      )}

    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },

    loading: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: '#fff',
    },
});
