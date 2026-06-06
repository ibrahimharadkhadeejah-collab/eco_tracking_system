import 'package:flutter/material.dart' hide Notification;
import '../services/api_client.dart';
import '../models/models.dart';
import '../theme/app_theme.dart';
import '../widgets/common_widgets.dart';

class ScheduleScreen extends StatefulWidget {
  const ScheduleScreen({super.key});

  @override
  State<ScheduleScreen> createState() => _ScheduleScreenState();
}

class _ScheduleScreenState extends State<ScheduleScreen> {
  List<Schedule> _schedules = [];
  List<Notification> _notifications = [];
  List<ScheduleException> _exceptions = [];
  String? _selectedZone;
  bool _loading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _loadData();
  }

  Future<void> _loadData() async {
    setState(() {
      _loading = true;
      _error = null;
    });

    try {
      final query = _selectedZone != null ? '?zone=$_selectedZone' : '';
      final upcomingQuery = _selectedZone != null
          ? '?zone=$_selectedZone&upcoming=true'
          : '?upcoming=true';

      final responses = await Future.wait([
        apiClient.get('/api/schedules$query'),
        apiClient.get('/api/notifications$query'),
        apiClient.get('/api/schedule-exceptions$upcomingQuery'),
      ]);

      setState(() {
        _schedules =
            (responses[0] as List?)
                ?.map((e) => Schedule.fromJson(e))
                .toList() ??
            [];
        _notifications =
            (responses[1] as List?)
                ?.map((e) => Notification.fromJson(e))
                .toList() ??
            [];
        _exceptions =
            (responses[2] as List?)
                ?.map((e) => ScheduleException.fromJson(e))
                .toList() ??
            [];
        _loading = false;
      });
    } catch (e) {
      setState(() {
        _error = e.toString();
        _loading = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Pickup Schedule')),
      body: Column(
        children: [
          Padding(
            padding: const EdgeInsets.all(16),
            child: DropdownButtonFormField<String>(
              initialValue: _selectedZone,
              decoration: const InputDecoration(
                labelText: 'Zone',
                prefixIcon: Icon(Icons.location_on),
              ),
              items: [
                const DropdownMenuItem(value: null, child: Text('All zones')),
                ...AppConstants.zones.map(
                  (z) => DropdownMenuItem(value: z, child: Text(z)),
                ),
              ],
              onChanged: (v) {
                setState(() => _selectedZone = v);
                _loadData();
              },
            ),
          ),
          Expanded(
            child: _loading
                ? CommonWidgets.loadingIndicator()
                : _error != null
                ? CommonWidgets.errorMessage(_error!)
                : _buildContent(),
          ),
        ],
      ),
    );
  }

  Widget _buildContent() {
    return RefreshIndicator(
      onRefresh: _loadData,
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          _buildScheduleSection(),
          const SizedBox(height: 24),
          _buildNotificationsSection(),
          const SizedBox(height: 24),
          _buildExceptionsSection(),
        ],
      ),
    );
  }

  Widget _buildScheduleSection() {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            CommonWidgets.sectionHeading('Collection Schedule'),
            if (_schedules.isEmpty)
              CommonWidgets.emptyState(
                'No schedule found for the selected zone.',
              )
            else
              ..._schedules.map(
                (s) => ListTile(
                  leading: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      CommonWidgets.zoneBadge(s.zone),
                      if (s.isToday) const Chip(label: Text('Today')),
                    ],
                  ),
                  title: Text('${s.dayOfWeek} - ${s.startTime}'),
                  subtitle: Text(s.wasteTypes.join(', ')),
                  trailing: s.isToday
                      ? null
                      : Text('${s.daysUntilCollection ?? 0} day(s)'),
                  isThreeLine: true,
                ),
              ),
          ],
        ),
      ),
    );
  }

  Widget _buildNotificationsSection() {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            CommonWidgets.sectionHeading('Notifications'),
            if (_notifications.isEmpty)
              CommonWidgets.emptyState('No reminders yet.')
            else
              ..._notifications.map(
                (n) => ListTile(
                  leading: const Icon(Icons.notifications),
                  title: Text(n.title),
                  subtitle: Text(n.message),
                  trailing: CommonWidgets.zoneBadge(n.type),
                ),
              ),
          ],
        ),
      ),
    );
  }

  Widget _buildExceptionsSection() {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            CommonWidgets.sectionHeading('Schedule Exceptions'),
            if (_exceptions.isEmpty)
              CommonWidgets.emptyState('No active notices.')
            else
              ..._exceptions.map(
                (e) => ListTile(
                  leading: CommonWidgets.zoneBadge(e.zone),
                  title: Text(e.title ?? e.exceptionType),
                  subtitle: Text(
                    '${e.exceptionDate}${e.adjustedStartTime != null ? ' at ${e.adjustedStartTime}' : ''}',
                  ),
                  trailing: CommonWidgets.zoneBadge(e.exceptionType),
                ),
              ),
          ],
        ),
      ),
    );
  }
}
