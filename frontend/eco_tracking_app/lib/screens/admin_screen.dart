import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../services/api_client.dart' show ApiException;
import '../models/models.dart';
import '../theme/app_theme.dart';
import '../widgets/common_widgets.dart';
import '../providers/auth_provider.dart';
import '../providers/dashboard_provider.dart';
import 'login_screen.dart';

class AdminScreen extends StatefulWidget {
  const AdminScreen({super.key});

  @override
  State<AdminScreen> createState() => _AdminScreenState();
}

class _AdminScreenState extends State<AdminScreen> {
  bool _isAdmin = false;
  bool _authLoading = true;

  final _scheduleFormKey = GlobalKey<FormState>();
  final _scheduleZoneController = TextEditingController();
  final _scheduleNotesController = TextEditingController();
  String? _scheduleDay;
  String? _scheduleTime;
  List<String> _selectedWasteTypes = [];
  final bool _scheduleIsActive = true;

  final _exceptionFormKey = GlobalKey<FormState>();
  final _exceptionTitleController = TextEditingController();
  final _exceptionNotesController = TextEditingController();
  String? _exceptionZone;
  String? _exceptionType;
  DateTime? _exceptionDate;
  String? _exceptionTime;
  final bool _exceptionIsActive = true;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) => _checkAuth());
  }

  @override
  void dispose() {
    _scheduleZoneController.dispose();
    _scheduleNotesController.dispose();
    _exceptionTitleController.dispose();
    _exceptionNotesController.dispose();
    super.dispose();
  }

  void _checkAuth() {
    final auth = context.read<AuthProvider>();
    if (auth.isAuthenticated) {
      _isAdmin = auth.isAdmin;
      if (_isAdmin && mounted) {
        context.read<DashboardProvider>().loadAll();
      }
    } else {
      _isAdmin = false;
    }
    setState(() => _authLoading = false);
  }

  Future<void> _saveSchedule() async {
    if (!_scheduleFormKey.currentState!.validate()) return;

    try {
      await context.read<DashboardProvider>().createSchedule({
        'zone': _scheduleZoneController.text,
        'dayOfWeek': _scheduleDay,
        'startTime': _scheduleTime,
        'isActive': _scheduleIsActive,
        'wasteTypes': _selectedWasteTypes,
        'notes': _scheduleNotesController.text,
      });

      _scheduleZoneController.clear();
      _scheduleNotesController.clear();
      _scheduleDay = null;
      _scheduleTime = null;
      _selectedWasteTypes = [];
    } on ApiException catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(e.message), backgroundColor: Colors.red),
      );
    }
  }

  Future<void> _saveException() async {
    if (!_exceptionFormKey.currentState!.validate()) return;

    try {
      await context.read<DashboardProvider>().createException({
        'zone': _exceptionZone,
        'exceptionDate': _exceptionDate?.toIso8601String().split('T')[0],
        'exceptionType': _exceptionType,
        'adjustedStartTime': _exceptionTime,
        'title': _exceptionTitleController.text,
        'notes': _exceptionNotesController.text,
        'isActive': _exceptionIsActive,
      });

      _exceptionTitleController.clear();
      _exceptionNotesController.clear();
      _exceptionZone = null;
      _exceptionType = null;
      _exceptionDate = null;
      _exceptionTime = null;
    } on ApiException catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(e.message), backgroundColor: Colors.red),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Admin Dashboard')),
      body: _authLoading
          ? CommonWidgets.loadingIndicator()
          : !_isAdmin
          ? _buildNotAdmin()
          : Consumer<DashboardProvider>(
              builder: (context, provider, _) {
                if (provider.loading) return CommonWidgets.loadingIndicator();
                return _buildContent(provider);
              },
            ),
    );
  }

  Widget _buildNotAdmin() {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(Icons.lock, size: 64, color: Colors.grey),
            const SizedBox(height: 16),
            const Text('Admin login required'),
            const SizedBox(height: 8),
            const Text('Sign in as an admin to manage requests.'),
            const SizedBox(height: 24),
            ElevatedButton(
              onPressed: () => Navigator.push(
                context,
                MaterialPageRoute(builder: (_) => const LoginScreen()),
              ),
              child: const Text('Go to Login'),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildContent(DashboardProvider provider) {
    if (provider.error != null) {
      return Center(
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Text(
                provider.error!,
                style: const TextStyle(color: AppTheme.errorColor),
              ),
              const SizedBox(height: 16),
              ElevatedButton(
                onPressed: () => provider.loadAll(),
                child: const Text('Retry'),
              ),
            ],
          ),
        ),
      );
    }

    return RefreshIndicator(
      onRefresh: () => provider.loadAll(),
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          _buildStatGrid(provider.dashboard),
          const SizedBox(height: 24),
          _buildRequestsSection(provider),
          const SizedBox(height: 24),
          _buildMissedReportsSection(provider),
          const SizedBox(height: 24),
          _buildScheduleManagement(provider),
          const SizedBox(height: 24),
          _buildExceptionManagement(provider),
        ],
      ),
    );
  }

  Widget _buildStatGrid(Dashboard? dashboard) {
    return GridView.count(
      crossAxisCount: 2,
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      mainAxisSpacing: 12,
      crossAxisSpacing: 12,
      childAspectRatio: 1.5,
      children: [
        CommonWidgets.statCard(
          'Total Requests',
          '${dashboard?.totalRequests ?? 0}',
        ),
        CommonWidgets.statCard('Pending', '${dashboard?.pendingRequests ?? 0}'),
        CommonWidgets.statCard(
          'Approved',
          '${dashboard?.approvedRequests ?? 0}',
        ),
        CommonWidgets.statCard(
          'Completed',
          '${dashboard?.completedRequests ?? 0}',
        ),
      ],
    );
  }

  Widget _buildRequestsSection(DashboardProvider provider) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            CommonWidgets.sectionHeading('Pickup Request Management'),
            if (provider.requests.isEmpty)
              CommonWidgets.emptyState('No pickup requests found.')
            else
              ...provider.requests.map(
                (r) => Card(
                  margin: const EdgeInsets.only(bottom: 8),
                  child: Padding(
                    padding: const EdgeInsets.all(12),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          children: [
                            Expanded(
                              child: Text(
                                r.name,
                                style: const TextStyle(
                                  fontWeight: FontWeight.bold,
                                ),
                              ),
                            ),
                            CommonWidgets.statusBadge(r.status),
                          ],
                        ),
                        Text(
                          r.address,
                          style: TextStyle(color: AppTheme.textSecondary),
                        ),
                        Text('${r.zone} | ${r.wasteType} | ${r.pickupDate}'),
                        const SizedBox(height: 8),
                        DropdownButtonFormField<String>(
                          initialValue: r.status,
                          decoration: const InputDecoration(
                            labelText: 'Status',
                            isDense: true,
                          ),
                          items: AppConstants.requestStatuses
                              .map(
                                (s) =>
                                    DropdownMenuItem(value: s, child: Text(s)),
                              )
                              .toList(),
                          onChanged: (v) {
                            if (v != null && v != r.status) {
                              provider.updateRequestStatus(r.id!, v);
                            }
                          },
                        ),
                      ],
                    ),
                  ),
                ),
              ),
          ],
        ),
      ),
    );
  }

  Widget _buildMissedReportsSection(DashboardProvider provider) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            CommonWidgets.sectionHeading('Missed Pickup Reports'),
            if (provider.missedReports.isEmpty)
              CommonWidgets.emptyState('No missed pickup reports.')
            else
              ...provider.missedReports.map(
                (r) => Card(
                  margin: const EdgeInsets.only(bottom: 8),
                  child: Padding(
                    padding: const EdgeInsets.all(12),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          children: [
                            Expanded(
                              child: Text(
                                r.residentName ?? 'Unknown',
                                style: const TextStyle(
                                  fontWeight: FontWeight.bold,
                                ),
                              ),
                            ),
                            CommonWidgets.statusBadge(r.status),
                          ],
                        ),
                        Text('${r.zone} | ${r.issueType}'),
                        Text(
                          r.description,
                          style: TextStyle(color: AppTheme.textSecondary),
                        ),
                        const SizedBox(height: 8),
                        DropdownButtonFormField<String>(
                          initialValue: r.status,
                          decoration: const InputDecoration(
                            labelText: 'Status',
                            isDense: true,
                          ),
                          items: AppConstants.missedReportStatuses
                              .map(
                                (s) =>
                                    DropdownMenuItem(value: s, child: Text(s)),
                              )
                              .toList(),
                          onChanged: (v) {
                            if (v != null && v != r.status) {
                              provider.updateMissedStatus(r.id!, v);
                            }
                          },
                        ),
                      ],
                    ),
                  ),
                ),
              ),
          ],
        ),
      ),
    );
  }

  Widget _buildScheduleManagement(DashboardProvider provider) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            CommonWidgets.sectionHeading('Manage Collection Schedules'),
            Form(
              key: _scheduleFormKey,
              child: Column(
                children: [
                  TextFormField(
                    controller: _scheduleZoneController,
                    decoration: const InputDecoration(labelText: 'Zone'),
                    validator: (v) => v?.isEmpty == true ? 'Required' : null,
                  ),
                  const SizedBox(height: 12),
                  DropdownButtonFormField<String>(
                    initialValue: _scheduleDay,
                    decoration: const InputDecoration(labelText: 'Day Of Week'),
                    items: AppConstants.daysOfWeek
                        .map((d) => DropdownMenuItem(value: d, child: Text(d)))
                        .toList(),
                    onChanged: (v) => setState(() => _scheduleDay = v),
                  ),
                  const SizedBox(height: 12),
                  TextFormField(
                    decoration: const InputDecoration(labelText: 'Start Time'),
                    onTap: () async {
                      final time = await showTimePicker(
                        context: context,
                        initialTime: TimeOfDay.now(),
                      );
                      if (time != null) {
                        setState(
                          () => _scheduleTime =
                              '${time.hour.toString().padLeft(2, '0')}:${time.minute.toString().padLeft(2, '0')}',
                        );
                      }
                    },
                    controller: TextEditingController(text: _scheduleTime),
                  ),
                  const SizedBox(height: 12),
                  TextFormField(
                    controller: _scheduleNotesController,
                    decoration: const InputDecoration(labelText: 'Notes'),
                    maxLines: 2,
                  ),
                  const SizedBox(height: 16),
                  ElevatedButton(
                    onPressed: _saveSchedule,
                    child: const Text('Save Schedule'),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),
            if (provider.schedules.isEmpty)
              CommonWidgets.emptyState('No schedules available.')
            else
              ...provider.schedules.map(
                (s) => ListTile(
                  leading: CommonWidgets.zoneBadge(s.zone),
                  title: Text('${s.dayOfWeek} - ${s.startTime}'),
                  subtitle: Text(s.wasteTypes.join(', ')),
                  trailing: s.isActive
                      ? const Chip(label: Text('Active'))
                      : const Chip(label: Text('Inactive')),
                ),
              ),
          ],
        ),
      ),
    );
  }

  Widget _buildExceptionManagement(DashboardProvider provider) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            CommonWidgets.sectionHeading('Manage Schedule Exceptions'),
            Form(
              key: _exceptionFormKey,
              child: Column(
                children: [
                  DropdownButtonFormField<String>(
                    initialValue: _exceptionZone,
                    decoration: const InputDecoration(labelText: 'Zone'),
                    items: AppConstants.zones
                        .map((z) => DropdownMenuItem(value: z, child: Text(z)))
                        .toList(),
                    onChanged: (v) => setState(() => _exceptionZone = v),
                  ),
                  const SizedBox(height: 12),
                  DropdownButtonFormField<String>(
                    initialValue: _exceptionType,
                    decoration: const InputDecoration(
                      labelText: 'Exception Type',
                    ),
                    items: AppConstants.exceptionTypes
                        .map((t) => DropdownMenuItem(value: t, child: Text(t)))
                        .toList(),
                    onChanged: (v) => setState(() => _exceptionType = v),
                  ),
                  const SizedBox(height: 12),
                  TextFormField(
                    controller: _exceptionTitleController,
                    decoration: const InputDecoration(labelText: 'Title'),
                  ),
                  const SizedBox(height: 12),
                  TextFormField(
                    controller: _exceptionNotesController,
                    decoration: const InputDecoration(labelText: 'Notes'),
                    maxLines: 2,
                  ),
                  const SizedBox(height: 16),
                  ElevatedButton(
                    onPressed: _saveException,
                    child: const Text('Save Exception'),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),
            if (provider.exceptions.isEmpty)
              CommonWidgets.emptyState('No exceptions created.')
            else
              ...provider.exceptions.map(
                (e) => ListTile(
                  leading: CommonWidgets.zoneBadge(e.zone),
                  title: Text(e.title ?? e.exceptionType),
                  subtitle: Text(e.exceptionDate),
                  trailing: CommonWidgets.statusBadge(e.exceptionType),
                ),
              ),
          ],
        ),
      ),
    );
  }
}
