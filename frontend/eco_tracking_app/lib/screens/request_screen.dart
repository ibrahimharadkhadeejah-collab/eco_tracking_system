import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../services/api_client.dart';
import '../providers/auth_provider.dart';
import '../models/models.dart';
import '../theme/app_theme.dart';
import '../widgets/common_widgets.dart';
import 'login_screen.dart';

class RequestScreen extends StatefulWidget {
  const RequestScreen({super.key});

  @override
  State<RequestScreen> createState() => _RequestScreenState();
}

class _RequestScreenState extends State<RequestScreen> {
  final _formKey = GlobalKey<FormState>();
  final _nameController = TextEditingController();
  final _phoneController = TextEditingController();
  final _addressController = TextEditingController();
  final _notesController = TextEditingController();
  final _missedDescriptionController = TextEditingController();

  String? _selectedZone;
  String? _selectedWasteType;
  DateTime _pickupDate = DateTime.now().add(const Duration(days: 1));
  String? _missedIssueType;
  final DateTime _reportDate = DateTime.now();

  List<WasteType> _wasteTypes = [];
  List<PickupRequest> _myRequests = [];
  List<MissedPickup> _missedReports = [];
  bool _loading = true;
  String? _message;
  User? _user;

  @override
  void initState() {
    super.initState();
    _loadData();
  }

  @override
  void dispose() {
    _nameController.dispose();
    _phoneController.dispose();
    _addressController.dispose();
    _notesController.dispose();
    _missedDescriptionController.dispose();
    super.dispose();
  }

  Future<void> _loadData() async {
    setState(() => _loading = true);

    try {
      final auth = context.read<AuthProvider>();
      if (auth.isAuthenticated) {
        _user = auth.user;
        if (_user?.isResident == true) {
          final results = await Future.wait([
            apiClient.get('/api/requests/me'),
            apiClient.get('/api/missed-pickups'),
          ]);

          _myRequests =
              (results[0] as List?)
                  ?.map((e) => PickupRequest.fromJson(e))
                  .toList() ??
              [];
          _missedReports =
              (results[1] as List?)
                  ?.map((e) => MissedPickup.fromJson(e))
                  .toList() ??
              [];

          _nameController.text = _user!.fullName;
          _phoneController.text = _user!.phone ?? '';
          _addressController.text = _user!.address ?? '';
          _selectedZone = _user!.zone;
        }
      }

      final wasteTypesResponse = await apiClient.get('/api/waste-types');
      _wasteTypes =
          (wasteTypesResponse as List?)
              ?.map((e) => WasteType.fromJson(e))
              .toList() ??
          [];
    } catch (e) {
      _message = e.toString();
    }

    setState(() => _loading = false);
  }

  Future<void> _submitRequest() async {
    if (!_formKey.currentState!.validate()) return;
    if (_user == null || !_user!.isResident) {
      setState(
        () => _message = 'Please login as a resident to submit requests',
      );
      return;
    }

    setState(() => _loading = true);

    try {
      await apiClient.post('/api/requests', {
        'name': _nameController.text,
        'phone': _phoneController.text,
        'address': _addressController.text,
        'zone': _selectedZone,
        'wasteType': _selectedWasteType,
        'pickupDate': _pickupDate.toIso8601String().split('T')[0],
        'notes': _notesController.text,
      });

      setState(() {
        _message = 'Pickup request submitted successfully.';
        _notesController.clear();
        _selectedWasteType = null;
      });

      await _loadData();
    } catch (e) {
      setState(() {
        _message = e.toString();
        _loading = false;
      });
    }
  }

  Future<void> _submitMissedReport() async {
    if (_missedIssueType == null || _missedDescriptionController.text.isEmpty) {
      setState(() => _message = 'Please fill in all required fields');
      return;
    }
    if (_user == null || !_user!.isResident) {
      setState(() => _message = 'Please login as a resident');
      return;
    }

    setState(() => _loading = true);

    try {
      await apiClient.post('/api/missed-pickups', {
        'issueType': _missedIssueType,
        'description': _missedDescriptionController.text,
        'reportDate': _reportDate.toIso8601String().split('T')[0],
      });

      setState(() {
        _message = 'Missed pickup report submitted.';
        _missedDescriptionController.clear();
        _missedIssueType = null;
      });

      await _loadData();
    } catch (e) {
      setState(() {
        _message = e.toString();
        _loading = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Request Pickup')),
      body: _loading
          ? CommonWidgets.loadingIndicator()
          : _user == null
          ? _buildGuestView()
          : _user!.isResident
          ? _buildResidentView()
          : _buildAdminView(),
    );
  }

  Widget _buildGuestView() {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(Icons.lock, size: 64, color: Colors.grey),
            const SizedBox(height: 16),
            const Text(
              'Resident login required',
              style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 8),
            const Text('Create an account or sign in before submitting.'),
            const SizedBox(height: 24),
            ElevatedButton(
              onPressed: () => Navigator.push(
                context,
                MaterialPageRoute(builder: (_) => const LoginScreen()),
              ),
              child: const Text('Login or Register'),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildAdminView() {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(
              Icons.admin_panel_settings,
              size: 64,
              color: Colors.grey,
            ),
            const SizedBox(height: 16),
            const Text('Resident access only'),
            const SizedBox(height: 8),
            const Text('Admin accounts manage requests from the admin page.'),
          ],
        ),
      ),
    );
  }

