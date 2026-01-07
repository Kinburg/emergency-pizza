export type PizzeriaId = 'bella' | 'chiz';

export type Pizzeria = {
    id: PizzeriaId;
    name: string;
    url: string;
    note?: string;
};
