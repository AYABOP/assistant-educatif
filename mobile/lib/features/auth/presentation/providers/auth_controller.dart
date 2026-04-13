import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../../core/auth/auth_state_notifier.dart';
import '../../../../core/errors/app_exception.dart';
import '../../../../core/storage/token_storage_service.dart';
import '../../data/models/user_model.dart';
import '../../data/services/auth_api_service.dart';

final authControllerProvider = StateNotifierProvider<AuthController, AsyncValue<UserModel?>>((ref) {
  return AuthController(
    ref.watch(authApiServiceProvider),
    ref.watch(tokenStorageProvider),
    ref.watch(authStateNotifierProvider),
  );
});

class AuthController extends StateNotifier<AsyncValue<UserModel?>> {
  AuthController(this._api, this._storage, this._authState) : super(const AsyncValue.loading()) {
    bootstrap();
  }

  final AuthApiService _api;
  final TokenStorageService _storage;
  final AuthStateNotifier _authState;

  Future<void> bootstrap() async {
    final token = await _storage.readToken();
    if (token == null || token.isEmpty) {
      state = const AsyncValue.data(null);
      return;
    }

    try {
      final user = await _api.me();
      state = AsyncValue.data(user);
    } on AppException {
      await _storage.clearToken();
      state = const AsyncValue.data(null);
      _authState.notifyAuthChanged();
    }
  }

  Future<void> login({required String email, required String password}) async {
    state = const AsyncValue.loading();
    try {
      final response = await _api.login(email: email, password: password);
      await _storage.saveToken(response.accessToken);
      state = AsyncValue.data(response.user);
      _authState.notifyAuthChanged();
    } on AppException catch (error, stack) {
      state = AsyncValue.error(error, stack);
    }
  }

  Future<void> register({
    required String fullName,
    required String email,
    required String password,
    String? preferredLanguage,
  }) async {
    state = const AsyncValue.loading();
    try {
      final response = await _api.register(
        fullName: fullName,
        email: email,
        password: password,
        preferredLanguage: preferredLanguage,
      );
      await _storage.saveToken(response.accessToken);
      state = AsyncValue.data(response.user);
      _authState.notifyAuthChanged();
    } on AppException catch (error, stack) {
      state = AsyncValue.error(error, stack);
    }
  }

  Future<void> logout() async {
    await _storage.clearToken();
    state = const AsyncValue.data(null);
    _authState.notifyAuthChanged();
  }
}
