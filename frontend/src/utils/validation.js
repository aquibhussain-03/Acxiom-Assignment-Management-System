// Validation utility functions

export const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(String(email).toLowerCase());
};

export const validatePhone = (phone) => {
  const re = /^[0-9]{10}$/;
  return re.test(phone);
};

export const validatePassword = (password) => {
  return password.length >= 6;
};

export const validateUsername = (username) => {
  return username.length >= 3;
};

export const validateRequired = (value) => {
  return value && value.trim() !== '';
};

export const validateForm = (formData, rules) => {
  const errors = {};

  Object.keys(rules).forEach((field) => {
    const value = formData[field];
    const fieldRules = rules[field];

    if (fieldRules.required && !validateRequired(value)) {
      errors[field] = `${fieldRules.label || field} is required`;
      return;
    }

    if (fieldRules.email && value && !validateEmail(value)) {
      errors[field] = 'Invalid email format';
      return;
    }

    if (fieldRules.phone && value && !validatePhone(value)) {
      errors[field] = 'Phone number must be 10 digits';
      return;
    }

    if (fieldRules.password && value && !validatePassword(value)) {
      errors[field] = 'Password must be at least 6 characters';
      return;
    }

    if (fieldRules.username && value && !validateUsername(value)) {
      errors[field] = 'Username must be at least 3 characters';
      return;
    }

    if (fieldRules.minLength && value && value.length < fieldRules.minLength) {
      errors[field] = `${fieldRules.label || field} must be at least ${fieldRules.minLength} characters`;
      return;
    }

    if (fieldRules.match && formData[fieldRules.match] !== value) {
      errors[field] = `${fieldRules.label || field} does not match`;
      return;
    }
  });

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};