import { useRouter } from 'expo-router';
import { Alert, Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { AppButton } from '../../../src/components/ui/AppButton';
import { AppHeader } from '../../../src/components/ui/AppHeader';
import { AnimatedCard } from '../../../src/components/ui/AnimatedCard';
import { ProfileOptionRow } from '../../../src/components/ui/ProfileOptionRow';
import { Screen } from '../../../src/components/ui/Screen';
import { SectionCard } from '../../../src/components/ui/SectionCard';
import { getTheme } from '../../../src/constants/theme';
import { useAuthContext } from '../../../src/hooks/useAuth';
import { useUiPreferences } from '../../../src/hooks/useUiPreferences';
import { copyTextToClipboard } from '../../../src/services/exportService';
import type { UiLanguage } from '../../../src/services/storage/uiPreferences';

function getInitials(fullName?: string | null): string {
  const value = fullName?.trim();
  if (!value) return 'AE';

  const parts = value.split(/\s+/).filter(Boolean).slice(0, 2);
  return parts.map((part) => part[0]?.toUpperCase() ?? '').join('') || 'AE';
}

function getLanguageLabel(language: UiLanguage): string {
  if (language === 'en') return 'Anglais';
  if (language === 'ar') return 'Arabe';
  return 'Francais';
}

function formatMemberSince(date?: string | null): string {
  if (!date) return 'Membre recente';

  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return 'Membre recente';

  return `Membre depuis ${parsed.toLocaleDateString('fr-FR', {
    month: 'long',
    year: 'numeric',
  })}`;
}

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout } = useAuthContext();
  const { colorMode, interfaceLanguage, setInterfaceLanguage, toggleColorMode } = useUiPreferences();
  const theme = getTheme(colorMode);
  const styles = StyleSheet.create({
    profileRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.lg,
    },
    avatar: {
      width: 84,
      height: 84,
      borderRadius: 999,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.colors.primarySoft,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    avatarText: {
      color: theme.colors.primaryDark,
      fontSize: 28,
      fontWeight: '900',
    },
    identityCopy: {
      flex: 1,
      gap: 6,
    },
    name: {
      color: theme.colors.text,
      fontSize: theme.typography.titleSm,
      fontWeight: '900',
    },
    interactiveMeta: {
      alignSelf: 'flex-start',
    },
    email: {
      color: theme.colors.primary,
      fontSize: theme.typography.body,
      fontWeight: '700',
    },
    memberSince: {
      color: theme.colors.textSoft,
      fontSize: theme.typography.caption,
      marginTop: 2,
    },
    memberBadge: {
      alignSelf: 'flex-start',
      backgroundColor: theme.colors.primarySoft,
      borderRadius: theme.radius.pill,
      paddingVertical: 8,
      paddingHorizontal: 12,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    memberBadgeText: {
      color: theme.colors.primaryDark,
      fontWeight: '800',
      fontSize: theme.typography.caption,
    },
    highlightGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.spacing.md,
    },
    highlightCard: {
      flex: 1,
      minWidth: 150,
      backgroundColor: theme.colors.surfaceMuted,
      borderRadius: theme.radius.lg,
      borderWidth: 1,
      borderColor: theme.colors.border,
      padding: theme.spacing.lg,
      gap: 6,
    },
    highlightLabel: {
      color: theme.colors.textMuted,
      fontSize: theme.typography.caption,
      fontWeight: '700',
      textTransform: 'uppercase',
      letterSpacing: 0.4,
    },
    highlightValue: {
      color: theme.colors.text,
      fontSize: theme.typography.body,
      fontWeight: '800',
    },
    quickActionRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.spacing.md,
    },
    quickActionButton: {
      flex: 1,
      minWidth: 180,
    },
  });

  const fullName = user?.full_name ?? 'Mon profil';
  const email = user?.email ?? 'adresse@exemple.com';
  const preferredLanguage = getLanguageLabel(interfaceLanguage);
  const memberSince = formatMemberSince(user?.created_at);

  async function handleCopyEmail() {
    try {
      await copyTextToClipboard(email);
      Alert.alert('Adresse copiee', 'Votre adresse email a ete copiee dans le presse-papiers.');
    } catch (copyError) {
      Alert.alert(
        'Copie indisponible',
        copyError instanceof Error ? copyError.message : "L'adresse email n'a pas pu etre copiee.",
      );
    }
  }

  async function handleEmailCardPress() {
    const mailUrl = `mailto:${email}`;

    try {
      const supported = await Linking.canOpenURL(mailUrl);
      if (supported) {
        await Linking.openURL(mailUrl);
        return;
      }
    } catch {
      // Fall back to copy below.
    }

    await handleCopyEmail();
  }

  async function handleOpenHelp() {
    const mailUrl = 'mailto:support@assistant-educatif.local?subject=Besoin%20d%27aide';

    try {
      const supported = await Linking.canOpenURL(mailUrl);
      if (!supported) {
        Alert.alert('Aide', "Le client email n'est pas disponible sur cet appareil.");
        return;
      }

      await Linking.openURL(mailUrl);
    } catch {
      Alert.alert('Aide', "L'ouverture de l'aide a echoue pour le moment.");
    }
  }

  function handleLanguagePress() {
    Alert.alert('Langue de l interface', 'Choisissez la langue de votre espace.', [
      {
        text: 'Francais',
        onPress: () => {
          void setInterfaceLanguage('fr');
        },
      },
      {
        text: 'Anglais',
        onPress: () => {
          void setInterfaceLanguage('en');
        },
      },
      {
        text: 'Arabe',
        onPress: () => {
          void setInterfaceLanguage('ar');
        },
      },
      { text: 'Annuler', style: 'cancel' },
    ]);
  }

  async function handleColorModePress() {
    await toggleColorMode();
  }

  return (
    <Screen>
      <AnimatedCard>
        <AppHeader
          eyebrow="Mon espace"
          title="Mon profil"
          subtitle="Retrouvez vos informations, vos raccourcis utiles et vos preferences dans un espace plus clair et mieux organise."
        />
      </AnimatedCard>

      <AnimatedCard delay={120}>
        <SectionCard
          headerRight={
            <Pressable onPress={handleLanguagePress} style={styles.memberBadge}>
              <Text style={styles.memberBadgeText}>{preferredLanguage}</Text>
            </Pressable>
          }
          subtitle="Votre identite, votre email et votre langue restent accessibles en un seul endroit."
          title="Informations personnelles"
        >
          <View style={styles.profileRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{getInitials(user?.full_name)}</Text>
            </View>
            <View style={styles.identityCopy}>
              <Text style={styles.name}>{fullName}</Text>
              <Pressable onPress={() => void handleEmailCardPress()} style={styles.interactiveMeta}>
                <Text style={styles.email}>{email}</Text>
              </Pressable>
              <Text style={styles.memberSince}>{memberSince}</Text>
            </View>
          </View>

          <View style={styles.highlightGrid}>
            <Pressable onPress={handleLanguagePress} style={styles.highlightCard}>
              <Text style={styles.highlightLabel}>Langue</Text>
              <Text style={styles.highlightValue}>{preferredLanguage}</Text>
            </Pressable>
            <Pressable onPress={() => void handleColorModePress()} style={styles.highlightCard}>
              <Text style={styles.highlightLabel}>Affichage</Text>
              <Text style={styles.highlightValue}>{colorMode === 'dark' ? 'Mode sombre' : 'Mode clair'}</Text>
            </Pressable>
          </View>
        </SectionCard>
      </AnimatedCard>

      <AnimatedCard delay={220}>
        <SectionCard
          subtitle="Des raccourcis simples pour acceder rapidement aux ecrans les plus utiles."
          title="Actions rapides"
        >
          <View style={styles.quickActionRow}>
            <AppButton
              label="Voir l'historique"
              onPress={() => router.push('/(protected)/(tabs)/history' as never)}
              style={styles.quickActionButton}
              variant="secondary"
            />
            <AppButton
              label="Importer un audio"
              onPress={() => router.push('/(protected)/(tabs)/import-audio' as never)}
              style={styles.quickActionButton}
            />
          </View>
          <View style={styles.quickActionRow}>
            <AppButton
              label="Ouvrir le QCM"
              onPress={() => router.push('/(protected)/(tabs)/qcm' as never)}
              style={styles.quickActionButton}
              variant="outline"
            />
            <AppButton
              label="Retour a l'accueil"
              onPress={() => router.push('/(protected)/(tabs)/home' as never)}
              style={styles.quickActionButton}
              variant="secondary"
            />
          </View>
        </SectionCard>
      </AnimatedCard>

      <AnimatedCard delay={320}>
        <SectionCard
          subtitle="Chaque ligne ouvre maintenant une action utile pour rendre votre espace plus pratique au quotidien."
          title="Preferences et assistance"
        >
          <ProfileOptionRow
            icon="@"
            onPress={() => void handleCopyEmail()}
            subtitle="Copier votre adresse email pour la reutiliser rapidement."
            title="Copier mon email"
          />
          <ProfileOptionRow
            icon="A"
            onPress={handleLanguagePress}
            subtitle={`Langue actuelle : ${preferredLanguage}. Touchez pour la modifier.`}
            title="Langue du compte"
          />
          <ProfileOptionRow
            icon="C"
            onPress={() => void handleColorModePress()}
            subtitle={`Affichage actuel : ${colorMode === 'dark' ? 'mode sombre' : 'mode clair'}.`}
            title="Mode d'affichage"
          />
          <ProfileOptionRow
            icon="H"
            onPress={() => router.push('/(protected)/(tabs)/history' as never)}
            subtitle="Retrouver vos dernieres sessions, vos resultats et vos modifications."
            title="Historique des sessions"
          />
          <ProfileOptionRow
            icon="+"
            onPress={() => router.push('/(protected)/(tabs)/import-audio' as never)}
            subtitle="Envoyer un nouvel enregistrement et lancer un nouveau traitement."
            title="Nouvel import audio"
          />
          <ProfileOptionRow
            icon="?"
            onPress={() => void handleOpenHelp()}
            subtitle="Ouvrir votre messagerie pour demander de l'aide plus facilement."
            title="Contacter l'aide"
          />
          <ProfileOptionRow
            danger
            icon="!"
            onPress={async () => {
              await logout();
              router.replace('/(auth)/welcome' as never);
            }}
            subtitle="Fermer votre session et revenir a l'ecran d'accueil."
            title="Deconnexion"
          />
        </SectionCard>
      </AnimatedCard>
    </Screen>
  );
}
