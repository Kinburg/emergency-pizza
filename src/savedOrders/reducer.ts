import type { SavedOrder, SavedOrderId } from './types';

export type SavedOrdersState = {
    orders: SavedOrder[];
    hydrated: boolean; // чтобы не перезаписать сторедж пустым до загрузки
};

export type SavedOrdersAction =
    | { type: 'HYDRATE'; orders: SavedOrder[] }
    | { type: 'ADD_ORDER'; order: SavedOrder }
    | { type: 'DELETE_ORDER'; id: SavedOrderId }
    | { type: 'SET_EMERGENCY'; id: SavedOrderId };

export const initialSavedOrdersState: SavedOrdersState = {
    orders: [],
    hydrated: false,
};

export function savedOrdersReducer(
    state: SavedOrdersState,
    action: SavedOrdersAction
): SavedOrdersState {
    switch (action.type) {
        case 'HYDRATE': {
            return {
                orders: action.orders ?? [],
                hydrated: true,
            };
        }

        case 'ADD_ORDER': {
            const next = state.orders.map((o) => ({
                ...o,
                isEmergency: action.order.isEmergency ? false : o.isEmergency,
            }));

            return { ...state, orders: [action.order, ...next] };
        }

        case 'DELETE_ORDER': {
            return { ...state, orders: state.orders.filter((o) => o.id !== action.id) };
        }

        case 'SET_EMERGENCY': {
            return {
                ...state,
                orders: state.orders.map((o) => ({ ...o, isEmergency: o.id === action.id })),
            };
        }

        default:
            return state;
    }
}

export function getEmergencyOrder(orders: SavedOrder[]): SavedOrder | null {
    return orders.find((o) => o.isEmergency) ?? null;
}
