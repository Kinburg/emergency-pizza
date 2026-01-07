import React, { useEffect, useMemo, useState } from 'react';
import {
    Alert,
    Modal,
    Pressable,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';

import { useCart } from '../cart/CartContext';
import { calcTotalUAH } from '../cart/reducer';
import type { CartItem } from '../cart/types';

import { useSavedOrders } from '../savedOrders/SavedOrdersContext';
import type { PaymentMethod } from '../order/types';

import { useProfile } from '../profile/ProfileContext';
import type { UserProfile } from '../profile/types';

import { colors, spacing, typography } from '../theme';

type Props = {
    onBack: () => void;
    onGoHome: () => void;
};

function itemKey(it: CartItem) {
    return `${it.pizzeriaId}:${it.dishId}`;
}

function normalizePhone(raw: string) {
    return raw.replace(/[^\d+]/g, '');
}

function isProbablyPhone(phone: string) {
    const digits = phone.replace(/[^\d]/g, '');
    return digits.length >= 9;
}

function sameStr(a?: string, b?: string) {
    return (a ?? '').trim() === (b ?? '').trim();
}

export function CartScreen({ onBack, onGoHome }: Props) {
    const { state, dispatch } = useCart();
    const { dispatch: savedDispatch } = useSavedOrders();
    const { profile, setProfile } = useProfile();

    const total = useMemo(() => calcTotalUAH(state.items), [state.items]);

    // --- Order form state ---
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [phone, setPhone] = useState('');
    const [street, setStreet] = useState('');
    const [building, setBuilding] = useState('');
    const [entrance, setEntrance] = useState('');
    const [apartment, setApartment] = useState('');
    const [comment, setComment] = useState('');
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');

    // --- Save favorite modal ---
    const [saveModalOpen, setSaveModalOpen] = useState(false);
    const [favoriteTitle, setFavoriteTitle] = useState('');

    // ✅ Autofill from profile (only if field is empty, so we don't overwrite manual edits)
    useEffect(() => {
        if (!profile) return;

        setFirstName((v) => (v.trim() ? v : profile.firstName ?? ''));
        setLastName((v) => (v.trim() ? v : profile.lastName ?? ''));
        setPhone((v) => (v.trim() ? v : profile.phone ?? ''));

        setStreet((v) => (v.trim() ? v : profile.address.street ?? ''));
        setBuilding((v) => (v.trim() ? v : profile.address.building ?? ''));
        setEntrance((v) => (v.trim() ? v : profile.address.entrance ?? ''));
        setApartment((v) => (v.trim() ? v : profile.address.apartment ?? ''));
    }, [profile]);

    const canSubmit = useMemo(() => {
        if (state.items.length === 0) return false;

        if (firstName.trim().length === 0) return false;
        if (lastName.trim().length === 0) return false;

        if (!isProbablyPhone(normalizePhone(phone))) return false;

        if (street.trim().length === 0) return false;
        if (building.trim().length === 0) return false;

        return true;
    }, [state.items.length, firstName, lastName, phone, street, building]);

    const buildDraft = () => ({
        firstName: firstName.trim() || undefined,
        lastName: lastName.trim() || undefined,
        phone: normalizePhone(phone),
        address: {
            street: street.trim(),
            building: building.trim(),
            entrance: entrance.trim() ? entrance.trim() : undefined,
            apartment: apartment.trim() ? apartment.trim() : undefined,
        },
        paymentMethod,
        comment: comment.trim() ? comment.trim() : undefined,
    });

    // --- Profile sync logic ---
    const buildProfileFromForm = (): UserProfile => ({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phone: normalizePhone(phone).trim(),
        address: {
            street: street.trim(),
            building: building.trim(),
            entrance: entrance.trim() ? entrance.trim() : undefined,
            apartment: apartment.trim() ? apartment.trim() : undefined,
        },
    });

    const profileDiffersFromForm = () => {
        if (!profile) return false;

        if (!sameStr(profile.firstName, firstName)) return true;
        if (!sameStr(profile.lastName, lastName)) return true;

        const phoneNow = normalizePhone(phone).trim();
        if (!sameStr(profile.phone, phoneNow)) return true;

        if (!sameStr(profile.address.street, street)) return true;
        if (!sameStr(profile.address.building, building)) return true;

        const eNow = entrance.trim() ? entrance.trim() : '';
        const aNow = apartment.trim() ? apartment.trim() : '';

        if (!sameStr(profile.address.entrance ?? '', eNow)) return true;
        if (!sameStr(profile.address.apartment ?? '', aNow)) return true;

        return false;
    };

    const maybeUpsertProfileFromForm = () => {
        // 1) Если профиля нет — сохраняем молча (1 раз, без вопросов)
        if (!profile) {
            setProfile(buildProfileFromForm());
            return;
        }

        // 2) Если профиль есть и данные изменились — спросим
        if (profileDiffersFromForm()) {
            Alert.alert(
                'Оновити профіль?',
                'Ти змінив дані (імʼя/прізвище/телефон/адресу). Оновити профіль, щоб наступного разу підставлялось автоматично?',
                [
                    { text: 'Ні', style: 'cancel' },
                    { text: 'Так', onPress: () => setProfile(buildProfileFromForm()) },
                ]
            );
        }
    };

    // --- Actions ---
    const onOrderNow = () => {
        if (!canSubmit) {
            Alert.alert(
                'Перевір дані',
                'Потрібні: Імʼя, Прізвище, телефон, вулиця та будинок. (Підʼїзд/квартира — опційно)'
            );
            return;
        }

        const draft = buildDraft();

        // MVP: заглушка вместо реального API
        console.log('🧾 ORDER DRAFT', draft);
        console.log('🧺 CART', state.items);

        // ✅ профиль: сохранить/предложить обновить
        maybeUpsertProfileFromForm();

        // ✅ очистить корзину после заказа
        dispatch({ type: 'CLEAR_CART' });

        Alert.alert(
            'Emergency Pizza 🍕',
            'Замовлення відправлено (MVP-заглушка).\n\nNext: payload під піцерію → реальний submit.',
            [{ text: 'OK', onPress: onGoHome }]
        );
    };

    const openSaveModal = () => {
        if (!canSubmit) {
            Alert.alert(
                'Перевір дані',
                'Щоб зберегти замовлення, потрібні: Імʼя, Прізвище, телефон та адреса.'
            );
            return;
        }
        setFavoriteTitle('');
        setSaveModalOpen(true);
    };

    const doSaveFavorite = () => {
        const t = favoriteTitle.trim();
        if (!t) {
            Alert.alert('Назва обовʼязкова', 'Введи назву замовлення, щоб не плутатись 🙂');
            return;
        }

        const draft = buildDraft();
        const now = new Date().toISOString();

        savedDispatch({
            type: 'ADD_ORDER',
            order: {
                id: now,
                title: t,
                createdAt: now,
                cartItems: state.items,
                draft,
                isEmergency: true, // первое сохранение удобно делать Emergency
            },
        });

        // ✅ профиль: сохранить/предложить обновить
        maybeUpsertProfileFromForm();

        // ✅ очистить корзину после сохранения
        dispatch({ type: 'CLEAR_CART' });

        setSaveModalOpen(false);

        Alert.alert(
            'Emergency Pizza 🍕',
            'Замовлення збережено та призначено Emergency.',
            [{ text: 'OK', onPress: onGoHome }]
        );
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
                    <Text style={styles.topTitle}>Кошик</Text>
                </View>

                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                >
                    {/* Items */}
                    {state.items.length === 0 ? (
                        <View style={styles.center}>
                            <Text style={styles.mutedText}>Поки що порожньо 🧺</Text>
                            <Text style={styles.mutedText}>Додай щось із меню — і буде Emergency.</Text>
                        </View>
                    ) : (
                        <View style={styles.list}>
                            {state.items.map((it) => {
                                const meta =
                                    it.meta?.weight && it.meta?.unit ? `${it.meta.weight} ${it.meta.unit}` : null;

                                return (
                                    <View key={itemKey(it)} style={styles.itemCard}>
                                        <View style={styles.itemRow}>
                                            <View style={{ flex: 1 }}>
                                                <Text style={styles.itemName}>{it.name}</Text>
                                                <Text style={styles.itemMeta}>
                                                    {it.unitPrice} грн · {it.qty} шт{meta ? ` · ${meta}` : ''}
                                                </Text>
                                            </View>

                                            <Pressable
                                                onPress={() =>
                                                    dispatch({ type: 'REMOVE_ITEM', pizzeriaId: it.pizzeriaId, dishId: it.dishId })
                                                }
                                                style={({ pressed }) => [styles.removeBtn, pressed && styles.btnPressed]}
                                            >
                                                <Text style={styles.removeBtnText}>✕</Text>
                                            </Pressable>
                                        </View>

                                        <View style={styles.qtyRow}>
                                            <Pressable
                                                onPress={() =>
                                                    dispatch({ type: 'DEC_ITEM', pizzeriaId: it.pizzeriaId, dishId: it.dishId })
                                                }
                                                style={({ pressed }) => [styles.qtyBtn, pressed && styles.btnPressed]}
                                            >
                                                <Text style={styles.qtyBtnText}>−</Text>
                                            </Pressable>

                                            <Text style={styles.qtyText}>{it.qty}</Text>

                                            <Pressable
                                                onPress={() =>
                                                    dispatch({
                                                        type: 'ADD_ITEM',
                                                        item: {
                                                            pizzeriaId: it.pizzeriaId,
                                                            dishId: it.dishId,
                                                            name: it.name,
                                                            unitPrice: it.unitPrice,
                                                            meta: it.meta,
                                                        },
                                                        qty: 1,
                                                    })
                                                }
                                                style={({ pressed }) => [styles.qtyBtn, pressed && styles.btnPressed]}
                                            >
                                                <Text style={styles.qtyBtnText}>+</Text>
                                            </Pressable>
                                        </View>
                                    </View>
                                );
                            })}
                        </View>
                    )}

                    {/* Delivery details */}
                    <View style={styles.formCard}>
                        <Text style={styles.sectionTitle}>Дані для доставки</Text>

                        <View style={styles.grid2}>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.label}>Імʼя *</Text>
                                <TextInput
                                    value={firstName}
                                    onChangeText={setFirstName}
                                    placeholder=""
                                    placeholderTextColor={colors.textMuted}
                                    style={styles.input}
                                />
                            </View>

                            <View style={{ flex: 1 }}>
                                <Text style={styles.label}>Прізвище *</Text>
                                <TextInput
                                    value={lastName}
                                    onChangeText={setLastName}
                                    placeholder=""
                                    placeholderTextColor={colors.textMuted}
                                    style={styles.input}
                                />
                            </View>
                        </View>

                        <Text style={styles.label}>Телефон *</Text>
                        <TextInput
                            value={phone}
                            onChangeText={setPhone}
                            placeholder="+380…"
                            placeholderTextColor={colors.textMuted}
                            keyboardType="phone-pad"
                            style={styles.input}
                        />

                        <View style={styles.grid2}>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.label}>Вулиця *</Text>
                                <TextInput
                                    value={street}
                                    onChangeText={setStreet}
                                    placeholder=""
                                    placeholderTextColor={colors.textMuted}
                                    style={styles.input}
                                />
                            </View>

                            <View style={{ width: 120 }}>
                                <Text style={styles.label}>Будинок *</Text>
                                <TextInput
                                    value={building}
                                    onChangeText={setBuilding}
                                    placeholder=""
                                    placeholderTextColor={colors.textMuted}
                                    style={styles.input}
                                />
                            </View>
                        </View>

                        <View style={styles.grid2}>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.label}>Підʼїзд</Text>
                                <TextInput
                                    value={entrance}
                                    onChangeText={setEntrance}
                                    placeholder=""
                                    placeholderTextColor={colors.textMuted}
                                    style={styles.input}
                                />
                            </View>

                            <View style={{ flex: 1 }}>
                                <Text style={styles.label}>Квартира</Text>
                                <TextInput
                                    value={apartment}
                                    onChangeText={setApartment}
                                    placeholder=""
                                    placeholderTextColor={colors.textMuted}
                                    style={styles.input}
                                />
                            </View>
                        </View>

                        <Text style={styles.label}>Коментар</Text>
                        <TextInput
                            value={comment}
                            onChangeText={setComment}
                            placeholder="Напр. код домофона, поверх…"
                            placeholderTextColor={colors.textMuted}
                            style={[styles.input, styles.inputMultiline]}
                            multiline
                        />

                        <Text style={styles.label}>Спосіб оплати</Text>
                        <View style={styles.pickerBox}>
                            <Picker
                                selectedValue={paymentMethod}
                                onValueChange={(v) => setPaymentMethod(v)}
                                dropdownIconColor={colors.text}
                                style={styles.picker}
                            >
                                <Picker.Item label="Готівка (cash)" value="cash" />
                            </Picker>
                        </View>
                    </View>
                </ScrollView>

                {/* Save modal */}
                <Modal
                    visible={saveModalOpen}
                    transparent
                    animationType="fade"
                    onRequestClose={() => setSaveModalOpen(false)}
                >
                    <View style={styles.modalOverlay}>
                        <View style={styles.modalCard}>
                            <Text style={styles.modalTitle}>Назва замовлення *</Text>

                            <TextInput
                                value={favoriteTitle}
                                onChangeText={setFavoriteTitle}
                                placeholder="Напр. Для себе / Романтика / Компанія"
                                placeholderTextColor={colors.textMuted}
                                style={styles.input}
                                autoFocus
                            />

                            <View style={styles.modalActions}>
                                <Pressable
                                    onPress={() => setSaveModalOpen(false)}
                                    style={({ pressed }) => [styles.secondaryBtn, pressed && styles.btnPressed]}
                                >
                                    <Text style={styles.secondaryBtnText}>Скасувати</Text>
                                </Pressable>

                                <Pressable
                                    onPress={doSaveFavorite}
                                    style={({ pressed }) => [styles.primaryBtn, pressed && styles.btnPressed]}
                                >
                                    <Text style={styles.primaryBtnText}>Зберегти</Text>
                                </Pressable>
                            </View>
                        </View>
                    </View>
                </Modal>

                {/* Bottom bar */}
                <View style={styles.bottomBar}>
                    <View style={styles.totalRow}>
                        <Text style={styles.totalLabel}>Разом</Text>
                        <Text style={styles.totalValue}>{total} грн</Text>
                    </View>

                    <Pressable
                        disabled={!canSubmit}
                        onPress={openSaveModal}
                        style={({ pressed }) => [
                            styles.primaryBtn,
                            !canSubmit && styles.btnDisabled,
                            pressed && canSubmit && styles.btnPressed,
                        ]}
                    >
                        <Text style={styles.primaryBtnText}>⭐ Зберегти улюблене замовлення</Text>
                    </Pressable>

                    <Pressable
                        disabled={!canSubmit}
                        onPress={onOrderNow}
                        style={({ pressed }) => [
                            styles.secondaryBtn,
                            !canSubmit && styles.btnDisabled,
                            pressed && canSubmit && styles.btnPressed,
                        ]}
                    >
                        <Text style={styles.secondaryBtnText}>ORDER NOW</Text>
                    </Pressable>

                    <Pressable
                        disabled={state.items.length === 0}
                        onPress={() => dispatch({ type: 'CLEAR_CART' })}
                        style={({ pressed }) => [
                            styles.tertiaryBtn,
                            state.items.length === 0 && styles.btnDisabled,
                            pressed && state.items.length > 0 && styles.btnPressed,
                        ]}
                    >
                        <Text style={styles.tertiaryBtnText}>Очистити кошик</Text>
                    </Pressable>
                </View>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.bg },
    container: { flex: 1, padding: spacing.s16 },

    topBar: { flexDirection: 'row', alignItems: 'center', gap: spacing.s10, marginBottom: spacing.s10 },
    backBtn: {
        backgroundColor: colors.border,
        paddingHorizontal: spacing.s12,
        paddingVertical: spacing.s10,
        borderRadius: spacing.r12,
        borderWidth: 1,
        borderColor: colors.border2,
    },
    backBtnText: { color: colors.text, fontWeight: '700' },
    topTitle: { color: colors.text, fontSize: 18, fontWeight: '900', flex: 1 },

    scrollContent: {
        paddingBottom: 220,
    },

    center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.s10 },
    mutedText: { color: colors.textMuted, textAlign: 'center' },

    list: { gap: spacing.s12 },

    itemCard: {
        backgroundColor: colors.surface,
        borderRadius: spacing.r16,
        padding: spacing.s12,
        borderWidth: 1,
        borderColor: colors.border,
    },
    itemRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.s12 },
    itemName: { ...typography.bodyStrong, color: colors.text },
    itemMeta: { color: colors.textMuted, marginTop: 6 },

    removeBtn: {
        width: 36,
        height: 36,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.border,
        borderWidth: 1,
        borderColor: colors.border2,
    },
    removeBtnText: { color: colors.text, fontWeight: '900', fontSize: 16 },

    qtyRow: {
        marginTop: spacing.s12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: spacing.s12,
    },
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
    qtyText: { color: colors.text, fontSize: 18, fontWeight: '900', minWidth: 30, textAlign: 'center' },

    formCard: {
        marginTop: spacing.s12,
        backgroundColor: colors.surface,
        borderRadius: spacing.r16,
        padding: spacing.s12,
        borderWidth: 1,
        borderColor: colors.border,
    },
    sectionTitle: { ...typography.h2, color: colors.text, marginBottom: spacing.s10 },

    label: { color: colors.textMuted, fontWeight: '800', marginTop: spacing.s10, marginBottom: 6 },

    input: {
        backgroundColor: colors.surface2,
        borderRadius: spacing.r12,
        paddingHorizontal: spacing.s12,
        paddingVertical: spacing.s12,
        borderWidth: 1,
        borderColor: colors.border,
        color: colors.text,
    },
    inputMultiline: {
        minHeight: 80,
        textAlignVertical: 'top',
    },

    grid2: { flexDirection: 'row', gap: spacing.s12, marginTop: spacing.s10 },

    pickerBox: {
        backgroundColor: colors.surface2,
        borderRadius: spacing.r12,
        borderWidth: 1,
        borderColor: colors.border,
        overflow: 'hidden',
    },
    picker: { color: colors.text },

    bottomBar: {
        position: 'absolute',
        left: spacing.s16,
        right: spacing.s16,
        bottom: spacing.s16,
        backgroundColor: colors.surface2,
        borderRadius: spacing.r16,
        padding: spacing.s12,
        borderWidth: 1,
        borderColor: colors.border,
        gap: spacing.s10,
    },
    totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    totalLabel: { color: colors.textMuted, fontWeight: '800' },
    totalValue: { color: colors.text, fontWeight: '900', fontSize: 18 },

    primaryBtn: {
        backgroundColor: colors.danger,
        paddingVertical: spacing.s14,
        borderRadius: spacing.r999,
        alignItems: 'center',
    },
    primaryBtnText: { color: colors.text, fontSize: 16, fontWeight: '900' },

    secondaryBtn: {
        backgroundColor: colors.border,
        paddingVertical: spacing.s12,
        borderRadius: spacing.r999,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: colors.border2,
    },
    secondaryBtnText: { color: colors.text, fontWeight: '800' },

    tertiaryBtn: {
        paddingVertical: spacing.s10,
        alignItems: 'center',
    },
    tertiaryBtnText: {
        color: colors.textMuted,
        fontWeight: '700',
    },

    btnDisabled: { opacity: 0.45 },
    btnPressed: { transform: [{ scale: 0.99 }] },

    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.6)',
        padding: spacing.s16,
        justifyContent: 'center',
    },
    modalCard: {
        backgroundColor: colors.surface,
        borderRadius: spacing.r16,
        padding: spacing.s16,
        borderWidth: 1,
        borderColor: colors.border,
        gap: spacing.s12,
    },
    modalTitle: { color: colors.text, fontWeight: '900', fontSize: 16 },
    modalActions: { flexDirection: 'row', gap: spacing.s12, justifyContent: 'flex-end' },
});
