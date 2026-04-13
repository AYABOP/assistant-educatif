import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { PredictionResultCard } from '../../src/components/prediction/PredictionResultCard';
import { QcmQuestionCard } from '../../src/components/prediction/QcmQuestionCard';
import { AnimatedCard } from '../../src/components/ui/AnimatedCard';
import { AppButton } from '../../src/components/ui/AppButton';
import { AppHeader } from '../../src/components/ui/AppHeader';
import { Screen } from '../../src/components/ui/Screen';
import { SectionCard } from '../../src/components/ui/SectionCard';
import { StateView } from '../../src/components/ui/StateView';
import { theme } from '../../src/constants/theme';
import { useAuthContext } from '../../src/hooks/useAuth';
import { qcmService } from '../../src/services/api/qcmService';
import type { QcmEvaluationResponse, QcmQuestion } from '../../src/types';

type AnswersMap = Record<number, string>;

function mapLevelToFriendlyMessage(level: string): string {
  if (level === 'analysis') {
    return "L'etudiant relie bien les informations et gere correctement les questions plus exigeantes.";
  }

  if (level === 'application') {
    return "L'etudiant utilise correctement ses connaissances et peut viser des exercices plus complexes.";
  }

  if (level === 'understanding') {
    return "L'etudiant comprend l'essentiel du contenu, mais doit encore gagner en precision et en regularite.";
  }

  return "L'etudiant a besoin de consolider les bases avant d'aller vers des analyses plus approfondies.";
}

