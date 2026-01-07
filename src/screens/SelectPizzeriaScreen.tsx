import React from 'react';
import { SafeAreaView, StyleSheet, Text, View, Pressable } from 'react-native';
import type { Pizzeria, PizzeriaId } from '../types/pizzeria';
import { PizzeriaCard } from '../components/PizzeriaCard';
import { colors, spacing, typography } from '../theme';

type Props = {
    pizzerias: Pizzeria[];
    selectedId: PizzeriaId | null;
    onSelect: (id: PizzeriaId) => void;
    onNext: () => void;
    onBack: () => void;
};

export function SelectPizzeriaScreen({
                                         pizzerias,
                                         selectedId,
                                         onSelect,
                                         onNext,
                                         onBack,
                                     }: Props) {
    const selected = selectedId !== null;

    return (
        <SafeAreaView style={styles.safe}>
            <View style={styles.container}>
                {/* Top bar */}
                <View style={styles.topBar}>
                    <Pressable onPress={onBack} style={({ pressed }) => [styles.backBtn, pressed && styles.btnPressed]}>
                        <Text style={styles.backBtnText}>← Назад</Text>
                    </Pressable>
                    <Text style={styles.topTitle}>Вибір піцерії</Text>
                </View>

                <Text style={styles.title}>Emergency Pizza 🍕</Text>
                <Text style={styles.subtitle}>Обери піцерію для quick order</Text>

                <View style={styles.list}>
                    {pizzerias.map((p) => (
                        <PizzeriaCard
                            key={p.id}
                            pizzeria={p}
                            isActive={p.id === selectedId}
                            onPress={() => onSelect(p.id)}
                        />
                    ))}
                </View>

                <View style={styles.actions}>
                    <Pressable
                        onPress={onNext}
                        disabled={!selected}
                        style={({ pressed }) => [
                            styles.primaryBtn,
                            !selected && styles.btnDisabled,
                            pressed && selected && styles.btnPressed,
                        ]}
                    >
                        <Text style={styles.primaryBtnText}>Далі: меню</Text>
                    </Pressable>
                </View>

                <Text style={styles.footer}>MVP: максимум швидко, мінімум зайвого.</Text>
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
    backBtnText: { color: colors.text, fontWeight: '700' },
    topTitle: { color: colors.text, fontSize: 16, fontWeight: '900', flex: 1 },

    title: { ...typography.title, color: colors.text, marginTop: spacing.s8 },
    subtitle: { marginTop: 6, ...typography.subtitle, color: colors.textMuted, marginBottom: spacing.s14 },

    list: { gap: spacing.s12 },
    actions: { marginTop: spacing.s16, gap: spacing.s10 },

    primaryBtn: {
        backgroundColor: colors.danger,
        paddingVertical: spacing.s18,
        borderRadius: spacing.r999,
        alignItems: 'center',
    },
    primaryBtnText: { color: colors.text, fontSize: 18, fontWeight: '800' },

    btnDisabled: { opacity: 0.45 },
    btnPressed: { transform: [{ scale: 0.99 }] },

    footer: { marginTop: spacing.s16, color: colors.textMuted },
});
