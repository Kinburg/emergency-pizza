import React from 'react';
import {
    Alert,
    Pressable,
    SafeAreaView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import { colors, spacing, typography } from '../theme';
import { useSavedOrders } from '../savedOrders/SavedOrdersContext';

type Props = {
    onBack: () => void;
    onCreateNew: () => void;
    onEditOrder: (id: string) => void;
};

export function SavedOrdersScreen({
                                      onBack,
                                      onCreateNew,
                                      onEditOrder,
                                  }: Props) {
    const { state, dispatch } = useSavedOrders();
    const savedOrders = state.orders;

    const isEmpty = savedOrders.length === 0;

    return (
        <SafeAreaView style={styles.safe}>
            <View style={styles.container}>
                {/* Top bar */}
                <View style={styles.topBar}>
                    <Pressable
                        onPress={onBack}
                        style={({ pressed }) => [
                            styles.backBtn,
                            pressed && styles.btnPressed,
                        ]}
                    >
                        <Text style={styles.backBtnText}>← Назад</Text>
                    </Pressable>

                    <Text style={styles.topTitle}>Збережені замовлення</Text>
                </View>

                {/* Content */}
                <View style={styles.content}>
                    {isEmpty ? (
                        <View style={styles.emptyState}>
                            <Text style={styles.emptyTitle}>Поки що тут порожньо</Text>
                            <Text style={styles.emptyText}>
                                Створи замовлення один раз — і використовуй його будь-коли.
                            </Text>
                        </View>
                    ) : (
                        <View style={styles.list}>
                            {savedOrders.map((o) => {
                                const addr = `${o.draft.address.street}, ${o.draft.address.building}`;

                                return (
                                    <Pressable
                                        key={o.id}
                                        onPress={() => {
                                            Alert.alert(
                                                o.title,
                                                `Телефон: ${o.draft.phone}\nАдреса: ${addr}\nПозицій: ${o.cartItems.length}\nОплата: cash`,
                                                [
                                                    {
                                                        text: 'Редагувати',
                                                        onPress: () => onEditOrder(o.id),
                                                    },
                                                    { text: 'OK', style: 'cancel' },
                                                ]
                                            );
                                        }}
                                        style={({ pressed }) => [
                                            styles.card,
                                            pressed && styles.btnPressed,
                                        ]}
                                    >
                                        <View style={styles.cardRow}>
                                            <Text style={styles.cardTitle}>
                                                {o.title} {o.isEmergency ? '⚡' : ''}
                                            </Text>

                                            <Pressable
                                                onPress={() =>
                                                    Alert.alert(
                                                        'Дії',
                                                        o.title,
                                                        [
                                                            {
                                                                text: 'Зробити Emergency',
                                                                onPress: () =>
                                                                    dispatch({
                                                                        type: 'SET_EMERGENCY',
                                                                        id: o.id,
                                                                    }),
                                                            },
                                                            {
                                                                text: 'Редагувати',
                                                                onPress: () => onEditOrder(o.id),
                                                            },
                                                            {
                                                                text: 'Видалити',
                                                                style: 'destructive',
                                                                onPress: () =>
                                                                    dispatch({
                                                                        type: 'DELETE_ORDER',
                                                                        id: o.id,
                                                                    }),
                                                            },
                                                            { text: 'Скасувати', style: 'cancel' },
                                                        ]
                                                    )
                                                }
                                                style={({ pressed }) => [
                                                    styles.moreBtn,
                                                    pressed && styles.btnPressed,
                                                ]}
                                            >
                                                <Text style={styles.moreBtnText}>⋯</Text>
                                            </Pressable>
                                        </View>

                                        <Text style={styles.cardMeta}>
                                            Позицій: {o.cartItems.length} · Оплата: cash
                                        </Text>
                                    </Pressable>
                                );
                            })}
                        </View>
                    )}
                </View>

                {/* Create new */}
                <Pressable
                    onPress={onCreateNew}
                    style={({ pressed }) => [
                        styles.createBtn,
                        pressed && styles.btnPressed,
                    ]}
                >
                    <Text style={styles.createBtnText}>＋ Створити замовлення</Text>
                </Pressable>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: {
        flex: 1,
        backgroundColor: colors.bg,
    },
    container: {
        flex: 1,
        padding: spacing.s16,
    },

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
    backBtnText: {
        color: colors.text,
        fontWeight: '700',
    },
    topTitle: {
        color: colors.text,
        fontSize: 18,
        fontWeight: '900',
        flex: 1,
    },

    content: {
        flex: 1,
        justifyContent: 'center',
    },

    emptyState: {
        alignItems: 'center',
        gap: spacing.s10,
        paddingHorizontal: spacing.s16,
    },
    emptyTitle: {
        ...typography.h2,
        color: colors.text,
        textAlign: 'center',
    },
    emptyText: {
        color: colors.textMuted,
        textAlign: 'center',
    },

    list: {
        gap: spacing.s12,
    },

    card: {
        backgroundColor: colors.surface,
        borderRadius: spacing.r16,
        padding: spacing.s12,
        borderWidth: 1,
        borderColor: colors.border,
    },
    cardRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: spacing.s10,
    },
    cardTitle: {
        ...typography.bodyStrong,
        color: colors.text,
        flex: 1,
    },
    cardMeta: {
        marginTop: 6,
        color: colors.textMuted,
    },

    moreBtn: {
        width: 40,
        height: 40,
        borderRadius: spacing.r12,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.border,
        borderWidth: 1,
        borderColor: colors.border2,
    },
    moreBtnText: {
        color: colors.text,
        fontWeight: '900',
        fontSize: 18,
    },

    createBtn: {
        backgroundColor: colors.surface,
        borderRadius: spacing.r999,
        paddingVertical: spacing.s14,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: colors.border,
    },
    createBtnText: {
        color: colors.text,
        fontSize: 16,
        fontWeight: '800',
    },

    btnPressed: {
        transform: [{ scale: 0.98 }],
    },
});
