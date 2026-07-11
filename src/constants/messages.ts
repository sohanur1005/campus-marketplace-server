export const MESSAGES = {
  AUTH: {
    REGISTER_SUCCESS: 'Registration successful. Waiting for admin approval.',
    LOGIN_SUCCESS: 'Login successful.',
    LOGOUT_SUCCESS: 'Logged out successfully.',
    REFRESH_SUCCESS: 'Tokens refreshed successfully.',
    PASSWORD_RESET_EMAIL_SENT: 'Password reset email/token sent successfully.',
    PASSWORD_RESET_SUCCESS: 'Password has been reset successfully.',
    PASSWORD_CHANGE_SUCCESS: 'Password changed successfully.',
    UNAUTHORIZED: 'You are not logged in. Please log in to gain access.',
    INVALID_TOKEN: 'Invalid or expired token.',
    FORBIDDEN: 'You do not have permission to perform this action.',
    STUDENT_NOT_VERIFIED: 'Your student account is not yet verified or has been suspended.',
  },
  DATABASE: {
    CONNECT_SUCCESS: 'Database connection established.',
    CONNECT_ERROR: 'Database connection error.',
  },
  RESOURCE: {
    NOT_FOUND: 'Requested resource not found.',
    BAD_REQUEST: 'Invalid input data.',
    INTERNAL_SERVER_ERROR: 'Something went wrong on the server.',
  },
};
