import type { CartItem } from '../cart/types';
import type { OrderDraft } from '../order/types';

export type SavedOrderId = string;

export type SavedOrder = {
    id: SavedOrderId;
    title: string;
    createdAt: string; // ISO
    cartItems: CartItem[];
    draft: OrderDraft;
    isEmergency: boolean;
};
