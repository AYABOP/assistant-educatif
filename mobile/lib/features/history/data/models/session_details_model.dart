class SessionDetailsModel {
  const SessionDetailsModel({
    required this.sessionId,
    required this.fileName,
    required this.status,
    required this.updatedAt,
    this.targetLanguage,
    this.transcription,
    this.shortSummary,
    this.detailedSummary,
    this.translatedText,
  });

  final int sessionId;
  final String fileName;
  final String status;
  final String updatedAt;
  final String? targetLanguage;
  final String? transcription;
  final String? shortSummary;
  final String? detailedSummary;
  final String? translatedText;

  factory SessionDetailsModel.fromJson(Map<String, dynamic> json) {
    final data = json['data'] as Map<String, dynamic>;
    return SessionDetailsModel(
      sessionId: data['session_id'] as int,
      fileName: data['file_name'] as String,
      status: data['status'] as String,
      updatedAt: data['updated_at'] as String? ?? '',
      targetLanguage: data['target_language'] as String?,
      transcription: data['transcription'] as String?,
      shortSummary: data['short_summary'] as String?,
      detailedSummary: data['detailed_summary'] as String?,
      translatedText: data['translated_text'] as String?,
    );
  }
}
