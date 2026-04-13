import { StyleSheet, Text, View } from 'react-native';

import { theme } from '../../constants/theme';

interface Props {
  activeStep: number;
  steps: string[];
  failedStep?: number | null;
  descriptions?: string[];
}

export function StepProgress({ activeStep, steps, failedStep = null, descriptions = [] }: Props) {
  return (
    <View style={styles.wrap}>
      {steps.map((step, index) => {
        const isDone = index < activeStep;
        const isActive = index === activeStep;
        const isFailed = failedStep === index;
        return (
          <View key={step} style={styles.row}>
            <View style={styles.lineColumn}>
              <View
                style={[
                  styles.dot,
                  isDone && styles.dotDone,
                  isActive && styles.dotActive,
                  isFailed && styles.dotFailed,
                ]}
              />
              {index < steps.length - 1 ? (
                <View style={[styles.line, (isDone || isActive) && styles.lineActive]} />
              ) : null}
            </View>
            <View style={styles.copy}>
              <Text
                style={[
                  styles.label,
                  isDone && styles.labelDone,
                  isActive && styles.labelActive,
                  isFailed && styles.labelFailed,
                ]}
              >
                {step}
              </Text>
              {descriptions[index] ? <Text style={styles.description}>{descriptions[index]}</Text> : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: theme.spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 12,
  },
  lineColumn: {
    alignItems: 'center',
  },
  line: {
    width: 2,
    flex: 1,
    backgroundColor: theme.colors.border,
    marginTop: 6,
    marginBottom: -10,
  },
  lineActive: {
    backgroundColor: theme.colors.primary,
  },
  copy: {
    flex: 1,
    paddingBottom: theme.spacing.md,
    gap: 4,
  },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 999,
    backgroundColor: theme.colors.border,
    marginTop: 3,
  },
  dotDone: {
    backgroundColor: theme.colors.success,
  },
  dotActive: {
    backgroundColor: theme.colors.primaryDark,
  },
  dotFailed: {
    backgroundColor: theme.colors.danger,
  },
  label: {
    color: theme.colors.textMuted,
    fontWeight: '800',
  },
  labelDone: {
    color: theme.colors.success,
  },
  labelActive: {
    color: theme.colors.primaryDark,
  },
  labelFailed: {
    color: theme.colors.danger,
  },
  description: {
    color: theme.colors.textMuted,
    fontSize: theme.typography.caption,
    lineHeight: 18,
  },
});
