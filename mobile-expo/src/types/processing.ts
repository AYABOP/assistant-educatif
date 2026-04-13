export interface Transcription {
  text: string | null;
}

export interface Summaries {
  summary: string | null;
}

export interface Translation {
  translated_text: string | null;
  target_language: string | null;
}

export interface ProcessingStatusData {
  session_id: number;
  status: string;
  transcription: string | null;
  summary: string | null;
  short_summary: string | null;
  detailed_summary: string | null;
  translated_text: string | null;
  target_language: string | null;
}

export interface ProcessingResponse {
  success: boolean;
  message: string;
  data: ProcessingStatusData;
}

export interface TranslationPayload {
  target_language: string;
}

export interface AudioUploadResponse {
  detail: string;
  audio_file: {
    id: number;
    original_filename: string;
    stored_filename: string;
    file_path: string;
    mime_type: string;
    file_extension: string;
    file_size: number;
    created_at: string;
    updated_at: string;
  };
  processing_session: {
    id: number;
    audio_file_id: number;
    status: string;
    error_message: string | null;
    created_at: string;
    updated_at: string;
  };
}
