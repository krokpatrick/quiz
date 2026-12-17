import { createContext, useContext, type ReactNode, useMemo } from 'react';
import { shuffle } from './random';
import { getTestsWithSource, type TestsSource } from '../db/repository';
import { useRemote, type Remote } from '../api/useRemote';
import type { TestSummary } from './tests';

type TestsState = Remote<{ tests: TestSummary[]; source: TestsSource }> & {
    tests: TestSummary[];
    source: TestsSource | null;
};
const TestsContext = createContext<TestsState | null>(null);

export function TestsProvider({ children }: { children: ReactNode }) {
    const remote = useRemote(getTestsWithSource);
    const shuffledTests = useMemo(() => shuffle(remote.data?.tests ?? []), [remote.data?.tests]);
    const shared = useMemo(() => ({
        ...remote,
        tests: shuffledTests,
        source: remote.data?.source ?? null,
    }), [remote, shuffledTests]);
    return <TestsContext.Provider value={shared}>{children}</TestsContext.Provider>;
}

export function useTests() {
    const value = useContext(TestsContext);
    if (!value) throw new Error('TestsProvider missing');
    return value;
}
