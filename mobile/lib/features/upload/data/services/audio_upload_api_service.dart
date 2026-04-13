import 'dart:io';

import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../../core/constants/api_constants.dart';
import '../../../../core/errors/api_error_mapper.dart';
import '../../../../core/network/dio_client.dart';
import '../models/audio_upload_response_model.dart';

final audioUploadApiServiceProvider = Provider<AudioUploadApiService>((ref) {
  return AudioUploadApiService(ref.watch(dioProvider));
});

class AudioUploadApiService {
  const AudioUploadApiService(this._dio);

  final Dio _dio;

  Future<AudioUploadResponseModel> uploadAudio(File file) async {
    try {
      final formData = FormData.fromMap({
        'file': await MultipartFile.fromFile(
          file.path,
          filename: file.uri.pathSegments.isNotEmpty ? file.uri.pathSegments.last : 'audio_file',
        ),
      });

      final response = await _dio.post(ApiConstants.uploadAudio, data: formData);
      return AudioUploadResponseModel.fromJson(response.data as Map<String, dynamic>);
    } on DioException catch (error) {
      throw ApiErrorMapper.fromDioException(error);
    }
  }
}
