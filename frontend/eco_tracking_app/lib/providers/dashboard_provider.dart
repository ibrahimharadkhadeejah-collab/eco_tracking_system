import 'package:flutter/foundation.dart';
import '../services/api_client.dart';
import '../models/models.dart';

class DashboardProvider extends ChangeNotifier {
  Dashboard? _dashboard;
  List<PickupRequest> _requests = [];
  List<Schedule> _schedules = [];
  List<MissedPickup> _missedReports = [];
  List<ScheduleException> _exceptions = [];
  bool _loading = false;
  String? _error;

  Dashboard? get dashboard => _dashboard;
  List<PickupRequest> get requests => _requests;
  List<Schedule> get schedules => _schedules;
  List<MissedPickup> get missedReports => _missedReports;
  List<ScheduleException> get exceptions => _exceptions;
  bool get loading => _loading;
  String? get error => _error;

  Future<void> loadAll() async {
    _loading = true;
    _error = null;
    notifyListeners();

    try {
      final results = await Future.wait([
        apiClient.get('/api/dashboard'),
        apiClient.get('/api/requests'),
        apiClient.get('/api/schedules?includeInactive=true'),
        apiClient.get('/api/missed-pickups'),
        apiClient.get('/api/schedule-exceptions?includeInactive=true'),
      ], eagerError: false);

      if (results[0] != null) {
        _dashboard = Dashboard.fromJson(results[0]);
      }
      if (results[1] is List) {
        _requests = (results[1] as List).map((e) => PickupRequest.fromJson(e)).toList();
      }
      if (results[2] is List) {
        _schedules = (results[2] as List).map((e) => Schedule.fromJson(e)).toList();
      }
      if (results[3] is List) {
        _missedReports = (results[3] as List).map((e) => MissedPickup.fromJson(e)).toList();
      }
      if (results[4] is List) {
        _exceptions = (results[4] as List).map((e) => ScheduleException.fromJson(e)).toList();
      }
    } on ApiException catch (e) {
      _error = e.message;
    } catch (e) {
      _error = '$e';
    } finally {
      _loading = false;
      notifyListeners();
    }
  }

  Future<void> updateRequestStatus(int id, String status) async {
    await apiClient.patch('/api/requests/$id/status', {'status': status});
    await loadAll();
  }

  Future<void> updateMissedStatus(int id, String status) async {
    await apiClient.patch('/api/missed-pickups/$id/status', {'status': status});
    await loadAll();
  }

  Future<void> createSchedule(Map<String, dynamic> data) async {
    await apiClient.post('/api/schedules', data);
    await loadAll();
  }

  Future<void> createException(Map<String, dynamic> data) async {
    await apiClient.post('/api/schedule-exceptions', data);
    await loadAll();
  }
}
