import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../../shared/widgets/app_shell.dart';
import '../../../../shared/widgets/feature_card.dart';
import '../../../../shared/widgets/state_panel.dart';
import '../../../history/presentation/pages/history_page.dart';
import '../../../processing/presentation/providers/processing_controller.dart';

class ResultPage extends ConsumerWidget {
  const ResultPage({super.key});

  static const routePath = '/result';

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final data = ref.watch(processingControllerProvider).result?.data;
    return AppShell(
      title: 'Result',
      actions: [IconButton(onPressed: () => context.push(HistoryPage.routePath), icon: const Icon(Icons.history_rounded))],
      child: data == null
          ? const Center(child: StatePanel.empty(title: 'No result available', message: 'Run a processing session first.'))
          : ListView(
              children: [
                FeatureCard(title: 'Session status', description: 'Current workflow status: ${data.status}', icon: Icons.check_circle_outline_rounded),
                const SizedBox(height: 18),
                _Block(title: 'Transcription', content: data.transcription),
                const SizedBox(height: 12),
                _Block(title: 'Short summary', content: data.shortSummary),
                const SizedBox(height: 12),
                _Block(title: 'Detailed summary', content: data.detailedSummary),
                const SizedBox(height: 12),
                _Block(title: 'Translated text', content: data.translatedText),
              ],
            ),
    );
  }
}

class _Block extends StatelessWidget {
  const _Block({required this.title, required this.content});

  final String title;
  final String? content;

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(18),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(title, style: Theme.of(context).textTheme.titleMedium),
            const SizedBox(height: 10),
            SelectableText(content?.isNotEmpty == true ? content! : 'No content yet.', style: Theme.of(context).textTheme.bodyLarge),
          ],
        ),
      ),
    );
  }
}
