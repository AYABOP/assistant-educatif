import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../core/auth/auth_state_notifier.dart';
import '../core/storage/token_storage_service.dart';
import '../features/auth/presentation/pages/login_page.dart';
import '../features/auth/presentation/pages/register_page.dart';
import '../features/history/presentation/pages/history_page.dart';
import '../features/home/presentation/pages/home_page.dart';
import '../features/import_audio/presentation/pages/import_audio_page.dart';
import '../features/processing/presentation/pages/processing_page.dart';
import '../features/result/presentation/pages/result_page.dart';
import '../features/session_details/presentation/pages/session_details_page.dart';

final routerProvider = Provider<GoRouter>((ref) {
  final authState = ref.watch(authStateNotifierProvider);
  final storage = ref.watch(tokenStorageProvider);

  return GoRouter(
    initialLocation: LoginPage.routePath,
    refreshListenable: authState,
    redirect: (context, state) async {
      final token = await storage.readToken();
      final isAuthenticated = token != null && token.isNotEmpty;
      final location = state.uri.path;

      final isAuthRoute = location == LoginPage.routePath || location == RegisterPage.routePath;
      if (!isAuthenticated && !isAuthRoute) return LoginPage.routePath;
      if (isAuthenticated && isAuthRoute) return HomePage.routePath;

      if (location == ProcessingPage.routePath) {
        final sessionId = int.tryParse(state.uri.queryParameters['sessionId'] ?? '');
        if (sessionId == null || sessionId <= 0) return HomePage.routePath;
      }

      if (location == SessionDetailsPage.routePath) {
        final sessionId = int.tryParse(state.uri.queryParameters['sessionId'] ?? '');
        if (sessionId == null || sessionId <= 0) return HistoryPage.routePath;
      }

      return null;
    },
    routes: [
      GoRoute(path: LoginPage.routePath, builder: (context, state) => const LoginPage()),
      GoRoute(path: RegisterPage.routePath, builder: (context, state) => const RegisterPage()),
      GoRoute(path: HomePage.routePath, builder: (context, state) => const HomePage()),
      GoRoute(path: ImportAudioPage.routePath, builder: (context, state) => const ImportAudioPage()),
      GoRoute(
        path: ProcessingPage.routePath,
        builder: (context, state) {
          final sessionId = int.tryParse(state.uri.queryParameters['sessionId'] ?? '') ?? 0;
          final targetLanguage = state.uri.queryParameters['targetLanguage'];
          return ProcessingPage(sessionId: sessionId, targetLanguage: targetLanguage);
        },
      ),
      GoRoute(path: ResultPage.routePath, builder: (context, state) => const ResultPage()),
      GoRoute(path: HistoryPage.routePath, builder: (context, state) => const HistoryPage()),
      GoRoute(
        path: SessionDetailsPage.routePath,
        builder: (context, state) {
          final sessionId = int.tryParse(state.uri.queryParameters['sessionId'] ?? '') ?? 0;
          return SessionDetailsPage(sessionId: sessionId);
        },
      ),
    ],
  );
});
