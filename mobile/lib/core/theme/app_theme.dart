import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

/// Lumina Commerce Design System - Premium Contemporary E-commerce
/// Colors: Primary #1C1917 (near-black), Accent #A16207 (gold/amber)
/// Typography: Cormorant (headings), Montserrat (body)

class AppTheme {
  // Premium Color Palette (matching web design system)
  static const Color primary = Color(0xFF1C1917);
  static const Color primaryDark = Color(0xFF12100F);
  static const Color primaryLight = Color(0xFF2A2623);
  static const Color onPrimary = Color(0xFFFFFFFF);

  static const Color secondary = Color(0xFF44403C);
  static const Color onSecondary = Color(0xFFFFFFFF);

  static const Color accent = Color(0xFFA16207);
  static const Color accentLight = Color(0xFFD97706);
  static const Color onAccent = Color(0xFFFFFFFF);

  static const Color background = Color(0xFFFAFAF9);
  static const Color backgroundDark = Color(0xFF12100F);

  static const Color foreground = Color(0xFF0C0A09);
  static const Color foregroundDark = Color(0xFFFAFAF9);

  static const Color card = Color(0xFFFFFFFF);
  static const Color cardDark = Color(0xFF181614);

  static const Color muted = Color(0xFFE8ECF0);
  static const Color mutedDark = Color(0xFF2A2623);

  static const Color mutedForeground = Color(0xFF475569);
  static const Color mutedForegroundDark = Color(0xFF9CA3AF);

  static const Color border = Color(0xFFD6D3D1);
  static const Color borderDark = Color(0xFF423835);

  static const Color destructive = Color(0xFFDC2626);
  static const Color onDestructive = Color(0xFFFFFFFF);

  static const Color success = Color(0xFF059669);
  static const Color successLight = Color(0xFFD1FAE5);

  static const Color warning = Color(0xFFD97706);
  static const Color warningLight = Color(0xFFFEF3C7);

  static const Color info = Color(0xFF2563EB);
  static const Color infoLight = Color(0xFFDBEAFE);

