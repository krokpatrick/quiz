
import { useCallback, useState } from 'react';
import { FONTS } from '../styles/fonts';

import {
    View,
    Text,
    StyleSheet,
    FlatList,
    RefreshControl,
} from 'react-native';

import { useFocusEffect } from '@react-navigation/native';

import { Result } from '../data/results';
import { fetchResults } from '../api/client';

export default function ResultsScreen() {
    const [results, setResults] = useState<Result[]>([]);
    const [refreshing, setRefreshing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    const loadResults = useCallback(async () => {
        try {
            setError(false);

            const serverResults = await fetchResults();

            setResults(serverResults);
        } catch (error) {
            console.error('Error loading results:', error);
            setError(true);
        } finally {
            setLoading(false);
        }
    }, []);

    useFocusEffect(
        useCallback(() => {
            loadResults();
        }, [loadResults])
    );

    async function refresh() {
        setRefreshing(true);

        try {
            await loadResults();
        } finally {
            setRefreshing(false);
        }
    }

    function renderResult({ item }: { item: Result }) {
        return (
            <View style={styles.resultItem}>

                <View style={styles.resultHeader}>
                    <Text style={styles.nickname}>
                        {item.nick}
                    </Text>

                    <Text style={styles.date}>
                        {item.date}
                    </Text>
                </View>

                <Text style={styles.testType}>
                    Test: {item.type}
                </Text>

                <Text style={styles.score}>
                    Wynik: {item.score} / {item.total}
                </Text>

                <Text style={styles.percentage}>
                    {item.total > 0
                        ? Math.round((item.score / item.total) * 100)
                        : 0}%
                </Text>

            </View>
        );
    }

    return (
        <View style={styles.container}>

            <FlatList
                data={results}
                keyExtractor={(item) => item.id}
                renderItem={renderResult}

                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={refresh}
                    />
                }

                ListEmptyComponent={
                    <Text style={styles.empty}>
                        {loading
                            ? 'Ładowanie wyników...'
                            : 'Nie ma jeszcze żadnych wyników.'}
                    </Text>
                }

                contentContainerStyle={
                    results.length === 0
                        ? styles.emptyContainer
                        : styles.list
                }
            />

        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    list: {
        padding: 16,
    },
    emptyContainer: {
        flexGrow: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    empty: {
        fontSize: 16,
        color: '#777',
        textAlign: 'center',
    },
    resultItem: {
        padding: 16,
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 8,
        marginBottom: 12,
    },
    resultHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    nickname: {
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: FONTS.heading
    },
    date: {
        fontSize: 13,
        color: '#777',
        fontFamily: FONTS.heading
    },
    testType: {
        fontSize: 15,
        marginBottom: 5,
        fontFamily: FONTS.body
    },
    score: {
        fontSize: 16,
        marginTop: 5,
        fontFamily: FONTS.body
    },
    percentage: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#1e1192',
        marginTop: 8,
        fontFamily: FONTS.body
    },
});
