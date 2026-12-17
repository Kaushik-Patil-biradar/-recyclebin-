const SENSITIVE_KEYS = new Set([
  'password',
  'resetPasswordToken',
  'registrationToken',
  'confirmationToken',
  'createdBy',
  'updatedBy',
]);

/**
 * Recursively strips Strapi internal admin-audit relations (`createdBy`, `updatedBy`)
 * and sensitive credential/token fields from archived document snapshots.
 */
export function sanitizeSnapshot<T>(value: T, seen = new WeakSet<object>()): T {
  if (value === null || typeof value !== 'object') {
    return value;
  }

  if (value instanceof Date) {
    return value;
  }

  if (seen.has(value as object)) {
    return undefined as unknown as T;
  }
  seen.add(value as object);

  if (Array.isArray(value)) {
    return value.map((item) => sanitizeSnapshot(item, seen)) as unknown as T;
  }

  const sanitized: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
    if (SENSITIVE_KEYS.has(key)) {
      continue;
    }
    sanitized[key] = sanitizeSnapshot(val, seen);
  }
  return sanitized as T;
}

/**
 * Projects an admin::user relation down to non-sensitive display fields only.
 */
export function sanitizeAdminUser(user: any) {
  if (!user || typeof user !== 'object') {
    return null;
  }
  return {
    id: user.id,
    firstname: user.firstname ?? null,
    lastname: user.lastname ?? null,
    email: user.email ?? null,
  };
}
