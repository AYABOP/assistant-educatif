class UserModel {
  const UserModel({
    required this.id,
    required this.fullName,
    required this.email,
    this.preferredLanguage,
    required this.createdAt,
    required this.updatedAt,
  });

  final int id;
  final String fullName;
  final String email;
  final String? preferredLanguage;
  final String createdAt;
  final String updatedAt;

  factory UserModel.fromJson(Map<String, dynamic> json) {
    return UserModel(
      id: json['id'] as int,
      fullName: json['full_name'] as String,
      email: json['email'] as String,
      preferredLanguage: json['preferred_language'] as String?,
      createdAt: json['created_at'] as String,
      updatedAt: json['updated_at'] as String,
    );
  }
}
