import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { AnimatedCard } from '../../src/components/ui/AnimatedCard';
import { AppButton } from '../../src/components/ui/AppButton';
import { AppHeader } from '../../src/components/ui/AppHeader';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { ResultSection } from '../../src/components/ui/ResultSection';
import { Screen } from '../../src/components/ui/Screen';
import { StateView } from '../../src/components/ui/StateView';
import { StatusBadge } from '../../src/components/ui/StatusBadge';
import { useAuthContext } from '../../src/hooks/useAuth';
import { useUiPreferences } from '../../src/hooks/useUiPreferences';
import { getTheme } from '../../src/constants/theme';
import { sessionService } from '../../src/services/api/sessionService';
import { copyTextToClipboard, exportAsText } from '../../src/services/exportService';
import type { SessionDetails } from '../../src/types';

export default function ResultScreen() {
  const router = useRouter();
  const { token } = useAuthContext();
  const { colorMode } = useUiPreferences();
  const theme = getTheme(colorMode);
  const { width } = useWindowDimensions();
  const isWide = width >= 1024;
  const isDesktop = width >= 1240;
  const { sessionId } = useLocalSearchParams<{ sessionId?: string }>();
  const [session, setSession] = useState<SessionDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<'content' | 'translation'>('content');

  const visibleContent =
    tab === 'translation'
      ? session?.translated_text ?? 'Aucune traduction disponible.'
      : [
          'Transcription',
          session?.transcription ?? 'Aucune transcription disponible.',
          '',
          'Resume',
          session?.summary ?? session?.detailed_summary ?? session?.short_summary ?? 'Aucun resume disponible.',
        ].join('\n');

  const styles = StyleSheet.create({
    overviewGrid: {
      flexDirection: isDesktop ? 'row' : 'column',
      gap: 16,
    },
    overviewCard: {
      flex: 1,
      minWidth: 0,
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.xl,
      borderWidth: 1,
      borderColor: theme.colors.border,
      padding: 20,
      gap: 8,
      ...theme.shadows.soft,
    },
    overviewLabel: {
      color: theme.colors.textMuted,
      fontSize: theme.typography.caption,
      fontWeight: '800',
      textTransform: 'uppercase',
      letterSpacing: 0.6,
    },
    overviewValue: {
      color: theme.colors.text,
      fontSize: theme.typography.body,
      fontWeight: '800',
    },
    overviewText: {
      color: theme.colors.textMuted,
      lineHeight: 22,
      fontSize: theme.typography.bodySm,
    },
    tabRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 12,
    },
    tabButton: {
      flexGrow: isWide ? 0 : 1,
      minWidth: isWide ? 180 : 0,
    },
    contentColumn: {
      gap: 16,
      flex: 1,
      minWidth: 0,
    },
    splitLayout: {
      flexDirection: isDesktop ? 'row' : 'column',
      gap: 16,
      alignItems: 'stretch',
    },
    actionStack: {
      gap: 12,
      marginBottom: 24,
      flexDirection: isWide ? 'row' : 'column',
      flexWrap: 'wrap',
    },
    actionButton: {
      flexGrow: isWide ? 1 : 0,
      minWidth: isWide ? 220 : undefined,
    },
  });

  useEffect(() => {
    let mounted = true;

    async function loadResult() {
      if (!token || !sessionId) {
        if (mounted) {
          setError('Le resultat demande est introuvable.');
          setLoading(false);
        }
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const response = await sessionService.getDetails(Number(sessionId), token);
        if (!mounted) return;
        setSession(response.data);
      } catch (detailsError) {
        if (!mounted) return;
        setError(
          detailsError instanceof Error
            ? detailsError.message
            : "Impossible d afficher ce resultat pour le moment.",
        );
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadResult();
    return () => {
      mounted = false;
    };
  }, [sessionId, token]);

  if (loading) {
    return (
      <Screen>
        <StateView type="loading" message="Preparation de votre resultat..." />
      </Screen>
    );
  }

  if (error || !session) {
    return (
      <Screen>
        <EmptyState
          icon="*"
          message={error ?? 'Aucun resultat n est disponible pour cette session.'}
          title="Resultat indisponible"
        />
      </Screen>
    );
  }

  async function handleCopy() {
    try {
      await copyTextToClipboard(visibleContent);
      Alert.alert('Copie reussie', 'Le contenu visible a ete copie dans le presse-papiers.');
    } catch (copyError) {
      Alert.alert(
        'Copie indisponible',
        copyError instanceof Error ? copyError.message : 'La copie n a pas pu etre effectuee.',
      );
    }
  }

  async function handleExport() {
    if (!session) return;

    try {
      await exportAsText(session);
      Alert.alert('Export lance', 'Le contenu complet de la session a ete prepare pour le partage.');
    } catch (exportError) {
      Alert.alert(
        'Export indisponible',
        exportError instanceof Error ? exportError.message : 'L export a echoue pour le moment.',
      );
    }
  }

  return (
    <Screen>
      <AnimatedCard>
        <AppHeader
          eyebrow="Resultat"
          rightSlot={<StatusBadge status={session.status} />}
          subtitle="Retrouvez une version claire et bien structuree de votre session, prete a relire, ajuster et partager."
          title={session.file_name}
        />
      </AnimatedCard>

      <AnimatedCard delay={180}>
        <View style={styles.overviewGrid}>
          <View style={styles.overviewCard}>
            <Text style={styles.overviewLabel}>Fichier</Text>
            <Text style={styles.overviewValue}>{session.file_name}</Text>
            <Text style={styles.overviewText}>
              Session prete a etre relue, corrigee ou partagee.
            </Text>
          </View>
          <View style={styles.overviewCard}>
            <Text style={styles.overviewLabel}>Affichage</Text>
            <Text style={styles.overviewValue}>
              {tab === 'translation' ? 'Version traduite' : 'Transcription et resume'}
            </Text>
            <Text style={styles.overviewText}>
              Alternez rapidement entre le contenu principal et la traduction.
            </Text>
          </View>
        </View>
      </AnimatedCard>

      <AnimatedCard delay={220}>
        <View style={styles.tabRow}>
          <AppButton
            label="Contenu"
            onPress={() => setTab('content')}
            style={styles.tabButton}
            variant={tab === 'content' ? 'primary' : 'secondary'}
          />
          <AppButton
            label="Traduction"
            onPress={() => setTab('translation')}
            style={styles.tabButton}
            variant={tab === 'translation' ? 'primary' : 'secondary'}
          />
        </View>
      </AnimatedCard>

      {tab === 'content' ? (
        <View style={styles.splitLayout}>
          <AnimatedCard delay={280} style={styles.contentColumn}>
            <ResultSection
              content={session.transcription ?? 'Aucune transcription disponible.'}
              subtitle="Version complete du contenu prepare pour la lecture."
              title="Transcription"
            />
          </AnimatedCard>
          <View style={styles.contentColumn}>
            <AnimatedCard delay={340}>
              <ResultSection
                content={session.summary ?? session.detailed_summary ?? session.short_summary ?? 'Aucun resume disponible.'}
                subtitle="Version unique pour reviser l essentiel de votre contenu."
                title="Resume"
              />
            </AnimatedCard>
          </View>
        </View>
      ) : (
        <AnimatedCard delay={300}>
          <ResultSection
            content={session.translated_text ?? 'Aucune traduction disponible.'}
            subtitle="Contenu adapte a une lecture multilingue."
            title="Traduction"
          />
        </AnimatedCard>
      )}

      <AnimatedCard delay={520}>
        <View style={styles.actionStack}>
          <AppButton
            label="Copier le contenu"
            onPress={handleCopy}
            style={styles.actionButton}
            variant="secondary"
          />
          <AppButton
            label="Modifier la session"
            onPress={() => router.push(`/(protected)/session/${session.session_id}/edit` as never)}
            style={styles.actionButton}
            variant="outline"
          />
          <AppButton
            label="Exporter la session"
            onPress={handleExport}
            style={styles.actionButton}
            variant="secondary"
          />
          <AppButton
            label="Retour a l historique"
            onPress={() => router.push('/(protected)/(tabs)/history' as never)}
            style={styles.actionButton}
          />
        </View>
      </AnimatedCard>
    </Screen>
  );
}
