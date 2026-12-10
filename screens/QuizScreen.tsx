import { FONTS } from '../styles/fonts';

import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { HomeStackParamList } from "../navigation/types";
import { View, Text, StyleSheet, Pressable, ActivityIndicator } from 'react-native';

import type { Task } from "../data/tasks";
import { fetchTasks } from "../api/client";
import { useEffect, useState, useRef } from "react";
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

    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        let active = true;
        setLoading(true);
        setError(false);
        setTasks([]);
        fetchTasks(testId).then(value => {
            if (active) setTasks(value);
        }).catch(err => {
            console.error('Error loading questions:', err);
            if (active) setError(true);
        }).finally(() => { if (active) setLoading(false); });
        return () => { active = false; };
    }, [testId, attempt]);

    if (loading) return <ActivityIndicator size="large" />;
    if (error) return <Pressable onPress={() => setAttempt(n => n + 1)}><Text style={styles.answerText}>Error loading questions. Tap to retry.</Text></Pressable>;
    return <QuizGame key={`${testId}-${attempt}`} tasks={tasks} testId={testId} navigation={navigation} />;
}

function QuizGame({ tasks, testId, navigation }: { tasks: Task[]; testId: string; navigation: Props['navigation'] }) {
    const [index, setIndex] = useState(0);
    const [score, setScore] = useState(0);
    const task = tasks[index];
    const [remaining, setRemaining] = useState(tasks[0]?.duration ?? 0);
    const answered = useRef(false);
    

    function finishQuestion(gained: number) {
        if (!navigation.isFocused() || answered.current || !task) {
            return;
        }
        answered.current = true;
        const newScore = score + gained;
        if (index + 1 >= tasks.length) {
            navigation.replace('Score', { testId, score: newScore, total: tasks.length });
        } else {
            setScore(newScore);
            setRemaining(tasks[index + 1].duration);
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
                Question {index + 1} / {tasks.length}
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
