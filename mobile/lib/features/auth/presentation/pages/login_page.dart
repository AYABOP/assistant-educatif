import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../../core/errors/app_exception.dart';
import '../../../../shared/widgets/app_shell.dart';
import '../../../../shared/widgets/app_text_field.dart';
import '../../../../shared/widgets/feedback/app_feedback.dart';
import '../../../../shared/widgets/primary_button.dart';
import '../../../../shared/widgets/section_header.dart';
import '../../../home/presentation/pages/home_page.dart';
import '../providers/auth_controller.dart';
import 'register_page.dart';

class LoginPage extends ConsumerStatefulWidget {
  const LoginPage({super.key});

  static const routePath = '/login';

  @override
  ConsumerState<LoginPage> createState() => _LoginPageState();
}

class _LoginPageState extends ConsumerState<LoginPage> {
  final _emailController = TextEditingController();
  final _passwordController = TextEditingController();

  @override
  void dispose() {
    _emailController.dispose();
    _passwordController.dispose();
    super.dispose();
  }

  String? _validate() {
    final email = _emailController.text.trim();
    final password = _passwordController.text.trim();
    if (email.isEmpty || password.isEmpty) return 'Email and password are required.';
    if (!email.contains('@') || !email.contains('.')) return 'Please enter a valid email address.';
    if (password.length < 8) return 'Password must contain at least 8 characters.';
    return null;
  }

  Future<void> _submit() async {
    final validation = _validate();
    if (validation != null) {
      AppFeedback.showError(context, validation);
      return;
    }

    await ref.read(authControllerProvider.notifier).login(
      email: _emailController.text.trim(),
      password: _passwordController.text.trim(),
    );
    if (!mounted) return;

    final state = ref.read(authControllerProvider);
    if (state.hasError) {
      final error = state.error;
      AppFeedback.showError(context, error is AppException ? error.message : 'Unable to sign in right now.');
      return;
    }

    AppFeedback.showSuccess(context, 'Welcome back.');
    context.go(HomePage.routePath);
  }

  @override
  Widget build(BuildContext context) {
    final authState = ref.watch(authControllerProvider);

    return AppShell(
      title: 'Welcome',
      child: ListView(
        children: [
          const SectionHeader(
            title: 'Sign in to your study assistant',
            subtitle: 'Continue with your saved lectures, summaries, and translations.',
          ),
          const SizedBox(height: 18),
          Card(
            child: Padding(
              padding: const EdgeInsets.all(18),
              child: Column(children: [
                AppTextField(label: 'Email', controller: _emailController, keyboardType: TextInputType.emailAddress),
                const SizedBox(height: 12),
                AppTextField(label: 'Password', controller: _passwordController, obscureText: true),
                const SizedBox(height: 16),
                PrimaryButton(
                  label: 'Login',
                  icon: Icons.login_rounded,
                  isLoading: authState.isLoading,
                  onPressed: authState.isLoading ? null : _submit,
                ),
              ]),
            ),
          ),
          const SizedBox(height: 12),
          TextButton(
            onPressed: authState.isLoading ? null : () => context.push(RegisterPage.routePath),
            child: const Text('No account yet? Create one'),
          ),
        ],
      ),
    );
  }
}
