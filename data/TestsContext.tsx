import {
    createContext,
    useContext,
    type ReactNode,
    useMemo,
} from 'react';

import { shuffle } from './random';
import { getTests } from '../db/repository';
import { useRemote, type Remote } from '../api/useRemote';
import type { TestSummary } from './tests';

const TestsContext =
    createContext<(Remote<TestSummary[]> & { tests: TestSummary[] }) | null>(null);

export function TestsProvider({
    children,
}: {
    children: ReactNode;
}) {
    const remote = useRemote(getTests);
    const shuffledTests = useMemo(() => shuffle(remote.data ?? []), [remote.data]);
    const shared = useMemo(() => ({ ...remote, tests: shuffledTests }), [remote, shuffledTests]);

    return (
        <TestsContext.Provider value={shared}>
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