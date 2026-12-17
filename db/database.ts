import * as SQLite from 'expo-sqlite';
import type { TestSummary } from '../data/tests';
import type { Task } from '../data/tasks';

let databasePromise: Promise<SQLite.SQLiteDatabase> | null = null;

export function getDatabase(): Promise<SQLite.SQLiteDatabase> {
    if (!databasePromise) {
        databasePromise = SQLite.openDatabaseAsync('quiz.db').catch(error => {
            databasePromise = null;
            throw error;
        });
    }
    return databasePromise;
}

let initializationPromise: Promise<void> | null = null;

export function initializeDatabase(): Promise<void> {
    if (!initializationPromise) {
        initializationPromise = (async () => {
            const db = await getDatabase();
            await db.execAsync(`
                CREATE TABLE IF NOT EXISTS tests (
                    id TEXT PRIMARY KEY NOT NULL,
                    name TEXT NOT NULL,
                    description TEXT NOT NULL,
                    numberOfTasks INTEGER NOT NULL
                );
                CREATE TABLE IF NOT EXISTS tasks (
                    testId TEXT PRIMARY KEY NOT NULL,
                    payload TEXT NOT NULL
                );
                CREATE TABLE IF NOT EXISTS meta (
                    key TEXT PRIMARY KEY NOT NULL,
                    value TEXT NOT NULL
                );
            `);
        })().catch(error => {
            initializationPromise = null;
            throw error;
        });
    }
    return initializationPromise;
}

export async function saveTest(test: TestSummary): Promise<void> {
    await initializeDatabase();
    const db = await getDatabase();
    await db.runAsync(
        'INSERT OR REPLACE INTO tests (id, name, description, numberOfTasks) VALUES (?, ?, ?, ?)',
        test.id, test.name, test.description, test.numberOfTasks
    );
}

export async function getTest(id: string): Promise<TestSummary | null> {
    await initializeDatabase();
    const db = await getDatabase();
    return db.getFirstAsync<TestSummary>(
        'SELECT id, name, description, numberOfTasks FROM tests WHERE id = ?', id
    );
}

export async function loadStoredTests(): Promise<TestSummary[]> {
    await initializeDatabase();
    const db = await getDatabase();
    return db.getAllAsync<TestSummary>(
        'SELECT id, name, description, numberOfTasks FROM tests ORDER BY rowid'
    );
}

export async function saveTests(tests: TestSummary[], syncedAt?: string): Promise<void> {
    await initializeDatabase();
    const db = await getDatabase();
    await db.withTransactionAsync(async () => {
        await db.runAsync('DELETE FROM tests');
        for (const test of tests) {
            await db.runAsync(
                'INSERT INTO tests (id, name, description, numberOfTasks) VALUES (?, ?, ?, ?)',
                test.id, test.name, test.description, test.numberOfTasks
            );
        }
        // Commit the timestamp together with successfully saved tests.
        if (syncedAt !== undefined) {
            await db.runAsync(
                'INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)',
                'testsLastSynced', syncedAt
            );
        }
    });
}

export async function saveTasks(testId: string, tasks: Task[]): Promise<void> {
    await initializeDatabase();
    const db = await getDatabase();
    await db.runAsync(
        'INSERT OR REPLACE INTO tasks (testId, payload) VALUES (?, ?)',
        testId, JSON.stringify(tasks)
    );
}

export async function getTasks(testId: string): Promise<Task[] | null> {
    await initializeDatabase();
    const db = await getDatabase();
    const row = await db.getFirstAsync<{ payload: string }>(
        'SELECT payload FROM tasks WHERE testId = ?', testId
    );
    return row ? JSON.parse(row.payload) as Task[] : null;
}

export async function readMeta(key: string): Promise<string | null> {
    await initializeDatabase();
    const db = await getDatabase();
    const row = await db.getFirstAsync<{ value: string }>(
        'SELECT value FROM meta WHERE key = ?', key
    );
    return row?.value ?? null;
}

export async function writeMeta(key: string, value: string): Promise<void> {
    await initializeDatabase();
    const db = await getDatabase();
    await db.runAsync(
        'INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)', key, value
    );
}
