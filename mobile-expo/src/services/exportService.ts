import * as FileSystem from 'expo-file-system/legacy';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

import type { SessionDetails } from '../types';

function buildContent(details: SessionDetails): string {
  return [
    `Fichier : ${details.file_name}`,
    `Statut : ${details.status}`,
    `Langue cible : ${details.target_language ?? 'Non definie'}`,
    '',
    'Transcription :',
    details.transcription ?? 'Aucune transcription disponible.',
    '',
    'Resume :',
    details.summary ?? details.detailed_summary ?? details.short_summary ?? 'Aucun resume disponible.',
    '',
    'Traduction :',
    details.translated_text ?? 'Aucune traduction disponible.',
  ].join('\n');
}

function escapeHtml(value: string): string {
  return value
    .split('&').join('&amp;')
    .split('<').join('&lt;')
    .split('>').join('&gt;')
    .split('"').join('&quot;')
    .split("'").join('&#39;')
    .split('\n').join('<br />');
}

async function shareFile(uri: string): Promise<void> {
  const available = await Sharing.isAvailableAsync();
  if (!available) {
    throw new Error('Le partage n est pas disponible sur cet appareil.');
  }

  await Sharing.shareAsync(uri);
}

function sanitizeFileName(value: string): string {
  return value.trim().replace(/[^\w.-]+/g, '-').replace(/-+/g, '-').toLowerCase() || 'session';
}

function downloadTextOnWeb(fileName: string, content: string, mimeType = 'text/plain;charset=utf-8'): void {
  if (typeof document === 'undefined' || typeof URL === 'undefined') {
    throw new Error('Le telechargement web n est pas disponible dans cet environnement.');
  }

  const blob = new Blob([content], { type: mimeType });
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = objectUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(objectUrl);
}

export async function copyTextToClipboard(content: string): Promise<void> {
  if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(content);
    return;
  }

  throw new Error('La copie automatique est disponible sur le web dans cette version.');
}

export async function exportAsText(details: SessionDetails): Promise<void> {
  const fileName = `${sanitizeFileName(details.file_name)}-${details.session_id}.txt`;

  if (Platform.OS === 'web') {
    downloadTextOnWeb(fileName, buildContent(details));
    return;
  }

  const dir = FileSystem.cacheDirectory ?? FileSystem.documentDirectory;
  if (!dir) throw new Error('Aucun espace de stockage temporaire n est disponible.');

  const fileUri = `${dir}${fileName}`;
  await FileSystem.writeAsStringAsync(fileUri, buildContent(details));
  await shareFile(fileUri);
}

export async function exportAsPdf(details: SessionDetails): Promise<void> {
  const html = `
    <html>
      <body style="font-family: Arial; padding: 16px;">
        <h1>Session ${details.session_id}</h1>
        <p><strong>File:</strong> ${escapeHtml(details.file_name)}</p>
        <p><strong>Status:</strong> ${escapeHtml(details.status)}</p>
        <p><strong>Target Language:</strong> ${escapeHtml(details.target_language ?? 'N/A')}</p>
        <h2>Transcription</h2><p>${escapeHtml(details.transcription ?? 'N/A')}</p>
        <h2>Summary</h2><p>${escapeHtml(details.summary ?? details.detailed_summary ?? details.short_summary ?? 'N/A')}</p>
        <h2>Translation</h2><p>${escapeHtml(details.translated_text ?? 'N/A')}</p>
      </body>
    </html>
  `;

  if (Platform.OS === 'web') {
    downloadTextOnWeb(`${sanitizeFileName(details.file_name)}-${details.session_id}.html`, html, 'text/html;charset=utf-8');
    return;
  }

  const { uri } = await Print.printToFileAsync({ html });
  await shareFile(uri);
}
