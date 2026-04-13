import { initialMockSessions, mockAudioFiles } from './mockAppData';
import type { MockAudioFile, MockSession, SessionDraftUpdate } from '../../types';

let demoSessions: MockSession[] = [...initialMockSessions];
let selectedAudioIndex = 0;

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const fakeSessionService = {
  listSessionsSync(): MockSession[] {
    return [...demoSessions];
  },
  async listSessions(): Promise<MockSession[]> {
    await delay(180);
    return [...demoSessions];
  },
  async getSessionById(id: string): Promise<MockSession | undefined> {
    await delay(120);
    return demoSessions.find((session) => session.id === id);
  },
  getAudioFiles(): MockAudioFile[] {
    return mockAudioFiles;
  },
  getSelectedAudio(): MockAudioFile {
    return mockAudioFiles[selectedAudioIndex];
  },
  cycleSelectedAudio(): MockAudioFile {
    selectedAudioIndex = (selectedAudioIndex + 1) % mockAudioFiles.length;
    return mockAudioFiles[selectedAudioIndex];
  },
  resetSelectedAudio(): void {
    selectedAudioIndex = 0;
  },
  createProcessingSessionSync(language = 'FR'): string {
    const source = this.getSelectedAudio();
    const now = new Date().toISOString();
    const id = String(Date.now());
    const session: MockSession = {
      id,
      title: source.course,
      fileName: source.name,
      audioDuration: source.duration,
      language,
      status: 'processing',
      createdAt: now,
      updatedAt: now,
      tags: ['Révision', 'Cours', 'Session'],
      transcript:
        "Préparation en cours. Le contenu complet apparaîtra à la fin de la session.",
      shortSummary:
        'Le résumé court est en cours de préparation.',
      detailedSummary:
        'Une version plus détaillée du contenu sera ajoutée à la fin de la session.',
      translation:
        'The translated version will appear once the session is ready.',
      course: source.course,
    };
    demoSessions = [session, ...demoSessions];
    return id;
  },
  async createProcessingSession(language = 'FR'): Promise<string> {
    await delay(220);
    return this.createProcessingSessionSync(language);
  },
  markAsCompletedSync(id: string): void {
    demoSessions = demoSessions.map((session) =>
      session.id === id
        ? {
            ...session,
            status: 'completed',
            updatedAt: new Date().toISOString(),
            transcript:
              "Dans cette séance, l’enseignant explique comment une application d’étude mobile peut aider les étudiants à exploiter leurs enregistrements de cours. Le contenu est d’abord réorganisé pour offrir une version plus lisible, puis complété par une vue courte, une vue détaillée et une version traduite adaptée au contexte de révision. Le cours insiste sur le gain de temps, l’accessibilité et la qualité de l’organisation pédagogique.",
            shortSummary:
              "La séance présente une application d’étude capable de transformer un cours audio en contenu de révision structuré.",
            detailedSummary:
              "Le contenu montre qu’un assistant d’étude mobile peut accompagner l’étudiant tout au long du cycle de révision. La transcription fournit une version complète du cours, le résumé court facilite une consultation rapide, tandis que le résumé détaillé soutient une préparation plus approfondie. Enfin, la traduction rend les résultats plus accessibles dans plusieurs langues, ce qui renforce l’utilité quotidienne de l’application.",
            translation:
              'This lesson presents a study companion that turns lecture audio into structured revision material through clear notes, summaries, and translation.',
          }
        : session,
    );
  },
  async markAsCompleted(id: string): Promise<void> {
    await delay(120);
    this.markAsCompletedSync(id);
  },
  updateSessionSync(id: string, values: SessionDraftUpdate): void {
    demoSessions = demoSessions.map((session) =>
      session.id === id
        ? {
            ...session,
            title: values.title,
            tags: values.tags,
            transcript: values.transcript,
            shortSummary: values.shortSummary,
            detailedSummary: values.detailedSummary,
            status: 'edited',
            updatedAt: new Date().toISOString(),
          }
        : session,
    );
  },
  async updateSession(id: string, values: SessionDraftUpdate): Promise<void> {
    await delay(180);
    this.updateSessionSync(id, values);
  },
  deleteSessionSync(id: string): void {
    demoSessions = demoSessions.filter((session) => session.id !== id);
  },
  async deleteSession(id: string): Promise<void> {
    await delay(180);
    this.deleteSessionSync(id);
  },
};
