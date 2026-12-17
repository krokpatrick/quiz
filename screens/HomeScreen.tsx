import { useNavigation } from "@react-navigation/native";
import { HomeNavigation } from "../navigation/types";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { useTests } from '../data/TestsContext';
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FONTS } from '../styles/fonts';
import RemoteStatus from '../components/RemoteStatus';
import DataSourceNotice from '../components/DataSourceNotice';



export default function HomeScreen() {
    const navigation = useNavigation<HomeNavigation>();
    const insets = useSafeAreaInsets();    
    const { tests, loading, error, reload, source } = useTests();

    return (
        <View style={styles.container}>
            <DataSourceNotice source={source} />
            <RemoteStatus
                loading={loading}
                error={error}
                reload={reload}
            />

            <Pressable
                accessibilityRole="button"
                onPress={() => void reload(true)}
                style={styles.refreshButton}
                disabled={loading}
            >
                <Text style={styles.refreshText}>Pobierz najnowsze testy</Text>
            </Pressable>

            {!loading && !error && tests.length === 0 && (
                <Text style={styles.body}>
                    No tests available.
                </Text>
            )}
            {!loading && !error && tests.map((test) => (
                <Pressable key={test.id} style={styles.test} onPress={() => navigation.navigate('Quiz', { testId: test.id})}>
                    <Text style={ styles.title }>{test.name}</Text>
                    <Text style={ styles.body }>{test.description}</Text>
                    <Text>{test.numberOfTasks} pytań</Text>
                </Pressable>
            ))}
            
            <View style={[styles.footer, {paddingBottom: 5 + insets.bottom}]}>
                <Pressable onPress={() => navigation.navigate('Results')} style={styles.resultsButton}>
                    <Text style={styles.footerText}>
                        Wyniki
                    </Text>
                </Pressable>
            </View>
            
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
    },
    refreshButton: {
        padding: 12,
        marginBottom: 16,
        backgroundColor: '#1e1192',
        borderRadius: 8,
        alignItems: 'center',
    },
    refreshText: { color: 'white', fontWeight: 'bold' },
    title: {
        fontFamily: FONTS.heading
    },
    test: {
        padding: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderRadius: 8,
    },
    body: {
        fontFamily: FONTS.body
    },
    footer: {
        marginTop: 'auto',
        padding: 16,
        alignItems: 'center',
        backgroundColor: '#1e1192',
    },
    resultsButton: {
        width: '100%',
        alignItems: 'center',
    },
    footerText: {
        fontWeight: 'bold',
        color: 'white',
        fontFamily: FONTS.heading
    },
})



