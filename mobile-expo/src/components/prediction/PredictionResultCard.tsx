import { StyleSheet, Text, View } from 'react-native';

import { theme } from '../../constants/theme';
import type { QcmEvaluationResponse } from '../../types';

interface Props {
  result: QcmEvaluationResponse;
}

function getLevelLabel(level: string): string {
  if (level === 'analysis') return 'Analyse';
  if (level === 'application') return 'Application';
  if (level === 'understanding') return 'Compréhension';
  if (level === 'recall') return 'Rappel';
  return level;
}

function getLevelStyles(level: string) {
  if (level === 'analysis') {
    return {
      badgeBackground: '#e7fbf3',
      badgeText: theme.colors.success,
    };
  }

  if (level === 'application') {
    return {
      badgeBackground: '#eef4ff',
      badgeText: '#2f63c7',
    };
  }

  if (level === 'understanding') {
    return {
      badgeBackground: '#fff4e2',
      badgeText: theme.colors.warning,
    };
  }

  return {
    badgeBackground: '#ffe8f0',
    badgeText: theme.colors.danger,
  };
}

export function PredictionResultCard({ result }: Props) {
  const levelStyles = getLevelStyles(result.predicted_level);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View>
          <Text style={styles.eyebrow}>Resultat</Text>
          <Text style={styles.title}>Niveau cognitif estime</Text>
        </View>
        <View style={[styles.badge, { backgroundColor: levelStyles.badgeBackground }]}>
          <Text style={[styles.badgeText, { color: levelStyles.badgeText }]}>
            {getLevelLabel(result.predicted_level)}
          </Text>
        </View>
      </View>

      <Text style={styles.description}>{result.feedback}</Text>

      <View style={styles.confidenceCard}>
        <View>
          <Text style={styles.confidenceLabel}>Fiabilite de l'estimation</Text>
          <Text style={styles.scoreLabel}>{result.score_label}</Text>
        </View>
        <Text style={styles.confidenceValue}>{`${Math.round(result.confidence * 100)}%`}</Text>
      </View>

      <View style={styles.metricsGrid}>
        <View style={styles.metric}>
          <Text style={styles.metricLabel}>Score</Text>
          <Text style={styles.metricValue}>
            {`${result.features.score}/${result.features.total_questions}`}
          </Text>
        </View>
        <View style={styles.metric}>
          <Text style={styles.metricLabel}>Pourcentage</Text>
          <Text style={styles.metricValue}>{`${result.features.score_percentage}%`}</Text>
        </View>
        <View style={styles.metric}>
          <Text style={styles.metricLabel}>Score pondere</Text>
          <Text style={styles.metricValue}>{`${result.features.weighted_score_percentage}%`}</Text>
        </View>
        <View style={styles.metric}>
          <Text style={styles.metricLabel}>Temps moyen</Text>
          <Text style={styles.metricValue}>
            {`${result.features.average_time_per_question.toFixed(1)} s`}
          </Text>
        </View>
      </View>

      <View style={styles.feedbackBlock}>
        <Text style={styles.blockTitle}>Points forts</Text>
        {result.strengths.map((item, index) => (
          <Text key={`strength-${index}`} style={styles.blockItem}>{`• ${item}`}</Text>
        ))}
      </View>

      <View style={styles.feedbackBlock}>
        <Text style={styles.blockTitle}>Axes a renforcer</Text>
        {result.focus_points.map((item, index) => (
          <Text key={`focus-${index}`} style={styles.blockItem}>{`• ${item}`}</Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.xl,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.xl,
    gap: theme.spacing.lg,
    ...theme.shadows.card,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: theme.spacing.md,
  },
  eyebrow: {
    color: theme.colors.primaryDark,
    fontSize: theme.typography.caption,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 8,
  },
  title: {
    color: theme.colors.text,
    fontSize: theme.typography.titleSm,
    fontWeight: '900',
  },
  badge: {
    borderRadius: theme.radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  badgeText: {
    fontSize: theme.typography.bodySm,
    fontWeight: '900',
  },
  description: {
    color: theme.colors.textMuted,
    lineHeight: 22,
    fontSize: theme.typography.body,
  },
  confidenceCard: {
    backgroundColor: theme.colors.primarySoft,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  confidenceLabel: {
    color: theme.colors.primaryDark,
    fontWeight: '700',
    fontSize: theme.typography.body,
  },
  scoreLabel: {
    color: theme.colors.textMuted,
    fontSize: theme.typography.bodySm,
    marginTop: 4,
  },
  confidenceValue: {
    color: theme.colors.primaryDark,
    fontWeight: '900',
    fontSize: theme.typography.titleSm,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.md,
  },
  metric: {
    minWidth: '47%',
    flexGrow: 1,
    backgroundColor: theme.colors.surfaceMuted,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.md,
    gap: 6,
  },
  metricLabel: {
    color: theme.colors.textMuted,
    fontSize: theme.typography.caption,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  metricValue: {
    color: theme.colors.text,
    fontSize: theme.typography.titleSm,
    fontWeight: '900',
  },
  feedbackBlock: {
    gap: 8,
  },
  blockTitle: {
    color: theme.colors.text,
    fontWeight: '900',
    fontSize: theme.typography.body,
  },
  blockItem: {
    color: theme.colors.textMuted,
    fontSize: theme.typography.bodySm,
    lineHeight: 21,
  },
});
