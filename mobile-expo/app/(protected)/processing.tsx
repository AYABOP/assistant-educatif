import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';

import { AnimatedCard } from '../../src/components/ui/AnimatedCard';
import { AppButton } from '../../src/components/ui/AppButton';
import { AppHeader } from '../../src/components/ui/AppHeader';
import { DemoBanner } from '../../src/components/ui/DemoBanner';
import { Screen } from '../../src/components/ui/Screen';
import { SectionCard } from '../../src/components/ui/SectionCard';
import { StateView } from '../../src/components/ui/StateView';
import { StatusBadge } from '../../src/components/ui/StatusBadge';
import { StepProgress } from '../../src/components/ui/StepProgress';
import { theme } from '../../src/constants/theme';
import { useAuthContext } from '../../src/hooks/useAuth';
import { processingService } from '../../src/services/api/processingService';

const processingSteps = [
  {
    key: 'transcription',
    title: 'Transcription',
    description: 'Preparation d une version claire et complete de votre contenu audio.',
  },
  {
    key: 'summary',
    title: 'Resume',
    description: 'Creation d une vue rapide puis d une version plus detaillee.',
  },
  {
    key: 'translation',
    title: 'Traduction',
    description: 'Preparation d une lecture multilingue lorsque vous en avez besoin.',
  },
] as const;

