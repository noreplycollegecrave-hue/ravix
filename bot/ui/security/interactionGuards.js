// ============================================================
// RAVIX UI — Interaction Security Guards
// ============================================================

export function checkInteractionOwnership(interaction, ownerUserId) {
  if (!ownerUserId) return { allowed: true };
  if (String(interaction?.user?.id) !== String(ownerUserId)) {
    return {
      allowed: false,
      reason: 'Only the user who opened this panel can interact with these buttons.',
    };
  }
  return { allowed: true };
}

export function checkInteractionPermission(interaction, permissionFlag) {
  if (!permissionFlag) return { allowed: true };
  const perms = interaction?.memberPermissions;
  if (!perms || typeof perms.has !== 'function' || !perms.has(permissionFlag)) {
    return {
      allowed: false,
      reason: 'You do not have permission to use this control.',
    };
  }
  return { allowed: true };
}

export function checkInteractionNotExpired(expiresAtMs, nowMs = Date.now()) {
  if (typeof expiresAtMs === 'number' && nowMs > expiresAtMs) {
    return {
      allowed: false,
      reason: 'This interactive session has expired. Please run the command again.',
    };
  }
  return { allowed: true };
}
