class ProcessingResponseModel {
  const ProcessingResponseModel({
    required this.success,
    required this.message,
    required this.data,
  });

  final bool success;
  final String message;
  final ProcessingDataModel data;

  factory ProcessingResponseModel.fromJson(Map<String, dynamic> json) {
    return ProcessingResponseModel(
      success: json['success'] as bool? ?? true,
      message: json['message'] as String,
      data: ProcessingDataModel.fromJson(json['data'] as Map<String, dynamic>),
    );
  }
}

class ProcessingDataModel {
  const ProcessingDataModel({
    required this.sessionId,
    required this.status,
    this.transcription,
    this.shortSummary,
    this.detailedSummary,
    this.translatedText,
    this.targetLanguage,
  });

  final int sessionId;
  final String status;
  final String? transcription;
  final String? shortSummary;
  final String? detailedSummary;
  final String? translatedText;
  final String? targetLanguage;

  factory ProcessingDataModel.fromJson(Map<String, dynamic> json) {
    return ProcessingDataModel(
      sessionId: json['session_id'] as int,
      status: json['status'] as String,
      transcription: json['transcription'] as String?,
      shortSummary: json['short_summary'] as String?,
      detailedSummary: json['detailed_summary'] as String?,
      translatedText: json['translated_text'] as String?,
      targetLanguage: json['target_language'] as String?,
    );
  }
}
