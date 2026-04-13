import '../../data/models/processing_response_model.dart';

class ProcessingState {
  const ProcessingState({
    this.isLoading = false,
    this.currentStep = 'idle',
    this.errorMessage,
    this.result,
  });

  final bool isLoading;
  final String currentStep;
  final String? errorMessage;
  final ProcessingResponseModel? result;

  ProcessingState copyWith({
    bool? isLoading,
    String? currentStep,
    String? errorMessage,
    ProcessingResponseModel? result,
    bool clearError = false,
  }) {
    return ProcessingState(
      isLoading: isLoading ?? this.isLoading,
      currentStep: currentStep ?? this.currentStep,
      errorMessage: clearError ? null : errorMessage ?? this.errorMessage,
      result: result ?? this.result,
    );
  }
}
