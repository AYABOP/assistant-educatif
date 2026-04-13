import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../../core/constants/api_constants.dart';
import '../../../../core/errors/api_error_mapper.dart';
import '../../../../core/network/dio_client.dart';
import '../models/processing_response_model.dart';

final processingApiServiceProvider = Provider<ProcessingApiService>((ref) {
  return ProcessingApiService(ref.watch(dioProvider));
});

class ProcessingApiService {
  const ProcessingApiService(this._dio);

  final Dio _dio;

  Future<ProcessingResponseModel> runSession(int sessionId, {String? targetLanguage}) async {
    return _post(
      '${ApiConstants.processing}/$sessionId/run',
      data: targetLanguage == null || targetLanguage.trim().isEmpty
          ? <String, dynamic>{}
          : {'target_language': targetLanguage},
    );
  }

  Future<ProcessingResponseModel> transcribeSession(int sessionId) async {
    return _post('${ApiConstants.processing}/$sessionId/transcribe');
  }

  Future<ProcessingResponseModel> summarizeSession(int sessionId) async {
    return _post('${ApiConstants.processing}/$sessionId/summarize');
  }

  Future<ProcessingResponseModel> translateSession(int sessionId, String targetLanguage) async {
    return _post(
      '${ApiConstants.processing}/$sessionId/translate',
      data: {'target_language': targetLanguage},
    );
  }

  Future<ProcessingResponseModel> _post(String path, {Map<String, dynamic>? data}) async {
    try {
      final response = await _dio.post(path, data: data);
      return ProcessingResponseModel.fromJson(response.data as Map<String, dynamic>);
    } on DioException catch (error) {
      throw ApiErrorMapper.fromDioException(error);
    }
  }
}
