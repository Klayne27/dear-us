import { useState } from 'react';

// Rule factories — each returns (value, allValues) => errorMessage | null
export const required = (msg = 'This field is required') => (v) =>
  v == null || String(v).trim() === '' ? msg : null;

export const minLength = (n, msg) => (v) =>
  v && String(v).length < n ? msg || `Must be at least ${n} characters` : null;

export const useFormValidation = (rules) => {
  const [errors, setErrors] = useState({});

  const validate = (values) => {
    const next = {};
    for (const [field, fns] of Object.entries(rules)) {
      for (const fn of fns) {
        const err = fn(values[field], values);
        if (err) {
          next[field] = err;
          break;
        }
      }
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const clearError = (field) =>
    setErrors((e) => (e[field] ? { ...e, [field]: null } : e));

  const clearAll = () => setErrors({});

  return { errors, validate, clearError, clearAll };
};
