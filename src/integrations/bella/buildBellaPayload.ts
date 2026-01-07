import type { CartItem } from '../../cart/types';

export type CustomerDraft = {
    name: string;
    phone: string;
    address: string;
    comment?: string;
    paymentMethod?: 'cash' | 'card' | 'liqpay' | 'terminal';
};

export function buildBellaOrderPayload(items: CartItem[], customer: CustomerDraft) {
    // ВАЖНО: поля ниже — шаблон. Реальные названия/структуру
    // мы подставим, когда ты принесёшь фактический payload с сайта.
    const bellaItems = items
        .filter((it) => it.pizzeriaId === 'bella')
        .map((it) => ({
            dish_id: it.dishId,
            qty: it.qty,
            // иногда сайты шлют price, иногда сервер сам считает
            price: it.unitPrice,
        }));

    return {
        customer: {
            name: customer.name,
            phone: customer.phone,
            address: customer.address,
            comment: customer.comment ?? '',
        },
        payment: {
            method: customer.paymentMethod ?? 'cash',
        },
        items: bellaItems,
        source: 'emergency_pizza', // удобно для отладки
    };
}
