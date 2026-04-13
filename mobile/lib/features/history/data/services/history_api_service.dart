import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../../core/constants/api_constants.dart';
import '../../../../core/errors/api_error_mapper.dart';
import '../../../../core/network/dio_client.dart';
import '../models/session_details_model.dart';
import '../models/session_history_item_model.dart';

final historyApiServiceProvider = Provider<HistoryApiService>((ref) {
  return HistoryApiService(ref.watch(dioProvider));
});

class HistoryApiService {
  const HistoryApiService(this._dio);

  final Dio _dio;

  Future<List<SessionHistoryItemModel>> getHistory() async {
    try {
      final response = await _dio.get(ApiConstants.sessions);
      final items = (response.data as Map<String, dynamic>)['data'] as List<dynamic>;
      return items
          .map((item) => SessionHistoryItemModel.fromJson(item as Map<String, dynamic>))
          .toList();
    } on DioException catch (error) {
      throw ApiErrorMapper.fromDioException(error);
    }
  }

  Future<SessionDetailsModel> getSessionDetails(int sessionId) async {
    try {
      final response = await _dio.get('${ApiConstants.sessions}/$sessionId');
      return SessionDetailsModel.fromJson(response.data as Map<String, dynamic>);
    } on DioException catch (error) {
      throw ApiErrorMapper.fromDioException(error);
    }
  }

  Future<SessionDetailsModel> updateSession(int sessionId, Map<String, dynamic> payload) async {
    try {
      final response = await _dio.put('${ApiConstants.sessions}/$sessionId', data: payload);
      return SessionDetailsModel.fromJson(response.data as Map<String, dynamic>);
    } on DioException catch (error) {
      throw ApiErrorMapper.fromDioException(error);
    }
  }

  Future<void> deleteSession(int sessionId) async {
    try {
      await _dio.delete('${ApiConstants.sessions}/$sessionId');
    } on DioException catch (error) {
      throw ApiErrorMapper.fromDioException(error);
    }
  }
}
