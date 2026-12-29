// ============================================================
// RAVIX — Socket.IO Session Authentication Middleware
// ============================================================

/**
 * Validates that a Socket.IO handshake carries an authenticated Express session.
 * Never trusts client-supplied user IDs or permissions.
 */
export function verifySocketSession(req) {
  const session = req?.session;
  const passportUser = session?.passport?.user;
  if (!session || !passportUser) {
    return { authenticated: false, reason: 'Authentication required' };
  }

  return {
    authenticated: true,
    userId: String(passportUser),
    accessToken: session.discordAccessToken ?? session.accessToken ?? null,
  };
}

export function createSocketAuthMiddleware() {
  return (socket, next) => {
    const result = verifySocketSession(socket.request);
    if (!result.authenticated) {
      const err = new Error(result.reason);
      err.data = { code: 'UNAUTHORIZED' };
      return next(err);
    }

    socket.data.userId = result.userId;
    socket.data.accessToken = result.accessToken;
    return next();
  };
}
