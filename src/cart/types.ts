import type { PizzeriaId } from '../types/pizzeria';

export type MoneyUAH = number;

export type CartItem = {
    pizzeriaId: PizzeriaId;
    dishId: number;
    name: string;
    unitPrice: MoneyUAH; // уже с учётом discount, если есть
    qty: number;

    // опционально: вес/размер/комментарий
    meta?: {
        weight?: number | null;
        unit?: string | null;
    };
};

export type CartState = {
    items: CartItem[];
};
