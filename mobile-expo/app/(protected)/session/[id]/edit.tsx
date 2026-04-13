import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AnimatedCard } from '../../../../src/components/ui/AnimatedCard';
import { AppButton } from '../../../../src/components/ui/AppButton';
import { AppHeader } from '../../../../src/components/ui/AppHeader';
import { AppInput } from '../../../../src/components/ui/AppInput';
import { EmptyState } from '../../../../src/components/ui/EmptyState';
import { Screen } from '../../../../src/components/ui/Screen';
import { StateView } from '../../../../src/components/ui/StateView';
import { theme } from '../../../../src/constants/theme';
import { useAuthContext } from '../../../../src/hooks/useAuth';
import { sessionService } from '../../../../src/services/api/sessionService';
import type { SessionDetails } from '../../../../src/types';

export default function EditSessionScreen() {
  const router = useRouter();
  const { token } = useAuthContext();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [session, setSession] = useState<SessionDetails | null>(null);
  const [transcription, setTranscription] = useState('');
  const [summary, setSummary] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function loadSession() {
      if (!token || !id) {
        if (mounted) {
          setError('Cette session ne peut pas etre modifiee pour le moment.');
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
        setTranscription(response.data.transcription ?? '');
        setSummary(response.data.summary ?? response.data.detailed_summary ?? response.data.short_summary ?? '');
        setTranslatedText(response.data.translated_text ?? '');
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

  async function handleSave() {
    if (!token || !session) return;

    try {
      setSaving(true);
      setError(null);
      setSuccess(null);
      await sessionService.update(session.session_id, token, {
        transcription,
        summary,
        translated_text: translatedText,
      });
      setSuccess('Vos modifications ont bien ete enregistrees.');
      router.replace(`/(protected)/session/${session.session_id}` as never);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Impossible d enregistrer les modifications.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <Screen>
        <StateView type="loading" message="Chargement du formulaire..." />
      </Screen>
    );
  }

  if (error && !session) {
    return (
      <Screen>
        <EmptyState
          icon="*"
          message={error}
          title="Modification indisponible"
        />
      </Screen>
    );
  }

  if (!session) {
    return (
      <Screen>
        <EmptyState
          icon="*"
          message="Cette session ne peut pas etre modifiee pour le moment."
          title="Modification indisponible"
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <AnimatedCard>
        <AppHeader
          eyebrow="Modification"
          subtitle="Ajustez le contenu de votre session dans un formulaire simple et soigne."
          title="Modifier la session"
        />
      </AnimatedCard>

      <AnimatedCard delay={160}>
        {success ? <StateView message={success} type="success" /> : null}
        {error ? <StateView message={error} type="error" /> : null}
        <AppInput label="Transcription" multiline onChangeText={setTranscription} value={transcription} />
        <AppInput label="Resume" multiline onChangeText={setSummary} value={summary} />
        <AppInput label="Traduction" multiline onChangeText={setTranslatedText} value={translatedText} />
        <Text style={styles.helper}>
          Mettez a jour le contenu pour l adapter a vos besoins de lecture et de revision.
        </Text>
      </AnimatedCard>

      <AnimatedCard delay={240}>
        <View style={styles.actionStack}>
          <AppButton
            label={saving ? 'Enregistrement...' : 'Enregistrer'}
            onPress={handleSave}
            disabled={saving}
          />
          <AppButton label="Annuler" onPress={() => router.back()} variant="secondary" />
        </View>
      </AnimatedCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  helper: {
    color: theme.colors.textMuted,
    lineHeight: 22,
  },
  actionStack: {
    gap: theme.spacing.md,
    marginBottom: 24,
  },
});
