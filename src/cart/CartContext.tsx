import React, { createContext, useContext, useMemo, useReducer } from 'react';
import { cartReducer, initialCartState, type CartAction } from './reducer';
import type { CartState } from './types';

type CartContextValue = {
    state: CartState;
    dispatch: React.Dispatch<CartAction>;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
    const [state, dispatch] = useReducer(cartReducer, initialCartState);

    const value = useMemo(() => ({ state, dispatch }), [state]);
    return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
    const ctx = useContext(CartContext);
    if (!ctx) throw new Error('useCart() must be used inside <CartProvider>');
    return ctx;
}
