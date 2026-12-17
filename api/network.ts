import { useEffect, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';

export function useIsOnline(): boolean {
    const [online, setOnline] = useState(true);
    useEffect(() => {
        const unsubscribe = NetInfo.addEventListener(state => {
            const reachable = state.isInternetReachable;
            const next = state.isConnected !== false && reachable !== false;
            console.log('[network]', { connected: state.isConnected, reachable, online: next });
            setOnline(next);
        });
        return unsubscribe;
    }, []);
    return online;
}
