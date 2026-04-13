export type SessionStatus = 'ready' | 'processing' | 'completed' | 'edited' | 'archived';

export interface SessionHistoryItem {
  session_id: number;
  file_name: string;
  status: string;
  updated_at: string | null;
  target_language: string | null;
}

export interface SessionsListResponse {
  success: boolean;
  message: string;
  data: SessionHistoryItem[];
}

export interface SessionDetails {
  session_id: number;
  file_name: string;
  status: string;
  updated_at: string | null;
  target_language: string | null;
  transcription: string | null;
  summary: string | null;
  short_summary: string | null;
  detailed_summary: string | null;
  translated_text: string | null;
}

export interface SessionDetailsResponse {
  success: boolean;
  message: string;
  data: SessionDetails;
}

export interface SessionUpdatePayload {
  transcription?: string | null;
  summary?: string | null;
  short_summary?: string | null;
  detailed_summary?: string | null;
  translated_text?: string | null;
}

export interface MockAudioFile {
  id: string;
  name: string;
  duration: string;
  size: string;
  format: 'mp3' | 'wav' | 'm4a';
  course: string;
}

export interface MockSession {
  id: string;
  title: string;
  fileName: string;
  audioDuration: string;
  language: string;
  status: SessionStatus;
  createdAt: string;
  updatedAt: string;
  tags: string[];
  transcript: string;
  shortSummary: string;
  detailedSummary: string;
  translation: string;
  course: string;
}

export interface SessionDraftUpdate {
  title: string;
  tags: string[];
  transcript: string;
  shortSummary: string;
  detailedSummary: string;
}
