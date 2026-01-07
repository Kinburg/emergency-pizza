import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { UserProfile } from './types';

type ProfileContextValue = {
    profile: UserProfile | null;
    setProfile: (p: UserProfile | null) => void;
    hydrated: boolean;
};

const ProfileContext = createContext<ProfileContextValue | null>(null);

const STORAGE_KEY = 'emergency_pizza:user_profile:v1';

function safeParseProfile(raw: string | null): UserProfile | null {
    if (!raw) return null;
    try {
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object') return null;
        return parsed as UserProfile;
    } catch {
        return null;
    }
}

export function ProfileProvider({ children }: { children: React.ReactNode }) {
    const [profile, setProfileState] = useState<UserProfile | null>(null);
    const [hydrated, setHydrated] = useState(false);

    // hydrate
    useEffect(() => {
        let cancelled = false;
        (async () => {
            try {
                const raw = await AsyncStorage.getItem(STORAGE_KEY);
                const p = safeParseProfile(raw);
                if (!cancelled) {
                    setProfileState(p);
                    setHydrated(true);
                }
            } catch {
                if (!cancelled) {
                    setProfileState(null);
                    setHydrated(true);
                }
            }
        })();

        return () => {
            cancelled = true;
        };
    }, []);

    // save on change (after hydrate)
    useEffect(() => {
        if (!hydrated) return;

        (async () => {
            try {
                if (!profile) {
                    await AsyncStorage.removeItem(STORAGE_KEY);
                } else {
                    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
                }
            } catch (e) {
                console.log('Profile SAVE error', e);
            }
        })();
    }, [hydrated, profile]);

    const setProfile = (p: UserProfile | null) => setProfileState(p);

    const value = useMemo(() => ({ profile, setProfile, hydrated }), [profile, hydrated]);

    return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export function useProfile() {
    const ctx = useContext(ProfileContext);
    if (!ctx) throw new Error('useProfile() must be used inside <ProfileProvider>');
    return ctx;
}
