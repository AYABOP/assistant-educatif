import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';

import { AppHeader } from '../../../src/components/ui/AppHeader';
import { AnimatedCard } from '../../../src/components/ui/AnimatedCard';
import { AppButton } from '../../../src/components/ui/AppButton';
import { DemoBanner } from '../../../src/components/ui/DemoBanner';
import { EmptyState } from '../../../src/components/ui/EmptyState';
import { LanguageSelector } from '../../../src/components/ui/LanguageSelector';
import { Screen } from '../../../src/components/ui/Screen';
import { SectionCard } from '../../../src/components/ui/SectionCard';
import { StateView } from '../../../src/components/ui/StateView';
import { theme } from '../../../src/constants/theme';
import { useAuthContext } from '../../../src/hooks/useAuth';
import { type SelectedAudioFile, uploadAudioFile } from '../../../src/services/api/audioService';

function formatBytes(bytes?: number | null): string {
  if (!bytes || bytes <= 0) return 'Taille inconnue';
  const units = ['B', 'KB', 'MB', 'GB'];
  let value = bytes;
  let unitIndex = 0;

  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }

  return `${value.toFixed(value >= 10 || unitIndex === 0 ? 0 : 1)} ${units[unitIndex]}`;
}

export default function ImportAudioScreen() {
  const router = useRouter();
  const { token } = useAuthContext();
  const [selectedAudio, setSelectedAudio] = useState<SelectedAudioFile | null>(null);
  const [targetLanguage, setTargetLanguage] = useState('fr');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fileMeta = useMemo(() => {
    if (!selectedAudio) return null;
    return {
      name: selectedAudio.name,
      type: selectedAudio.mimeType,
      size: selectedAudio.sizeLabel ?? 'Taille inconnue',
    };
  }, [selectedAudio]);

  async function handleChooseAudio() {
    setError(null);
    setMessage(null);

    const result = await DocumentPicker.getDocumentAsync({
      type: ['audio/*'],
      copyToCacheDirectory: true,
      multiple: false,
    });

    if (result.canceled || result.assets.length === 0) {
      return;
    }

    const asset = result.assets[0];
    setSelectedAudio({
      uri: asset.uri,
      name: asset.name ?? 'audio-file',
      mimeType: asset.mimeType ?? 'audio/mpeg',
      webFile: 'file' in asset ? (asset.file as Blob | null | undefined) ?? null : null,
      sizeLabel: formatBytes(asset.size),
    } as SelectedAudioFile & { sizeLabel: string });
  }

  async function handleStart() {
    if (!token) {
      setError("Votre session n'est plus active. Merci de vous reconnecter.");
      return;
    }

    if (!selectedAudio) {
      setError('Veuillez choisir un fichier audio avant de continuer.');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setMessage('Votre audio est en cours de preparation.');
      const response = await uploadAudioFile(token, selectedAudio);
      router.push({
        pathname: '/(protected)/processing',
        params: {
          sessionId: String(response.processing_session.id),
          fileName: selectedAudio.name,
          targetLanguage,
        },
      });
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Impossible d'importer ce fichier audio.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen>
      <AnimatedCard>
        <AppHeader
          eyebrow="Nouvelle session"
          title="Importez votre fichier audio"
          subtitle="Ajoutez un enregistrement pour obtenir une transcription claire, des resumes utiles et une version facile a relire."
        />
      </AnimatedCard>

      <AnimatedCard delay={100}>
        <DemoBanner />
      </AnimatedCard>

      <AnimatedCard delay={180}>
        <SectionCard
          subtitle="Choisissez un enregistrement depuis votre appareil pour lancer une nouvelle session."
          title="Fichier audio"
        >
          {fileMeta ? (
            <View style={styles.fileCard}>
              <Text style={styles.fileName}>{fileMeta.name}</Text>
              <View style={styles.fileMetaRow}>
                <View style={styles.fileMetaBadge}>
                  <Text style={styles.fileMetaBadgeText}>{fileMeta.type}</Text>
                </View>
                <View style={styles.fileMetaBadge}>
                  <Text style={styles.fileMetaBadgeText}>{fileMeta.size}</Text>
                </View>
              </View>
            </View>
          ) : (
            <EmptyState
              icon="+"
              message="Selectionnez un audio pour commencer votre session."
              title="Aucun audio selectionne"
            />
          )}

          <View style={styles.actions}>
            <AppButton label="Choisir un audio" onPress={handleChooseAudio} />
            {selectedAudio ? (
              <AppButton
                label="Retirer le fichier"
                onPress={() => setSelectedAudio(null)}
                variant="secondary"
              />
            ) : null}
          </View>
        </SectionCard>
      </AnimatedCard>

      <AnimatedCard delay={260}>
        <SectionCard
          subtitle="Choisissez la langue de lecture souhaitee pour la version traduite."
          title="Langue de lecture"
        >
          <LanguageSelector value={targetLanguage} onChange={setTargetLanguage} />
        </SectionCard>
      </AnimatedCard>

      <AnimatedCard delay={340}>
        <SectionCard
          subtitle="Les formats les plus courants sont pris en charge pour vos cours et enregistrements vocaux."
          title="Formats pris en charge"
        >
          <View style={styles.supportCard}>
            <Text style={styles.supportText}>MP3, WAV, M4A, AAC, OGG, FLAC</Text>
            <Text style={styles.supportSubtext}>
              Choisissez le format qui vous convient le mieux pour conserver un parcours simple et fluide.
            </Text>
          </View>
        </SectionCard>
      </AnimatedCard>

      <AnimatedCard delay={420}>
        {message ? <StateView type="loading" message={message} /> : null}
        {error ? <StateView type="error" message={error} /> : null}
        <AppButton
          disabled={!selectedAudio || loading}
          label={loading ? 'Import en cours...' : 'Lancer le traitement'}
          onPress={handleStart}
          style={styles.startButton}
        />
      </AnimatedCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  fileCard: {
    backgroundColor: theme.colors.surfaceMuted,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
  },
  fileName: {
    color: theme.colors.text,
    fontSize: theme.typography.body,
    fontWeight: '800',
  },
  fileMetaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  fileMetaBadge: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  fileMetaBadgeText: {
    color: theme.colors.textMuted,
    fontSize: theme.typography.bodySm,
    fontWeight: '700',
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.md,
  },
  supportCard: {
    backgroundColor: theme.colors.primarySoft,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.lg,
    gap: theme.spacing.xs,
  },
  supportText: {
    color: theme.colors.primaryDark,
    fontSize: theme.typography.titleSm,
    fontWeight: '900',
  },
  supportSubtext: {
    color: theme.colors.textMuted,
    lineHeight: 22,
  },
  startButton: {
    marginTop: theme.spacing.sm,
    marginBottom: 92,
  },
});
