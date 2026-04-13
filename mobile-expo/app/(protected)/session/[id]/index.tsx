import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AnimatedCard } from '../../../../src/components/ui/AnimatedCard';
import { AppButton } from '../../../../src/components/ui/AppButton';
import { AppHeader } from '../../../../src/components/ui/AppHeader';
import { EmptyState } from '../../../../src/components/ui/EmptyState';
import { ResultSection } from '../../../../src/components/ui/ResultSection';
import { Screen } from '../../../../src/components/ui/Screen';
import { SectionCard } from '../../../../src/components/ui/SectionCard';
import { StateView } from '../../../../src/components/ui/StateView';
import { StatusBadge } from '../../../../src/components/ui/StatusBadge';
import { theme } from '../../../../src/constants/theme';
import { useAuthContext } from '../../../../src/hooks/useAuth';
import { sessionService } from '../../../../src/services/api/sessionService';
import type { SessionDetails } from '../../../../src/types';

function formatDate(value: string | null): string {
  if (!value) return 'Aucune date disponible';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString();
}

export default function SessionDetailsScreen() {
  const router = useRouter();
  const { token } = useAuthContext();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [session, setSession] = useState<SessionDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function loadSession() {
      if (!token || !id) {
        if (mounted) {
          setError('Cette session est introuvable.');
          setLoading(false);
        }
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const response = await sessionService.getDetails(Number(id), token);
        if (!mounted) return;
        setSession(response.data);
      } catch (sessionError) {
        if (!mounted) return;
        setError(sessionError instanceof Error ? sessionError.message : 'Impossible de charger cette session.');
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadSession();
    return () => {
      mounted = false;
    };
  }, [id, token]);

  if (loading) {
    return (
      <Screen>
        <StateView type="loading" message="Chargement de la session..." />
      </Screen>
    );
  }

  if (error || !session) {
    return (
      <Screen>
        <EmptyState
          icon="*"
          message={error ?? 'Cette session est introuvable.'}
          title="Session indisponible"
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <AnimatedCard>
        <AppHeader
          eyebrow="Detail"
          rightSlot={<StatusBadge status={session.status} />}
          subtitle="Retrouvez les informations principales ainsi qu une lecture claire du contenu de cette session."
          title={session.file_name}
        />
      </AnimatedCard>

      <AnimatedCard delay={180}>
        <SectionCard subtitle="Les informations essentielles de votre session en un coup d oeil." title="Informations principales">
          <View style={styles.metaGrid}>
            <View style={styles.metaCard}>
              <Text style={styles.metaLabel}>Date</Text>
              <Text style={styles.metaValue}>{formatDate(session.updated_at)}</Text>
            </View>
            <View style={styles.metaCard}>
              <Text style={styles.metaLabel}>Langue</Text>
              <Text style={styles.metaValue}>{session.target_language ?? 'Non definie'}</Text>
            </View>
          </View>
        </SectionCard>
      </AnimatedCard>

      <AnimatedCard delay={260}>
        <ResultSection content={session.transcription ?? 'Aucune transcription disponible.'} subtitle="Apercu complet du texte prepare." title="Transcription" />
      </AnimatedCard>
      <AnimatedCard delay={340}>
        <ResultSection content={session.summary ?? session.detailed_summary ?? session.short_summary ?? 'Aucun resume disponible.'} subtitle="Version unique pour retenir l essentiel." title="Resume" />
      </AnimatedCard>
      <AnimatedCard delay={420}>
        <ResultSection content={session.translated_text ?? 'Aucune traduction disponible.'} subtitle="Lecture multilingue." title="Traduction" />
      </AnimatedCard>

      <AnimatedCard delay={500}>
        <View style={styles.actionStack}>
          <AppButton label="Modifier la session" onPress={() => router.push(`/(protected)/session/${session.session_id}/edit` as never)} />
          <AppButton
            label="Supprimer la session"
            onPress={async () => {
              if (!token) return;
              await sessionService.delete(session.session_id, token);
              router.replace('/(protected)/(tabs)/history' as never);
            }}
            variant="danger"
          />
          <AppButton label="Retour" onPress={() => router.back()} variant="secondary" />
        </View>
      </AnimatedCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  metaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.md,
  },
  metaCard: {
    flex: 1,
    minWidth: 150,
    backgroundColor: theme.colors.surfaceMuted,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.md,
  },
  metaLabel: {
    color: theme.colors.textSoft,
    fontWeight: '700',
    fontSize: theme.typography.caption,
    marginBottom: 4,
  },
  metaValue: {
    color: theme.colors.text,
    fontWeight: '800',
  },
  actionStack: {
    gap: theme.spacing.md,
    marginBottom: 24,
  },
});
