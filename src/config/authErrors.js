export const AUTH_ERRORS = {
  not_approved:
    'This account is not approved. Check ALLOWED_GOOGLE_EMAILS and restart the backend.',
  no_approved_emails: 'Add at least one address to ALLOWED_GOOGLE_EMAILS in .env.',
  oauth_unconfigured: 'Google OAuth credentials are missing.',
  google_denied: 'Google login was cancelled or denied.',
  invalid_state: 'Login session expired. Please retry.',
  session_error: 'The session could not be saved.',
  login_failed: 'Google login failed. Check OAuth client settings and test users.',
};
