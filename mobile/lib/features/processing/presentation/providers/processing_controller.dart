import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../../core/errors/app_exception.dart';
import '../../data/models/processing_response_model.dart';
import '../../data/services/processing_api_service.dart';
import 'processing_state.dart';

final processingControllerProvider =
    StateNotifierProvider.autoDispose<ProcessingController, ProcessingState>((ref) {
  return ProcessingController(ref.watch(processingApiServiceProvider));
});

class ProcessingController extends StateNotifier<ProcessingState> {
  ProcessingController(this._api) : super(const ProcessingState());

  final ProcessingApiService _api;

  Future<void> runProcessing({
    required int sessionId,
    String? targetLanguage,
  }) async {
    try {
      state = state.copyWith(isLoading: true, currentStep: 'Transcribing...', clearError: true);
      state = state.copyWith(
        isLoading: true,
        currentStep: 'Generating summaries...',
      );
      if (targetLanguage != null && targetLanguage.trim().isNotEmpty) {
        state = state.copyWith(
          isLoading: true,
          currentStep: 'Translating...',
        );
      }

      final latest = await _api.runSession(
        sessionId,
        targetLanguage: targetLanguage,
      );

      state = state.copyWith(
        isLoading: false,
        currentStep: 'Completed',
        result: latest,
      );
    } on AppException catch (error) {
      state = state.copyWith(
        isLoading: false,
        currentStep: 'failed',
        errorMessage: error.message,
      );
    } catch (_) {
      state = state.copyWith(
        isLoading: false,
        currentStep: 'failed',
        errorMessage: 'Unexpected error while processing this session.',
      );
    }
  }
}
