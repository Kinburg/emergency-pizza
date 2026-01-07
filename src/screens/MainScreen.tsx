import React from 'react';
import { Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '../theme';

type Props = {
    emergencyTitle: string | null;
    onEmergencyPress: () => void;
    onSavedOrdersPress: () => void;
    onProfilePress: () => void;
};

export function MainScreen({
                               emergencyTitle,
                               onEmergencyPress,
                               onSavedOrdersPress,
                               onProfilePress,
                           }: Props) {
    const hasEmergency = Boolean(emergencyTitle);

    return (
        <SafeAreaView style={styles.safe}>
            <View style={styles.container}>
                {/* Top-right маленькая кнопка профиля */}
                <View style={styles.topRow}>
                    <View style={{ flex: 1 }} />
                    <Pressable onPress={onProfilePress} style={({ pressed }) => [styles.profileBtn, pressed && styles.btnPressed]}>
                        <Text style={styles.profileBtnText}>⚙</Text>
                    </Pressable>
                </View>

                <View style={styles.centerBlock}>
                    <Pressable
                        disabled={!hasEmergency}
                        onPress={onEmergencyPress}
                        style={({ pressed }) => [
                            styles.emergencyBtn,
                            !hasEmergency && styles.emergencyBtnDisabled,
                            pressed && hasEmergency && styles.btnPressed,
                        ]}
                    >
                        <Text style={[styles.emergencyText, !hasEmergency && styles.emergencyTextDisabled]}>
                            Emergency Pizza 🍕
                        </Text>
                    </Pressable>

                    <Text style={styles.emergencySubtitle}>
                        {hasEmergency ? emergencyTitle : 'Ще не налаштовано'}
                    </Text>
                </View>

                <Pressable
                    onPress={onSavedOrdersPress}
                    style={({ pressed }) => [
                        styles.savedBtn,
                        !hasEmergency && styles.savedBtnHighlighted,
                        pressed && styles.btnPressed,
                    ]}
                >
                    <Text style={[styles.savedBtnText, !hasEmergency && styles.savedBtnTextHighlighted]}>
                        Збережені замовлення →
                    </Text>
                </Pressable>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.bg },
    container: { flex: 1, padding: spacing.s16, justifyContent: 'space-between' },

    topRow: { flexDirection: 'row', alignItems: 'center' },

    profileBtn: {
        width: 44,
        height: 44,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.border,
        borderWidth: 1,
        borderColor: colors.border2,
    },
    profileBtnText: { color: colors.text, fontWeight: '900', fontSize: 18 },

    centerBlock: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: spacing.s16 },

    emergencyBtn: {
        width: '100%',
        paddingVertical: spacing.s24,
        borderRadius: spacing.r999,
        backgroundColor: colors.danger,
        alignItems: 'center',
    },
    emergencyBtnDisabled: { backgroundColor: colors.border },

    emergencyText: { color: colors.text, fontSize: 22, fontWeight: '900' },
    emergencyTextDisabled: { color: colors.textMuted },

    emergencySubtitle: { color: colors.textMuted, fontWeight: '800' },

    savedBtn: { paddingVertical: spacing.s14, alignItems: 'center', borderRadius: spacing.r12 },
    savedBtnHighlighted: { backgroundColor: colors.danger }, // подсказка при первом запуске

    savedBtnText: { color: colors.textMuted, fontWeight: '800', fontSize: 16 },
    savedBtnTextHighlighted: { color: colors.text },

    btnPressed: { transform: [{ scale: 0.98 }] },
});
