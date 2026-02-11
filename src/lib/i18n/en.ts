import type { TranslationKeys } from "./types";

export const en: TranslationKeys = {
  // Common
  "common.appName": "GuardPro",
  "common.save": "Save",
  "common.cancel": "Cancel",
  "common.delete": "Delete",
  "common.edit": "Edit",
  "common.create": "Create",
  "common.search": "Search...",
  "common.loading": "Loading...",
  "common.noResults": "No results found",
  "common.back": "Back",
  "common.actions": "Actions",
  "common.status": "Status",
  "common.active": "Active",
  "common.inactive": "Inactive",
  "common.yes": "Yes",
  "common.no": "No",
  "common.confirm": "Confirm",
  "common.close": "Close",
  "common.view": "View",
  "common.add": "Add",
  "common.name": "Name",
  "common.email": "Email",
  "common.phone": "Phone",
  "common.address": "Address",
  "common.description": "Description",
  "common.priority": "Priority",
  "common.all": "All",

  // Auth
  "auth.login": "Login",
  "auth.logout": "Logout",
  "auth.email": "Email",
  "auth.password": "Password",
  "auth.signIn": "Sign In",
  "auth.signOut": "Sign Out",
  "auth.welcome": "Welcome to GuardPro",
  "auth.invalidCredentials": "Invalid email or password",

  // Nav
  "nav.dashboard": "Dashboard",
  "nav.properties": "Properties",
  "nav.locations": "Locations",
  "nav.checkpoints": "Checkpoints",
  "nav.tours": "Tours",
  "nav.incidents": "Incidents",
  "nav.tasks": "Tasks",
  "nav.scanHistory": "Scan History",
  "nav.guards": "Guards",
  "nav.companies": "Companies",
  "nav.monitor": "Issue Monitor",
  "nav.reports": "Reports",
  "nav.parking": "Parking",

  // Dashboard
  "dashboard.welcome": "Welcome back",
  "dashboard.subtitle": "Here is what is happening with your operations today.",
  "dashboard.totalProperties": "Total Properties",
  "dashboard.activeTours": "Active Tours",
  "dashboard.openIncidents": "Open Incidents",
  "dashboard.guardsOnDuty": "Guards on Duty",
  "dashboard.recentActivity": "Recent Activity",
  "dashboard.systemStatus": "System Status",

  // Companies
  "companies.title": "Companies",
  "companies.new": "New Company",
  "companies.edit": "Edit Company",
  "companies.name": "Company Name",
  "companies.address": "Address",
  "companies.phone": "Phone",
  "companies.email": "Email",
  "companies.logo": "Logo",

  // Properties
  "properties.title": "Properties",
  "properties.new": "New Property",
  "properties.edit": "Edit Property",
  "properties.name": "Property Name",
  "properties.address": "Address",
  "properties.gpsRadius": "GPS Radius (m)",
  "properties.timezone": "Timezone",
  "properties.postOrders": "Post Orders",
  "properties.units": "Units",
  "properties.checkpoints": "Checkpoints",
  "properties.tours": "Tours",

  // Post Orders
  "postOrders.title": "Post Orders",
  "postOrders.new": "New Post Order",
  "postOrders.content": "Content",

  // Units
  "units.title": "Units",
  "units.new": "New Unit",
  "units.identifier": "Unit Identifier",
  "units.floor": "Floor",

  // Incidents
  "incidents.title": "Incidents",
  "incidents.new": "New Incident",
  "incidents.severity": "Severity",
  "incidents.category": "Category",
  "incidents.urgency": "Urgency",
  "incidents.reportedBy": "Reported By",
  "incidents.closingNotes": "Closing Notes",

  // Tasks
  "tasks.title": "Tasks",
  "tasks.new": "New Task",
  "tasks.assignedTo": "Assigned To",
  "tasks.dueAt": "Due Date",
  "tasks.reminder": "Reminder",

  // Officer
  "officer.startShift": "Start Shift",
  "officer.endShift": "End Shift",
  "officer.patrol": "Patrol",
  "officer.report": "Report",
  "officer.tasks": "Tasks",
  "officer.postOrders": "Post Orders",
  "officer.parking": "Parking",
  "officer.selectProperty": "Select Property",
  "officer.arrive": "Arrive",
  "officer.shiftActive": "Shift Active",
  "officer.scanCheckpoint": "Scan Checkpoint",
  "officer.gpsVerified": "GPS Verified",
  "officer.gpsNotVerified": "GPS Not Verified",
  "officer.startPatrol": "Start Patrol",
  "officer.gpsAcquiring": "Acquiring GPS...",
  "officer.gpsUnavailable": "GPS unavailable",
  "officer.gpsTrackingLost": "GPS tracking lost — location updates paused",
  "officer.pointAtQr": "Point camera at QR code",
  "officer.cameraPermission": "Camera access denied. Use manual entry.",
  "officer.noActiveShift": "No active shift",
  "officer.startShiftFirst": "Start a shift from the Home tab first",

  // Monitor
  "monitor.title": "Issue Monitor",
  "monitor.liveFeed": "Live Feed",
  "monitor.officerTracker": "Officer Tracker",
  "monitor.gpsMap": "GPS Map",
  "monitor.closeIssue": "Close Issue",

  // Reports
  "reports.title": "Reports",
  "reports.dar": "Daily Activity Report",
  "reports.checkpointTimeline": "Checkpoint Timeline",
  "reports.propertyDamage": "Property Damage Report",
  "reports.generate": "Generate Report",
  "reports.download": "Download PDF",
  "reports.email": "Email Report",

  // Parking
  "parking.title": "Parking",
  "parking.vehicles": "Vehicles",
  "parking.violations": "Violations",
  "parking.permits": "Permits",
  "parking.lookup": "Plate Lookup",
  "parking.licensePlate": "License Plate",
  "parking.warn": "Issue Warning",
  "parking.tow": "Request Tow",
  "parking.reportViolation": "Report Violation",

  // Urgency
  "urgency.routine": "Routine",
  "urgency.elevated": "Elevated",
  "urgency.urgent": "Urgent",

  // Categories
  "category.security": "Security",
  "category.maintenance": "Maintenance",
  "category.parking": "Parking",

  // Shift
  "shift.active": "Active",
  "shift.completed": "Completed",
  "shift.abandoned": "Abandoned",

  // Offline
  "offline.indicator": "Offline",
  "offline.syncing": "Syncing...",
  "offline.pendingSync": "Pending Sync",
  "offline.syncComplete": "Sync Complete",

  // Form labels (parking/vehicle)
  "parking.editVehicle": "Edit Vehicle",
  "parking.addVehicle": "Add Vehicle",
  "parking.issuePermit": "Issue Permit",

  // Invitations
  "invitations.title": "Invitations",
  "invitations.invite": "Invite",
  "invitations.pending": "Pending",
  "invitations.accepted": "Accepted",
  "invitations.expired": "Expired",
  "invitations.revoked": "Revoked",
  "invitations.resend": "Resend",
  "invitations.setPassword": "Set Password",
  "invitations.emailSent": "Invitation email sent",
  "invitations.acceptInvite": "Accept Invitation",

  // Analytics
  "analytics.tourCompletion": "Tour Completion Rate",
  "analytics.scansPerHour": "Scans Per Hour",
  "analytics.incidentTrends": "Incident Trends",
  "analytics.last7Days": "Last 7 Days",
  "analytics.last24Hours": "Last 24 Hours",
  "analytics.noData": "No data available",

  // Monitor (sound)
  "monitor.soundAlerts": "Sound Alerts",
  "monitor.soundEnabled": "Sound alerts enabled",
  "monitor.soundDisabled": "Sound alerts disabled",

  // Roles
  "roles.admin": "Admin",
  "roles.supervisor": "Supervisor",
  "roles.propertyAdmin": "Property Admin",
  "roles.guard": "Guard",

  // AI Agent
  "nav.agent": "AI Agent",
  "agent.title": "AI Security Assistant",
  "agent.thinking": "Thinking...",
  "agent.ready": "Ready to help",
  "agent.welcomeTitle": "AI Security Assistant",
  "agent.welcomeDescription": "Ask me about operations, incidents, guard activity, tasks, parking, or anything else. I can query your security data in real time.",
  "agent.placeholder": "Ask about operations, incidents, guards...",
  "agent.disclaimer": "AI responses are based on live system data. Always verify critical decisions.",
  "agent.history": "History",
  "agent.noHistory": "No previous conversations",
  "agent.newChat": "New Chat",
};
