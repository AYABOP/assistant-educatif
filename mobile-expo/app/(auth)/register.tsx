import { Link, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { AppButton } from '../../src/components/ui/AppButton';
import { AppInput } from '../../src/components/ui/AppInput';
import { AuthShell } from '../../src/components/ui/AuthShell';
import { LanguageSelector } from '../../src/components/ui/LanguageSelector';
import { Screen } from '../../src/components/ui/Screen';
import { StateView } from '../../src/components/ui/StateView';
import { theme } from '../../src/constants/theme';
import { useAuthContext } from '../../src/hooks/useAuth';
import { isValidEmail, requireMinLength, validatePassword } from '../../src/utils/validation';

export default function RegisterScreen() {
  const router = useRouter();
  const { register } = useAuthContext();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState('fr');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit() {
    setError(null);

    if (!requireMinLength(fullName, 2)) {
      setError('Le nom complet doit contenir au moins 2 caracteres.');
      return;
    }

    if (!isValidEmail(email)) {
      setError('Veuillez saisir une adresse email valide.');
      return;
    }

    if (!validatePassword(password)) {
      setError('Le mot de passe doit contenir au moins 8 caracteres.');
      return;
    }

    try {
      setLoading(true);
      await register({
        full_name: fullName.trim(),
        email: email.trim(),
        password,
        preferred_language: preferredLanguage.trim(),
      });
      router.replace('/(protected)/(tabs)/home');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Inscription impossible.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen>
      <AuthShell
        badge="Creer un compte"
        title="Creez un espace d'etude elegant et personnalise."
        subtitle="Definissez votre profil, votre langue preferee et preparez une experience de revision moderne autour de vos contenus audio."
        pills={['Parcours etudiant', 'Multilingue', 'Design premium']}
      >
        <Text style={styles.formTitle}>Inscription</Text>
        <Text style={styles.formSubtitle}>
          Configurez votre compte pour commencer a organiser vos cours dans une interface
          harmonieuse et professionnelle.
        </Text>

        <AppInput label="Nom complet" onChangeText={setFullName} placeholder="Manar Addadi" value={fullName} />
        <AppInput
          autoCapitalize="none"
          keyboardType="email-address"
          label="Adresse email"
          onChangeText={setEmail}
          placeholder="etudiant@universite.com"
          value={email}
        />

        <Text style={styles.fieldLabel}>Langue preferee</Text>
        <LanguageSelector value={preferredLanguage} onChange={setPreferredLanguage} />

        <AppInput
          label="Mot de passe"
          onChangeText={setPassword}
          placeholder="********"
          secureTextEntry
          value={password}
        />

        {error ? <StateView type="error" message={error} /> : null}

        <AppButton
          disabled={loading}
          label={loading ? 'Creation en cours...' : 'Creer mon compte'}
          onPress={onSubmit}
        />

        <Link href="/(auth)/login" style={styles.link}>
          J'ai deja un compte
        </Link>
      </AuthShell>
    </Screen>
  );
}

const styles = StyleSheet.create({
  formTitle: {
    fontSize: theme.typography.title,
    fontWeight: '900',
    color: theme.colors.text,
    marginBottom: 6,
  },
  formSubtitle: {
    color: theme.colors.textMuted,
    lineHeight: 22,
    marginBottom: theme.spacing.lg,
  },
  fieldLabel: {
    color: theme.colors.text,
    fontSize: theme.typography.bodySm,
    fontWeight: '700',
    marginBottom: 8,
  },
  link: {
    color: theme.colors.primaryDark,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 16,
  },
});
