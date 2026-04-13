class UploadResult {
  const UploadResult({
    required this.sessionId,
    this.targetLanguage,
  });

  final int sessionId;
  final String? targetLanguage;
}
