import React, { createContext, useMemo, useState } from 'react';

import { defaultMockUser } from '../services/mock/mockAppData';
import { fakeSessionService } from '../services/mock/fakeSessionService';
import type { MockAudioFile, MockSession, SessionDraftUpdate, User } from '../types';

interface AppDataContextValue {
  currentUser: User;
  sessions: MockSession[];
  audioFiles: MockAudioFile[];
  selectedAudio: MockAudioFile | null;
  chooseNextAudio: () => void;
  clearSelectedAudio: () => void;
  getSessionById: (id: string) => MockSession | undefined;
  startProcessing: (language?: string) => string;
  markProcessingComplete: (id: string) => void;
  updateSession: (id: string, values: SessionDraftUpdate) => void;
  deleteSession: (id: string) => void;
}

export const AppDataContext = createContext<AppDataContextValue | null>(null);

export function AppDataProvider({ children }: { children: React.ReactNode }) {
  const [sessions, setSessions] = useState<MockSession[]>(fakeSessionService.listSessionsSync());
  const [selectedAudioIndex, setSelectedAudioIndex] = useState<number>(0);
  const [selectedAudio, setSelectedAudio] = useState<MockAudioFile | null>(fakeSessionService.getSelectedAudio());

  const value = useMemo<AppDataContextValue>(
    () => ({
      currentUser: defaultMockUser,
      sessions,
      audioFiles: fakeSessionService.getAudioFiles(),
      selectedAudio,
      chooseNextAudio() {
        const nextAudio = fakeSessionService.cycleSelectedAudio();
        const nextIndex = (selectedAudioIndex + 1) % fakeSessionService.getAudioFiles().length;
        setSelectedAudioIndex(nextIndex);
        setSelectedAudio(nextAudio);
      },
      clearSelectedAudio() {
        fakeSessionService.resetSelectedAudio();
        setSelectedAudio(null);
      },
      getSessionById(id: string) {
        return sessions.find((session) => session.id === id);
      },
      startProcessing(language = 'FR') {
        const id = fakeSessionService.createProcessingSessionSync(language);
        setSessions(fakeSessionService.listSessionsSync());
        return id;
      },
      markProcessingComplete(id: string) {
        fakeSessionService.markAsCompletedSync(id);
        setSessions(fakeSessionService.listSessionsSync());
      },
      updateSession(id: string, values: SessionDraftUpdate) {
        fakeSessionService.updateSessionSync(id, values);
        setSessions(fakeSessionService.listSessionsSync());
      },
      deleteSession(id: string) {
        fakeSessionService.deleteSessionSync(id);
        setSessions(fakeSessionService.listSessionsSync());
      },
    }),
    [selectedAudio, selectedAudioIndex, sessions],
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}
