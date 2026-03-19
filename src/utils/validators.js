/**
 * Validate task form data
 * Returns { valid: bool, errors: { field: message } }
 */
export function validateTask(data) {
  const errors = {}

  if (!data.title || !data.title.trim()) {
    errors.title = 'Title is required'
  } else if (data.title.trim().length < 3) {
    errors.title = 'Title must be at least 3 characters'
  } else if (data.title.trim().length > 100) {
    errors.title = 'Title must be under 100 characters'
  }

  if (!data.due_date) {
    errors.due_date = 'Due date is required'
  }

  if (!data.assignee_id) {
    errors.assignee_id = 'Assignee is required'
  }

  if (data.description && data.description.length > 2000) {
    errors.description = 'Description must be under 2000 characters'
  }

  return {
    valid:  Object.keys(errors).length === 0,
    errors,
  }
}

/**
 * Validate login form
 */
export function validateLogin(data) {
  const errors = {}

  if (!data.username || !data.username.trim()) {
    errors.username = 'Username is required'
  }

  if (!data.password) {
    errors.password = 'Password is required'
  }

  return {
    valid:  Object.keys(errors).length === 0,
    errors,
  }
}

/**
 * Validate register form
 */
export function validateRegister(data) {
  const errors = {}

  if (!data.username || !data.username.trim()) {
    errors.username = 'Username is required'
  } else if (data.username.length < 3) {
    errors.username = 'Username must be at least 3 characters'
  } else if (data.username.length > 15) {
    errors.username = 'Username must be 15 characters or less'
  } else if (!/^[a-zA-Z0-9_]+$/.test(data.username)) {
    errors.username = 'Username can only contain letters, numbers and underscores'
  }

  if (!data.email || !data.email.trim()) {
    errors.email = 'Email is required'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.email = 'Enter a valid email address'
  }

  if (!data.password) {
    errors.password = 'Password is required'
  } else if (data.password.length < 8) {
    errors.password = 'Password must be at least 8 characters'
  }

  if (data.confirmPassword !== undefined) {
    if (!data.confirmPassword) {
      errors.confirmPassword = 'Please confirm your password'
    } else if (data.password !== data.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match'
    }
  }

  return {
    valid:  Object.keys(errors).length === 0,
    errors,
  }
}