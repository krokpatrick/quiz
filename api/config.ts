export const BASE_URL = 'https://tgryl.pl/quiz';

export const TIMEOUT_MS = 10000;

export const TESTS_URL = `${BASE_URL}/tests`;

export const TEST_URL = (id: string) =>
    `${BASE_URL}/test/${encodeURIComponent(id)}`;

export const RESULTS_URL = `${BASE_URL}/results?last=20`;

export const RESULT_URL = `${BASE_URL}/result`;