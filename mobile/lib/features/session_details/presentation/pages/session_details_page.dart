import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:share_plus/share_plus.dart';

import '../../../../core/errors/app_exception.dart';
import '../../../../shared/widgets/app_shell.dart';
import '../../../../shared/widgets/feedback/app_feedback.dart';
import '../../../../shared/widgets/primary_button.dart';
import '../../../../shared/widgets/state_panel.dart';
import '../../../history/data/models/session_details_model.dart';
import '../../../history/data/services/history_api_service.dart';
import '../../../history/presentation/providers/history_controller.dart';
import '../../../history/presentation/providers/session_details_controller.dart';
import '../../data/services/local_export_service.dart';

class SessionDetailsPage extends ConsumerStatefulWidget {
  const SessionDetailsPage({super.key, required this.sessionId});

  static const routePath = '/session-details';
  final int sessionId;

  @override
  ConsumerState<SessionDetailsPage> createState() => _SessionDetailsPageState();
}

class _SessionDetailsPageState extends ConsumerState<SessionDetailsPage> {
  final _transcriptionController = TextEditingController();
  final _shortSummaryController = TextEditingController();
  final _detailedSummaryController = TextEditingController();
  final _translatedTextController = TextEditingController();
  final _exportService = LocalExportService();

  bool _isSaving = false;
  bool _isDeleting = false;
  bool _isExporting = false;
  bool _initialized = false;

  @override
  void dispose() {
    _transcriptionController.dispose();
    _shortSummaryController.dispose();
    _detailedSummaryController.dispose();
    _translatedTextController.dispose();
    super.dispose();
  }

  void _syncControllers(SessionDetailsModel details) {
    if (_initialized) return;
    _transcriptionController.text = details.transcription ?? '';
    _shortSummaryController.text = details.shortSummary ?? '';
    _detailedSummaryController.text = details.detailedSummary ?? '';
    _translatedTextController.text = details.translatedText ?? '';
    _initialized = true;
  }

  SessionDetailsModel _detailsWithEdits(SessionDetailsModel details) {
    return SessionDetailsModel(
      sessionId: details.sessionId,
      fileName: details.fileName,
      status: details.status,
      updatedAt: details.updatedAt,
      targetLanguage: details.targetLanguage,
      transcription: _transcriptionController.text.trim(),
      shortSummary: _shortSummaryController.text.trim(),
      detailedSummary: _detailedSummaryController.text.trim(),
      translatedText: _translatedTextController.text.trim().isEmpty ? null : _translatedTextController.text.trim(),
    );
  }

  Future<void> _save() async {
    setState(() => _isSaving = true);
    try {
      await ref.read(sessionDetailsControllerProvider(widget.sessionId).notifier).update(
        transcription: _transcriptionController.text.trim(),
        shortSummary: _shortSummaryController.text.trim(),
        detailedSummary: _detailedSummaryController.text.trim(),
        translatedText: _translatedTextController.text.trim().isEmpty ? null : _translatedTextController.text.trim(),
      );
      await ref.read(historyControllerProvider.notifier).load();
      if (mounted) AppFeedback.showSuccess(context, 'Session updated successfully.');
    } on AppException catch (error) {
      if (mounted) AppFeedback.showError(context, error.message);
    } finally {
      if (mounted) setState(() => _isSaving = false);
    }
  }

  Future<void> _delete() async {
    final ok = await AppFeedback.confirmDelete(context);
    if (!ok) return;
    setState(() => _isDeleting = true);
    try {
      await ref.read(historyApiServiceProvider).deleteSession(widget.sessionId);
      await ref.read(historyControllerProvider.notifier).load();
      if (!mounted) return;
      AppFeedback.showSuccess(context, 'Session deleted successfully.');
      Navigator.of(context).pop();
    } on AppException catch (error) {
      if (mounted) AppFeedback.showError(context, error.message);
    } finally {
      if (mounted) setState(() => _isDeleting = false);
    }
  }

  Future<void> _share(SessionDetailsModel details) async {
    final text = 'Session #' + details.sessionId.toString() + '\n'
        + 'File: ' + details.fileName + '\n\n'
        + 'Transcription:\n' + _transcriptionController.text.trim() + '\n\n'
        + 'Short summary:\n' + _shortSummaryController.text.trim() + '\n\n'
        + 'Detailed summary:\n' + _detailedSummaryController.text.trim() + '\n\n'
        + 'Translated text:\n' + _translatedTextController.text.trim();
    await Share.share(text);
  }

