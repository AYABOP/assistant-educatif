import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../../shared/widgets/app_shell.dart';
import '../../../../shared/widgets/feature_card.dart';
import '../../../../shared/widgets/state_panel.dart';
import '../../../result/presentation/pages/result_page.dart';
import '../providers/processing_controller.dart';

class ProcessingPage extends ConsumerStatefulWidget {
  const ProcessingPage({
    super.key,
    required this.sessionId,
    this.targetLanguage,
  });

  static const routePath = '/processing';

  final int sessionId;
  final String? targetLanguage;

  @override
  ConsumerState<ProcessingPage> createState() => _ProcessingPageState();
}

class _ProcessingPageState extends ConsumerState<ProcessingPage> {
  @override
  void initState() {
    super.initState();
    Future.microtask(() async {
      await ref.read(processingControllerProvider.notifier).runProcessing(
            sessionId: widget.sessionId,
            targetLanguage: widget.targetLanguage,
          );
      if (!mounted) {
        return;
      }
      final state = ref.read(processingControllerProvider);
      if (state.result != null && state.errorMessage == null) {
        context.go(ResultPage.routePath);
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    final state = ref.watch(processingControllerProvider);
    final steps = [
      ('Upload', true),
      ('Transcription', state.currentStep != 'idle'),
      ('Summarization', state.currentStep == 'Generating summaries...' || state.currentStep == 'Translating...' || state.currentStep == 'Completed'),
      ('Translation', widget.targetLanguage?.isNotEmpty == true && (state.currentStep == 'Translating...' || state.currentStep == 'Completed')),
    ];

    return AppShell(
      title: 'Processing',
      child: ListView(
        children: [
          FeatureCard(
            title: 'Session #${widget.sessionId}',
            description: widget.targetLanguage?.isNotEmpty == true
                ? 'We are preparing the transcription, summaries, and ${widget.targetLanguage} translation.'
                : 'We are preparing the transcription and summaries for this audio session.',
            icon: Icons.multitrack_audio_rounded,
          ),
          const SizedBox(height: 20),
          Card(
            child: Padding(
              padding: const EdgeInsets.all(18),
              child: Column(
                children: [
                  for (final step in steps) ...[
                    Row(
                      children: [
                        Icon(step.$2 ? Icons.check_circle_rounded : Icons.radio_button_unchecked_rounded,
                            color: step.$2 ? const Color(0xFF0B6E6E) : const Color(0xFF94A3B8)),
                        const SizedBox(width: 12),
                        Expanded(child: Text(step.$1, style: Theme.of(context).textTheme.bodyLarge)),
                      ],
                    ),
                    if (step != steps.last) const SizedBox(height: 12),
                  ]
                ],
              ),
            ),
          ),
          const SizedBox(height: 20),
          if (state.errorMessage != null)
            StatePanel.error(
              title: 'Processing failed',
              message: state.errorMessage,
            )
          else
            StatePanel.loading(
              title: state.currentStep,
              message: 'Please keep this screen open while we complete each step.',
            ),
        ],
      ),
    );
  }
}
