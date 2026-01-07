import React, { useMemo, useState } from 'react';
import { Alert } from 'react-native';

import { CartProvider, useCart } from './src/cart/CartContext';
import { SavedOrdersProvider } from './src/savedOrders/SavedOrdersContext';
import { useSavedOrders } from './src/savedOrders/SavedOrdersContext';
import { getEmergencyOrder } from './src/savedOrders/reducer';

import { MainScreen } from './src/screens/MainScreen';
import { SavedOrdersScreen } from './src/screens/SavedOrdersScreen';
import { SelectPizzeriaScreen } from './src/screens/SelectPizzeriaScreen';
import { BellaMenuScreen } from './src/screens/BellaMenuScreen';
import { CartScreen } from './src/screens/CartScreen';

import type { Pizzeria, PizzeriaId } from './src/types/pizzeria';
import type { Screen } from './src/types/navigation';

import { ProfileProvider } from './src/profile/ProfileContext';
import { ProfileScreen } from './src/screens/ProfileScreen';


function AppInner() {
    const pizzerias: Pizzeria[] = useMemo(
        () => [
            {
                id: 'bella',
                name: 'Bella Mozzarella',
                url: 'https://bellamozzarella.com.ua/uk',
                note: 'Сайт має дивну корзину — тому Emergency Pizza тут доречна 😄',
            },
            {
                id: 'chiz',
                name: 'Chiz Pizza',
                url: 'https://chizpizza.kh.ua/',
                note: 'Додаємо для кількості (поки що).',
            },
        ],
        []
    );

    const [screen, setScreen] = useState<Screen>({ name: 'main' });
    const [selectedId, setSelectedId] = useState<PizzeriaId | null>(null);

    const { state: savedState } = useSavedOrders();
    const emergency = getEmergencyOrder(savedState.orders);
    const emergencyTitle: string | null = emergency?.title ?? null;

    const { dispatch: cartDispatch } = useCart();

    const handleEditOrder = (id: string) => {
        const order = savedState.orders.find((o) => o.id === id);
        if (!order) return;

        cartDispatch({ type: 'SET_CART', items: order.cartItems });
        setScreen({ name: 'cart' });
    };

    const goMenu = () => {
        if (!selectedId) return;

        if (selectedId === 'bella') {
            setScreen({ name: 'menu', pizzeriaId: 'bella' });
            return;
        }

        Alert.alert('Soon', 'Парсер для Chiz Pizza буде трохи пізніше 😉');
    };

    const content = (() => {
        if (screen.name === 'main') {
            return (
                <MainScreen
                    emergencyTitle={emergencyTitle}
                    onEmergencyPress={() => {
                        Alert.alert('Emergency Pizza 🍕', `Замовлення: ${emergencyTitle}`);
                    }}
                    onSavedOrdersPress={() => setScreen({ name: 'saved' })}
                    onProfilePress={() => setScreen({ name: 'profile' })}
                />
            );
        }

        if (screen.name === 'saved') {
            return (
                <SavedOrdersScreen
                    onBack={() => setScreen({ name: 'main' })}
                    onCreateNew={() => setScreen({ name: 'select' })}
                    onEditOrder={handleEditOrder}
                />
            );
        }

        if (screen.name === 'cart') {
            return (
                <CartScreen
                    onBack={() => setScreen({ name: 'menu', pizzeriaId: 'bella' })}
                    onGoHome={() => setScreen({ name: 'main' })}
                />
            );
        }

        if (screen.name === 'menu' && screen.pizzeriaId === 'bella') {
            return (
                <BellaMenuScreen
                    onBack={() => setScreen({ name: 'select' })}
                    onOpenCart={() => setScreen({ name: 'cart' })}
                />
            );
        }

        if (screen.name === 'profile') {
            return <ProfileScreen onBack={() => setScreen({ name: 'main' })} />;
        }

        return (
            <SelectPizzeriaScreen
                pizzerias={pizzerias}
                selectedId={selectedId}
                onSelect={setSelectedId}
                onNext={goMenu}
                onBack={() => setScreen({ name: 'saved' })}
            />
        );
    })();

    return content;
}

export default function App() {
    return (
        <ProfileProvider>
            <SavedOrdersProvider>
                <CartProvider>
                    <AppInner />
                </CartProvider>
            </SavedOrdersProvider>
        </ProfileProvider>
    );
}
