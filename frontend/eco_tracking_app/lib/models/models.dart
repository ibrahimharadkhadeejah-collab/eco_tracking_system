class User {
  final int? id;
  final String fullName;
  final String email;
  final String? phone;
  final String? address;
  final String? zone;
  final String role;

  User({
    this.id,
    required this.fullName,
    required this.email,
    this.phone,
    this.address,
    this.zone,
    required this.role,
  });

  factory User.fromJson(Map<String, dynamic> json) {
    return User(
      id: json['id'],
      fullName: json['fullName'] ?? json['full_name'] ?? '',
      email: json['email'] ?? '',
      phone: json['phone'],
      address: json['address'],
      zone: json['zone'],
      role: json['role'] ?? 'resident',
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'fullName': fullName,
      'email': email,
      'phone': phone,
      'address': address,
      'zone': zone,
      'role': role,
    };
  }

  bool get isAdmin => role == 'admin';
  bool get isResident => role == 'resident';
}

class PickupRequest {
  final int? id;
  final String name;
  final String phone;
  final String address;
  final String zone;
  final String wasteType;
  final String pickupDate;
  final String? notes;
  final String? photoName;
  final String? photoType;
  final String? photoDataUrl;
  final String status;

  PickupRequest({
    this.id,
    required this.name,
    required this.phone,
    required this.address,
    required this.zone,
    required this.wasteType,
    required this.pickupDate,
    this.notes,
    this.photoName,
    this.photoType,
    this.photoDataUrl,
    this.status = 'Pending',
  });

  factory PickupRequest.fromJson(Map<String, dynamic> json) {
    return PickupRequest(
      id: json['id'],
      name: json['name'],
      phone: json['phone'],
      address: json['address'],
      zone: json['zone'],
      wasteType: json['wasteType'] ?? json['waste_type'] ?? '',
      pickupDate: json['pickupDate'] ?? json['pickup_date'] ?? '',
      notes: json['notes'],
      photoName: json['photoName'],
      photoType: json['photoType'],
      photoDataUrl: json['photoDataUrl'],
      status: json['status'] ?? 'Pending',
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'phone': phone,
      'address': address,
      'zone': zone,
      'wasteType': wasteType,
      'pickupDate': pickupDate,
      'notes': notes,
      'photoName': photoName,
      'photoType': photoType,
      'photoDataUrl': photoDataUrl,
      'status': status,
    };
  }
}

class Schedule {
  final int? id;
  final String zone;
  final String dayOfWeek;
  final String startTime;
  final List<String> wasteTypes;
  final String? notes;
  final bool isActive;
  final String? nextCollectionLabel;
  final int? daysUntilCollection;
  final bool isToday;

  Schedule({
    this.id,
    required this.zone,
    required this.dayOfWeek,
    required this.startTime,
    required this.wasteTypes,
    this.notes,
    this.isActive = true,
    this.nextCollectionLabel,
    this.daysUntilCollection,
    this.isToday = false,
  });

  factory Schedule.fromJson(Map<String, dynamic> json) {
    return Schedule(
      id: json['id'],
      zone: json['zone'],
      dayOfWeek: json['dayOfWeek'] ?? json['day_of_week'],
      startTime: json['startTime'] ?? json['start_time'],
      wasteTypes: List<String>.from(json['wasteTypes'] ?? json['waste_types'] ?? []),
      notes: json['notes'],
      isActive: json['isActive'] ?? json['is_active'] ?? true,
      nextCollectionLabel: json['nextCollectionLabel'],
      daysUntilCollection: json['daysUntilCollection'],
      isToday: json['isToday'] ?? false,
    );
  }
}

class ScheduleException {
  final int? id;
  final String zone;
  final String exceptionDate;
  final String exceptionType;
  final String? adjustedStartTime;
  final String? title;
  final String? notes;
  final bool isActive;

  ScheduleException({
    this.id,
    required this.zone,
    required this.exceptionDate,
    required this.exceptionType,
    this.adjustedStartTime,
    this.title,
    this.notes,
    this.isActive = true,
  });

  factory ScheduleException.fromJson(Map<String, dynamic> json) {
    return ScheduleException(
      id: json['id'],
      zone: json['zone'],
      exceptionDate: json['exceptionDate'] ?? json['exception_date'],
      exceptionType: json['exceptionType'] ?? json['exception_type'],
      adjustedStartTime: json['adjustedStartTime'],
      title: json['title'],
      notes: json['notes'],
      isActive: json['isActive'] ?? json['is_active'] ?? true,
    );
  }
}

class MissedPickup {
  final int? id;
  final int? pickupRequestId;
  final String issueType;
  final String reportDate;
  final String description;
  final String status;
  final String? residentName;
  final String? zone;
  final String? phone;
  final String? email;
  final String? wasteType;
  final String? pickupDate;

  MissedPickup({
    this.id,
    this.pickupRequestId,
    required this.issueType,
    required this.reportDate,
    required this.description,
    this.status = 'Open',
    this.residentName,
    this.zone,
    this.phone,
    this.email,
    this.wasteType,
    this.pickupDate,
  });

