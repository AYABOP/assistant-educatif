import { Pressable, StyleSheet, Text, View } from 'react-native';

import { theme } from '../../constants/theme';
import type { QcmQuestion } from '../../types';

interface Props {
  question: QcmQuestion;
  index: number;
  value: string | null;
  onChange: (value: string) => void;
}

function getDifficultyLabel(value: string): string {
  if (value === 'hard') return 'Difficile';
  if (value === 'medium') return 'Intermediaire';
  return 'Facile';
}

export function QcmQuestionCard({ question, index, value, onChange }: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.copy}>
          <Text style={styles.index}>{`Question ${index}`}</Text>
          <Text style={styles.prompt}>{question.question}</Text>
        </View>
        <View style={styles.metaWrap}>
          <Text style={styles.metaChip}>{getDifficultyLabel(question.difficulty)}</Text>
          <Text style={styles.metaCategory}>{question.category}</Text>
        </View>
      </View>

      <View style={styles.choiceList}>
        {question.choices.map((choice) => {
          const active = value === choice.key;
          return (
            <Pressable
              key={`${question.question_id}-${choice.key}`}
              onPress={() => onChange(choice.key)}
              style={[styles.choice, active && styles.choiceActive]}
            >
              <View style={[styles.choiceBadge, active && styles.choiceBadgeActive]}>
                <Text style={[styles.choiceBadgeText, active && styles.choiceBadgeTextActive]}>
                  {choice.key}
                </Text>
              </View>
              <Text style={[styles.choiceText, active && styles.choiceTextActive]}>{choice.text}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.xl,
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
    ...theme.shadows.soft,
  },
  header: {
    gap: theme.spacing.md,
  },
  copy: {
    gap: 8,
  },
  index: {
    color: theme.colors.primaryDark,
    fontSize: theme.typography.caption,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  prompt: {
    color: theme.colors.text,
    fontSize: theme.typography.body,
    lineHeight: 24,
    fontWeight: '800',
  },
  metaWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  metaChip: {
    alignSelf: 'flex-start',
    backgroundColor: theme.colors.primarySoft,
    color: theme.colors.primaryDark,
    fontWeight: '800',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: theme.radius.pill,
    overflow: 'hidden',
    fontSize: theme.typography.caption,
  },
  metaCategory: {
    color: theme.colors.textMuted,
    fontSize: theme.typography.bodySm,
    lineHeight: 18,
    paddingTop: 8,
  },
  choiceList: {
    gap: theme.spacing.sm,
  },
  choice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.surfaceMuted,
    padding: theme.spacing.md,
  },
  choiceActive: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primarySoft,
  },
  choiceBadge: {
    width: 32,
    height: 32,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.borderStrong,
  },
  choiceBadgeActive: {
    backgroundColor: theme.colors.primaryDark,
    borderColor: theme.colors.primaryDark,
  },
  choiceBadgeText: {
    color: theme.colors.text,
    fontWeight: '900',
    fontSize: theme.typography.bodySm,
  },
  choiceBadgeTextActive: {
    color: '#ffffff',
  },
  choiceText: {
    flex: 1,
    color: theme.colors.text,
    fontSize: theme.typography.bodySm,
    lineHeight: 21,
  },
  choiceTextActive: {
    color: theme.colors.primaryDark,
    fontWeight: '700',
  },
});
