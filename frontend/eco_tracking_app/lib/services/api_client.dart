import 'dart:convert';
import 'dart:io';
import 'package:http/http.dart' as http;

class ApiException implements Exception {
  final String message;
  final int statusCode;

  ApiException(this.message, this.statusCode);

  @override
  String toString() => message;
}

class ApiClient {
  static const String _defaultBaseUrl = 'http://localhost:3000';

  final http.Client _client;
  final String baseUrl;
  final Duration timeout;
  String? _gwToken;

  ApiClient({
    http.Client? client,
    String? baseUrl,
    this.timeout = const Duration(seconds: 30),
  })  : _client = client ?? http.Client(),
        baseUrl = baseUrl ??
            const String.fromEnvironment('API_BASE_URL',
                defaultValue: _defaultBaseUrl);

  void setGwToken(String? token) {
    _gwToken = token;
  }

  Future<dynamic> get(String path) async {
    try {
      final response = await _client
          .get(Uri.parse('$baseUrl$path'), headers: _headers())
          .timeout(timeout);
      return _handleResponse(response);
    } on SocketException {
      throw ApiException('Failed to connect to server. Is it running?', 0);
    } on HttpException {
      throw ApiException('Failed to connect to server. Is it running?', 0);
    } on ApiException {
      rethrow;
    } catch (e) {
      throw ApiException('Failed to connect to server. Is it running?', 0);
    }
  }

  Future<dynamic> post(String path, Map<String, dynamic> body) async {
    try {
      final response = await _client
          .post(Uri.parse('$baseUrl$path'),
              headers: _headers(), body: jsonEncode(body))
          .timeout(timeout);
      return _handleResponse(response);
    } on SocketException {
      throw ApiException('Failed to connect to server. Is it running?', 0);
    } on HttpException {
      throw ApiException('Failed to connect to server. Is it running?', 0);
    } on ApiException {
      rethrow;
    } catch (e) {
      throw ApiException('Failed to connect to server. Is it running?', 0);
    }
  }

  Future<dynamic> patch(String path, Map<String, dynamic> body) async {
    try {
      final response = await _client
          .patch(Uri.parse('$baseUrl$path'),
              headers: _headers(), body: jsonEncode(body))
          .timeout(timeout);
      return _handleResponse(response);
    } on SocketException {
      throw ApiException('Failed to connect to server. Is it running?', 0);
    } on HttpException {
      throw ApiException('Failed to connect to server. Is it running?', 0);
    } on ApiException {
      rethrow;
    } catch (e) {
      throw ApiException('Failed to connect to server. Is it running?', 0);
    }
  }

  Future<dynamic> delete(String path) async {
    try {
      final response = await _client
          .delete(Uri.parse('$baseUrl$path'), headers: _headers())
          .timeout(timeout);
      return _handleResponse(response);
    } on SocketException {
      throw ApiException('Failed to connect to server. Is it running?', 0);
    } on HttpException {
      throw ApiException('Failed to connect to server. Is it running?', 0);
    } on ApiException {
      rethrow;
    } catch (e) {
      throw ApiException('Failed to connect to server. Is it running?', 0);
    }
  }

  Map<String, String> _headers() {
    final headers = <String, String>{
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };
    if (_gwToken != null) {
      headers['Authorization'] = 'Bearer $_gwToken';
    }
    return headers;
  }

  dynamic _handleResponse(http.Response response) {
    if (response.statusCode >= 200 && response.statusCode < 300) {
      final contentType = response.headers['content-type'];
      if (contentType?.contains('application/json') == true) {
        try {
          return jsonDecode(response.body);
        } catch (_) {
          return response.body;
        }
      }
      return response.body;
    }

    String message = 'Request failed';
    try {
      final body = jsonDecode(response.body);
      message = body['detail'] ?? body['message'] ?? message;
    } catch (_) {}

    throw ApiException(message, response.statusCode);
  }
}

final apiClient = ApiClient();
