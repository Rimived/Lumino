import 'package:dio/dio.dart';
import '../core/network/api_client.dart';
import '../models/data_models.dart';

class AuthService {
  final ApiClient _apiClient = ApiClient();

  Future<AuthResponse> login(String email, String password) async {
    final response = await _apiClient.dio.post(
      '/auth/login',
      data: {'email': email, 'password': password},
    );
    return AuthResponse.fromJson(response.data['data'] ?? response.data);
  }

  Future<AuthResponse> register({
    required String firstName,
    required String lastName,
    required String email,
    required String password,
    String? phone,
  }) async {
    final response = await _apiClient.dio.post(
      '/auth/register',
      data: {
        'firstName': firstName,
        'lastName': lastName,
        'email': email,
        'password': password,
        'phone': phone,
      },
    );
    return AuthResponse.fromJson(response.data['data'] ?? response.data);
  }

  Future<AuthResponse> refreshToken(String refreshToken) async {
    final response = await _apiClient.dio.post(
      '/auth/refresh',
      data: {'refreshToken': refreshToken},
    );
    return AuthResponse.fromJson(response.data['data'] ?? response.data);
  }

  Future<User> getProfile() async {
    final response = await _apiClient.dio.get('/user/profile');
    return User.fromJson(response.data['data'] ?? response.data);
  }

  Future<User> updateProfile({
    required String firstName,
    required String lastName,
    required String email,
    String? phone,
  }) async {
    final response = await _apiClient.dio.put(
      '/user/profile',
      data: {
        'firstName': firstName,
        'lastName': lastName,
        'email': email,
        'phone': phone,
      },
    );
    return User.fromJson(response.data['data'] ?? response.data);
  }

  Future<void> changePassword({
    required String currentPassword,
    required String newPassword,
  }) async {
    await _apiClient.dio.put(
      '/user/change-password',
      data: {
        'currentPassword': currentPassword,
        'newPassword': newPassword,
      },
    );
  }

  Future<void> logout() async {
    await _apiClient.clearTokens();
  }

  Future<List<Address>> getAddresses() async {
    final response = await _apiClient.dio.get('/user/addresses');
    final data = response.data['data'] ?? response.data;
    return (data as List).map((e) => Address.fromJson(e)).toList();
  }

  Future<Address> addAddress(Address address) async {
    final response = await _apiClient.dio.post(
      '/user/addresses',
      data: address.toJson(),
    );
    return Address.fromJson(response.data['data'] ?? response.data);
  }

  Future<void> deleteAddress(String addressId) async {
    await _apiClient.dio.delete('/user/addresses/$addressId');
  }
}
