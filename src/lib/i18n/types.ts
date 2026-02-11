export type Locale = "en" | "he";

export type TranslationKeys = {
  // Common
  "common.appName": string;
  "common.save": string;
  "common.cancel": string;
  "common.delete": string;
  "common.edit": string;
  "common.create": string;
  "common.search": string;
  "common.loading": string;
  "common.noResults": string;
  "common.back": string;
  "common.actions": string;
  "common.status": string;
  "common.active": string;
  "common.inactive": string;
  "common.yes": string;
  "common.no": string;
  "common.confirm": string;
  "common.close": string;
  "common.view": string;
  "common.add": string;
  "common.name": string;
  "common.email": string;
  "common.phone": string;
  "common.address": string;
  "common.description": string;
  "common.priority": string;
  "common.all": string;

  // Auth
  "auth.login": string;
  "auth.logout": string;
  "auth.email": string;
  "auth.password": string;
  "auth.signIn": string;
  "auth.signOut": string;
  "auth.welcome": string;
  "auth.invalidCredentials": string;

  // Nav
  "nav.dashboard": string;
  "nav.properties": string;
  "nav.locations": string;
  "nav.checkpoints": string;
  "nav.tours": string;
  "nav.incidents": string;
  "nav.tasks": string;
  "nav.scanHistory": string;
  "nav.guards": string;
  "nav.companies": string;
  "nav.monitor": string;
  "nav.reports": string;
  "nav.parking": string;

  // Dashboard
  "dashboard.welcome": string;
  "dashboard.subtitle": string;
  "dashboard.totalProperties": string;
  "dashboard.activeTours": string;
  "dashboard.openIncidents": string;
  "dashboard.guardsOnDuty": string;
  "dashboard.recentActivity": string;
  "dashboard.systemStatus": string;

  // Companies
  "companies.title": string;
  "companies.new": string;
  "companies.edit": string;
  "companies.name": string;
  "companies.address": string;
  "companies.phone": string;
  "companies.email": string;
  "companies.logo": string;

  // Properties
  "properties.title": string;
  "properties.new": string;
  "properties.edit": string;
  "properties.name": string;
  "properties.address": string;
  "properties.gpsRadius": string;
  "properties.timezone": string;
  "properties.postOrders": string;
  "properties.units": string;
  "properties.checkpoints": string;
  "properties.tours": string;

  // Post Orders
  "postOrders.title": string;
  "postOrders.new": string;
  "postOrders.content": string;

  // Units
  "units.title": string;
  "units.new": string;
  "units.identifier": string;
  "units.floor": string;

  // Incidents
  "incidents.title": string;
  "incidents.new": string;
  "incidents.severity": string;
  "incidents.category": string;
  "incidents.urgency": string;
  "incidents.reportedBy": string;
  "incidents.closingNotes": string;

  // Tasks
  "tasks.title": string;
  "tasks.new": string;
  "tasks.assignedTo": string;
  "tasks.dueAt": string;
  "tasks.reminder": string;

  // Officer
  "officer.startShift": string;
  "officer.endShift": string;
  "officer.patrol": string;
  "officer.report": string;
  "officer.tasks": string;
  "officer.postOrders": string;
  "officer.parking": string;
  "officer.selectProperty": string;
  "officer.arrive": string;
  "officer.shiftActive": string;
  "officer.scanCheckpoint": string;
  "officer.gpsVerified": string;
  "officer.gpsNotVerified": string;
  "officer.startPatrol": string;
  "officer.gpsAcquiring": string;
  "officer.gpsUnavailable": string;
  "officer.gpsTrackingLost": string;
  "officer.pointAtQr": string;
  "officer.cameraPermission": string;
  "officer.noActiveShift": string;
  "officer.startShiftFirst": string;

  // Monitor
  "monitor.title": string;
  "monitor.liveFeed": string;
  "monitor.officerTracker": string;
  "monitor.gpsMap": string;
  "monitor.closeIssue": string;

  // Reports
  "reports.title": string;
  "reports.dar": string;
  "reports.checkpointTimeline": string;
  "reports.propertyDamage": string;
  "reports.generate": string;
  "reports.download": string;
  "reports.email": string;

  // Parking
  "parking.title": string;
  "parking.vehicles": string;
  "parking.violations": string;
  "parking.permits": string;
  "parking.lookup": string;
  "parking.licensePlate": string;
  "parking.warn": string;
  "parking.tow": string;
  "parking.reportViolation": string;

  // Urgency levels
  "urgency.routine": string;
  "urgency.elevated": string;
  "urgency.urgent": string;

  // Categories
  "category.security": string;
  "category.maintenance": string;
  "category.parking": string;

  // Shift
  "shift.active": string;
  "shift.completed": string;
  "shift.abandoned": string;

  // Offline
  "offline.indicator": string;
  "offline.syncing": string;
  "offline.pendingSync": string;
  "offline.syncComplete": string;

  // Form labels (parking/vehicle)
  "parking.editVehicle": string;
  "parking.addVehicle": string;
  "parking.issuePermit": string;

  // Invitations
  "invitations.title": string;
  "invitations.invite": string;
  "invitations.pending": string;
  "invitations.accepted": string;
  "invitations.expired": string;
  "invitations.revoked": string;
  "invitations.resend": string;
  "invitations.setPassword": string;
  "invitations.emailSent": string;
  "invitations.acceptInvite": string;

  // Analytics
  "analytics.tourCompletion": string;
  "analytics.scansPerHour": string;
  "analytics.incidentTrends": string;
  "analytics.last7Days": string;
  "analytics.last24Hours": string;
  "analytics.noData": string;

  // Monitor (sound)
  "monitor.soundAlerts": string;
  "monitor.soundEnabled": string;
  "monitor.soundDisabled": string;

  // Roles
  "roles.admin": string;
  "roles.supervisor": string;
  "roles.propertyAdmin": string;
  "roles.guard": string;

  // AI Agent
  "nav.agent": string;
  "agent.title": string;
  "agent.thinking": string;
  "agent.ready": string;
  "agent.welcomeTitle": string;
  "agent.welcomeDescription": string;
  "agent.placeholder": string;
  "agent.disclaimer": string;
  "agent.history": string;
  "agent.noHistory": string;
  "agent.newChat": string;
};

export type TranslationKey = keyof TranslationKeys;
