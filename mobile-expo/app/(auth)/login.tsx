import { Link, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { AppButton } from '../../src/components/ui/AppButton';
import { AppInput } from '../../src/components/ui/AppInput';
import { AuthShell } from '../../src/components/ui/AuthShell';
import { Screen } from '../../src/components/ui/Screen';
import { StateView } from '../../src/components/ui/StateView';
import { theme } from '../../src/constants/theme';
import { useAuthContext } from '../../src/hooks/useAuth';
import { isValidEmail, validatePassword } from '../../src/utils/validation';

export default function LoginScreen() {
  const router = useRouter();
  const { login } = useAuthContext();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit() {
    setError(null);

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
      await login({ email: email.trim(), password });
      router.replace('/(protected)/(tabs)/home');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Connexion impossible.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen>
      <AuthShell
        badge="Connexion securisee"
        title="Connectez-vous a votre espace d'etude."
        subtitle="Retrouvez vos sessions audio, vos resumes et votre historique dans une interface fluide, moderne et agreable a utiliser."
        pills={['Sessions audio', 'Resumes', 'Contenu modifiable']}
      >
        <Text style={styles.formTitle}>Connexion</Text>
        <Text style={styles.formSubtitle}>
          Accedez a votre tableau de bord personnel pour lancer une nouvelle session ou reprendre
          une activite deja enregistree.
        </Text>

        <AppInput
          autoCapitalize="none"
          keyboardType="email-address"
          label="Adresse email"
          onChangeText={setEmail}
          placeholder="etudiant@universite.com"
          value={email}
        />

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
          label={loading ? 'Connexion en cours...' : 'Se connecter'}
          onPress={onSubmit}
        />

        <Link href="/(auth)/register" style={styles.link}>
          Je n'ai pas encore de compte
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
  link: {
    color: theme.colors.primaryDark,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 16,
  },
});
