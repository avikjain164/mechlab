/** Account field rules, shared by registration and settings. The database enforces the same. */
export const USERNAME_RULE = /^[a-z0-9_]{3,24}$/;
export const EMAIL_RULE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validatePassword(password: string): string | null {
  if (password.length < 8) return 'Use at least 8 characters.';
  if (!/[a-z]/i.test(password) || !/\d/.test(password))
    return 'Include at least one letter and one number.';
  return null;
}
