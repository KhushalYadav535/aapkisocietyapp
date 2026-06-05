export const BASE_URL = 'https://api.aapkisociety.in/api'; // Production URL
// export const BASE_URL = 'http://192.168.1.9:5000/api'; // Local Development URL

export const ENDPOINTS = {
  // Auth
  LOGIN: '/auth/login',
  ME: '/auth/me',
  UPDATE_PROFILE: '/auth/me',
  CHANGE_PASSWORD: '/auth/change-password',

  // Dashboard
  DASHBOARD_OVERVIEW: '/dashboard/overview',

  // Billing
  BILLING_SUMMARY: '/billing/summary',
  BILLING_LIST: '/billing',
  BILLING_PAYMENTS: '/billing/payments',

  // Complaints
  COMPLAINTS: '/complaints',
  COMPLAINT_CREATE: '/complaints',

  // Notices
  NOTICES: '/notices',
  NOTICE_READ: '/notice-reads',

  // Visitors
  VISITORS: '/visitors',
  VISITOR_CREATE: '/visitors',

  // Facilities
  FACILITIES: '/facilities',
  FACILITY_BOOK: '/facilities',

  // Vehicles
  VEHICLES: '/vehicles',
  VEHICLE_CREATE: '/vehicles',

  // Messages
  MESSAGES: '/messages',
  MESSAGE_SEND: '/messages',

  // Meetings
  MEETINGS: '/meetings',

  // Vendors
  VENDORS: '/vendors',

  // SOS
  SOS: '/sos',
  SOS_CREATE: '/sos',

  // Emergency Contacts
  EMERGENCY_CONTACTS: '/emergency-contacts',

  // Notifications
  NOTIFICATIONS: '/notifications',

  // Scrollers
  SCROLLERS: '/scrollers/active',
};