  Widget _buildResidentView() {
    return RefreshIndicator(
      onRefresh: _loadData,
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          if (_message != null) ...[
            Container(
              padding: const EdgeInsets.all(12),
              margin: const EdgeInsets.only(bottom: 16),
              decoration: BoxDecoration(
                color: AppTheme.primaryColor.withValues(alpha: 0.1),
                borderRadius: BorderRadius.circular(8),
              ),
              child: Text(_message!),
            ),
          ],

          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Form(
                key: _formKey,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'Garbage Pickup Request',
                      style: TextStyle(
                        fontSize: 18,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    const SizedBox(height: 16),
                    TextFormField(
                      controller: _nameController,
                      decoration: const InputDecoration(labelText: 'Full Name'),
                      validator: (v) => v?.isEmpty == true ? 'Required' : null,
                    ),
                    const SizedBox(height: 12),
                    TextFormField(
                      controller: _phoneController,
                      decoration: const InputDecoration(
                        labelText: 'Phone Number',
                      ),
                      validator: (v) => v?.isEmpty == true ? 'Required' : null,
                    ),
                    const SizedBox(height: 12),
                    TextFormField(
                      controller: _addressController,
                      decoration: const InputDecoration(labelText: 'Address'),
                      validator: (v) => v?.isEmpty == true ? 'Required' : null,
                    ),
                    const SizedBox(height: 12),
                    DropdownButtonFormField<String>(
                      initialValue: _selectedZone,
                      decoration: const InputDecoration(
                        labelText: 'Zone / Area',
                      ),
                      items: AppConstants.zones
                          .map(
                            (z) => DropdownMenuItem(value: z, child: Text(z)),
                          )
                          .toList(),
                      onChanged: (v) => setState(() => _selectedZone = v),
                      validator: (v) => v == null ? 'Required' : null,
                    ),
                    const SizedBox(height: 12),
                    DropdownButtonFormField<String>(
                      initialValue: _selectedWasteType,
                      decoration: const InputDecoration(
                        labelText: 'Waste Type',
                      ),
                      items: _wasteTypes
                          .map(
                            (w) => DropdownMenuItem(
                              value: w.name,
                              child: Text('${w.name} - ${w.description}'),
                            ),
                          )
                          .toList(),
                      onChanged: (v) => setState(() => _selectedWasteType = v),
                      validator: (v) => v == null ? 'Required' : null,
                    ),
                    const SizedBox(height: 12),
                    InkWell(
                      onTap: () async {
                        final date = await showDatePicker(
                          context: context,
                          initialDate: _pickupDate,
                          firstDate: DateTime.now(),
                          lastDate: DateTime.now().add(
                            const Duration(days: 30),
                          ),
                        );
                        if (date != null) {
                          setState(() => _pickupDate = date);
                        }
                      },
                      child: InputDecorator(
                        decoration: const InputDecoration(
                          labelText: 'Preferred Pickup Date',
                        ),
                        child: Text(
                          _pickupDate.toIso8601String().split('T')[0],
                        ),
                      ),
                    ),
                    const SizedBox(height: 12),
                    TextFormField(
                      controller: _notesController,
                      decoration: const InputDecoration(labelText: 'Notes'),
                      maxLines: 3,
                    ),
                    const SizedBox(height: 16),
                    SizedBox(
                      width: double.infinity,
                      child: ElevatedButton(
                        onPressed: _submitRequest,
                        child: const Text('Submit Pickup Request'),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
          const SizedBox(height: 24),
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    'My Pickup Requests',
                    style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
                  ),
                  const SizedBox(height: 12),
                  if (_myRequests.isEmpty)
                    CommonWidgets.emptyState('No pickup requests yet.')
                  else
                    ..._myRequests.map(
                      (r) => ListTile(
                        leading: CommonWidgets.statusBadge(r.status),
                        title: Text(r.wasteType),
                        subtitle: Text(
                          '${r.zone} | ${r.pickupDate}${r.notes != null ? ' | ${r.notes}' : ''}',
                        ),
                        isThreeLine: r.notes != null && r.notes!.isNotEmpty,
                      ),
                    ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 24),
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    'Report A Missed Collection',
                    style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
                  ),
                  const SizedBox(height: 16),
                  DropdownButtonFormField<String>(
                    initialValue: _missedIssueType,
                    decoration: const InputDecoration(labelText: 'Issue Type'),
                    items: AppConstants.issueTypes
                        .map((i) => DropdownMenuItem(value: i, child: Text(i)))
                        .toList(),
                    onChanged: (v) => setState(() => _missedIssueType = v),
                  ),
                  const SizedBox(height: 12),
                  TextFormField(
                    controller: _missedDescriptionController,
                    decoration: const InputDecoration(labelText: 'Description'),
                    maxLines: 3,
                  ),
                  const SizedBox(height: 16),
                  SizedBox(
                    width: double.infinity,
                    child: ElevatedButton(
                      onPressed: _submitMissedReport,
                      child: const Text('Submit Missed Pickup Report'),
                    ),
                  ),
                  const SizedBox(height: 12),
                  if (_missedReports.isEmpty)
                    CommonWidgets.emptyState('No missed pickup reports yet.')
                  else
                    ..._missedReports.map(
                      (r) => ListTile(
                        leading: CommonWidgets.statusBadge(r.status),
                        title: Text(r.issueType),
                        subtitle: Text('${r.reportDate} | ${r.description}'),
                      ),
                    ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}
