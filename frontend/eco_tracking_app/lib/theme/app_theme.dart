import 'package:flutter/material.dart';

class AppTheme {
  static const Color primaryColor = Color(0xFF2c5530);
  static const Color secondaryColor = Color(0xFF4a7c4f);
  static const Color accentColor = Color(0xFF7cb342);
  static const Color backgroundColor = Color(0xFFf5f5f5);
  static const Color surfaceColor = Colors.white;
  static const Color errorColor = Color(0xFFd32f2f);
  static const Color warningColor = Color(0xFFff9800);
  static const Color successColor = Color(0xFF4caf50);
  static const Color textPrimary = Color(0xFF212121);
  static const Color textSecondary = Color(0xFF757575);

  static ThemeData get theme {
    return ThemeData(
      useMaterial3: true,
      colorScheme: ColorScheme.fromSeed(
        seedColor: primaryColor,
        primary: primaryColor,
        secondary: secondaryColor,
        surface: surfaceColor,
        error: errorColor,
      ),
      scaffoldBackgroundColor: backgroundColor,
      appBarTheme: const AppBarTheme(
        backgroundColor: primaryColor,
        foregroundColor: Colors.white,
        elevation: 0,
      ),
      cardTheme: CardThemeData(
        color: surfaceColor,
        elevation: 2,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      ),
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: primaryColor,
          foregroundColor: Colors.white,
          padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 12),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
        ),
      ),
      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(
          foregroundColor: primaryColor,
          padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 12),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
          side: const BorderSide(color: primaryColor),
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: Colors.white,
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(8),
          borderSide: const BorderSide(color: Colors.grey),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(8),
          borderSide: const BorderSide(color: Colors.grey),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(8),
          borderSide: const BorderSide(color: primaryColor, width: 2),
        ),
        contentPadding: const EdgeInsets.symmetric(
          horizontal: 16,
          vertical: 12,
        ),
      ),
      chipTheme: ChipThemeData(
        backgroundColor: Colors.grey[200],
        labelStyle: const TextStyle(color: textPrimary),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      ),
    );
  }
}

class AppConstants {
  static const List<String> zones = [
    'North Zone',
    'South Zone',
    'East Zone',
    'West Zone',
  ];

  static const List<String> daysOfWeek = [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
  ];

  static const List<String> wasteTypes = [
    'Biodegradable',
    'Residual',
    'Recyclable',
    'Hazardous',
    'Bulky',
  ];

  static const List<String> exceptionTypes = [
    'Holiday',
    'Delayed',
    'Cancelled',
    'Special Collection',
  ];

  static const List<String> requestStatuses = [
    'Pending',
    'Approved',
    'Completed',
    'Cancelled',
  ];

  static const List<String> missedReportStatuses = [
    'Open',
    'In Review',
    'Resolved',
  ];

  static const List<String> issueTypes = [
    'Missed Street',
    'Partial Collection',
    'Schedule Delay',
    'Other',
  ];
}
