import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../../core/errors/app_exception.dart';
import '../../data/models/session_history_item_model.dart';
import '../../data/services/history_api_service.dart';

final historyControllerProvider = StateNotifierProvider<HistoryController, AsyncValue<List<SessionHistoryItemModel>>>((ref) {
  return HistoryController(ref.watch(historyApiServiceProvider));
});

class HistoryController extends StateNotifier<AsyncValue<List<SessionHistoryItemModel>>> {
  HistoryController(this._api) : super(const AsyncValue.loading()) {
    load();
  }

  final HistoryApiService _api;

  Future<void> load() async {
    state = const AsyncValue.loading();
    try {
      state = AsyncValue.data(await _api.getHistory());
    } on AppException catch (error, stack) {
      state = AsyncValue.error(error, stack);
    }
  }

  Future<void> delete(int sessionId) async {
    try {
      await _api.deleteSession(sessionId);
      await load();
    } on AppException catch (error, stack) {
      state = AsyncValue.error(error, stack);
    }
  }
}
