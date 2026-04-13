import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'router.dart';
import '../shared/widgets/app_theme.dart';

class AssistantEducatifApp extends ConsumerWidget {
  const AssistantEducatifApp({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return MaterialApp.router(
      debugShowCheckedModeBanner: false,
      title: 'Assistant Educatif',
      theme: buildAppTheme(),
      routerConfig: ref.watch(routerProvider),
    );
  }
}
