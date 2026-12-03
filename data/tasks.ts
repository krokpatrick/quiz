export type Answer = {
    content: string;
    isCorrect: boolean;
};

export type Task = {
    question: string;
    answers: Answer[];
    duration: number;
};

export const TASKS: Record<string, Task[]> = {
    history: [
        {
            question: 'Which city was the center of the Roman Empire?',
            answers: [
                {content: 'Athens', isCorrect: false},
                {content: 'Rome', isCorrect: true},
                {content: 'Alexandria', isCorrect: false},
                {content: 'Sparta', isCorrect: false},
            ],
            duration: 15,
        },
        {
            question: 'Who was the first Roman emporer',
            answers: [
                {content: 'Julius Caesar', isCorrect: false},
                {content: 'Augustus', isCorrect: true},
                {content: 'Nero', isCorrect: false},
                {content: 'Trajan', isCorrect: false},
            ],
            duration: 15,
        },
    ],

    geography: [
        {
            question: 'What is the capital of Poland?',
            answers: [
                {content: 'Kraków', isCorrect: false},
                {content: 'Warsaw', isCorrect: true},
                {content: 'Gdańsk', isCorrect: false},
                {content: 'Wrocław', isCorrect: false},
            ],
            duration: 10,
        },
        {
            question: 'Which is the longest river in the world?',
            answers: [
                {content: 'Amazon', isCorrect: false},
                {content: 'Nile', isCorrect: true},
                {content: 'Danube', isCorrect: false},
                {content: 'Mississippi', isCorrect: false},
            ],
            duration: 10,
        },
    ],

    it: [
        {
            question: 'What does CPU stand for?',
            answers: [
                {content: 'Computer Processing Utility', isCorrect: false},
                {content: 'Central Program Utility', isCorrect: false},
                {content: 'Computer Personal Unit', isCorrect: false},
                {content: 'Central Processing Unit', isCorrect: true},
            ],
            duration: 15,
        },
        {
            question: 'Which language is the most used by developers by share?',
            answers: [
                {content: 'Python', isCorrect: false},
                {content: 'CSS', isCorrect: true},
                {content: 'JavaScript', isCorrect: true},
                {content: 'Java', isCorrect: false},
            ],
            duration: 15,
        },
    ]
}