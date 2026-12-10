import {
    createContext,
    useContext,
    useEffect,
    useState,
    useCallback,
    useRef,
    type ReactNode,
} from 'react';

import { fetchTests } from '../api/client';
import type { TestSummary } from './tests';

const TestsContext = createContext<{
    tests: TestSummary[];
    loading: boolean;
    error: boolean;
    reload: () => Promise<void>;
} | null>(null);

export function TestsProvider({
    children,
}: {
    children: ReactNode;
}) {
    const [tests, setTests] = useState<TestSummary[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    const busy = useRef(false);

    const reload = useCallback(async () => {
        if (busy.current) return;

        busy.current = true;
        setLoading(true);
        setError(false);

        try {
            setTests(await fetchTests());
        } catch (err) {
            console.error('Error loading tests:', err);
            setError(true);
        } finally {
            busy.current = false;
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void reload();
    }, [reload]);

    return (
        <TestsContext.Provider
            value={{ tests, loading, error, reload }}
        >
            {children}
        </TestsContext.Provider>
    );
}

export function useTests() {
    const value = useContext(TestsContext);

    if (!value) {
        throw new Error('TestsProvider missing');
    }

    return value;
}