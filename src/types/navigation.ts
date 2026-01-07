import type { PizzeriaId } from './pizzeria';

export type Screen =
    | { name: 'main' }
    | { name: 'profile' }
    | { name: 'saved' }
    | { name: 'select' }
    | { name: 'menu'; pizzeriaId: PizzeriaId }
    | { name: 'cart' };
