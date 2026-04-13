class AudioUploadResponseModel {
  const AudioUploadResponseModel({
    required this.detail,
    required this.audioFileId,
    required this.originalFilename,
    required this.sessionId,
  });

  final String detail;
  final int audioFileId;
  final String originalFilename;
  final int sessionId;

  factory AudioUploadResponseModel.fromJson(Map<String, dynamic> json) {
    final audioFile = json['audio_file'] as Map<String, dynamic>;
    final processingSession = json['processing_session'] as Map<String, dynamic>;

    return AudioUploadResponseModel(
      detail: json['detail'] as String? ?? 'Audio uploaded successfully.',
      audioFileId: audioFile['id'] as int,
      originalFilename: audioFile['original_filename'] as String? ?? '',
      sessionId: processingSession['id'] as int,
    );
  }
}
