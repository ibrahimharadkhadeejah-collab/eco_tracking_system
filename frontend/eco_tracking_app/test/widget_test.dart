import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:eco_tracking_app/main.dart';

void main() {
  testWidgets('App renders login screen', (WidgetTester tester) async {
    SharedPreferences.setMockInitialValues({});

    await tester.pumpWidget(const EcoTrackingApp());

    expect(find.text('Eco Tracking System'), findsOneWidget);
    expect(find.text('LOGIN'), findsOneWidget);
  });
}
