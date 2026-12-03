export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateName = (name: string): string | null => {
  const value = name.trim();
  if (!value) return "Please enter your full name.";
  if (value.length > 60) return "Name must be 60 characters or fewer.";
  return null;
};

export const validateEmail = (email: string): string | null => {
  const value = email.trim();
  if (!value) return "Please fill in your email address first.";
  if (!value.includes("@") || !EMAIL_PATTERN.test(value))
    return "Please enter a valid email address that includes @, like name@example.com.";
  return null;
};

export type PasswordRule = { label: string; passed: boolean };

export const passwordRules = (password: string): PasswordRule[] => [
  { label: "At least 8 characters", passed: password.length >= 8 },
  {
    label: "An uppercase and a lowercase letter",
    passed: /[a-z]/.test(password) && /[A-Z]/.test(password),
  },
  { label: "A number", passed: /\d/.test(password) },
];

export const validateNewPassword = (password: string): string | null => {
  if (!password) return "Please create a password.";
  if (passwordRules(password).some((rule) => !rule.passed))
    return "Use 8+ characters with upper and lower case letters and a number.";
  return null;
};

export const validateConfirm = (password: string, confirm: string): string | null => {
  if (!confirm) return "Please confirm your password.";
  if (confirm !== password) return "Passwords do not match.";
  return null;
};
