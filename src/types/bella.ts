export type BellaDish = {
    id: number;
    name: string;
    price: number | null;
    discount_price: number | null;
    weight: number | null;
    unit: string | null;
    short_description: string | null;
};

export type BellaCategory = {
    id: number;
    name: string;
    visible: boolean;
    position: number;
    dishes: BellaDish[];
};
