import 'package:flutter/material.dart';
import '../services/api_client.dart';
import '../utils/checkout_launcher.dart';

class PaymentScreen extends StatefulWidget {
  const PaymentScreen({super.key});

  @override
  State<PaymentScreen> createState() => _PaymentScreenState();
}

class _PaymentScreenState extends State<PaymentScreen> {
  final _formKey = GlobalKey<FormState>();
  final _amountController = TextEditingController(text: "500.00");
  final _nameController = TextEditingController();
  final _emailController = TextEditingController();

  String _selectedMethod = 'gcash';
  bool _isProcessing = false;

  @override
  void dispose() {
    _amountController.dispose();
    _nameController.dispose();
    _emailController.dispose();
    super.dispose();
  }

  Future<void> _processPayment() async {
    if (!_formKey.currentState!.validate()) return;

    setState(() => _isProcessing = true);

    try {
      final amount = double.tryParse(_amountController.text);
      if (amount == null || amount <= 0) {
        if (!mounted) return;
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Please enter a valid amount.'),
            backgroundColor: Colors.red,
          ),
        );
        setState(() => _isProcessing = false);
        return;
      }

      final paymentData = {
        'amount': amount,
        'currency': 'PHP',
        'payment_method_type': _selectedMethod,
        'billing': {
          'name': _nameController.text.trim(),
          'email': _emailController.text.trim(),
        },
      };

      final response = await apiClient.post(
        '/api/payments/checkout',
        paymentData,
      );

      if (!mounted) return;
      final checkoutUrl = response['checkout_url'] as String?;
      final referenceNumber = response['reference_number'] ?? 'PAY-UNKNOWN';

      if (checkoutUrl == null || checkoutUrl.isEmpty) {
        throw ApiException(
          'Payment provider did not return a checkout URL.',
          502,
        );
      }

      final opened = await openCheckoutUrl(checkoutUrl);
      if (!mounted) return;

      _showCheckoutDialog(referenceNumber, checkoutUrl, opened: opened);
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('$e'), backgroundColor: Colors.red),
      );
    } finally {
      if (mounted) setState(() => _isProcessing = false);
    }
  }

  void _showCheckoutDialog(
    String refNumber,
    String checkoutUrl, {
    required bool opened,
  }) {
    showDialog(
      context: context,
      barrierDismissible: true,
      builder: (BuildContext context) {
        return AlertDialog(
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(16),
          ),
          title: const Row(
            children: [
              Icon(Icons.open_in_new, color: Colors.green, size: 28),
              SizedBox(width: 8),
              Text('Checkout Created'),
            ],
          ),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                opened
                    ? 'PayMongo checkout opened in a new tab. Complete the payment there.'
                    : 'Open this PayMongo checkout URL to complete payment.',
              ),
              const SizedBox(height: 16),
              Text(
                'Amount: \u20B1${_amountController.text}',
                style: const TextStyle(fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 4),
              Text(
                'Ref: $refNumber',
                style: const TextStyle(color: Colors.grey, fontSize: 13),
              ),
              if (!opened) ...[
                const SizedBox(height: 12),
                SelectableText(
                  checkoutUrl,
                  style: const TextStyle(fontSize: 12),
                ),
              ],
            ],
          ),
          actions: [
            TextButton(
              onPressed: () async {
                await openCheckoutUrl(checkoutUrl);
              },
              child: const Text('OPEN CHECKOUT'),
            ),
            TextButton(
              onPressed: () {
                Navigator.of(context).pop();
                Navigator.pushReplacementNamed(context, '/home');
              },
              child: const Text(
                'DONE',
                style: TextStyle(
                  color: Colors.green,
                  fontWeight: FontWeight.bold,
                ),
              ),
            ),
          ],
        );
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Paymongo Premium Checkout'),
        backgroundColor: Colors.green,
        foregroundColor: Colors.white,
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(24.0),
        child: Form(
          key: _formKey,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Card(
                color: Colors.green[50],
                elevation: 0,
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Padding(
                  padding: const EdgeInsets.all(20.0),
                  child: Column(
                    children: [
                      const Text(
                        'Total Contribution Fee',
                        style: TextStyle(fontSize: 14, color: Colors.green),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        '\u20B1 ${_amountController.text}',
                        style: const TextStyle(
                          fontSize: 32,
                          fontWeight: FontWeight.bold,
                          color: Colors.green,
                        ),
                      ),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 24),

              const Text(
                'Select Payment Method',
                style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16),
              ),
              const SizedBox(height: 12),

              Row(
                children: [
                  Expanded(
                    child: ChoiceChip(
                      label: const Center(child: Text('GCash')),
                      selected: _selectedMethod == 'gcash',
                      selectedColor: Colors.green[100],
                      onSelected: (selected) {
                        if (selected) setState(() => _selectedMethod = 'gcash');
                      },
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: ChoiceChip(
                      label: const Center(child: Text('Maya')),
                      selected: _selectedMethod == 'paymaya',
                      selectedColor: Colors.green[100],
                      onSelected: (selected) {
                        if (selected) {
                          setState(() => _selectedMethod = 'paymaya');
                        }
                      },
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: ChoiceChip(
                      label: const Center(child: Text('Card')),
                      selected: _selectedMethod == 'card',
                      selectedColor: Colors.green[100],
                      onSelected: (selected) {
                        if (selected) setState(() => _selectedMethod = 'card');
                      },
                    ),
                  ),
                ],
              ),
              const Divider(height: 40),

              const Text(
                'Billing Information',
                style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16),
              ),
              const SizedBox(height: 16),

              TextFormField(
                controller: _nameController,
                decoration: const InputDecoration(
                  labelText: 'Full Name',
                  border: OutlineInputBorder(),
                  prefixIcon: Icon(Icons.person_outline),
                ),
                validator: (value) => value == null || value.isEmpty
                    ? 'Please enter your name'
                    : null,
              ),
              const SizedBox(height: 16),

              TextFormField(
                controller: _emailController,
                keyboardType: TextInputType.emailAddress,
                decoration: const InputDecoration(
                  labelText: 'Email Address',
                  border: OutlineInputBorder(),
                  prefixIcon: Icon(Icons.email_outlined),
                ),
                validator: (value) => value == null || value.isEmpty
                    ? 'Please enter your email'
                    : null,
              ),
              const SizedBox(height: 32),

              ElevatedButton(
                onPressed: _isProcessing ? null : _processPayment,
                style: ElevatedButton.styleFrom(
                  backgroundColor: Colors.green,
                  foregroundColor: Colors.white,
                  padding: const EdgeInsets.symmetric(vertical: 16),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(8),
                  ),
                ),
                child: _isProcessing
                    ? const SizedBox(
                        height: 20,
                        width: 20,
                        child: CircularProgressIndicator(
                          strokeWidth: 2,
                          color: Colors.white,
                        ),
                      )
                    : const Text(
                        'PROCEED TO SECURE PAYMENT',
                        style: TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
