class AuthSessionModel {
  const AuthSessionModel({
    required this.id,
    required this.sessionUuid,
    required this.isActive,
    required this.createdAt,
    required this.lastUsedAt,
  });

  final int id;
  final String sessionUuid;
  final bool isActive;
  final String createdAt;
  final String lastUsedAt;

  factory AuthSessionModel.fromJson(Map<String, dynamic> json) {
    return AuthSessionModel(
      id: json['id'] as int,
      sessionUuid: json['session_uuid'] as String,
      isActive: json['is_active'] as bool,
      createdAt: json['created_at'] as String,
      lastUsedAt: json['last_used_at'] as String,
    );
  }
}
