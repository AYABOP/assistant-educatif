import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

final authStateNotifierProvider = Provider<AuthStateNotifier>((ref) {
  return AuthStateNotifier();
});

class AuthStateNotifier extends ChangeNotifier {
  void notifyAuthChanged() {
    notifyListeners();
  }
}
