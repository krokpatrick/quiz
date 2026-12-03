import { View, Text, StyleSheet } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { HomeStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<HomeStackParamList, 'Score'>;

export default function ScoreScreen({ route }: Props) {
    const { testId, score, total } = route.params;

    const percentage = total > 0
        ? Math.round((score / total) * 100)
        : 0;

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Test completed!</Text>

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
        </View>
    );
}

const styles = StyleSheet.create({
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
        marginTop: 30,
    },
});