export default function PredictionScreen() {
  const { token } = useAuthContext();
  const { width } = useWindowDimensions();
  const [questions, setQuestions] = useState<QcmQuestion[]>([]);
  const [answers, setAnswers] = useState<AnswersMap>({});
  const [loadingQuiz, setLoadingQuiz] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [result, setResult] = useState<QcmEvaluationResponse | null>(null);
  const [startedAt, setStartedAt] = useState<number>(Date.now());

  const answeredCount = useMemo(
    () => questions.filter((question) => answers[question.question_id]).length,
    [answers, questions],
  );
  const isWide = width >= 900;

  async function loadQuiz() {
    if (!token) return;

    try {
      setLoadingQuiz(true);
      setRequestError(null);
      setResult(null);
      const response = await qcmService.getQuiz(token, 10);
      setQuestions(response.data);
      setAnswers({});
      setStartedAt(Date.now());
    } catch (error) {
      setRequestError(
        error instanceof Error ? error.message : "Impossible de charger le quiz pour le moment.",
      );
    } finally {
      setLoadingQuiz(false);
    }
  }

  useEffect(() => {
    void loadQuiz();
  }, [token]);

  function handleAnswerChange(questionId: number, selectedAnswer: string) {
    setAnswers((current) => ({
      ...current,
      [questionId]: selectedAnswer,
    }));
  }

  async function handleSubmit() {
    if (!token) return;

    if (answeredCount !== questions.length) {
      setRequestError('Merci de repondre a toutes les questions avant de lancer l analyse.');
      return;
    }

    try {
      setSubmitting(true);
      setRequestError(null);
      const totalTime = Math.max(1, Math.round((Date.now() - startedAt) / 1000));

      const prediction = await qcmService.evaluateQuiz(
        {
          answers: questions.map((question) => ({
            question_id: question.question_id,
            selected_answer: answers[question.question_id],
          })),
          total_time: totalTime,
        },
        token,
      );

      setResult(prediction);
    } catch (error) {
      setResult(null);
      setRequestError(
        error instanceof Error ? error.message : "Une erreur inattendue s'est produite.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loadingQuiz) {
    return (
      <Screen>
        <StateView type="loading" message="Preparation du quiz de culture generale..." />
      </Screen>
    );
  }

  return (
    <Screen>
      <AnimatedCard>
        <View style={styles.hero}>
          <AppHeader
            eyebrow="QCM culture generale"
            title="Evaluer le niveau cognitif"
            subtitle="Repondez a 10 questions issues de votre dataset QCM, puis obtenez un score clair et une estimation pedagogique du niveau."
          />
          <View style={styles.heroBadge}>
            <Text style={styles.heroBadgeText}>Dataset 1000 QCM</Text>
          </View>
        </View>
      </AnimatedCard>

      <AnimatedCard delay={100}>
        <SectionCard
          title="Quiz en cours"
          subtitle="Chaque question provient du dataset local, avec un suivi plus propre des reponses et du temps."
          headerRight={
            <View style={styles.counterChip}>
              <Text style={styles.counterChipText}>{`${answeredCount}/${questions.length} reponses`}</Text>
            </View>
          }
        >
          <View style={styles.tipBanner}>
            <Text style={styles.tipTitle}>Comment estimer le niveau</Text>
            <Text style={styles.tipText}>
              Le score, la difficulte des questions reussies et le rythme de reponse servent a estimer un niveau de rappel, comprehension, application ou analyse.
            </Text>
          </View>

          <View style={styles.buttonRow}>
            <AppButton
              label="Recharger un quiz"
              onPress={() => void loadQuiz()}
              style={isWide ? styles.inlineButtonWide : styles.inlineButton}
              variant="secondary"
            />
            <AppButton
              label="Effacer mes choix"
              onPress={() => setAnswers({})}
              style={isWide ? styles.inlineButtonWide : styles.inlineButton}
              variant="outline"
            />
          </View>

          <View style={styles.questionList}>
            {questions.map((question, index) => (
              <QcmQuestionCard
                key={question.question_id}
                index={index + 1}
                onChange={(nextValue) => handleAnswerChange(question.question_id, nextValue)}
                question={question}
                value={answers[question.question_id] ?? null}
              />
            ))}
          </View>

          {requestError ? <StateView type="error" message={requestError} /> : null}
          {submitting ? (
            <StateView
              type="loading"
              message="Nous analysons le score et le comportement de reponse pour estimer le niveau."
            />
          ) : null}

          <AppButton
            disabled={submitting || questions.length === 0}
            label={submitting ? 'Analyse en cours...' : 'Analyser mes resultats'}
            onPress={() => void handleSubmit()}
          />
        </SectionCard>
      </AnimatedCard>

      {result ? (
        <AnimatedCard delay={220}>
          <PredictionResultCard result={result} />

          <View style={styles.resultNote}>
            <Text style={styles.resultNoteTitle}>Interpretation</Text>
            <Text style={styles.resultNoteText}>
              {mapLevelToFriendlyMessage(result.predicted_level)}
            </Text>
          </View>
        </AnimatedCard>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.xl,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.xl,
    gap: theme.spacing.lg,
    ...theme.shadows.card,
  },
  heroBadge: {
    alignSelf: 'flex-start',
    backgroundColor: theme.colors.primarySoft,
    borderRadius: theme.radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  heroBadgeText: {
    color: theme.colors.primaryDark,
    fontWeight: '900',
    fontSize: theme.typography.bodySm,
  },
  counterChip: {
    backgroundColor: theme.colors.primarySoft,
    borderRadius: theme.radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  counterChipText: {
    color: theme.colors.primaryDark,
    fontWeight: '800',
    fontSize: theme.typography.caption,
  },
  tipBanner: {
    backgroundColor: theme.colors.primarySoft,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.md,
    gap: 8,
  },
  tipTitle: {
    color: theme.colors.primaryDark,
    fontWeight: '900',
    fontSize: theme.typography.body,
  },
  tipText: {
    color: theme.colors.textMuted,
    lineHeight: 21,
    fontSize: theme.typography.bodySm,
  },
  buttonRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  inlineButton: {
    flex: 1,
    minWidth: 220,
  },
  inlineButtonWide: {
    flex: 1,
    minWidth: 260,
  },
  questionList: {
    gap: theme.spacing.md,
  },
  resultNote: {
    marginTop: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.xl,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.lg,
    gap: 8,
    ...theme.shadows.soft,
  },
  resultNoteTitle: {
    color: theme.colors.text,
    fontWeight: '900',
    fontSize: theme.typography.titleSm,
  },
  resultNoteText: {
    color: theme.colors.textMuted,
    lineHeight: 22,
    fontSize: theme.typography.body,
  },
});
