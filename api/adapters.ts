import type { TestSummary } from '../data/tests.ts';
import type { Answer, Task } from '../data/tasks.ts';
import type { Result } from '../data/results.ts';

export class ShapeError extends Error {}

function isObject( raw: unknown ): raw is Record<string, unknown> {
    return (
        typeof raw === 'object' &&
        raw !== null &&
        !Array.isArray(raw)
    );
}

function object(raw: unknown): Record<string, unknown> {
    if (!isObject(raw)) {
        throw new ShapeError('Expected an object');
    }

    return raw;
}

function str( raw: Record<string, unknown>, ...keys: string[]): string {
    for (const key of keys) {
        const value = raw[key];

        if (typeof value === 'string' && value.trim() !== '') {
            return value;
        }
    }

    throw new ShapeError(`Expected string: ${keys.join('/')}`);
}

function num(
    raw: Record<string, unknown>,
    fallback: number | undefined,
    ...keys: string[]
): number {
    for (const key of keys) {
        const value = raw[key];

        if (typeof value === 'number' && Number.isFinite(value)) {
            return value;
        }
    }

    if (fallback !== undefined) {
        return fallback;
    }

    throw new ShapeError(`Expected number: ${keys.join('/')}`);
}

export function toTestSummary(raw: unknown): TestSummary {
    const value = object(raw);

    return {
        id: str(value, 'id', '_id'),
        name: str(value, 'name', 'title'),

        description:
            typeof value.description === 'string'
                ? value.description
                : '',

        numberOfTasks: num(
            value, 0, 'numberOfTasks', 'nrOfTasks', 'total'
        ),
    };
}

function list<T>(
    raw: unknown,
    translate: (entry: unknown) => T
): T[] {
    if (!Array.isArray(raw)) {
        throw new ShapeError('Expected a list');
    }

    const result: T[] = [];

    for (const entry of raw) {
        try {
            result.push(translate(entry));
        } catch (error) {
            if (!(error instanceof ShapeError)) {
                throw error;
            }
        }
    }

    return result;
}

export function toTestList(raw: unknown): TestSummary[] {
    return list(raw, toTestSummary);
}

export function toAnswer(raw: unknown): Answer {
    const value = object(raw);

    return {
        content: str(value, 'content', 'text'),
        isCorrect: value.isCorrect === true,
    };
}

export function toTask(raw: unknown): Task {
    const value = object(raw);

    if (!Array.isArray(value.answers)) {
        throw new ShapeError('Expected answers');
    }

    return {
        question: str(value, 'question', 'content'),
        answers: value.answers.map(toAnswer),
        duration: num(value, undefined, 'duration', 'time'),
    };
}

export function toTaskList(raw: unknown): Task[] {
    return list(raw, toTask);
}

export function toTestTasks(raw: unknown): Task[] {
    if (Array.isArray(raw)) {
        return toTaskList(raw);
    }

    const value = object(raw);

    return toTaskList(value.tasks ?? value.questions);
}

export function toResult(raw: unknown): Result {
    const value = object(raw);

    const date = str(value, 'date', 'createdOn')
        .split(/[T ]/)[0];

    return {
        id: str(value, 'id', '_id'),
        nick: str(value, 'nick'),
        score: num(value, undefined, 'score'),
        total: num(value, undefined, 'total'),
        type: str(value, 'type'),
        date,
    };
}

export function toResultList(raw: unknown): Result[] {
    return list(raw, toResult);
}