import React, { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

import {
    initialSavedOrdersState,
    savedOrdersReducer,
    type SavedOrdersAction,
    type SavedOrdersState,
} from './reducer';
import type { SavedOrder } from './types';

type SavedOrdersContextValue = {
    state: SavedOrdersState;
    dispatch: React.Dispatch<SavedOrdersAction>;
};

const SavedOrdersContext = createContext<SavedOrdersContextValue | null>(null);

const STORAGE_KEY = 'emergency_pizza:saved_orders:v1';

function safeParseOrders(json: string | null): SavedOrder[] {
    if (!json) return [];
    try {
        const parsed = JSON.parse(json);
        if (!Array.isArray(parsed)) return [];
        return parsed as SavedOrder[];
    } catch {
        return [];
    }
}

export function SavedOrdersProvider({ children }: { children: React.ReactNode }) {
    const [state, dispatch] = useReducer(savedOrdersReducer, initialSavedOrdersState);

    // 1) HYDRATE при старте
    useEffect(() => {
        let cancelled = false;

        (async () => {
            try {
                const raw = await AsyncStorage.getItem(STORAGE_KEY);
                const orders = safeParseOrders(raw);
                if (!cancelled) dispatch({ type: 'HYDRATE', orders });
            } catch (e) {
                // Если сторедж недоступен/битый — просто стартуем с пустого
                if (!cancelled) dispatch({ type: 'HYDRATE', orders: [] });
                console.log('SavedOrders HYDRATE error', e);
            }
        })();

        return () => {
            cancelled = true;
        };
    }, []);

    // 2) Автосейв при изменениях (но только после hydrated=true)
    useEffect(() => {
        if (!state.hydrated) return;

        (async () => {
            try {
                await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state.orders));
            } catch (e) {
                console.log('SavedOrders SAVE error', e);
            }
        })();
    }, [state.hydrated, state.orders]);

    const value = useMemo(() => ({ state, dispatch }), [state]);

    return <SavedOrdersContext.Provider value={value}>{children}</SavedOrdersContext.Provider>;
}

export function useSavedOrders() {
    const ctx = useContext(SavedOrdersContext);
    if (!ctx) throw new Error('useSavedOrders() must be used inside <SavedOrdersProvider>');
    return ctx;
}
