import 'package:dio/dio.dart';

import 'app_exception.dart';

class ApiErrorMapper {
  static AppException fromDioException(DioException error) {
    final statusCode = error.response?.statusCode;
    final message = _extractMessage(error.response?.data);

    if (error.type == DioExceptionType.connectionTimeout ||
        error.type == DioExceptionType.sendTimeout ||
        error.type == DioExceptionType.receiveTimeout) {
      return const AppException('Request timed out. Please try again.');
    }

    if (error.type == DioExceptionType.connectionError) {
      return const AppException('Network unavailable. Check your internet connection.');
    }

    if (statusCode == 400) {
      return AppException(message ?? 'Invalid request. Please review your input.', statusCode: statusCode);
    }
    if (statusCode == 401) {
      return AppException(message ?? 'Your session has expired. Please sign in again.', statusCode: statusCode);
    }
    if (statusCode == 403) {
      return AppException(message ?? 'You are not allowed to perform this action.', statusCode: statusCode);
    }
    if (statusCode == 404) {
      return AppException(message ?? 'Requested resource was not found.', statusCode: statusCode);
    }
    if (statusCode != null && statusCode >= 500) {
      return AppException(message ?? 'Server error. Please try again shortly.', statusCode: statusCode);
    }

    return AppException(message ?? 'Request failed. Please try again.', statusCode: statusCode);
  }

  static String? _extractMessage(dynamic payload) {
    if (payload is Map<String, dynamic>) {
      final detail = payload['detail'];
      if (detail is String && detail.trim().isNotEmpty) return detail;
      final message = payload['message'];
      if (message is String && message.trim().isNotEmpty) return message;
      if (detail is List) return detail.map((item) => item.toString()).join('; ');
    }
    return null;
  }
}
