import 'package:flutter_secure_storage/flutter_secure_storage.dart';

class SecureStorage {
  static const FlutterSecureStorage _storage = FlutterSecureStorage();

  static const String _accessTokenKey = 'access_token';
  static const String _refreshTokenKey = 'refresh_token';
  static const String _userIdKey = 'user_id';
  static const String _userEmailKey = 'user_email';
  static const String _userNameKey = 'user_name';
  static const String _userRolesKey = 'user_roles';
  static const String _isLoggedInKey = 'is_logged_in';

  static Future<void> saveAuthTokens({
    required String accessToken,
    required String refreshToken,
  }) async {
    await _storage.write(key: _accessTokenKey, value: accessToken);
    await _storage.write(key: _refreshTokenKey, value: refreshToken);
    await _storage.write(key: _isLoggedInKey, value: 'true');
  }

  static Future<String?> getAccessToken() async {
    return await _storage.read(key: _accessTokenKey);
  }

  static Future<String?> getRefreshToken() async {
    return await _storage.read(key: _refreshTokenKey);
  }

  static Future<void> clearAuth() async {
    await _storage.delete(key: _accessTokenKey);
    await _storage.delete(key: _refreshTokenKey);
    await _storage.delete(key: _userIdKey);
    await _storage.delete(key: _userEmailKey);
    await _storage.delete(key: _userNameKey);
    await _storage.delete(key: _userRolesKey);
    await _storage.delete(key: _isLoggedInKey);
  }

  static Future<void> saveUserInfo({
    required String userId,
    required String email,
    required String fullName,
    required List<String> roles,
  }) async {
    await _storage.write(key: _userIdKey, value: userId);
    await _storage.write(key: _userEmailKey, value: email);
    await _storage.write(key: _userNameKey, value: fullName);
    await _storage.write(key: _userRolesKey, value: roles.join(','));
  }

  static Future<Map<String, dynamic>?> getUserInfo() async {
    final id = await _storage.read(key: _userIdKey);
    final email = await _storage.read(key: _userEmailKey);
    final name = await _storage.read(key: _userNameKey);
    final roles = await _storage.read(key: _userRolesKey);

    if (id == null) return null;

    return {
      'userId': id,
      'email': email,
      'fullName': name,
      'roles': roles?.split(',') ?? [],
    };
  }

  static Future<bool> isLoggedIn() async {
    final value = await _storage.read(key: _isLoggedInKey);
    return value == 'true';
  }

  static Future<void> saveCartSessionId(String sessionId) async {
    await _storage.write(key: 'cart_session_id', value: sessionId);
  }

  static Future<String?> getCartSessionId() async {
    return await _storage.read(key: 'cart_session_id');
  }

  static Future<void> clearCartSessionId() async {
    await _storage.delete(key: 'cart_session_id');
  }

  static Future<void> saveString(String key, String value) async {
    await _storage.write(key: key, value: value);
  }

  static Future<String?> readString(String key) async {
    return await _storage.read(key: key);
  }
}
