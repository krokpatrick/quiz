import { useRemote } from '../api/useRemote';
import RemoteStatus from '../components/RemoteStatus';
import { FONTS } from '../styles/fonts';

import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { HomeStackParamList } from "../navigation/types";
import { View, Text, StyleSheet, Pressable } from 'react-native';

import type { Task } from "../data/tasks";
import { loadTasks } from "../db/repository";
import { shuffleTasks } from '../data/random';
import { useEffect, useState, useRef, useMemo } from "react";
import { useIsFocused } from '@react-navigation/native';

type Props = NativeStackScreenProps<HomeStackParamList, 'Quiz'>;

export default function QuizScreen({ route, navigation }: Props) {
    const isFocused = useIsFocused();

    if (!isFocused) {
        return null;
    }

    return (
        <QuizLoader
            key={route.params.testId}
            route={route}
            navigation={navigation}
        />
    );
}

function QuizLoader({ route, navigation }: Props) {
    const { testId } = route.params;

    const { data, loading, error, reload } = useRemote(() => loadTasks(testId));

    if (loading || error) {
        return <RemoteStatus loading={loading} error={error} reload={reload} />;
    }
    return <QuizGame tasks={data ?? []} testId={testId} navigation={navigation} />;
}
    
function QuizGame({ tasks, testId, navigation }: { tasks: Task[]; testId: string; navigation: Props['navigation'] }) {
    const shuffledTasks = useMemo(() => shuffleTasks(tasks), [tasks]);
    const [index, setIndex] = useState(0);
    const [score, setScore] = useState(0);
    const task = shuffledTasks[index];
    const [remaining, setRemaining] = useState(shuffledTasks[0]?.duration ?? 0);
    const answered = useRef(false);
    

    function finishQuestion(gained: number) {
        if (!navigation.isFocused() || answered.current || !task) {
            return;
        }
        answered.current = true;
        const newScore = score + gained;
        if (index + 1 >= shuffledTasks.length) {
            navigation.replace('Score', { testId, score: newScore, total: shuffledTasks.length });
        } else {
            setScore(newScore);
            setRemaining(shuffledTasks[index + 1].duration);
            setIndex(index + 1);
        }
    }
    useEffect(() => {
        answered.current = false;
        if (!task) return;
        const timer = setInterval(() => setRemaining(left => Math.max(0, left - 1)), 1000);
        return () => clearInterval(timer);
    }, [index, task]);
    useEffect(() => {
        if (remaining === 0 && task) finishQuestion(0);
    }, [remaining, index]);
    function handleAnswer(answerIndex: number) {
        if (!task || remaining <= 0) return;
        finishQuestion(task.answers[answerIndex].isCorrect ? 1 : 0);
    }

    if (!task) {
        return (
            <View style={styles.container}>
                <Text style={styles.answerText}>No questions available for this test.</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>

            <Text style={styles.progress}>
                Question {index + 1} / {shuffledTasks.length}
            </Text>

            <Text style={styles.timer}>
                Time remaining: {remaining}s
            </Text>

            <View style={styles.questionContainer}>
                <Text style={styles.question}>
                    {task.question}
                </Text>
            </View>

            <View style={styles.answers}>
                {task.answers.map((answer, answerIndex) => (
                    <Pressable
                        key={`${index}-${answerIndex}`}
                        disabled={remaining <= 0}
                        style={[
                            styles.answer,
                            
                        ]}
                        onPress={() => handleAnswer(answerIndex)}
                    >
                        <Text style={styles.answerText}>
                            {answer.content}
                        </Text>
                    </Pressable>
                ))}
            </View>

        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
    },
    progress: {
        fontFamily: FONTS.heading,
        fontSize: 16,
        marginBottom: 15,
    },
    timer: {
        fontFamily: FONTS.heading,
        fontSize: 20,
        marginBottom: 30,
        color: '#1e1192',
    },
    questionContainer: {
        marginBottom: 30,
    },
    question: {
        fontFamily: FONTS.heading,
        fontSize: 22,
    },
    answers: {
        gap: 12,
    },
    answer: {
        padding: 18,
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 8,
    },
    selectedAnswer: {
        backgroundColor: '#dcd8ff',
        borderColor: '#1e1192',
    },
    answerText: {
        fontFamily: FONTS.body,
        fontSize: 16,
    },
});
