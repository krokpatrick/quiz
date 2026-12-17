import {
    createContext,
    useContext,
    type ReactNode,
} from 'react';

import { getTests } from '../db/repository';
import { useRemote, type Remote } from '../api/useRemote';
import type { TestSummary } from './tests';

const TestsContext =
    createContext<Remote<TestSummary[]> | null>(null);

export function TestsProvider({
    children,
}: {
    children: ReactNode;
}) {
    const remote = useRemote(getTests);

    return (
        <TestsContext.Provider value={remote}>
            {children}
        </TestsContext.Provider>
    );
}

export function useTests() {
    const value = useContext(TestsContext);

    if (!value) {
        throw new Error('TestsProvider missing');
    }

    return {
        ...value,
        tests: value.data ?? [],
    };
}