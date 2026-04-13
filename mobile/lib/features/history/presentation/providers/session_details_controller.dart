import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../../core/errors/app_exception.dart';
import '../../data/models/session_details_model.dart';
import '../../data/services/history_api_service.dart';

final sessionDetailsControllerProvider = StateNotifierProvider.family<SessionDetailsController, AsyncValue<SessionDetailsModel>, int>((ref, sessionId) {
  return SessionDetailsController(ref.watch(historyApiServiceProvider), sessionId);
});

class SessionDetailsController extends StateNotifier<AsyncValue<SessionDetailsModel>> {
  SessionDetailsController(this._api, this._sessionId) : super(const AsyncValue.loading()) {
    load();
  }

  final HistoryApiService _api;
  final int _sessionId;

  Future<void> load() async {
    state = const AsyncValue.loading();
    try {
      state = AsyncValue.data(await _api.getSessionDetails(_sessionId));
    } on AppException catch (error, stack) {
      state = AsyncValue.error(error, stack);
    }
  }

  Future<void> update({
    required String transcription,
    required String shortSummary,
    required String detailedSummary,
    String? translatedText,
  }) async {
    try {
      final updated = await _api.updateSession(_sessionId, {
        'transcription': transcription,
        'short_summary': shortSummary,
        'detailed_summary': detailedSummary,
        'translated_text': translatedText,
      });
      state = AsyncValue.data(updated);
    } on AppException catch (error, stack) {
      state = AsyncValue.error(error, stack);
    }
  }
}
