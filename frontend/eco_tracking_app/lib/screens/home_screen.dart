import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../providers/auth_provider.dart';
import '../providers/dashboard_provider.dart';

class HomeScreen extends StatelessWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final auth = context.watch<AuthProvider>();
    final dashboard = context.watch<DashboardProvider>();

    return Scaffold(
      appBar: AppBar(
        title: const Text('Eco Tracking Dashboard'),
        backgroundColor: Colors.green,
        foregroundColor: Colors.white,
        actions: [
          IconButton(
            icon: const Icon(Icons.logout),
            onPressed: () async {
              await context.read<AuthProvider>().logout();
              if (!context.mounted) return;
              Navigator.pushReplacementNamed(context, '/');
            },
          ),
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(24.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Welcome Back, ${auth.user?.fullName ?? "User"}!',
              style: TextStyle(
                fontSize: 24,
                fontWeight: FontWeight.bold,
                color: Colors.green[800],
              ),
            ),
            const Text(
              'Manage your tracking, logistics, and premium payments.',
            ),
            const SizedBox(height: 32),

            const Text(
              'Quick Status Overview',
              style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 12),
            Row(
              children: [
                Expanded(
                  child: _buildMetricCard(
                    context,
                    title: 'Active Zones',
                    value: '${dashboard.dashboard?.activeZones ?? 0}',
                    icon: Icons.alt_route,
                    color: Colors.blue,
                  ),
                ),
                const SizedBox(width: 16),
                Expanded(
                  child: _buildMetricCard(
                    context,
                    title: 'System Status',
                    value: 'Online',
                    icon: Icons.check_circle_outline,
                    color: Colors.green,
                  ),
                ),
              ],
            ),
            const Divider(height: 48),

            const Text(
              'Available Services',
              style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 12),

            Card(
              elevation: 2,
              child: ListTile(
                leading: const Icon(
                  Icons.calendar_month_outlined,
                  color: Colors.green,
                  size: 32,
                ),
                title: const Text('Collection Schedule'),
                subtitle: const Text(
                  'View pickup schedules and notifications.',
                ),
                trailing: const Icon(Icons.arrow_forward_ios, size: 16),
                onTap: () {
                  Navigator.pushNamed(context, '/schedule');
                },
              ),
            ),
            const SizedBox(height: 12),

            Card(
              elevation: 2,
              child: ListTile(
                leading: const Icon(
                  Icons.delete_outline,
                  color: Colors.orange,
                  size: 32,
                ),
                title: const Text('Request Pickup'),
                subtitle: const Text(
                  'Schedule a garbage pickup or report missed collection.',
                ),
                trailing: const Icon(Icons.arrow_forward_ios, size: 16),
                onTap: () {
                  Navigator.pushNamed(context, '/request');
                },
              ),
            ),
            const SizedBox(height: 12),

            Card(
              elevation: 2,
              child: ListTile(
                leading: const Icon(
                  Icons.map_outlined,
                  color: Colors.green,
                  size: 32,
                ),
                title: const Text('Live Collection Map Tracking'),
                subtitle: const Text(
                  'View trash collection trucks and service routes.',
                ),
                trailing: const Icon(Icons.arrow_forward_ios, size: 16),
                onTap: () {
                  Navigator.pushNamed(context, '/collector');
                },
              ),
            ),
            const SizedBox(height: 12),

            Card(
              elevation: 2,
              child: ListTile(
                leading: const Icon(
                  Icons.payment_outlined,
                  color: Colors.teal,
                  size: 32,
                ),
                title: const Text('Paymongo Contribution Fee'),
                subtitle: const Text(
                  'Process monthly service settlements via GCash, Maya, or Card.',
                ),
                trailing: const Icon(Icons.arrow_forward_ios, size: 16),
                onTap: () {
                  Navigator.pushNamed(context, '/payment');
                },
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildMetricCard(
    BuildContext context, {
    required String title,
    required String value,
    required IconData icon,
    required Color color,
  }) {
    return Card(
      elevation: 1,
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Icon(icon, color: color, size: 28),
            const SizedBox(height: 12),
            Text(
              value,
              style: const TextStyle(fontSize: 22, fontWeight: FontWeight.bold),
            ),
            Text(
              title,
              style: TextStyle(color: Colors.grey[600], fontSize: 13),
            ),
          ],
        ),
      ),
    );
  }
}
