import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, SafeAreaView, StyleSheet, Text, TextInput, View } from 'react-native';

import { useProfile } from '../profile/ProfileContext';
import type { UserProfile } from '../profile/types';
import { colors, spacing, typography } from '../theme';

type Props = {
    onBack: () => void;
};

function normalizePhone(raw: string) {
    return raw.replace(/[^\d+]/g, '');
}

export function ProfileScreen({ onBack }: Props) {
    const { profile, setProfile } = useProfile();

    const [firstName, setFirstName] = useState(profile?.firstName ?? '');
    const [lastName, setLastName] = useState(profile?.lastName ?? '');
    const [phone, setPhone] = useState(profile?.phone ?? '');
    const [street, setStreet] = useState(profile?.address.street ?? '');
    const [building, setBuilding] = useState(profile?.address.building ?? '');
    const [entrance, setEntrance] = useState(profile?.address.entrance ?? '');
    const [apartment, setApartment] = useState(profile?.address.apartment ?? '');

    // если профиль обновится извне — аккуратно подтянем (в MVP можно и без этого)
    useEffect(() => {
        if (!profile) {
            setFirstName('');
            setLastName('');
            setPhone('');
            setStreet('');
            setBuilding('');
            setEntrance('');
            setApartment('');
            return;
        }

        setFirstName(profile.firstName ?? '');
        setLastName(profile.lastName ?? '');
        setPhone(profile.phone ?? '');
        setStreet(profile.address.street ?? '');
        setBuilding(profile.address.building ?? '');
        setEntrance(profile.address.entrance ?? '');
        setApartment(profile.address.apartment ?? '');
    }, [profile]);


    const canSave = useMemo(() => {
        if (!firstName.trim()) return false;
        if (!lastName.trim()) return false;
        if (!normalizePhone(phone).trim()) return false;
        if (!street.trim()) return false;
        if (!building.trim()) return false;
        return true;
    }, [firstName, lastName, phone, street, building]);

    const onSave = () => {
        if (!canSave) {
            Alert.alert('Перевір дані', 'Потрібні: Імʼя, Прізвище, телефон, вулиця та будинок.');
            return;
        }

        const p: UserProfile = {
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            phone: normalizePhone(phone).trim(),
            address: {
                street: street.trim(),
                building: building.trim(),
                entrance: entrance.trim() ? entrance.trim() : undefined,
                apartment: apartment.trim() ? apartment.trim() : undefined,
            },
        };

        setProfile(p);
        Alert.alert('Emergency Pizza 🍕', 'Профіль збережено.', [{ text: 'OK', onPress: onBack }]);
    };

    return (
        <SafeAreaView style={styles.safe}>
            <View style={styles.container}>
                <View style={styles.topBar}>
                    <Pressable onPress={onBack} style={({ pressed }) => [styles.backBtn, pressed && styles.btnPressed]}>
                        <Text style={styles.backBtnText}>← Назад</Text>
                    </Pressable>
                    <Text style={styles.topTitle}>Профіль</Text>
                </View>

                <View style={styles.card}>
                    <Text style={styles.sectionTitle}>Дані користувача</Text>

                    <Text style={styles.label}>Імʼя *</Text>
                    <TextInput
                        value={firstName}
                        onChangeText={setFirstName}
                        placeholder=""
                        placeholderTextColor={colors.textMuted}
                        style={styles.input}
                    />

                    <Text style={styles.label}>Прізвище *</Text>
                    <TextInput
                        value={lastName}
                        onChangeText={setLastName}
                        placeholder=""
                        placeholderTextColor={colors.textMuted}
                        style={styles.input}
                    />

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

                    <Pressable
                        disabled={!canSave}
                        onPress={onSave}
                        style={({ pressed }) => [styles.primaryBtn, !canSave && styles.btnDisabled, pressed && canSave && styles.btnPressed]}
                    >
                        <Text style={styles.primaryBtnText}>Зберегти</Text>
                    </Pressable>

                    <Pressable
                        onPress={() => {
                            setProfile(null);
                            Alert.alert('Emergency Pizza 🍕', 'Профіль очищено.');
                        }}
                        style={({ pressed }) => [styles.secondaryBtn, pressed && styles.btnPressed]}
                    >
                        <Text style={styles.secondaryBtnText}>Очистити профіль</Text>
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

    card: {
        backgroundColor: colors.surface,
        borderRadius: spacing.r16,
        padding: spacing.s16,
        borderWidth: 1,
        borderColor: colors.border,
        gap: spacing.s10,
    },
    sectionTitle: { ...typography.h2, color: colors.text, marginBottom: spacing.s8 },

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
    grid2: { flexDirection: 'row', gap: spacing.s12, marginTop: spacing.s10 },

    primaryBtn: {
        marginTop: spacing.s14,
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

    btnDisabled: { opacity: 0.45 },
    btnPressed: { transform: [{ scale: 0.99 }] },
});