  Future<void> _exportTxt(SessionDetailsModel details) async {
    setState(() => _isExporting = true);
    try {
      final file = await _exportService.exportTxt(_detailsWithEdits(details));
      await Share.shareXFiles([XFile(file.path)], text: 'Session exported as TXT.');
      if (mounted) AppFeedback.showSuccess(context, 'TXT export generated successfully.');
    } catch (_) {
      if (mounted) AppFeedback.showError(context, 'Unable to export TXT right now.');
    } finally {
      if (mounted) setState(() => _isExporting = false);
    }
  }

  Future<void> _exportPdf(SessionDetailsModel details) async {
    setState(() => _isExporting = true);
    try {
      final file = await _exportService.exportPdf(_detailsWithEdits(details));
      await Share.shareXFiles([XFile(file.path)], text: 'Session exported as PDF.');
      if (mounted) AppFeedback.showSuccess(context, 'PDF export generated successfully.');
    } catch (_) {
      if (mounted) AppFeedback.showError(context, 'Unable to export PDF right now.');
    } finally {
      if (mounted) setState(() => _isExporting = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final state = ref.watch(sessionDetailsControllerProvider(widget.sessionId));

    return AppShell(
      title: 'Session #' + widget.sessionId.toString(),
      child: state.when(
        loading: () => const Center(child: StatePanel.loading(title: 'Loading session', message: 'Fetching your saved content.')),
        error: (error, _) => Center(
          child: StatePanel.error(
            title: 'Session unavailable',
            message: error is AppException ? error.message : 'Unable to load this session.',
          ),
        ),
        data: (details) {
          _syncControllers(details);
          return ListView(
            children: [
              _infoCard(details),
              const SizedBox(height: 12),
              _editorCard('Transcription', _transcriptionController, 6),
              const SizedBox(height: 12),
              _editorCard('Short summary', _shortSummaryController, 5),
              const SizedBox(height: 12),
              _editorCard('Detailed summary', _detailedSummaryController, 7),
              const SizedBox(height: 12),
              _editorCard('Translated text', _translatedTextController, 6),
              const SizedBox(height: 16),
              PrimaryButton(label: 'Save edits', icon: Icons.save_rounded, isLoading: _isSaving, onPressed: _isSaving || _isDeleting || _isExporting ? null : _save),
              const SizedBox(height: 10),
              PrimaryButton(label: 'Share content', icon: Icons.share_rounded, onPressed: _isSaving || _isDeleting || _isExporting ? null : () => _share(details)),
              const SizedBox(height: 10),
              Row(children: [
                Expanded(child: PrimaryButton(label: 'Export TXT', icon: Icons.description_outlined, isLoading: _isExporting, onPressed: _isSaving || _isDeleting || _isExporting ? null : () => _exportTxt(details))),
                const SizedBox(width: 10),
                Expanded(child: PrimaryButton(label: 'Export PDF', icon: Icons.picture_as_pdf_outlined, isLoading: _isExporting, onPressed: _isSaving || _isDeleting || _isExporting ? null : () => _exportPdf(details))),
              ]),
              const SizedBox(height: 10),
              PrimaryButton(label: 'Delete session', icon: Icons.delete_outline_rounded, isLoading: _isDeleting, onPressed: _isSaving || _isDeleting || _isExporting ? null : _delete),
            ],
          );
        },
      ),
    );
  }

  Widget _infoCard(SessionDetailsModel details) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text(details.fileName, style: Theme.of(context).textTheme.titleLarge),
          const SizedBox(height: 8),
          Text('Status: ' + details.status),
          Text('Updated: ' + (details.updatedAt.isEmpty ? '-' : details.updatedAt)),
          Text('Language: ' + (details.targetLanguage ?? '-')),
        ]),
      ),
    );
  }

  Widget _editorCard(String label, TextEditingController controller, int lines) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text(label, style: Theme.of(context).textTheme.titleMedium),
          const SizedBox(height: 10),
          TextField(controller: controller, maxLines: lines, decoration: const InputDecoration(labelText: 'Content')),
        ]),
      ),
    );
  }
}
