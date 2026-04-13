import type { AudioUploadResponse } from '../../types';
import { apiRequest } from './client';

export interface SelectedAudioFile {
  uri: string;
  name: string;
  mimeType: string;
  webFile?: Blob | null;
  sizeLabel?: string;
}

export async function uploadAudioFile(
  token: string,
  file: SelectedAudioFile,
): Promise<AudioUploadResponse> {
  const formData = new FormData();

  if (file.webFile) {
    formData.append('file', file.webFile, file.name);
  } else {
    formData.append('file', {
      uri: file.uri,
      name: file.name,
      type: file.mimeType,
    } as never);
  }

  return apiRequest<AudioUploadResponse>('/audio/upload', {
    method: 'POST',
    token,
    body: formData,
  });
}
