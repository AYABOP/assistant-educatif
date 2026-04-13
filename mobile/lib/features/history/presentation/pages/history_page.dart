import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:assistant_educatif_mobile/core/errors/app_exception.dart';
import 'package:assistant_educatif_mobile/features/history/presentation/providers/history_controller.dart';
import 'package:assistant_educatif_mobile/features/session_details/presentation/pages/session_details_page.dart';
import 'package:assistant_educatif_mobile/shared/widgets/app_shell.dart';
import 'package:assistant_educatif_mobile/shared/widgets/feature_card.dart';
import 'package:assistant_educatif_mobile/shared/widgets/state_panel.dart';


class HistoryPage extends ConsumerWidget {
  const HistoryPage({super.key});

  static const routePath = '/history';

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final state = ref.watch(historyControllerProvider);

    return AppShell(
      title: 'History',
      child: state.when(
        data: (items) => ListView(
          children: [
            const FeatureCard(
              title: 'Processed sessions',
              description: 'Review previous lecture results, reopen them quickly, and continue editing or exporting.',
              icon: Icons.history_edu_rounded,
            ),
            const SizedBox(height: 18),
            if (items.isEmpty)
              const StatePanel.empty(
                title: 'No session history yet',
                message: 'Processed audio sessions will appear here once you start using the app.',
              )
            else
              ...items.map(
                (item) => Padding(
                  padding: const EdgeInsets.only(bottom: 12),
                  child: _HistorySessionCard(
                    title: item.fileName,
                    status: item.status,
                    language: item.targetLanguage?.toUpperCase(),
                    dateLabel: item.updatedAt.isEmpty ? 'Recently' : item.updatedAt,
                    onTap: () => context.push('${SessionDetailsPage.routePath}?sessionId=${item.sessionId}'),
                  ),
                ),
              ),
          ],
        ),
        loading: () => const Center(child: StatePanel.loading(title: 'Loading history', message: 'Fetching your processed sessions.')),
        error: (error, _) => Center(
          child: StatePanel.error(
            title: 'History unavailable',
            message: error is AppException ? error.message : 'Unable to load history.',
          ),
        ),
      ),
    );
  }
}

class _HistorySessionCard extends StatelessWidget {
  const _HistorySessionCard({
    required this.title,
    required this.status,
    required this.dateLabel,
    this.language,
    this.onTap,
  });

  final String title;
  final String status;
  final String dateLabel;
  final String? language;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    return Card(
      child: ListTile(
        contentPadding: const EdgeInsets.symmetric(horizontal: 18, vertical: 10),
        onTap: onTap,
        leading: Container(
          width: 44,
          height: 44,
          decoration: BoxDecoration(
            color: const Color(0xFFE9EEFF),
            borderRadius: BorderRadius.circular(14),
          ),
          child: const Icon(Icons.library_music_rounded, color: Color(0xFF284B8F)),
        ),
        title: Text(title, style: Theme.of(context).textTheme.titleMedium),
        subtitle: Padding(
          padding: const EdgeInsets.only(top: 6),
          child: Text('$status • $dateLabel', style: Theme.of(context).textTheme.bodyMedium),
        ),
        trailing: language == null
            ? null
            : Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 7),
                decoration: BoxDecoration(
                  color: const Color(0xFFE6F4F1),
                  borderRadius: BorderRadius.circular(999),
                ),
                child: Text(
                  language!,
                  style: const TextStyle(
                    color: Color(0xFF0B6E6E),
                    fontWeight: FontWeight.w700,
                  ),
                ),
              ),
      ),
    );
  }
}