  // Light Theme
  static ThemeData lightTheme() {
    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.light,
      colorScheme: const ColorScheme.light(
        primary: primary,
        onPrimary: onPrimary,
        secondary: secondary,
        onSecondary: onSecondary,
        tertiary: accent,
        onTertiary: onAccent,
        surface: card,
        background: background,
        onBackground: foreground,
        error: destructive,
        onError: onDestructive,
      ),
      scaffoldBackgroundColor: background,
      appBarTheme: const AppBarTheme(
        backgroundColor: Colors.transparent,
        elevation: 0,
        centerTitle: false,
        scrolledUnderElevation: 0,
      ),
      cardTheme: const CardTheme(
        color: card,
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.all(Radius.circular(16)),
          side: BorderSide(color: border),
        ),
      ),
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: primary,
          foregroundColor: onPrimary,
          elevation: 0,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.all(Radius.circular(12)),
          ),
          padding: const EdgeInsets.symmetric(vertical: 16),
          textStyle: const TextStyle(
            fontSize: 16,
            fontWeight: FontWeight.w600,
            fontFamily: 'Montserrat',
          ),
        ),
      ),
      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(
          foregroundColor: primary,
          side: const BorderSide(color: border),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.all(Radius.circular(12)),
          ),
          padding: const EdgeInsets.symmetric(vertical: 16),
          textStyle: const TextStyle(
            fontSize: 16,
            fontWeight: FontWeight.w600,
            fontFamily: 'Montserrat',
          ),
        ),
      ),
      textButtonTheme: TextButtonThemeData(
        style: TextButton.styleFrom(
          foregroundColor: primary,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.all(Radius.circular(8)),
          ),
          textStyle: const TextStyle(
            fontSize: 14,
            fontWeight: FontWeight.w500,
            fontFamily: 'Montserrat',
          ),
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: card,
        border: OutlineInputBorder(
          borderRadius: BorderRadius.all(Radius.circular(12)),
          borderSide: const BorderSide(color: border),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.all(Radius.circular(12)),
          borderSide: const BorderSide(color: border),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.all(Radius.circular(12)),
          borderSide: const BorderSide(color: primary, width: 2),
        ),
        errorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.all(Radius.circular(12)),
          borderSide: const BorderSide(color: destructive),
        ),
        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 16),
      ),
      bottomNavigationBarTheme: const BottomNavigationBarThemeData(
        backgroundColor: card,
        elevation: 8,
        type: BottomNavigationBarType.fixed,
        selectedItemColor: primary,
        unselectedItemColor: mutedForeground,
        showSelectedLabels: true,
        showUnselectedLabels: true,
        selectedLabelStyle: TextStyle(
          fontSize: 12,
          fontWeight: FontWeight.w600,
          fontFamily: 'Montserrat',
        ),
        unselectedLabelStyle: TextStyle(
          fontSize: 12,
          fontWeight: FontWeight.w500,
          fontFamily: 'Montserrat',
        ),
      ),
      textTheme: _textTheme,
      primaryTextTheme: _textTheme,
    );
  }

  // Dark Theme
  static ThemeData darkTheme() {
    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.dark,
      colorScheme: const ColorScheme.dark(
        primary: foregroundDark,
        onPrimary: primary,
        secondary: secondary,
        onSecondary: onSecondary,
        tertiary: accent,
        onTertiary: onAccent,
        surface: cardDark,
        background: backgroundDark,
        onBackground: foregroundDark,
        error: destructive,
        onError: onDestructive,
      ),
      scaffoldBackgroundColor: backgroundDark,
      appBarTheme: const AppBarTheme(
        backgroundColor: Colors.transparent,
        elevation: 0,
        centerTitle: false,
        scrolledUnderElevation: 0,
      ),
      cardTheme: const CardTheme(
        color: cardDark,
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.all(Radius.circular(16)),
          side: BorderSide(color: borderDark),
        ),
      ),
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: foregroundDark,
          foregroundColor: primary,
          elevation: 0,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.all(Radius.circular(12)),
          ),
          padding: const EdgeInsets.symmetric(vertical: 16),
          textStyle: const TextStyle(
            fontSize: 16,
            fontWeight: FontWeight.w600,
            fontFamily: 'Montserrat',
          ),
        ),
      ),
      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(
          foregroundColor: foregroundDark,
          side: const BorderSide(color: borderDark),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.all(Radius.circular(12)),
          ),
          padding: const EdgeInsets.symmetric(vertical: 16),
          textStyle: const TextStyle(
            fontSize: 16,
            fontWeight: FontWeight.w600,
            fontFamily: 'Montserrat',
          ),
        ),
      ),
      textButtonTheme: TextButtonThemeData(
        style: TextButton.styleFrom(
          foregroundColor: foregroundDark,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.all(Radius.circular(8)),
          ),
          textStyle: const TextStyle(
            fontSize: 14,
            fontWeight: FontWeight.w500,
            fontFamily: 'Montserrat',
          ),
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: cardDark,
        border: OutlineInputBorder(
          borderRadius: BorderRadius.all(Radius.circular(12)),
          borderSide: const BorderSide(color: borderDark),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.all(Radius.circular(12)),
          borderSide: const BorderSide(color: borderDark),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.all(Radius.circular(12)),
          borderSide: const BorderSide(color: foregroundDark, width: 2),
        ),
        errorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.all(Radius.circular(12)),
          borderSide: const BorderSide(color: destructive),
        ),
        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 16),
      ),
      bottomNavigationBarTheme: const BottomNavigationBarThemeData(
        backgroundColor: cardDark,
        elevation: 8,
        type: BottomNavigationBarType.fixed,
        selectedItemColor: foregroundDark,
        unselectedItemColor: mutedForegroundDark,
        showSelectedLabels: true,
        showUnselectedLabels: true,
      ),
      textTheme: _textTheme,
      primaryTextTheme: _textTheme,
    );
  }

  static const TextTheme _textTheme = TextTheme(
    displayLarge: TextStyle(
      fontFamily: 'Cormorant',
      fontSize: 48,
      fontWeight: FontWeight.bold,
      color: foreground,
      height: 1.1,
    ),
    displayMedium: TextStyle(
      fontFamily: 'Cormorant',
      fontSize: 36,
      fontWeight: FontWeight.bold,
      color: foreground,
      height: 1.2,
    ),
    displaySmall: TextStyle(
      fontFamily: 'Cormorant',
      fontSize: 30,
      fontWeight: FontWeight.w700,
      color: foreground,
      height: 1.2,
    ),
    headlineLarge: TextStyle(
      fontFamily: 'Cormorant',
      fontSize: 32,
      fontWeight: FontWeight.bold,
      color: foreground,
      height: 1.2,
    ),
    headlineMedium: TextStyle(
      fontFamily: 'Cormorant',
      fontSize: 28,
      fontWeight: FontWeight.bold,
      color: foreground,
      height: 1.3,
    ),
    headlineSmall: TextStyle(
      fontFamily: 'Cormorant',
      fontSize: 24,
      fontWeight: FontWeight.bold,
      color: foreground,
      height: 1.3,
    ),
    titleLarge: TextStyle(
      fontFamily: 'Montserrat',
      fontSize: 18,
      fontWeight: FontWeight.w600,
      color: foreground,
    ),
    titleMedium: TextStyle(
      fontFamily: 'Montserrat',
      fontSize: 16,
      fontWeight: FontWeight.w600,
      color: foreground,
    ),
    titleSmall: TextStyle(
      fontFamily: 'Montserrat',
      fontSize: 14,
      fontWeight: FontWeight.w600,
      color: foreground,
    ),
    bodyLarge: TextStyle(
      fontFamily: 'Montserrat',
      fontSize: 16,
      fontWeight: FontWeight.w400,
      color: foreground,
      height: 1.5,
    ),
    bodyMedium: TextStyle(
      fontFamily: 'Montserrat',
      fontSize: 14,
      fontWeight: FontWeight.w400,
      color: foreground,
      height: 1.5,
    ),
    bodySmall: TextStyle(
      fontFamily: 'Montserrat',
      fontSize: 12,
      fontWeight: FontWeight.w400,
      color: mutedForeground,
      height: 1.5,
    ),
    labelLarge: TextStyle(
      fontFamily: 'Montserrat',
      fontSize: 14,
      fontWeight: FontWeight.w500,
      color: foreground,
    ),
    labelMedium: TextStyle(
      fontFamily: 'Montserrat',
      fontSize: 12,
      fontWeight: FontWeight.w500,
      color: foreground,
    ),
    labelSmall: TextStyle(
      fontFamily: 'Montserrat',
      fontSize: 10,
      fontWeight: FontWeight.w500,
      color: mutedForeground,
    ),
  );
}
