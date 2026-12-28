import 'package:dio/dio.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

class ApiClient {
  static const String _baseUrl = 'http://10.0.2.2:8080/api/v1'; // Android emulator
  // static const String _baseUrl = 'http://localhost:8080/api/v1'; // iOS simulator
  // static const String _baseUrl = 'http://your-api-url.com/api/v1'; // Production

  final Dio _dio = Dio();
  final FlutterSecureStorage _storage = const FlutterSecureStorage();

  bool _isRefreshing = false;
  List<void Function(String token)> _refreshSubscribers = [];

  static final ApiClient _instance = ApiClient._internal();
  factory ApiClient() => _instance;

  ApiClient._internal() {
    _dio.options.baseUrl = _baseUrl;
    _dio.options.connectTimeout = const Duration(seconds: 30);
    _dio.options.receiveTimeout = const Duration(seconds: 30);
    _dio.options.headers = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };

    _dio.interceptors.add(_AuthInterceptor(this));
    _dio.interceptors.add(LogInterceptor(
      requestBody: true,
      responseBody: true,
      error: true,
      requestHeader: false,
      responseHeader: false,
    ));
  }

  Dio get dio => _dio;

  Future<String?> getAccessToken() async {
    return await _storage.read(key: 'access_token');
  }

  Future<String?> getRefreshToken() async {
    return await _storage.read(key: 'refresh_token');
  }

  Future<void> setTokens(String accessToken, String refreshToken) async {
    await _storage.write(key: 'access_token', value: accessToken);
    await _storage.write(key: 'refresh_token', value: refreshToken);
  }

  Future<void> clearTokens() async {
    await _storage.delete(key: 'access_token');
    await _storage.delete(key: 'refresh_token');
  }

  bool get isRefreshing => _isRefreshing;

  void addRefreshSubscriber(void Function(String token) subscriber) {
    _refreshSubscribers.add(subscriber);
  }

  void removeRefreshSubscriber(void Function(String token) subscriber) {
    _refreshSubscribers.remove(subscriber);
  }

  Future<String> refreshAccessToken() async {
    final refreshToken = await getRefreshToken();
    if (refreshToken == null || refreshToken.isEmpty) {
      throw Exception('No refresh token available');
    }

    try {
      final response = await _dio.post(
        '/auth/refresh',
        data: {'refreshToken': refreshToken},
      );

      final data = response.data;
      if (data['success'] == true && data['data'] != null) {
        final accessToken = data['data']['accessToken'];
        final newRefreshToken = data['data']['refreshToken'];
        await setTokens(accessToken, newRefreshToken);
        return accessToken;
      }
      throw Exception('Token refresh failed');
    } catch (e) {
      await clearTokens();
      rethrow;
    }
  }

  void _onTokenRefreshed(String token) {
    for (final subscriber in _refreshSubscribers) {
      subscriber(token);
    }
  }
}

class _AuthInterceptor extends Interceptor {
  final ApiClient _apiClient;

  _AuthInterceptor(this._apiClient);

  @override
  void onRequest(RequestOptions options, RequestInterceptorHandler handler) async {
    final token = await _apiClient.getAccessToken();
    if (token != null && token.isNotEmpty) {
      options.headers['Authorization'] = 'Bearer $token';
    }
    return handler.next(options);
  }

  @override
  Future<void> onError(DioException err, ErrorInterceptorHandler handler) async {
    if (err.response?.statusCode == 401) {
      final options = err.requestOptions;

      if (!_apiClient.isRefreshing) {
        _apiClient._isRefreshing = true;

        try {
          final newToken = await _apiClient.refreshAccessToken();
          _apiClient._isRefreshing = false;
          _apiClient._onTokenRefreshed(newToken);

          // Retry the original request with new token
          options.headers['Authorization'] = 'Bearer $newToken';
          final response = await _apiClient.dio.fetch(options);
          return handler.resolve(response);
        } catch (e) {
          _apiClient._isRefreshing = false;
          await _apiClient.clearTokens();
          return handler.reject(err);
        }
      } else {
        // Wait for token refresh to complete
        return _apiClient.getAccessToken().then((token) {
          options.headers['Authorization'] = 'Bearer $token';
          return _apiClient.dio.fetch(options).then(
            (response) => handler.resolve(response),
            onError: (dioErr) => handler.reject(dioErr),
          );
        });
      }
    }

    return handler.next(err);
  }
}
