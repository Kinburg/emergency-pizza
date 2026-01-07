import React, { useEffect, useMemo, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Pressable,
    SafeAreaView,
    SectionList,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import type { BellaCategory, BellaDish } from '../types/bella';
import { fetchBellaCategories } from '../api/bella';
import { useCart } from '../cart/CartContext';
import { colors, spacing, typography } from '../theme';

type Props = {
    onBack: () => void;
    onOpenCart: () => void;
};

export function BellaMenuScreen({ onBack, onOpenCart }: Props) {
    const { state, dispatch } = useCart();

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [categories, setCategories] = useState<BellaCategory[]>([]);

    const sections = useMemo(() => {
        const visibleSorted = [...categories]
            .filter((c) => c.visible)
            .sort((a, b) => (a.position ?? 0) - (b.position ?? 0));

        return visibleSorted
            .map((c) => ({
                title: c.name,
                data: [...(c.dishes ?? [])].sort((a, b) => a.id - b.id),
            }))
            .filter((s) => s.data.length > 0);
    }, [categories]);

    useEffect(() => {
        let cancelled = false;

        (async () => {
            try {
                setError(null);
                setLoading(true);
                const data = await fetchBellaCategories();
                if (!cancelled) setCategories(data);
            } catch (e: any) {
                if (!cancelled) setError(e?.message ?? 'Невідома помилка');
            } finally {
                if (!cancelled) setLoading(false);
            }
        })();

        return () => {
            cancelled = true;
        };
    }, []);

    const onDishPress = (dish: BellaDish) => {
        const price = dish.discount_price ?? dish.price;
        const priceText = price ? `${price} грн` : 'ціна невідома';

        Alert.alert(
            'Emergency Pizza 🍕',
            `${dish.name}\n${priceText}\n\nNext: додати в preset (one-tap order).`
        );
        console.log(`🍕 dish tap: ${dish.id} ${dish.name}`);
    };

    const addDishToCart = (dish: BellaDish) => {
        const price = dish.discount_price ?? dish.price ?? 0;

        if (!price) {
            Alert.alert('Oops', 'Не можу додати в кошик: ціна невідома.');
            return;
        }

        dispatch({
            type: 'ADD_ITEM',
            item: {
                pizzeriaId: 'bella',
                dishId: dish.id,
                name: dish.name,
                unitPrice: price,
                meta: { weight: dish.weight, unit: dish.unit },
            },
        });

        // лёгкий фидбек, чтобы было приятно
        console.log(`🧺 added to cart: ${dish.id} ${dish.name}`);
    };

    const getQtyInCart = (dishId: number) => {
        const it = state.items.find((x) => x.pizzeriaId === 'bella' && x.dishId === dishId);
        return it?.qty ?? 0;
    };

    return (
        <SafeAreaView style={styles.safe}>
            <View style={styles.container}>
                <View style={styles.topBar}>
                    <Pressable
                        onPress={onBack}
                        style={({ pressed }) => [styles.backBtn, pressed && styles.btnPressed]}
                    >
                        <Text style={styles.backBtnText}>← Назад</Text>
                    </Pressable>

                    <Text style={styles.topTitle}>Bella Mozzarella — меню</Text>
                    <Pressable
                        onPress={onOpenCart}
                        style={({ pressed }) => [styles.cartBtn, pressed && styles.btnPressed]}
                    >
                        <Text style={styles.cartBtnText}>🧺 Кошик</Text>
                    </Pressable>
                </View>

                {loading && (
                    <View style={styles.center}>
                        <ActivityIndicator />
                        <Text style={styles.mutedText}>Завантажую меню…</Text>
                    </View>
                )}

                {!loading && error && (
                    <View style={styles.center}>
                        <Text style={styles.errorTitle}>Oops</Text>
                        <Text style={styles.mutedText}>Не вийшло завантажити меню: {error}</Text>

                        <Pressable
                            onPress={onBack}
                            style={({ pressed }) => [styles.primaryBtn, pressed && styles.btnPressed]}
                        >
                            <Text style={styles.primaryBtnText}>OK</Text>
                        </Pressable>
                    </View>
                )}

                {!loading && !error && (
                    <SectionList
                        sections={sections}
                        keyExtractor={(item) => String(item.id)}
                        stickySectionHeadersEnabled
                        contentContainerStyle={styles.listContent}
                        renderSectionHeader={({ section }) => (
                            <View style={styles.sectionHeader}>
                                <Text style={styles.sectionTitle}>{section.title}</Text>
                            </View>
                        )}
                        renderItem={({ item }) => {
                            const price = item.discount_price ?? item.price;
                            const priceText = price ? `${price} грн` : '—';
                            const weightText =
                                item.weight && item.unit ? `${item.weight} ${item.unit}` : null;

                            return (
                                <Pressable
                                    onPress={() => onDishPress(item)}
                                    style={({ pressed }) => [styles.dishCard, pressed && styles.cardPressed]}
                                >
                                    <View style={styles.dishRow}>
                                        <Text style={styles.dishName}>{item.name}</Text>
                                        <Text style={styles.dishPrice}>{priceText}</Text>
                                    </View>

                                    {!!item.short_description && (
                                        <Text style={styles.dishDesc}>{item.short_description}</Text>
                                    )}

                                    {!!weightText && <Text style={styles.dishMeta}>{weightText}</Text>}

                                    {(() => {
                                        const qty = getQtyInCart(item.id);

                                        if (qty <= 0) {
                                            return (
                                                <Pressable
                                                    onPress={() => addDishToCart(item)}
                                                    style={({ pressed }) => [styles.addBtn, pressed && styles.btnPressed]}
                                                >
                                                    <Text style={styles.addBtnText}>Додати</Text>
                                                </Pressable>
                                            );
                                        }

                                        return (
                                            <View style={styles.inCartRow}>
                                                <Pressable
                                                    onPress={() => dispatch({ type: 'DEC_ITEM', pizzeriaId: 'bella', dishId: item.id })}
                                                    style={({ pressed }) => [styles.qtyBtn, pressed && styles.btnPressed]}
                                                >
                                                    <Text style={styles.qtyBtnText}>−</Text>
                                                </Pressable>

                                                <Text style={styles.inCartText}>У кошику: {qty}</Text>

                                                <Pressable
                                                    onPress={() =>
                                                        dispatch({
                                                            type: 'ADD_ITEM',
                                                            item: {
                                                                pizzeriaId: 'bella',
                                                                dishId: item.id,
                                                                name: item.name,
                                                                unitPrice: (item.discount_price ?? item.price ?? 0),
                                                                meta: { weight: item.weight, unit: item.unit },
                                                            },
                                                            qty: 1,
                                                        })
                                                    }
                                                    style={({ pressed }) => [styles.qtyBtn, pressed && styles.btnPressed]}
                                                >
                                                    <Text style={styles.qtyBtnText}>+</Text>
                                                </Pressable>
                                            </View>
                                        );
                                    })()}
                                </Pressable>
                            );
                        }}
                        ListEmptyComponent={
                            <View style={styles.center}>
                                <Text style={styles.mutedText}>Меню порожнє або тимчасово недоступне.</Text>
                            </View>
                        }
                    />
                )}

                <View style={styles.bottomHint}>
                    <Text style={styles.mutedText}>
                        MVP: меню → кошик → preset → “ORDER NOW”.
                    </Text>
                </View>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.bg },
    container: { flex: 1, padding: spacing.s16 },

    topBar: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.s10,
        marginBottom: spacing.s10,
    },
    backBtn: {
        backgroundColor: colors.border,
        paddingHorizontal: spacing.s12,
        paddingVertical: spacing.s10,
        borderRadius: spacing.r12,
        borderWidth: 1,
        borderColor: colors.border2,
    },
    cartBtn: {
        backgroundColor: colors.border,
        paddingHorizontal: spacing.s12,
        paddingVertical: spacing.s10,
        borderRadius: spacing.r12,
        borderWidth: 1,
        borderColor: colors.border2,
    },
    cartBtnText: { color: colors.text, fontWeight: '700' },
    backBtnText: { color: colors.text, fontWeight: '700' },
    topTitle: { color: colors.text, fontSize: 16, fontWeight: '800', flex: 1 },

    center: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: spacing.s10,
    },
    mutedText: { color: colors.textMuted, textAlign: 'center' },
    errorTitle: { color: colors.text, fontSize: 20, fontWeight: '900' },

    listContent: { paddingBottom: 90 },

    sectionHeader: {
        backgroundColor: colors.bg,
        paddingTop: spacing.s12,
        paddingBottom: spacing.s8,
        marginTop: spacing.s8, // маленький UX-бонус
    },
    sectionTitle: { ...typography.h2, color: colors.text },

    dishCard: {
        backgroundColor: colors.surface,
        borderRadius: spacing.r16,
        padding: spacing.s12,
        borderWidth: 1,
        borderColor: colors.border,
        marginBottom: spacing.s10,
    },
    cardPressed: { transform: [{ scale: 0.99 }] },

    dishRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: spacing.s12,
    },
    dishName: { ...typography.bodyStrong, color: colors.text, flex: 1 },
    dishPrice: { ...typography.bodyStrong, color: colors.text },

    dishDesc: { color: colors.textSoft, marginTop: spacing.s8 },
    dishMeta: { color: colors.link, marginTop: spacing.s8, fontWeight: '700' },

    addBtn: {
        marginTop: spacing.s10,
        backgroundColor: colors.border,
        borderRadius: spacing.r12,
        paddingVertical: spacing.s10,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: colors.border2,
    },
    addBtnText: { color: colors.text, fontWeight: '800' },

    primaryBtn: {
        backgroundColor: colors.danger,
        paddingVertical: spacing.s14,
        paddingHorizontal: spacing.s18,
        borderRadius: spacing.r999,
        alignItems: 'center',
    },
    primaryBtnText: { color: colors.text, fontSize: 16, fontWeight: '800' },

    btnPressed: { transform: [{ scale: 0.99 }] },

    bottomHint: {
        position: 'absolute',
        left: spacing.s16,
        right: spacing.s16,
        bottom: spacing.s16,
        backgroundColor: colors.surface2,
        borderRadius: spacing.r16,
        padding: spacing.s12,
        borderWidth: 1,
        borderColor: colors.border,
    },
    inCartRow: {
        marginTop: spacing.s10,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: spacing.s12,
    },
    inCartText: { color: colors.textMuted, fontWeight: '800', flex: 1, textAlign: 'center' },

    qtyBtn: {
        width: 44,
        height: 44,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.border,
        borderWidth: 1,
        borderColor: colors.border2,
    },
    qtyBtnText: { color: colors.text, fontSize: 24, fontWeight: '900' },

});
