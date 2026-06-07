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

  Future<dynamic> _request(
    String method,
    String path, [
    Map<String, dynamic>? body,
  ]) async {
    try {
      final uri = Uri.parse('$baseUrl$path');
      final headers = _headers();

      late http.Response response;
      switch (method) {
        case 'GET':
          response = await _client.get(uri, headers: headers).timeout(timeout);
          break;
        case 'POST':
          response = await _client
              .post(uri, headers: headers, body: jsonEncode(body))
              .timeout(timeout);
          break;
        case 'PATCH':
          response = await _client
              .patch(uri, headers: headers, body: jsonEncode(body))
              .timeout(timeout);
          break;
        case 'DELETE':
          response =
              await _client.delete(uri, headers: headers).timeout(timeout);
          break;
        default:
          throw ApiException('Unsupported HTTP method: $method', 0);
      }
      return _handleResponse(response);
    } on SocketException {
      throw ApiException('Failed to connect to server. Is it running?', 0);
    } on HttpException {
      throw ApiException('Failed to connect to server. Is it running?', 0);
    } on ApiException {
      rethrow;
    } catch (e) {
      throw ApiException('Request failed: $e', 0);
    }
  }

  Future<dynamic> get(String path) => _request('GET', path);
  Future<dynamic> post(String path, Map<String, dynamic> body) =>
      _request('POST', path, body);
  Future<dynamic> patch(String path, Map<String, dynamic> body) =>
      _request('PATCH', path, body);
  Future<dynamic> delete(String path) => _request('DELETE', path);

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

    String message = 'Request failed (${response.statusCode})';
    try {
      final body = jsonDecode(response.body);
      message = body['detail'] ?? body['message'] ?? message;
    } catch (_) {}

    throw ApiException(message, response.statusCode);
  }
}

final apiClient = ApiClient();
