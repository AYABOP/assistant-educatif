import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { AppButton } from '../../src/components/ui/AppButton';
import { AuthShell } from '../../src/components/ui/AuthShell';
import { Screen } from '../../src/components/ui/Screen';
import { theme } from '../../src/constants/theme';

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <Screen>
      <AuthShell
        badge="Study Companion"
        title="Transformez vos cours audio en supports de révision élégants et faciles à relire."
        subtitle="Importez un enregistrement, retrouvez une transcription claire, des résumés utiles et une lecture multilingue dans une seule expérience fluide."
        pills={['Transcription', 'Résumé clair', 'Traduction', 'Historique']}
      >
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>3 langues</Text>
            <Text style={styles.statLabel}>Arabe, Français, Anglais</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>1 espace</Text>
            <Text style={styles.statLabel}>Du cours audio à des notes prêtes à réviser</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Conçu pour une vraie expérience mobile</Text>
          <Text style={styles.sectionText}>
            Profitez d’une interface premium, mobile-first et harmonieuse pour organiser vos cours,
            gagner du temps et retrouver l’essentiel au bon moment.
          </Text>
        </View>

        <AppButton label="Se connecter" onPress={() => router.push('/(auth)/login')} />

        <View style={styles.secondaryCta}>
          <AppButton
            label="Créer un compte"
            onPress={() => router.push('/(auth)/register')}
            variant="secondary"
          />
        </View>
      </AuthShell>
    </Screen>
  );
}

const styles = StyleSheet.create({
  statsRow: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    flexWrap: 'wrap',
  },
  statCard: {
    flex: 1,
    minWidth: 220,
    backgroundColor: theme.colors.surfaceMuted,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.lg,
  },
  statValue: {
    color: theme.colors.primaryDark,
    fontSize: theme.typography.titleSm,
    fontWeight: '900',
    marginBottom: 6,
  },
  statLabel: {
    color: theme.colors.textMuted,
    lineHeight: 20,
  },
  section: {
    marginTop: theme.spacing.xl,
    marginBottom: theme.spacing.xl,
    gap: theme.spacing.sm,
  },
  sectionTitle: {
    color: theme.colors.text,
    fontSize: theme.typography.titleSm,
    fontWeight: '800',
  },
  sectionText: {
    color: theme.colors.textMuted,
    fontSize: theme.typography.body,
    lineHeight: 24,
  },
  secondaryCta: {
    marginTop: theme.spacing.md,
  },
});
