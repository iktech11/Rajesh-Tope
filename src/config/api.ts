/**
 * Production-ready API configuration
 * Resolves the backend base URL dynamically:
 * - VITE_API_BASE_URL pointing to Supabase Edge Functions (e.g. https://<ref>.supabase.co/functions/v1)
 *   routes to flat Edge Function paths (/health, /submissions, /admin-login, ...).
 * - VITE_API_BASE_URL pointing to Express or empty string ('') routes to /api/* endpoints.
 */
const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
const IS_SUPABASE_FUNCTIONS = /\/functions\/v\d+$/i.test(API_BASE);

export const API_URLS = IS_SUPABASE_FUNCTIONS
  ? {
      health: `${API_BASE}/health`,
      submissions: `${API_BASE}/submissions`,
      adminLogin: `${API_BASE}/admin-login`,
      adminVerify: `${API_BASE}/admin-verify`,
      adminChangePassword: `${API_BASE}/admin-change-password`,
      adminLogout: `${API_BASE}/admin-logout`,
    }
  : {
      health: `${API_BASE}/api/health`,
      submissions: `${API_BASE}/api/submissions`,
      adminLogin: `${API_BASE}/api/admin/login`,
      adminVerify: `${API_BASE}/api/admin/verify`,
      adminChangePassword: `${API_BASE}/api/admin/change-password`,
      adminLogout: `${API_BASE}/api/admin/logout`,
    };

