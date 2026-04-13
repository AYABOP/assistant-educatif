import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../../core/constants/api_constants.dart';
import '../../../../core/errors/api_error_mapper.dart';
import '../../../../core/network/dio_client.dart';
import '../models/auth_response_model.dart';
import '../models/user_model.dart';

final authApiServiceProvider = Provider<AuthApiService>((ref) {
  return AuthApiService(ref.watch(dioProvider));
});

class AuthApiService {
  const AuthApiService(this._dio);

  final Dio _dio;

  Future<AuthResponseModel> login({required String email, required String password}) async {
    return _post(ApiConstants.login, {'email': email, 'password': password});
  }

  Future<AuthResponseModel> register({
    required String fullName,
    required String email,
    required String password,
    String? preferredLanguage,
  }) async {
    return _post(ApiConstants.register, {
      'full_name': fullName,
      'email': email,
      'password': password,
      'preferred_language': preferredLanguage,
    });
  }

  Future<UserModel> me() async {
    try {
      final response = await _dio.get(ApiConstants.currentUser);
      return UserModel.fromJson(response.data as Map<String, dynamic>);
    } on DioException catch (error) {
      throw ApiErrorMapper.fromDioException(error);
    }
  }

  Future<AuthResponseModel> _post(String path, Map<String, dynamic> data) async {
    try {
      final response = await _dio.post(path, data: data);
      return AuthResponseModel.fromJson(response.data as Map<String, dynamic>);
    } on DioException catch (error) {
      throw ApiErrorMapper.fromDioException(error);
    }
  }
}
