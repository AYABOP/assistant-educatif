import 'auth_session_model.dart';
import 'user_model.dart';

class AuthResponseModel {
  const AuthResponseModel({
    required this.accessToken,
    required this.tokenType,
    required this.user,
    required this.session,
  });

  final String accessToken;
  final String tokenType;
  final UserModel user;
  final AuthSessionModel session;

  factory AuthResponseModel.fromJson(Map<String, dynamic> json) {
    return AuthResponseModel(
      accessToken: json['access_token'] as String,
      tokenType: json['token_type'] as String,
      user: UserModel.fromJson(json['user'] as Map<String, dynamic>),
      session: AuthSessionModel.fromJson(json['session'] as Map<String, dynamic>),
    );
  }
}
