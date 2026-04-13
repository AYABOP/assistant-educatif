import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';

import { AiModeBadge } from '../../../src/components/ui/AiModeBadge';
import { AnimatedCard } from '../../../src/components/ui/AnimatedCard';
import { AppButton } from '../../../src/components/ui/AppButton';
import { AppHeader } from '../../../src/components/ui/AppHeader';
import { DemoBanner } from '../../../src/components/ui/DemoBanner';
import { EmptyState } from '../../../src/components/ui/EmptyState';
import { QuickActionCard } from '../../../src/components/ui/QuickActionCard';
import { Screen } from '../../../src/components/ui/Screen';
import { SearchBar } from '../../../src/components/ui/SearchBar';
import { SectionCard } from '../../../src/components/ui/SectionCard';
import { StatusBadge } from '../../../src/components/ui/StatusBadge';
import { getTheme } from '../../../src/constants/theme';
import { useAuthContext } from '../../../src/hooks/useAuth';
import { useUiPreferences } from '../../../src/hooks/useUiPreferences';
import { sessionService } from '../../../src/services/api/sessionService';
import type { SessionHistoryItem } from '../../../src/types';

function formatDate(value: string | null): string {
  if (!value) return 'Aucune activite recente';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString();
}

export default function HomeScreen() {
  const router = useRouter();
  const { user, token } = useAuthContext();
  const { colorMode } = useUiPreferences();
  const theme = getTheme(colorMode);
  const { width } = useWindowDimensions();
  const isWide = width >= 960;
  const isDesktop = width >= 1220;
  const [query, setQuery] = useState('');
  const [sessions, setSessions] = useState<SessionHistoryItem[]>([]);

  useEffect(() => {
    let mounted = true;

    async function loadSessions() {
      if (!token) return;
      try {
        const response = await sessionService.list(token);
        if (!mounted) return;
        setSessions(response.data);
      } catch {
        if (!mounted) return;
        setSessions([]);
      }
    }

    loadSessions();
    return () => {
      mounted = false;
    };
  }, [token]);

  const filteredSessions = useMemo(
    () =>
      sessions.filter((session) =>
        `${session.file_name} ${session.status} ${session.target_language ?? ''}`
          .toLowerCase()
          .includes(query.toLowerCase()),
      ),
    [query, sessions],
  );

  const styles = StyleSheet.create({
    hero: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.xl,
      borderWidth: 1,
      borderColor: theme.colors.border,
      padding: isWide ? theme.spacing['2xl'] : theme.spacing.xl,
      gap: theme.spacing.lg,
      ...theme.shadows.card,
    },
    heroTop: {
      flexDirection: isDesktop ? 'row' : 'column',
      gap: theme.spacing.lg,
      alignItems: isDesktop ? 'flex-start' : 'stretch',
      justifyContent: 'space-between',
    },
    heroTopMain: {
      flex: 1,
      minWidth: 0,
    },
    heroAside: {
      width: isDesktop ? 260 : '100%',
      gap: theme.spacing.md,
    },
    heroChipRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.spacing.sm,
    },
    heroChip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      backgroundColor: theme.colors.primarySoft,
      borderRadius: theme.radius.pill,
      paddingVertical: 10,
      paddingHorizontal: 14,
      alignSelf: 'flex-start',
    },
    heroChipText: {
      color: theme.colors.primaryDark,
      fontWeight: '800',
    },
    heroChipAlt: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.surfaceMuted,
      borderRadius: theme.radius.pill,
      paddingVertical: 10,
      paddingHorizontal: 14,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    heroChipAltText: {
      color: theme.colors.textMuted,
      fontWeight: '700',
    },
    heroStats: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.spacing.md,
    },
    heroStatCard: {
      flex: 1,
      minWidth: isDesktop ? 0 : 150,
      backgroundColor: theme.colors.surfaceMuted,
      borderRadius: theme.radius.lg,
      borderWidth: 1,
      borderColor: theme.colors.border,
      paddingVertical: theme.spacing.md,
      paddingHorizontal: theme.spacing.lg,
      gap: 4,
    },
    heroStatValue: {
      color: theme.colors.primaryDark,
      fontSize: theme.typography.title,
      fontWeight: '900',
    },
    heroStatLabel: {
      color: theme.colors.textMuted,
      fontSize: theme.typography.bodySm,
      fontWeight: '700',
    },
    quickGrid: {
      gap: theme.spacing.md,
      flexDirection: 'row',
      flexWrap: 'wrap',
    },
    metricChip: {
      backgroundColor: theme.colors.primarySoft,
      borderRadius: theme.radius.pill,
      paddingHorizontal: 12,
      paddingVertical: 8,
    },
    metricChipText: {
      color: theme.colors.primaryDark,
      fontWeight: '800',
      fontSize: theme.typography.caption,
    },
    sessionCard: {
      backgroundColor: theme.colors.surfaceMuted,
      borderRadius: theme.radius.lg,
      borderWidth: 1,
      borderColor: theme.colors.border,
      padding: theme.spacing.md,
      gap: theme.spacing.md,
      flexDirection: isWide ? 'row' : 'column',
      justifyContent: 'space-between',
      alignItems: isWide ? 'flex-start' : 'stretch',
    },
    sessionCopy: {
      gap: 6,
      flex: 1,
      paddingRight: isWide ? theme.spacing.md : 0,
    },
    sessionTitle: {
      color: theme.colors.text,
      fontSize: theme.typography.body,
      fontWeight: '800',
    },
    sessionMeta: {
      color: theme.colors.textMuted,
      lineHeight: 20,
      fontSize: theme.typography.bodySm,
    },
    sessionAside: {
      gap: theme.spacing.sm,
      alignItems: 'stretch',
      width: isWide ? 156 : '100%',
    },
    openButton: {
      alignSelf: 'stretch',
    },
  });

  return (
    <Screen>
      <AnimatedCard>
        <DemoBanner />
      </AnimatedCard>

      <AnimatedCard delay={90}>
        <View style={styles.hero}>
          <View style={styles.heroTop}>
            <View style={styles.heroTopMain}>
              <AppHeader
                eyebrow="Welcome back"
                title={`Bonjour${user?.full_name ? `, ${user.full_name.split(' ')[0]}` : ''}`}
                subtitle="Retrouvez vos cours, vos notes et vos resumes dans un espace clair, elegant et facile a reprendre a tout moment."
                rightSlot={<AiModeBadge />}
              />
            </View>

            <View style={styles.heroAside}>
              <View style={styles.heroStatCard}>
                <Text style={styles.heroStatValue}>{filteredSessions.length}</Text>
                <Text style={styles.heroStatLabel}>Sessions visibles</Text>
              </View>
              <View style={styles.heroStatCard}>
                <Text style={styles.heroStatValue}>{user?.preferred_language?.toUpperCase() ?? 'FR'}</Text>
                <Text style={styles.heroStatLabel}>Langue active</Text>
              </View>
            </View>
          </View>

          <View style={styles.heroChipRow}>
            <View style={styles.heroChip}>
              <Text style={styles.heroChipText}>Organized Study Flow</Text>
            </View>
            <View style={styles.heroChipAlt}>
              <Text style={styles.heroChipAltText}>Smart review rhythm</Text>
            </View>
          </View>

          <SearchBar
            onChangeText={setQuery}
            placeholder="Rechercher un cours, une langue ou un sujet"
            value={query}
          />
        </View>
      </AnimatedCard>

      <AnimatedCard delay={150}>
        <View style={styles.quickGrid}>
          <QuickActionCard
            icon="+"
            onPress={() => router.push('/(protected)/(tabs)/import-audio' as never)}
            subtitle="Ajoutez un nouvel enregistrement et commencez une nouvelle session."
            title="Importer un audio"
          />
          <QuickActionCard
            icon="*"
            onPress={() => router.push('/(protected)/(tabs)/qcm' as never)}
            subtitle="Faites un point rapide sur la progression d un etudiant."
            title="Bilan rapide"
          />
          <QuickActionCard
            icon="="
            onPress={() => router.push('/(protected)/(tabs)/history' as never)}
            subtitle="Retrouvez vos dernieres sessions et reprenez la ou vous vous etes arrete."
            title="Historique"
          />
          <QuickActionCard
            icon="o"
            onPress={() => router.push('/(protected)/(tabs)/profile' as never)}
            subtitle="Gerez votre espace personnel et vos preferences."
            title="Mon profil"
          />
        </View>
      </AnimatedCard>

      <AnimatedCard delay={230}>
        <SectionCard
          headerRight={
            <View style={styles.metricChip}>
              <Text style={styles.metricChipText}>{filteredSessions.length} sessions</Text>
            </View>
          }
          subtitle="Reprenez facilement vos dernieres activites et continuez votre travail."
          title="Activite recente"
        >
          {filteredSessions.length === 0 ? (
            <EmptyState
              icon="-"
              message="Aucune session n est disponible pour le moment. Commencez par importer un cours pour creer votre premier espace de travail."
              title="Aucune activite pour le moment"
            />
          ) : (
            filteredSessions.slice(0, 4).map((session) => (
              <View key={session.session_id} style={styles.sessionCard}>
                <View style={styles.sessionCopy}>
                  <Text style={styles.sessionTitle}>{session.file_name}</Text>
                  <Text style={styles.sessionMeta}>{formatDate(session.updated_at)}</Text>
                  <Text style={styles.sessionMeta}>
                    {session.target_language
                      ? `Langue choisie : ${session.target_language}`
                      : 'Aucune langue supplementaire selectionnee'}
                  </Text>
                </View>
                <View style={styles.sessionAside}>
                  <StatusBadge status={session.status} />
                  <AppButton
                    label="Ouvrir"
                    onPress={() =>
                      router.push({
                        pathname: '/(protected)/result',
                        params: { sessionId: String(session.session_id) },
                      })
                    }
                    style={styles.openButton}
                    variant="secondary"
                  />
                </View>
              </View>
            ))
          )}
        </SectionCard>
      </AnimatedCard>
    </Screen>
  );
}
