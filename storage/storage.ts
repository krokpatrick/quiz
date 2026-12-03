import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Result } from '../data/results';

const TERMS_KEY = 'termsAccepted';
const RESULTS_KEY = "results";



export async function hasAcceptedTerms(): Promise<boolean> {
    const value = await AsyncStorage.getItem(TERMS_KEY);
    return value === 'true';
}

export async function acceptTerms(): Promise<void> {
    await AsyncStorage.setItem(TERMS_KEY, 'true');
}

export async function getJSON<T>(key: string): Promise<T | null> {
    const raw = await AsyncStorage.getItem(key);
    if (raw === null) return null;
    try {
        return JSON.parse(raw) as T;
    } catch {
        // A value written by an older version, or half a value after a crash.
        // A broken entry is treated as no entry - never as a crash.
        await AsyncStorage.removeItem(key);
        return null;
    }
}
export async function setJSON(key: string, value: unknown): Promise<void> {
    await AsyncStorage.setItem(key, JSON.stringify(value));
}

export async function saveResult(result: Result): Promise<void> {
    const results = await getJSON<Result[]>(RESULTS_KEY) ?? [];

    results.unshift(result);

    await setJSON(RESULTS_KEY, results);

    const raw = await AsyncStorage.getItem(RESULTS_KEY);
    console.log('Stored results:', raw);
}

export async function getResults(): Promise<Result[]> {
    return await getJSON<Result[]>(RESULTS_KEY) ?? [];
}