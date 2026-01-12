import { Link } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

export default function NotFoundScreen() {
  return (
    <ThemedView style={styles.container}>
      <View style={styles.card}>
        <ThemedText type="title">Route not found</ThemedText>
        <ThemedText style={styles.body}>
          The page you requested does not exist. Return to the tabs to continue.
        </ThemedText>
        <Link href="/" style={styles.link}>
          <ThemedText type="link">Go home</ThemedText>
        </Link>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    padding: 20,
    borderRadius: 16,
    gap: 12,
    backgroundColor: 'rgba(0,0,0,0.05)',
  },
  body: {
    color: '#6a6a6a',
  },
  link: {
    marginTop: 8,
  },
});
