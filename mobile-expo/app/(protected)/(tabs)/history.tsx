import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { AppButton } from '../../../src/components/ui/AppButton';
import { AppHeader } from '../../../src/components/ui/AppHeader';
import { EmptyState } from '../../../src/components/ui/EmptyState';
import { Screen } from '../../../src/components/ui/Screen';
import { SearchBar } from '../../../src/components/ui/SearchBar';
import { StateView } from '../../../src/components/ui/StateView';
import { StatusBadge } from '../../../src/components/ui/StatusBadge';
import { theme } from '../../../src/constants/theme';
import { useAuthContext } from '../../../src/hooks/useAuth';
import { sessionService } from '../../../src/services/api/sessionService';
import type { SessionHistoryItem } from '../../../src/types';

function formatDate(value: string | null): string {
  if (!value) return 'Aucune date disponible';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString();
}

export default function HistoryScreen() {
  const router = useRouter();
  const { token } = useAuthContext();
  const [query, setQuery] = useState('');
  const [sessions, setSessions] = useState<SessionHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function loadSessions() {
      if (!token) {
        if (mounted) {
          setLoading(false);
          setSessions([]);
        }
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const response = await sessionService.list(token);
        if (!mounted) return;
        setSessions(response.data);
      } catch (sessionError) {
        if (!mounted) return;
        setError(sessionError instanceof Error ? sessionError.message : 'Impossible de charger vos sessions.');
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadSessions();
    return () => {
      mounted = false;
    };
  }, [token]);

  const filtered = useMemo(
    () =>
      sessions.filter((session) =>
        `${session.file_name} ${session.target_language ?? ''} ${session.status}`
          .toLowerCase()
          .includes(query.toLowerCase()),
      ),
    [query, sessions],
  );

  return (
    <Screen>
      <AppHeader
        eyebrow="Historique"
        title="Historique des sessions"
        subtitle="Retrouvez vos sessions passees, filtrez-les facilement et reprenez votre travail en un instant."
      />

      <SearchBar onChangeText={setQuery} placeholder="Rechercher par titre, langue ou date" value={query} />

      {loading ? <StateView type="loading" message="Chargement de vos sessions..." /> : null}
      {error ? <StateView type="error" message={error} /> : null}

      {!loading && !error && filtered.length === 0 ? (
        <EmptyState
          icon="-"
          message="Aucune session ne correspond a votre recherche actuelle."
          title="Aucun resultat"
        />
      ) : null}

      {!loading && !error
        ? filtered.map((session) => (
            <View key={session.session_id} style={styles.card}>
              <View style={styles.copy}>
                <Text style={styles.title}>{session.file_name}</Text>
                <Text style={styles.meta}>{formatDate(session.updated_at)}</Text>
                <Text style={styles.meta}>
                  {session.target_language
                    ? `Langue : ${session.target_language}`
                    : 'Aucune langue supplementaire selectionnee'}
                </Text>
              </View>
              <View style={styles.actions}>
                <StatusBadge status={session.status} />
                <AppButton
                  label="Ouvrir"
                  onPress={() => router.push(`/(protected)/session/${session.session_id}` as never)}
                  variant="secondary"
                />
              </View>
            </View>
          ))
        : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.xl,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
    ...theme.shadows.card,
  },
  copy: {
    gap: 6,
  },
  title: {
    color: theme.colors.text,
    fontSize: theme.typography.body,
    fontWeight: '800',
  },
  meta: {
    color: theme.colors.textMuted,
    fontSize: theme.typography.bodySm,
    lineHeight: 20,
  },
  actions: {
    gap: theme.spacing.sm,
    alignItems: 'flex-start',
  },
});
