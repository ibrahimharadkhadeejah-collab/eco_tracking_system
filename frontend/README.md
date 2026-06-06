# Eco Tracking System - Frontend

This folder contains the frontend applications for the Eco Tracking System.

## Contents

- **eco_tracking_app/** - Flutter mobile application (cross-platform)
- **standalone.html** - Standalone web version

> **Note:** The web frontend static files (`public/` folder) are now located in `backend/public/` and served by the Express backend server.

## Flutter App Setup

### Prerequisites
- Flutter SDK 3.0+
- Dart 3.0+
- Android SDK (for Android development)
- Xcode (for iOS development on macOS)

### Installation & Running

1. Navigate to the Flutter app:
```bash
cd eco_tracking_app
```

2. Install dependencies:
```bash
flutter pub get
```

3. Run the app:
```bash
# For Android emulator
flutter run

# For iOS simulator (macOS only)
flutter run -d ios

# For web
flutter run -d chrome
```

4. Build for production:
```bash
# Android
flutter build apk

# iOS
flutter build ios

# Web
flutter build web
```

## Web Frontend Setup

The web frontend files in `public/` are served by the backend API server.

### Files
- **admin.html** - Admin dashboard
- **collector.html** - Waste collector interface
- **index.html** - Home page
- **login.html** - Login page
- **request.html** - Request submission form
- **schedule.html** - Schedule view
- **css/styles.css** - Shared styling
- **js/** - JavaScript controllers for each page

### Running

The web frontend is served by the backend at `http://localhost:3000`

## API Integration

Both frontend applications connect to the backend API at:
- Development: `http://localhost:3000/api`
- Production: See backend configuration

### Key API Endpoints
- Authentication: `/api/auth/`
- Requests: `/api/requests/`
- Schedules: `/api/schedules/`
- Notifications: `/api/notifications/`

## Development

- Flutter: See [eco_tracking_app/README.md](./eco_tracking_app/README.md)
- Backend: See [../backend/README.md](../backend/README.md)
