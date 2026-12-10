
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { HomeStackParamList } from "../navigation/types";
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { FONTS } from "../styles/fonts"; 

import { TASKS } from "../data/tasks";
import { useEffect, useState } from "react";

type Props = NativeStackScreenProps<HomeStackParamList, 'Quiz'>;

export default function QuizScreen({ route, navigation }: Props) {
    const { testId } = route.params;

    const tasks = TASKS[testId] ?? [];

    const [index, setIndex] = useState(0);
    const [score, setScore] = useState(0);

    const task = tasks[index];

    const [remaining, setRemaining] = useState(
        tasks[0]?.duration ?? 0
    );

    const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);

    // Prevent multiple answers or timeout events
    const [answered, setAnswered] = useState(false);

    // Reset everything when the question changes.
    useEffect(() => {
        if (!task) return;

        setRemaining(task.duration);
        setSelectedAnswer(null);
        setAnswered(false);
    }, [index, testId]);

    // Countdown timer.
    useEffect(() => {
        if (!task || answered) return;

        const timer = setInterval(() => {
            setRemaining((left) => Math.max(0, left - 1));
        }, 1000);

        return () => clearInterval(timer);
    }, [index, answered, testId]);

    // Advance to the next question or show the final score.
    function nextQuestion(gained: number) {
        const newScore = score + gained;

        if (index + 1 >= tasks.length) {
            navigation.replace('Score', {
                testId,
                score: newScore,
                total: tasks.length,
            });
        } else {
            setScore(newScore);
            setIndex((current) => current + 1);
        }
    }

    // Handle an answer or timeout.
    function finishQuestion(gained: number, answerIndex: number | null) {
        if (answered) return;

        setAnswered(true);
        setSelectedAnswer(answerIndex);

        nextQuestion(gained);
    }

    // Automatically advance when the timer reaches zero.
    useEffect(() => {
        if (remaining === 0 && !answered && task) {
            finishQuestion(0, null);
        }
    }, [remaining, answered, index]);

    function handleAnswer(answerIndex: number) {
        if (answered || !task || remaining <= 0) return;

        const gained = task.answers[answerIndex].isCorrect ? 1 : 0;

        finishQuestion(gained, answerIndex);
    }

    if (tasks.length === 0) {
        return (
            <View style={styles.container}>
                <Text>No questions available for this test.</Text>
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
                        disabled={answered}
                        style={[
                            styles.answer,
                            selectedAnswer === answerIndex &&
                                styles.selectedAnswer,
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
        fontSize: 16,
        marginBottom: 15,
    },
    timer: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 30,
        color: '#1e1192',
    },
    questionContainer: {
        marginBottom: 30,
    },
    question: {
        fontSize: 22,
        fontWeight: 'bold',
        fontFamily: FONTS.heading
    },
    answers: {
        gap: 12,
    },
    answer: {
        padding: 18,
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 8,
        fontFamily: FONTS.body
    },
    selectedAnswer: {
        backgroundColor: '#dcd8ff',
        borderColor: '#1e1192',
    },
    answerText: {
        fontSize: 16,
    },
});
