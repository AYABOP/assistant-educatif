import 'package:flutter/material.dart';

class SessionCard extends StatelessWidget {
  const SessionCard({
    super.key,
    required this.title,
    required this.status,
    required this.dateLabel,
    this.language,
    this.onTap,
  });

  final String title;
  final String status;
  final String dateLabel;
  final String? language;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    return Card(
      child: ListTile(
        contentPadding: const EdgeInsets.symmetric(horizontal: 18, vertical: 10),
        onTap: onTap,
        leading: Container(
          width: 44,
          height: 44,
          decoration: BoxDecoration(
            color: const Color(0xFFE9EEFF),
            borderRadius: BorderRadius.circular(14),
          ),
          child: const Icon(Icons.library_music_rounded, color: Color(0xFF284B8F)),
        ),
        title: Text(title, style: Theme.of(context).textTheme.titleMedium),
        subtitle: Padding(
          padding: const EdgeInsets.only(top: 6),
          child: Text('$status • $dateLabel', style: Theme.of(context).textTheme.bodyMedium),
        ),
        trailing: language == null
            ? null
            : Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 7),
                decoration: BoxDecoration(
                  color: const Color(0xFFE6F4F1),
                  borderRadius: BorderRadius.circular(999),
                ),
                child: Text(
                  language!,
                  style: const TextStyle(
                    color: Color(0xFF0B6E6E),
                    fontWeight: FontWeight.w700,
                  ),
                ),
              ),
      ),
    );
  }
}
