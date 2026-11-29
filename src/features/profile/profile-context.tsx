import { useSQLiteContext } from 'expo-sqlite';
import { createContext, use, useCallback, useEffect, useState, type ReactNode } from 'react';

import { DEFAULT_PROFILE, type Profile } from './profile';
import { loadProfile, saveProfile, wipePersonalData } from './profile-repository';

interface ProfileContextValue {
  profile: Profile;
  loaded: boolean;
  update: (next: Profile) => Promise<void>;
  wipe: () => Promise<void>;
}

const ProfileContext = createContext<ProfileContextValue | null>(null);

export function ProfileProvider({ children }: { children: ReactNode }) {
  const db = useSQLiteContext();
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    loadProfile(db)
      .then((p) => {
        if (active) setProfile(p);
      })
      .catch(() => {
        // Profil illisible : on garde les valeurs par défaut (aucune donnée n'est loguée).
      })
      .finally(() => {
        if (active) setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, [db]);

  const update = useCallback(
    async (next: Profile) => {
      setProfile(await saveProfile(db, next));
    },
    [db],
  );

  const wipe = useCallback(async () => {
    await wipePersonalData(db);
    setProfile(await loadProfile(db));
  }, [db]);

  return <ProfileContext value={{ profile, loaded, update, wipe }}>{children}</ProfileContext>;
}

export function useProfile(): ProfileContextValue {
  const ctx = use(ProfileContext);
  if (!ctx) throw new Error('useProfile doit être utilisé dans <ProfileProvider>');
  return ctx;
}
