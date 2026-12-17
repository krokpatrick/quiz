import { fetchTests, fetchTasks } from '../api/client';
import { loadStoredTests, getTasks, saveTests, saveTasks, readMeta } from './database';
import { isStale } from './freshness';
import type { TestSummary } from '../data/tests';

const LAST_SYNC = 'testsLastSynced';

function parseLastSync(value: string | null): Date | null {
    if (value === null) return null;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
}

export async function getTests(force = false): Promise<TestSummary[]> {
    const stored = await loadStoredTests();
    const lastSync = parseLastSync(await readMeta(LAST_SYNC));

    if (!force && stored.length > 0 && !isStale(lastSync, new Date())) {
        console.log('[tests repository] SQLite (fresh cache)');
        return stored;
    }

    try {
        const fresh = await fetchTests();
        await saveTests(fresh, new Date().toISOString());
        console.log('[tests repository] server');
        return fresh;
    } catch (caught) {
        if (stored.length > 0) {
            console.log('[tests repository] SQLite (offline fallback)');
            return stored;
        }
        throw new Error('No internet connection and no saved tests. Connect to the internet and try again.');
    }
}

export async function loadTasks(testId: string) {
    const stored = await getTasks(testId);
    if (stored !== null) return stored;
    try {
        const tasks = await fetchTasks(testId);
        await saveTasks(testId, tasks);
        return tasks;
    } catch (caught) {
        throw new Error('No internet connection and no saved questions for this quiz.');
    }
}
