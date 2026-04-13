class SessionHistoryItemModel {
  const SessionHistoryItemModel({
    required this.sessionId,
    required this.fileName,
    required this.status,
    required this.updatedAt,
    this.targetLanguage,
  });

  final int sessionId;
  final String fileName;
  final String status;
  final String updatedAt;
  final String? targetLanguage;

  factory SessionHistoryItemModel.fromJson(Map<String, dynamic> json) {
    return SessionHistoryItemModel(
      sessionId: json['session_id'] as int,
      fileName: json['file_name'] as String,
      status: json['status'] as String,
      updatedAt: json['updated_at'] as String? ?? '',
      targetLanguage: json['target_language'] as String?,
    );
  }
}
