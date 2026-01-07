import type { CartItem, CartState } from './types';
import type { PizzeriaId } from '../types/pizzeria';

export type CartAction =
    | { type: 'ADD_ITEM'; item: Omit<CartItem, 'qty'>; qty?: number }
    | { type: 'DEC_ITEM'; pizzeriaId: PizzeriaId; dishId: number }
    | { type: 'REMOVE_ITEM'; pizzeriaId: PizzeriaId; dishId: number }
    | { type: 'SET_CART'; items: CartItem[] }
    | { type: 'CLEAR_CART' };

export const initialCartState: CartState = { items: [] };

function keyOf(pizzeriaId: PizzeriaId, dishId: number) {
    return `${pizzeriaId}:${dishId}`;
}

export function cartReducer(state: CartState, action: CartAction): CartState {
    switch (action.type) {
        case 'ADD_ITEM': {
            const qty = action.qty ?? 1;
            const k = keyOf(action.item.pizzeriaId, action.item.dishId);

            const next = state.items.map((it) => ({ ...it }));
            const idx = next.findIndex((it) => keyOf(it.pizzeriaId, it.dishId) === k);

            if (idx >= 0) {
                next[idx].qty += qty;
            } else {
                next.push({ ...action.item, qty });
            }

            return { items: next };
        }

        case 'DEC_ITEM': {
            const k = keyOf(action.pizzeriaId, action.dishId);
            const next = state.items
                .map((it) => ({ ...it }))
                .map((it) => {
                    if (keyOf(it.pizzeriaId, it.dishId) !== k) return it;
                    return { ...it, qty: it.qty - 1 };
                })
                .filter((it) => it.qty > 0);

            return { items: next };
        }

        case 'REMOVE_ITEM': {
            const k = keyOf(action.pizzeriaId, action.dishId);
            return { items: state.items.filter((it) => keyOf(it.pizzeriaId, it.dishId) !== k) };
        }
        case 'SET_CART':
            return { items: action.items.map((it) => ({ ...it })) };

        case 'CLEAR_CART':
            return initialCartState;

        default:
            return state;
    }
}

export function calcTotalUAH(items: CartItem[]): number {
    return items.reduce((sum, it) => sum + it.unitPrice * it.qty, 0);
}
