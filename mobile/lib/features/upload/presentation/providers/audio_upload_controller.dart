import 'dart:io';

import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../../core/errors/app_exception.dart';
import '../../data/models/audio_upload_response_model.dart';
import '../../data/services/audio_upload_api_service.dart';

final audioUploadControllerProvider = StateNotifierProvider<AudioUploadController, AsyncValue<AudioUploadResponseModel?>>((ref) {
  return AudioUploadController(ref.watch(audioUploadApiServiceProvider));
});

class AudioUploadController extends StateNotifier<AsyncValue<AudioUploadResponseModel?>> {
  AudioUploadController(this._api) : super(const AsyncValue.data(null));

  final AudioUploadApiService _api;

  Future<AudioUploadResponseModel> upload(File file) async {
    state = const AsyncValue.loading();
    try {
      final response = await _api.uploadAudio(file);
      state = AsyncValue.data(response);
      return response;
    } on AppException catch (error, stack) {
      state = AsyncValue.error(error, stack);
      rethrow;
    }
  }

  void reset() {
    state = const AsyncValue.data(null);
  }
}
