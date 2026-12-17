import { StyleSheet, Text, View } from 'react-native';
import { useIsOnline } from '../api/network';
import type { TestsSource } from '../db/repository';

export default function DataSourceNotice({ source }: { source: TestsSource | null }) {
    const online = useIsOnline();
    if (!source) return null;
    const cached = source === 'cache';
    return (
        <View style={[styles.banner, cached ? styles.cached : styles.fresh]}>
            <Text style={styles.text}>
                {cached
                    ? online
                        ? 'Testy pochodzą z pamięci urządzenia.'
                        : 'Brak internetu – testy pochodzą z pamięci urządzenia.'
                    : 'Testy pobrane z serwera – aktualne dane.'}
            </Text>
        </View>
    );
}
const styles = StyleSheet.create({
    banner: { padding: 10, marginBottom: 12, borderRadius: 6 },
    cached: { backgroundColor: '#fff2db' },
    fresh: { backgroundColor: '#e5f5e9' },
    text: { textAlign: 'center', color: '#333' },
});
