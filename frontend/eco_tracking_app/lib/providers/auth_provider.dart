import 'package:flutter/foundation.dart';
import 'package:google_sign_in/google_sign_in.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../services/api_client.dart';
import '../models/models.dart';

class AuthProvider extends ChangeNotifier {
  static const _tokenKey = 'gw_token';

  User? _user;
  bool _loading = false;
  String? _error;

  User? get user => _user;
  bool get loading => _loading;
  String? get error => _error;
  bool get isAuthenticated => _user != null;
  bool get isAdmin => _user?.isAdmin ?? false;

  Future<void> _saveToken(String token) async {
    apiClient.setGwToken(token);
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_tokenKey, token);
  }

  Future<void> _clearToken() async {
    apiClient.setGwToken(null);
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_tokenKey);
  }

  Future<bool> login(String email, String password) async {
    _loading = true;
    _error = null;
    notifyListeners();

    try {
      final response = await apiClient.post('/api/auth/login', {
        'email': email,
        'password': password,
      });

      final token = response['token'] as String?;
      if (token != null) {
        await _saveToken(token);
      }

      _user = User.fromJson(response['user']);
      _loading = false;
      notifyListeners();
      return true;
    } on ApiException catch (e) {
      _error = e.message;
      _loading = false;
      notifyListeners();
      return false;
    } catch (e) {
      _error = '$e';
      _loading = false;
      notifyListeners();
      return false;
    }
  }

  Future<bool> register({
    required String fullName,
    required String phone,
    required String email,
    required String address,
    required String zone,
    required String password,
  }) async {
    _loading = true;
    _error = null;
    notifyListeners();

    try {
      final response = await apiClient.post('/api/auth/register', {
        'fullName': fullName,
        'phone': phone,
        'email': email,
        'address': address,
        'zone': zone,
        'password': password,
      });

      final token = response['token'] as String?;
      if (token != null) {
        await _saveToken(token);
      }

      _user = User.fromJson(response['user']);
      _loading = false;
      notifyListeners();
      return true;
    } on ApiException catch (e) {
      _error = e.message;
      _loading = false;
      notifyListeners();
      return false;
    } catch (e) {
      _error = '$e';
      _loading = false;
      notifyListeners();
      return false;
    }
  }

  Future<bool> googleSignIn() async {
    _loading = true;
    _error = null;
    notifyListeners();

    try {
      final googleSignIn = GoogleSignIn(
        clientId: '333425128444-l3fh933h043s04knbgpgnfmsgitqg8k9.apps.googleusercontent.com',
      );
      final account = await googleSignIn.signIn();

      if (account == null) {
        _loading = false;
        notifyListeners();
        return false;
      }

      final auth = await account.authentication;
      if (auth.idToken == null) {
        _error = 'Failed to get Google authentication token.';
        _loading = false;
        notifyListeners();
        return false;
      }

      final response = await apiClient.post('/api/auth/google', {
        'idToken': auth.idToken,
      });

      final token = response['token'] as String?;
      if (token != null) {
        await _saveToken(token);
      }

      _user = User.fromJson(response['user']);
      _loading = false;
      notifyListeners();
      return true;
    } on ApiException catch (e) {
      _error = e.message;
      _loading = false;
      notifyListeners();
      return false;
    } catch (e) {
      _error = '$e';
      _loading = false;
      notifyListeners();
      return false;
    }
  }

  Future<void> checkAuth() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final token = prefs.getString(_tokenKey);
      if (token != null) {
        apiClient.setGwToken(token);
      }

      final response = await apiClient.get('/api/auth/me');
      if (response['user'] != null) {
        _user = User.fromJson(response['user']);
      } else {
        _user = null;
        await _clearToken();
      }
    } catch (e) {
      _user = null;
      await _clearToken();
    }
    notifyListeners();
  }

  Future<void> logout() async {
    try {
      await apiClient.post('/api/auth/logout', {});
    } catch (_) {}
    await _clearToken();
    _user = null;
    _error = null;
    notifyListeners();
  }
}
