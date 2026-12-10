import { useCallback, useEffect, useRef, useState } from 'react';

export type Remote<T> = {
    data: T | null;
    loading: boolean;
    error: string | null;
    reload: () => Promise<void>;
};

export function useRemote<T>(load: () => Promise<T>): Remote<T> {
    const loadRef = useRef(load);

    useEffect(() => {
        loadRef.current = load;
    });

    const [data, setData] = useState<T | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const generation = useRef(0);

    const reload = useCallback(async () => {
        const current = ++generation.current;

        setLoading(true);
        setError(null);

        try {
            const value = await loadRef.current();

            if (current === generation.current) {
                setData(value);
            }
        } catch (caught) {
            console.warn(caught);

            if (current === generation.current) {
                setError(
                    'Could not load the data. Check your connection.'
                );
            }
        } finally {
            if (current === generation.current) {
                setLoading(false);
            }
        }
    }, []);

    useEffect(() => {
        void reload();

        return () => {
            generation.current++;
        };
    }, [reload]);

    return { data, loading, error, reload };
}