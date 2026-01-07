import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Pizzeria } from '../types/pizzeria';
import { colors, spacing, typography } from '../theme';

type Props = {
    pizzeria: Pizzeria;
    isActive: boolean;
    onPress: () => void;
};

export function PizzeriaCard({ pizzeria, isActive, onPress }: Props) {
    return (
        <Pressable
            onPress={onPress}
            style={({ pressed }) => [
                styles.card,
                isActive && styles.cardActive,
                pressed && styles.cardPressed,
            ]}
        >
            <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>{pizzeria.name}</Text>
                <Text style={styles.badge}>{isActive ? 'SELECTED' : 'TAP'}</Text>
            </View>

            <Text style={styles.cardUrl} numberOfLines={1}>
                {pizzeria.url}
            </Text>

            {!!pizzeria.note && <Text style={styles.cardNote}>{pizzeria.note}</Text>}
        </Pressable>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: colors.surface,
        borderRadius: spacing.r18,
        padding: spacing.s14,
        borderWidth: 1,
        borderColor: colors.border,
    },
    cardActive: { borderColor: colors.danger },
    cardPressed: { transform: [{ scale: 0.99 }] },

    cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    cardTitle: { ...typography.bodyStrong, color: colors.text },
    badge: {
        ...typography.small,
        color: colors.badgeText,
        backgroundColor: colors.badgeBg,
        paddingHorizontal: spacing.s10,
        paddingVertical: 6,
        borderRadius: spacing.r999,
        overflow: 'hidden',
    },
    cardUrl: { marginTop: spacing.s8, color: colors.link },
    cardNote: { marginTop: spacing.s8, color: colors.textSoft },
});

