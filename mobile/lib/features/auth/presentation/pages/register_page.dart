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

class RegisterPage extends ConsumerStatefulWidget {
  const RegisterPage({super.key});

  static const routePath = '/register';

  @override
  ConsumerState<RegisterPage> createState() => _RegisterPageState();
}

class _RegisterPageState extends ConsumerState<RegisterPage> {
  final _nameController = TextEditingController();
  final _emailController = TextEditingController();
  final _passwordController = TextEditingController();
  final _languageController = TextEditingController(text: 'fr');

  @override
  void dispose() {
    _nameController.dispose();
    _emailController.dispose();
    _passwordController.dispose();
    _languageController.dispose();
    super.dispose();
  }

  String? _validate(String name, String email, String password, String language) {
    if (name.isEmpty || email.isEmpty || password.isEmpty) return 'Name, email, and password are required.';
    if (name.length < 2) return 'Full name must have at least 2 characters.';
    if (!email.contains('@') || !email.contains('.')) return 'Please enter a valid email address.';
    if (password.length < 8) return 'Password must contain at least 8 characters.';
    if (language.isNotEmpty && !const {'en', 'fr', 'ar'}.contains(language.toLowerCase())) {
      return 'Preferred language must be one of: en, fr, ar.';
    }
    return null;
  }

  Future<void> _submit() async {
    final name = _nameController.text.trim();
    final email = _emailController.text.trim();
    final password = _passwordController.text.trim();
    final language = _languageController.text.trim().toLowerCase();

    final validation = _validate(name, email, password, language);
    if (validation != null) {
      AppFeedback.showError(context, validation);
      return;
    }

    await ref.read(authControllerProvider.notifier).register(
      fullName: name,
      email: email,
      password: password,
      preferredLanguage: language.isEmpty ? null : language,
    );
    if (!mounted) return;

    final state = ref.read(authControllerProvider);
    if (state.hasError) {
      final error = state.error;
      AppFeedback.showError(context, error is AppException ? error.message : 'Unable to create this account right now.');
      return;
    }
    AppFeedback.showSuccess(context, 'Account created successfully.');
    context.go(HomePage.routePath);
  }

  @override
  Widget build(BuildContext context) {
    final authState = ref.watch(authControllerProvider);

    return AppShell(
      title: 'Create account',
      child: ListView(
        children: [
          const SectionHeader(
            title: 'Join your educational workspace',
            subtitle: 'Create your account to process and organize lecture audio content.',
          ),
          const SizedBox(height: 18),
          Card(
            child: Padding(
              padding: const EdgeInsets.all(18),
              child: Column(children: [
                AppTextField(label: 'Full name', controller: _nameController),
                const SizedBox(height: 12),
                AppTextField(label: 'Email', controller: _emailController, keyboardType: TextInputType.emailAddress),
                const SizedBox(height: 12),
                AppTextField(label: 'Password', controller: _passwordController, obscureText: true),
                const SizedBox(height: 12),
                AppTextField(label: 'Preferred language', hint: 'en / fr / ar', controller: _languageController),
                const SizedBox(height: 16),
                PrimaryButton(
                  label: 'Create account',
                  icon: Icons.person_add_alt_1_rounded,
                  isLoading: authState.isLoading,
                  onPressed: authState.isLoading ? null : _submit,
                ),
              ]),
            ),
          ),
        ],
      ),
    );
  }
}
