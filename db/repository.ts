import { fetchTests, fetchTasks } from '../api/client';
import { getTests, getTasks, saveTests, saveTasks, debugDatabase } from './database';

// fetchTests/fetchTasks already return objects translated by api/adapters.ts.
export async function loadTests() {
    try {
        const tests = await fetchTests();
        await saveTests(tests);
        await debugDatabase();
        return tests;
    } catch (error) {
        const cached = await getTests();
        if (cached.length > 0) return cached;
        throw error;
    }
}

export async function loadTasks(testId: string) {
    try {
        const tasks = await fetchTasks(testId);
        await saveTasks(testId, tasks);
        return tasks;
    } catch (error) {
        const cached = await getTasks(testId);
        if (cached !== null) return cached;
        throw error;
    }
}
