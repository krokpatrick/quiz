import {
    TIMEOUT_MS,
    TESTS_URL,
    TEST_URL,
    RESULTS_URL,
    RESULT_URL,
} from './config';

import {
    toTestList,
    toTestTasks,
    toResultList,
} from './adapters';

import type { Result } from '../data/results';

export class NetworkError extends Error {}

export async function request(
    url: string,
    init: RequestInit = {}
): Promise<unknown> {
    const controller = new AbortController();

    const timer = setTimeout(
        () => controller.abort(),
        TIMEOUT_MS
    );

    try {
        const response = await fetch(url, {
            ...init,
            signal: controller.signal,
        });

        if (!response.ok) {
            throw new NetworkError(
                `HTTP ${response.status} for ${url}`
            );
        }

        if (init.method === 'POST') {
            return undefined;
        }

        const raw: unknown = await response.json();

        return raw;
    } finally {
        clearTimeout(timer);
    }
}

export async function fetchTests() {
    return toTestList(await request(TESTS_URL));
}

export async function fetchTasks(id: string) {
    return toTestTasks(await request(TEST_URL(id)));
}

export async function fetchResults() {
    return toResultList(await request(RESULTS_URL));
}

export async function sendResult({
    nick,
    score,
    total,
    type,
}: Pick<Result, 'nick' | 'score' | 'total' | 'type'>): Promise<void> {
    await request(RESULT_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            nick,
            score,
            total,
            type,
        }),
    });
}