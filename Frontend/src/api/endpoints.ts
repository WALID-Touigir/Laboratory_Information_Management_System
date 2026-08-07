/**
 * Centralized API endpoints for ASP.NET Core LIMS Backend Integration
 */
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/api/auth/login',
    LOGOUT: '/api/auth/logout',
    REFRESH_TOKEN: '/api/auth/refresh-token',
    ME: '/api/auth/me',
  },
  SAMPLE_REQUESTS: {
    GET_ALL: '/api/sample-requests/my-requests', //
    GET_BY_ID: (id: string) => `/api/sample-requests/${id}`,
    CREATE: '/api/sample-requests',
    UPDATE: (id: string) => `/api/sample-requests/${id}`,
    UPDATE_STATUS: (id: string) => `/api/sample-requests/${id}/status`,
    BULK_UPDATE_STATUS: '/api/sample-requests/bulk-status',
    DELETE: (id: string) => `/api/sample-requests/${id}`,
  },
  LABORATORY: {
    RECEIVE_SAMPLES: '/api/laboratory/receive-samples',
    ACTION: (id: string) => `/api/laboratory/receive-samples/${id}`,
    ENTER_RESULTS_QUEUE: '/api/laboratory/enter-results/queue',
    ENTER_RESULTS_WORKSHEET: (id: string) => `/api/laboratory/enter-results/${id}`,
    SUBMIT_RESULTS: (id: string) => `/api/laboratory/enter-results/${id}`,
    FINISH_ANALYSIS: (id: string) => `/api/laboratory/finish-analysis/${id}`,
    COMPLETED_LOOKUPS: '/api/laboratory/completed-analyses/lookups',
    COMPLETED_ANALYSES: '/api/laboratory/completed-analyses',
    COMPLETED_DETAILS: (id: string) => `/api/laboratory/completed-analyses/${id}`,
    COMPLETED_CERTIFICATE: (id: string) => `/api/laboratory/completed-analyses/${id}/certificate`,
    REPORTS_LOOKUPS: '/api/laboratory/reports/lookups',
    REPORTS_DASHBOARD: '/api/laboratory/reports/dashboard',
    REPORTS_ARCHIVE: '/api/laboratory/reports/archive',
    REPORT_DETAILS: (id: string) => `/api/laboratory/reports/${id}`,
    REPORT_CERTIFICATE: (id: string) => `/api/laboratory/reports/${id}/certificate`,
    REPORTS_EXPORT: '/api/laboratory/reports/export',
  },
  REPORTS: {
    GET_ALL: '/api/requester/reports',
    GET_BY_ID: (id: string) => `/api/requester/reports/${id}`,
    DOWNLOAD: (id: string) => `/api/requester/reports/${id}/pdf`,
  },
  DASHBOARD: {
    REQUESTER: '/api/dashboard/requester',
    LABORATORY: '/api/laboratory/dashboard',
    ADMIN: '/api/dashboard/admin',
    ANALYTICS: '/api/analytics/dashboard',
  },
  PRODUCTS: {
    GET_ALL: '/api/products',
    GET_PHASES: (productId: string | number) => `/api/products/${productId}/phases`,
    GET_ANALYSIS_TYPES: (phaseId: string | number) => `/api/phases/${phaseId}/analysis-types`,
    GET_ANALYSIS_TYPE_NAMES: '/api/analysis-types/names',
  },
  ADMINISTRATION: {
    EXPORT_AUDIT_LOGS: '/api/admin/audit-logs/export',
    AUDIT_LOGS: '/api/admin/audit-logs',
    
    USERS: {
      GET_ALL: '/api/admin/users',
      CREATE: '/api/admin/users',
      UPDATE: (id: string | number) => `/api/admin/users/${id}`,
      DELETE: (id: string | number) => `/api/admin/users/${id}`,
    },
    PRODUCTS: {
      GET_ALL: '/api/admin/products',
      CREATE: '/api/admin/products',
      UPDATE: (id: string | number) => `/api/admin/products/${id}`,
      DELETE: (id: string | number) => `/api/admin/products/${id}`,
    },
    PHASES: {
      GET_ALL: '/api/admin/phases',
      CREATE: '/api/admin/phases',
      UPDATE: (id: string | number) => `/api/admin/phases/${id}`,
      DELETE: (id: string | number) => `/api/admin/phases/${id}`,
    },
    ANALYSIS_TYPES: {
      GET_ALL: '/api/admin/analysis-types',
      CREATE: '/api/admin/analysis-types',
      UPDATE: (id: string | number) => `/api/admin/analysis-types/${id}`,
      DELETE: (id: string | number) => `/api/admin/analysis-types/${id}`,
    },
    ANALYSIS_PARAMETERS: {
      GET_ALL: '/api/admin/analysis-parameters',
      CREATE: '/api/admin/analysis-parameters',
      UPDATE: (id: string | number) => `/api/admin/analysis-parameters/${id}`,
      DELETE: (id: string | number) => `/api/admin/analysis-parameters/${id}`,
    },
    LABORATORIES: {
      GET_ALL: '/api/admin/laboratories',
      CREATE: '/api/admin/laboratories',
      UPDATE: (id: string | number) => `/api/admin/laboratories/${id}`,
      DELETE: (id: string | number) => `/api/admin/laboratories/${id}`,
    },
    EQUIPMENT: {
      GET_ALL: '/api/admin/equipment',
      CREATE: '/api/admin/equipment',
      UPDATE: (id: string | number) => `/api/admin/equipment/${id}`,
      DELETE: (id: string | number) => `/api/admin/equipment/${id}`,
    },
    UNITS: {
      GET_ALL: '/api/admin/measurement-units',
      CREATE: '/api/admin/measurement-units',
      UPDATE: (id: string | number) => `/api/admin/measurement-units/${id}`,
      DELETE: (id: string | number) => `/api/admin/measurement-units/${id}`,
    },
    COLLECTION_POINTS: {
      GET_ALL: '/api/admin/collection-points',
      CREATE: '/api/admin/collection-points',
      UPDATE: (id: string | number) => `/api/admin/collection-points/${id}`,
      DELETE: (id: string | number) => `/api/admin/collection-points/${id}`,
    },
  },
};