export default function ProcessingScreen() {
  const router = useRouter();
  const { token } = useAuthContext();
  const { sessionId, fileName, targetLanguage } = useLocalSearchParams<{
    sessionId?: string;
    fileName?: string;
    targetLanguage?: string;
  }>();
  const [activeStep, setActiveStep] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const progressAnim = useRef(new Animated.Value(0)).current;

  const numericSessionId = useMemo(() => Number(sessionId), [sessionId]);
  const normalizedTargetLanguage = useMemo(
    () => String(targetLanguage ?? '').trim().toLowerCase(),
    [targetLanguage],
  );
  const shouldTranslate = normalizedTargetLanguage.length > 0 && normalizedTargetLanguage !== 'fr';

  useEffect(() => {
    let mounted = true;
    const timers: ReturnType<typeof setTimeout>[] = [];

    function queueStep(step: number, value: number, delay: number) {
      const timer = setTimeout(() => {
        if (!mounted) return;
        setActiveStep(step);
        Animated.timing(progressAnim, {
          toValue: value,
          duration: 450,
          useNativeDriver: false,
        }).start();
      }, delay);
      timers.push(timer);
    }

    async function run() {
      if (!token || !numericSessionId || Number.isNaN(numericSessionId)) {
        if (mounted) {
          setError('Cette session ne peut pas etre lancee pour le moment.');
        }
        return;
      }

      try {
        setCompleted(false);
        setError(null);
        setWarning(null);

        setActiveStep(0);
        Animated.timing(progressAnim, {
          toValue: 1 / processingSteps.length,
          duration: 500,
          useNativeDriver: false,
        }).start();
        queueStep(1, 2 / processingSteps.length, 900);
        if (shouldTranslate) {
          queueStep(2, 0.92, 1800);
        }

        const response = await processingService.run(
          numericSessionId,
          token,
          shouldTranslate
            ? {
                target_language: normalizedTargetLanguage,
              }
            : undefined,
        );
        if (!mounted) return;

        if (shouldTranslate && response.data.status !== 'translated') {
          setWarning(
            response.message || 'La traduction n a pas pu etre terminee, mais le reste du contenu est deja pret.',
          );
        }

        Animated.timing(progressAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: false,
        }).start();

        setCompleted(true);
      } catch (processingError) {
        if (!mounted) return;
        setError(
          processingError instanceof Error
            ? processingError.message
            : 'Le traitement n a pas pu etre termine.',
        );
      }
    }

    run();
    return () => {
      mounted = false;
      timers.forEach(clearTimeout);
    };
  }, [normalizedTargetLanguage, numericSessionId, progressAnim, shouldTranslate, token]);

  const width = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <Screen>
      <AnimatedCard>
        <AppHeader
          eyebrow="En cours"
          rightSlot={<StatusBadge status={completed ? 'completed' : error ? 'failed' : 'processing'} />}
          subtitle="Votre contenu est en train d etre prepare pour une lecture plus claire et plus utile."
          title={fileName ? `Preparation de ${fileName}` : 'Preparation de votre session'}
        />
      </AnimatedCard>

      <AnimatedCard delay={120}>
        <DemoBanner />
      </AnimatedCard>

      <AnimatedCard delay={220}>
        <SectionCard subtitle="Suivez l avancement de votre session en temps reel." title="Preparation du contenu">
          <View style={styles.heroRow}>
            <View style={styles.circle}>
              <Text style={styles.circleValue}>
                {Math.round(((activeStep + (completed ? 1 : 0)) / processingSteps.length) * 100) || (error ? 0 : 33)}%
              </Text>
              <Text style={styles.circleLabel}>Progression</Text>
            </View>

            <View style={styles.heroCopy}>
              <Text style={styles.heroTitle}>
                {completed ? 'Pret a consulter' : error ? 'Une action est necessaire' : 'Preparation en cours'}
              </Text>
              <Text style={styles.heroText}>
                {completed
                  ? warning
                    ? 'La traduction n a pas abouti, mais votre transcription et vos resumes sont disponibles.'
                    : 'Votre session est prete. Vous pouvez maintenant consulter les resultats complets.'
                  : error
                    ? 'Le traitement a ete interrompu. Vous pouvez reessayer a tout moment.'
                    : 'Nous organisons votre contenu pour vous aider a retrouver rapidement l essentiel.'}
              </Text>
            </View>
          </View>

          <View style={styles.track}>
            <Animated.View style={[styles.fill, { width }]} />
          </View>

          <StepProgress
            activeStep={completed ? processingSteps.length - 1 : activeStep}
            descriptions={processingSteps.map((step) => step.description)}
            steps={processingSteps.map((step) => step.title)}
          />

          {warning ? <StateView type="error" message={warning} /> : null}
          {error ? <StateView type="error" message={error} /> : null}
        </SectionCard>
      </AnimatedCard>

      <AnimatedCard delay={320}>
        {completed ? (
          <AppButton
            label="Voir le resultat"
            onPress={() =>
              router.replace({
                pathname: '/(protected)/result',
                params: { sessionId: String(numericSessionId) },
              })
            }
          />
        ) : (
          <AppButton
            disabled={!error}
            label={error ? 'Reessayer' : 'Preparation en cours...'}
            onPress={() =>
              router.replace({
                pathname: '/(protected)/processing',
                params: {
                  sessionId: String(sessionId ?? ''),
                  fileName: String(fileName ?? ''),
                  targetLanguage: String(targetLanguage ?? ''),
                },
              })
            }
          />
        )}
      </AnimatedCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: theme.spacing.lg,
  },
  circle: {
    width: 124,
    height: 124,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 10,
    borderColor: theme.colors.primarySoft,
    backgroundColor: theme.colors.surfaceMuted,
  },
  circleValue: {
    color: theme.colors.primaryDark,
    fontSize: 28,
    fontWeight: '900',
  },
  circleLabel: {
    color: theme.colors.textMuted,
    fontSize: theme.typography.caption,
  },
  heroCopy: {
    flex: 1,
    minWidth: 220,
    gap: theme.spacing.sm,
  },
  heroTitle: {
    color: theme.colors.text,
    fontSize: theme.typography.titleSm,
    fontWeight: '900',
  },
  heroText: {
    color: theme.colors.textMuted,
    lineHeight: 22,
  },
  track: {
    height: 10,
    borderRadius: 999,
    backgroundColor: theme.colors.bgSecondary,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: theme.colors.primaryDark,
    borderRadius: 999,
  },
});
