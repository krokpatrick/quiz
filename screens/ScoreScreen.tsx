import { View, Text, StyleSheet, Alert, Pressable, TextInput } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { HomeStackParamList } from '../navigation/types';
import { useState, useRef } from 'react';
import { Result } from '../data/results';
import { saveResult } from '../storage/storage';
import { sendResult } from '../api/client';
import { useTests } from '../data/TestsContext';
import { useIsOnline } from '../api/network';

type Props = NativeStackScreenProps<HomeStackParamList, 'Score'>;

export default function ScoreScreen({ route, navigation }: Props) {
    const { testId, score, total } = route.params;

    const [nick, setNick] = useState('');
    const [saved, setSaved] = useState(false);
    const [saving, setSaving] = useState(false);

    const { tests } = useTests();
    const online = useIsOnline();

    const testName =
        tests.find(test => test.id === testId)?.name
        ?? testId;

    const [sent, setSent] = useState(false);
    const busy = useRef(false);

    const percentage = total > 0
        ? Math.round((score / total) * 100)
        : 0;
    
    function getCurrentDate(): string {
        const now = new Date();

        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');

        return `${year}-${month}-${day}`;
    }

    async function handleSave() {
        const trimmedNick = nick.trim();

        if (!trimmedNick) {
            Alert.alert(
                'Brak pseudonimu',
                'Wpisz swój pseudonim'
            );
            return;
        }

        if (busy.current || saved) return;

        busy.current = true;
        setSaving(true);

        try {
            const result: Result = {
                id: `${Date.now()}-${Math.random()
                    .toString(36).slice(2)}`,
                nick: trimmedNick,
                score,
                total,
                type: testName,
                date: getCurrentDate(),
            };

            await saveResult(result);
            setSaved(true);

            try {
                if (!online) throw new Error('Offline: result stays on device');
                await sendResult(result);
                setSent(true);
            } catch (error) {
                console.error(
                    'Error sending result:',
                    error
                );
            }
        } catch (error) {
            console.error('Error saving result:', error);

            Alert.alert(
                'Błąd',
                'Nie udało się zapisać wyniku.'
            );
        } finally {
            busy.current = false;
            setSaving(false);
        }
    }

    function handleReturn() {
        navigation.popToTop();
    }

    return (
        <View style={styles.container}>

            <Text style={styles.title}>
                Test completed!
            </Text>

            <Text style={styles.testName}>
                {testId}
            </Text>

            <Text style={styles.score}>
                {score} / {total}
            </Text>

            <Text style={styles.percentage}>
                {percentage}%
            </Text>

            <Text style={styles.message}>
                {percentage >= 80
                    ? 'Excellent work!'
                    : percentage >= 50
                    ? 'Good job!'
                    : 'Keep practising!'}
            </Text>

            {saved && !sent && (
                <Text style={styles.offlineNotice}>
                    Wynik zapisano na urządzeniu. Nie został wysłany do serwera.
                </Text>
            )}
            <TextInput
                style={styles.input}
                placeholder="Wpisz pseudonim"
                value={nick}
                onChangeText={setNick}
                maxLength={30}
                editable={!saved && !saving}
            />

            <Pressable
                style={[
                    styles.saveButton,
                    (saved || saving) && styles.disabledButton,
                ]}
                onPress={handleSave}
                disabled={saved || saving}
            >
                <Text style={styles.saveButtonText}>
                    {saving
                        ? 'Zapisywanie wyniku...'
                        : sent
                        ? 'Sent'
                        : saved
                        ? 'Zapisano na urządzeniu'
                        : 'Zapisz wynik'}
                </Text>
            </Pressable>

            <Pressable
                onPress={handleReturn}
                style={styles.returnButton}
            >
                <Text style={styles.returnText}>
                    Wróć do listy testów
                </Text>
            </Pressable>

        </View>
    );
}

const styles = StyleSheet.create({
    offlineNotice: { color: '#996100', textAlign: 'center', marginBottom: 12 },
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 20,
    },
    testName: {
        fontSize: 18,
        marginBottom: 20,
    },
    score: {
        fontSize: 48,
        fontWeight: 'bold',
        color: '#1e1192',
    },
    percentage: {
        fontSize: 24,
        marginTop: 10,
    },
    message: {
        fontSize: 18,
        marginTop: 20,
        marginBottom: 25,
    },
    input: {
        width: '100%',
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 8,
        padding: 14,
        fontSize: 16,
        marginBottom: 15,
    },
    saveButton: {
        width: '100%',
        backgroundColor: '#1e1192',
        padding: 16,
        borderRadius: 8,
        alignItems: 'center',
    },
    disabledButton: {
        opacity: 0.6,
    },
    saveButtonText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 16,
    },
    returnButton: {
        marginTop: 20,
        padding: 10,
    },
    returnText: {
        color: '#42a5f5',
        fontSize: 16,
        fontWeight: 'bold',
    },
});