  factory MissedPickup.fromJson(Map<String, dynamic> json) {
    return MissedPickup(
      id: json['id'],
      pickupRequestId: json['pickupRequestId'] ?? json['pickup_request_id'],
      issueType: json['issueType'] ?? json['issue_type'],
      reportDate: json['reportDate'] ?? json['report_date'],
      description: json['description'],
      status: json['status'] ?? 'Open',
      residentName: json['residentName'],
      zone: json['zone'],
      phone: json['phone'],
      email: json['email'],
      wasteType: json['wasteType'],
      pickupDate: json['pickupDate'],
    );
  }
}

class AppNotification {
  final int? id;
  final String title;
  final String message;
  final String type;

  AppNotification({
    this.id,
    required this.title,
    required this.message,
    required this.type,
  });

  factory AppNotification.fromJson(Map<String, dynamic> json) {
    return AppNotification(
      id: json['id'],
      title: json['title'],
      message: json['message'],
      type: json['type'] ?? 'General',
    );
  }
}

class WasteType {
  final String name;
  final String description;

  WasteType({
    required this.name,
    required this.description,
  });

  factory WasteType.fromJson(Map<String, dynamic> json) {
    return WasteType(
      name: json['name'],
      description: json['description'] ?? '',
    );
  }
}

class Dashboard {
  final int totalRequests;
  final int pendingRequests;
  final int approvedRequests;
  final int completedRequests;
  final int activeZones;
  final List<Schedule> nextCollections;
  final List<ScheduleException> upcomingExceptions;
  final ResidentSummary? residentSummary;
  final Analytics? analytics;

  Dashboard({
    this.totalRequests = 0,
    this.pendingRequests = 0,
    this.approvedRequests = 0,
    this.completedRequests = 0,
    this.activeZones = 0,
    this.nextCollections = const [],
    this.upcomingExceptions = const [],
    this.residentSummary,
    this.analytics,
  });

  factory Dashboard.fromJson(Map<String, dynamic> json) {
    return Dashboard(
      totalRequests: json['totalRequests'] ?? 0,
      pendingRequests: json['pendingRequests'] ?? 0,
      approvedRequests: json['approvedRequests'] ?? 0,
      completedRequests: json['completedRequests'] ?? 0,
      activeZones: json['activeZones'] ?? 0,
      nextCollections: (json['nextCollections'] as List?)
              ?.map((e) => Schedule.fromJson(e))
              .toList() ??
          [],
      upcomingExceptions: (json['upcomingExceptions'] as List?)
              ?.map((e) => ScheduleException.fromJson(e))
              .toList() ??
          [],
      residentSummary: json['residentSummary'] != null
          ? ResidentSummary.fromJson(json['residentSummary'])
          : null,
      analytics:
          json['analytics'] != null ? Analytics.fromJson(json['analytics']) : null,
    );
  }
}

class ResidentSummary {
  final Map<String, int> requestsByStatus;
  final int openMissedReports;
  final List<PickupRequest> recentRequests;
  final List<MissedPickup> recentMissedReports;

  ResidentSummary({
    this.requestsByStatus = const {},
    this.openMissedReports = 0,
    this.recentRequests = const [],
    this.recentMissedReports = const [],
  });

  factory ResidentSummary.fromJson(Map<String, dynamic> json) {
    return ResidentSummary(
      requestsByStatus: Map<String, int>.from(json['requestsByStatus'] ?? {}),
      openMissedReports: json['openMissedReports'] ?? 0,
      recentRequests: (json['recentRequests'] as List?)
              ?.map((e) => PickupRequest.fromJson(e))
              .toList() ??
          [],
      recentMissedReports: (json['recentMissedReports'] as List?)
              ?.map((e) => MissedPickup.fromJson(e))
              .toList() ??
          [],
    );
  }
}

class Analytics {
  final List<ZoneStat> requestsByZone;
  final List<ZoneStat> requestsByWasteType;

  Analytics({
    this.requestsByZone = const [],
    this.requestsByWasteType = const [],
  });

  factory Analytics.fromJson(Map<String, dynamic> json) {
    return Analytics(
      requestsByZone: (json['requestsByZone'] as List?)
              ?.map((e) => ZoneStat.fromJson(e))
              .toList() ??
          [],
      requestsByWasteType: (json['requestsByWasteType'] as List?)
              ?.map((e) => ZoneStat.fromJson(e))
              .toList() ??
          [],
    );
  }
}

class ZoneStat {
  final String zone;
  final String? wasteType;
  final int count;

  ZoneStat({
    this.zone = '',
    this.wasteType,
    this.count = 0,
  });

  factory ZoneStat.fromJson(Map<String, dynamic> json) {
    return ZoneStat(
      zone: json['zone'] ?? '',
      wasteType: json['wasteType'],
      count: json['count'] ?? 0,
    );
  }
}