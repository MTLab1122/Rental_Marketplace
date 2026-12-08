'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  ConsentScope,
  OnboardingIntentRequestDto,
  OnboardingPreferencesRequestDto,
  TenantType,
} from '@rental-peshawar/shared-types';
import { useAuth } from '../auth-context';
import {
  createInitialOnboardingDraft,
  hydrateDraftFromServerState,
  OnboardingDraftState,
} from './personalization';
import {
  deleteOnboardingPreferences,
  fetchOnboardingSession,
  saveOnboardingIntent,
  saveOnboardingPreferences,
  updateOnboardingConsent,
} from './privacy';

interface OnboardingContextValue {
  draft: OnboardingDraftState;
  loading: boolean;
  hydrated: boolean;
  updateDraft: (patch: Partial<OnboardingDraftState>) => void;
  submitIntent: (payload: OnboardingIntentRequestDto) => Promise<void>;
  submitPreferences: (payload: OnboardingPreferencesRequestDto) => Promise<void>;
  resetAllPreferences: () => Promise<void>;
  setConsentStatus: (granted: boolean) => Promise<void>;
  refreshSession: () => Promise<void>;
}

const OnboardingContext = createContext<OnboardingContextValue | undefined>(undefined);

export function OnboardingProvider({ children }: { children: React.ReactNode }) {
  const { token, setTenantType } = useAuth();
  const [draft, setDraft] = useState<OnboardingDraftState>(createInitialOnboardingDraft);
  const [loading, setLoading] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const revisionRef = useRef(0);

  const refreshSession = useCallback(async () => {
    const startRev = revisionRef.current;
    try {
      const serverState = await fetchOnboardingSession(token);
      if (revisionRef.current !== startRev) {
        return;
      }
      const next = hydrateDraftFromServerState(serverState);
      setDraft(next);
      if (next.renterCategory) {
        setTenantType(next.renterCategory);
      }
    } catch {
      // Keep clean in-memory state if session endpoint is unreachable
    } finally {
      setHydrated(true);
    }
  }, [token, setTenantType]);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  const updateDraft = useCallback((patch: Partial<OnboardingDraftState>) => {
    revisionRef.current += 1;
    setDraft((prev) => ({ ...prev, ...patch }));
  }, []);

  const submitIntent = useCallback(
    async (payload: OnboardingIntentRequestDto) => {
      revisionRef.current += 1;
      setLoading(true);
      try {
        const saved = await saveOnboardingIntent(payload, token);
        const next = hydrateDraftFromServerState(saved);
        setDraft((prev) => ({
          ...prev,
          ...next,
        }));
        if (payload.renterCategory) {
          setTenantType(payload.renterCategory as TenantType);
        }
      } finally {
        setLoading(false);
      }
    },
    [token, setTenantType],
  );

  const submitPreferences = useCallback(
    async (payload: OnboardingPreferencesRequestDto) => {
      revisionRef.current += 1;
      setLoading(true);
      try {
        const saved = await saveOnboardingPreferences(payload, token);
        setDraft(hydrateDraftFromServerState(saved));
      } finally {
        setLoading(false);
      }
    },
    [token],
  );

  const resetAllPreferences = useCallback(async () => {
    revisionRef.current += 1;
    setLoading(true);
    try {
      await deleteOnboardingPreferences(token);
      setDraft(createInitialOnboardingDraft());
    } finally {
      setLoading(false);
    }
  }, [token]);

  const setConsentStatus = useCallback(
    async (granted: boolean) => {
      revisionRef.current += 1;
      setLoading(true);
      try {
        await updateOnboardingConsent(
          {
            scope: ConsentScope.PERSONALIZATION_PREFERENCES,
            granted,
          },
          token,
        );
        if (!granted) {
          setDraft(createInitialOnboardingDraft());
        } else {
          setDraft((prev) => ({ ...prev, consentGranted: true }));
        }
      } finally {
        setLoading(false);
      }
    },
    [token],
  );

  return (
    <OnboardingContext.Provider
      value={{
        draft,
        loading,
        hydrated,
        updateDraft,
        submitIntent,
        submitPreferences,
        resetAllPreferences,
        setConsentStatus,
        refreshSession,
      }}
    >
      {children}
    </OnboardingContext.Provider>
  );
}

export function useOnboarding() {
  const ctx = useContext(OnboardingContext);
  if (!ctx) {
    throw new Error('useOnboarding must be used within an OnboardingProvider');
  }
  return ctx;
}
