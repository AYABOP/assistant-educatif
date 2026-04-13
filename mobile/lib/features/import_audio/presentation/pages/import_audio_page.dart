import 'dart:io';

import 'package:file_picker/file_picker.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../../core/errors/app_exception.dart';
import '../../../../shared/widgets/app_shell.dart';
import '../../../../shared/widgets/app_text_field.dart';
import '../../../../shared/widgets/feature_card.dart';
import '../../../../shared/widgets/feedback/app_feedback.dart';
import '../../../../shared/widgets/primary_button.dart';
import '../../../processing/presentation/pages/processing_page.dart';
import '../../../upload/presentation/providers/audio_upload_controller.dart';

class ImportAudioPage extends ConsumerStatefulWidget {
  const ImportAudioPage({super.key});

  static const routePath = '/import-audio';

  @override
  ConsumerState<ImportAudioPage> createState() => _ImportAudioPageState();
}

class _ImportAudioPageState extends ConsumerState<ImportAudioPage> {
  final _languageController = TextEditingController(text: 'fr');
  File? _selectedFile;
  String? _selectedName;

  @override
  void dispose() {
    _languageController.dispose();
    super.dispose();
  }

  Future<void> _pickAudio() async {
    final result = await FilePicker.platform.pickFiles(
      type: FileType.custom,
      allowedExtensions: const ['mp3', 'wav', 'm4a', 'aac', 'ogg', 'flac'],
    );

    if (result == null || result.files.isEmpty || result.files.single.path == null) {
      return;
    }

    setState(() {
      _selectedFile = File(result.files.single.path!);
      _selectedName = result.files.single.name;
    });
  }

  Future<void> _uploadAndProcess() async {
    final file = _selectedFile;
    if (file == null) {
      AppFeedback.showError(context, 'Please choose an audio file first.');
      return;
    }

    try {
      final response = await ref.read(audioUploadControllerProvider.notifier).upload(file);
      if (!mounted) {
        return;
      }

      final targetLanguage = _languageController.text.trim();
      AppFeedback.showSuccess(context, response.detail);
      context.go(
        ProcessingPage.routePath + '?sessionId=' + response.sessionId.toString() + '&targetLanguage=' + targetLanguage,
      );
    } on AppException catch (error) {
      if (!mounted) {
        return;
      }
      AppFeedback.showError(context, error.message);
    } catch (_) {
      if (!mounted) {
        return;
      }
      AppFeedback.showError(context, 'Audio upload failed unexpectedly.');
    }
  }

  @override
  Widget build(BuildContext context) {
    final uploadState = ref.watch(audioUploadControllerProvider);

    return AppShell(
      title: 'Import audio',
      child: ListView(
        children: [
          const FeatureCard(
            title: 'Upload lecture audio',
            description: 'Select one audio file, upload it to your account, then run transcription, summaries, and translation.',
            icon: Icons.upload_file_rounded,
          ),
          const SizedBox(height: 16),
          Card(
            child: Padding(
              padding: const EdgeInsets.all(18),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    _selectedName ?? 'No file selected yet.',
                    style: Theme.of(context).textTheme.bodyLarge,
                  ),
                  const SizedBox(height: 12),
                  PrimaryButton(
                    label: 'Choose audio file',
                    icon: Icons.library_music_rounded,
                    onPressed: uploadState.isLoading ? null : _pickAudio,
                  ),
                  const SizedBox(height: 12),
                  AppTextField(
                    label: 'Target language (optional)',
                    hint: 'en / fr / ar',
                    controller: _languageController,
                  ),
                  const SizedBox(height: 16),
                  PrimaryButton(
                    label: 'Upload and process',
                    icon: Icons.play_arrow_rounded,
                    isLoading: uploadState.isLoading,
                    onPressed: uploadState.isLoading ? null : _uploadAndProcess,
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}

