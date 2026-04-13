import 'package:flutter/material.dart';

class StatePanel extends StatelessWidget {
  const StatePanel.loading({
    super.key,
    required this.title,
    this.message,
  })  : icon = null,
        tone = _StateTone.neutral;

  const StatePanel.empty({
    super.key,
    required this.title,
    this.message,
    this.icon = Icons.inbox_rounded,
  }) : tone = _StateTone.neutral;

  const StatePanel.error({
    super.key,
    required this.title,
    this.message,
    this.icon = Icons.error_outline_rounded,
  }) : tone = _StateTone.error;

  final String title;
  final String? message;
  final IconData? icon;
  final _StateTone tone;

  @override
  Widget build(BuildContext context) {
    final colors = switch (tone) {
      _StateTone.neutral => (const Color(0xFFF8FAFC), const Color(0xFFCBD5E1), const Color(0xFF334155)),
      _StateTone.error => (const Color(0xFFFEF2F2), const Color(0xFFFECACA), const Color(0xFF991B1B)),
    };

    return Card(
      color: colors.$1,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(24),
        side: BorderSide(color: colors.$2),
      ),
      child: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            if (icon == null)
              const SizedBox(width: 36, height: 36, child: CircularProgressIndicator(strokeWidth: 3))
            else
              Icon(icon, size: 36, color: colors.$3),
            const SizedBox(height: 16),
            Text(title, style: Theme.of(context).textTheme.titleLarge, textAlign: TextAlign.center),
            if (message != null) ...[
              const SizedBox(height: 8),
              Text(message!, style: Theme.of(context).textTheme.bodyMedium, textAlign: TextAlign.center),
            ],
          ],
        ),
      ),
    );
  }
}

enum _StateTone { neutral, error }
