/**
 * Employee access configuration.
 *
 * No authentication provider is connected. Traditional employee-ID/password
 * sign-in remains UI-only until its backend contract is supplied. Do not add
 * fake credentials or sessions.
 */
export const employeeLogin = {
  label: 'Login',
  path: '/login',
}

export const hrmsAuthConfig = {
  /**
   * Approved traditional sign-in endpoint. Kept null until a backend login
   * API is available.
   */
  traditionalSignInPath: null,

  /**
   * Approved password-reset route. Kept null to avoid a dead link.
   */
  forgotPasswordPath: null,
}
