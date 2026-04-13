import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../../shared/widgets/app_shell.dart';
import '../../../../shared/widgets/feature_card.dart';
import '../../../../shared/widgets/primary_button.dart';
import '../../../auth/presentation/providers/auth_controller.dart';
import '../../../history/presentation/pages/history_page.dart';
import '../../../import_audio/presentation/pages/import_audio_page.dart';

class HomePage extends ConsumerWidget {
  const HomePage({super.key});

  static const routePath = '/home';

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return AppShell(
      title: 'Home',
      actions: [
        IconButton(
          onPressed: () => context.push(HistoryPage.routePath),
          icon: const Icon(Icons.history_rounded),
        ),
        IconButton(
          onPressed: () async {
            await ref.read(authControllerProvider.notifier).logout();
            if (context.mounted) {
              context.go('/login');
            }
          },
          icon: const Icon(Icons.logout_rounded),
          tooltip: 'Logout',
        ),
      ],
      child: ListView(
        children: [
          Container(
            padding: const EdgeInsets.all(24),
            decoration: BoxDecoration(
              gradient: const LinearGradient(
                colors: [Color(0xFF0F766E), Color(0xFF164E63)],
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
              ),
              borderRadius: BorderRadius.circular(28),
            ),
            child: const Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Welcome back, student.',
                  style: TextStyle(color: Colors.white, fontSize: 16),
                ),
                SizedBox(height: 10),
                Text(
                  'Turn lecture audio into clean study material.',
                  style: TextStyle(
                    color: Colors.white,
                    fontSize: 30,
                    fontWeight: FontWeight.w800,
                    height: 1.05,
                  ),
                ),
                SizedBox(height: 10),
                Text(
                  'Import a file, generate summaries, then review, edit, share, and export.',
                  style: TextStyle(color: Color(0xFFD7F3EE), fontSize: 15, height: 1.4),
                ),
              ],
            ),
          ),
          const SizedBox(height: 20),
          PrimaryButton(
            label: 'Import audio',
            icon: Icons.audio_file_rounded,
            onPressed: () => context.push(ImportAudioPage.routePath),
          ),
          const SizedBox(height: 16),
          const FeatureCard(
            title: 'Quick access',
            description: 'Open history to continue previous sessions, refine summaries, or export results.',
            icon: Icons.bolt_rounded,
          ),
        ],
      ),
    );
  }
}
