// ============================================================
// RAVIX — Hardened Discord OAuth2 Auth Routes
// ============================================================

import crypto from 'crypto';
import { Router } from 'express';
import passport from 'passport';
import { authenticate } from '../middleware/authenticate.js';
import { csrfProtection, ensureCsrfToken } from '../middleware/csrf.js';
import { sendApiError, sendApiSuccess } from '../utils/apiResponse.js';

const router = Router();

/**
 * GET /auth/discord — Initiates OAuth2 flow with cryptographic CSRF state.
 */
router.get('/discord', (req, res, next) => {
  const state = crypto.randomBytes(32).toString('hex');
  req.session.oauthState = state;
  req.session.save((err) => {
    if (err) return next(err);
    passport.authenticate('discord', { state })(req, res, next);
  });
});

/**
 * GET /auth/discord/callback — Validates state, regenerates session (anti-fixation), redirects safely.
 */
router.get('/discord/callback', (req, res, next) => {
  const expectedState = req.session?.oauthState;
  const receivedState = req.query?.state;
  const dashboardUrl = process.env.DASHBOARD_URL || 'http://localhost:5173';

  if (
    !expectedState ||
    typeof receivedState !== 'string' ||
    expectedState.length !== receivedState.length ||
    !crypto.timingSafeEqual(Buffer.from(expectedState), Buffer.from(receivedState))
  ) {
    return res.redirect(`${dashboardUrl}/login?error=invalid_state`);
  }

  passport.authenticate('discord', (err, user, info) => {
    if (err || !user) {
      return res.redirect(`${dashboardUrl}/login?error=auth_failed`);
    }

    // Regenerate session ID to prevent session fixation
    req.session.regenerate((regenErr) => {
      if (regenErr) {
        return res.redirect(`${dashboardUrl}/login?error=session_failed`);
      }

      req.logIn(user, (loginErr) => {
        if (loginErr) {
          return res.redirect(`${dashboardUrl}/login?error=login_failed`);
        }

        if (info?.accessToken) {
          req.session.discordAccessToken = info.accessToken;
        }
        ensureCsrfToken(req);
        req.session.save(() => {
          return res.redirect(`${dashboardUrl}/servers`);
        });
      });
    });
  })(req, res, next);
});

/**
 * GET /auth/me — Returns sanitized user profile + CSRF token (never exposes secrets/tokens).
 */
router.get('/me', authenticate, (req, res) => {
  const user = req.user;
  const csrfToken = ensureCsrfToken(req);
  const avatarUrl = user.avatar
    ? `https://cdn.discordapp.com/avatars/${user.discordId}/${user.avatar}.${user.avatar.startsWith('a_') ? 'gif' : 'png'}`
    : 'https://cdn.discordapp.com/embed/avatars/0.png';

  return sendApiSuccess(res, {
    id: user.discordId,
    username: user.username,
    globalName: user.globalName ?? user.username,
    avatar: avatarUrl,
    lastLoginAt: user.lastLoginAt ?? user.lastLogin ?? null,
    csrfToken,
  });
});

/**
 * POST /auth/logout — Destroys server session and clears HTTP-only cookie.
 */
router.post('/logout', authenticate, csrfProtection, (req, res) => {
  req.logout((err) => {
    if (err) {
      return sendApiError(res, 500, 'LOGOUT_FAILED', 'Failed to log out.');
    }
    req.session.destroy(() => {
      res.clearCookie('ravix.sid');
      return sendApiSuccess(res, { loggedOut: true });
    });
  });
});

export default router;
