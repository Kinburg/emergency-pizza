import type { BellaCategory } from '../types/bella';

export const BELLA_MENU_URL = 'https://adminbm.kharkiv.ua/categories?_locale=uk';

export async function fetchBellaCategories(): Promise<BellaCategory[]> {
    const res = await fetch(BELLA_MENU_URL);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const json: unknown = await res.json();
    if (!Array.isArray(json)) throw new Error('Невірний формат: очікувався масив категорій.');

    const parsed: BellaCategory[] = json
        .map((raw: any) => ({
            id: Number(raw?.id),
            name: String(raw?.name ?? ''),
            visible: Boolean(raw?.visible),
            position: Number(raw?.position ?? 0),
            dishes: Array.isArray(raw?.dishes)
                ? raw.dishes.map((d: any) => ({
                    id: Number(d?.id),
                    name: String(d?.name ?? ''),
                    price: d?.price === null || d?.price === undefined ? null : Number(d.price),
                    discount_price:
                        d?.discount_price === null || d?.discount_price === undefined
                            ? null
                            : Number(d.discount_price),
                    weight: d?.weight === null || d?.weight === undefined ? null : Number(d.weight),
                    unit: d?.unit === null || d?.unit === undefined ? null : String(d.unit),
                    short_description:
                        d?.short_description === null || d?.short_description === undefined
                            ? null
                            : String(d.short_description),
                }))
                : [],
        }))
        .filter((c) => Number.isFinite(c.id) && c.name.length > 0);

    return parsed;
}
