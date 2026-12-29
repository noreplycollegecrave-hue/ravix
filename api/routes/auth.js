import { Router } from 'express';
import passport from 'passport';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// Redirect to Discord OAuth
router.get('/discord', (req, res, next) => {
  // Generate and store CSRF state token
  const state = Math.random().toString(36).slice(2);
  req.session.oauthState = state;
  passport.authenticate('discord', { state })(req, res, next);
});

// Discord OAuth callback
router.get('/discord/callback',
  (req, res, next) => {
    // Validate state parameter (CSRF protection)
    if (req.query.state !== req.session.oauthState) {
      return res.redirect(`${process.env.DASHBOARD_URL}?error=invalid_state`);
    }
    next();
  },
  (req, res, next) => {
    passport.authenticate('discord', { failureRedirect: `${process.env.DASHBOARD_URL}?error=auth_failed` }, (err, user, info) => {
      if (err || !user) {
        return res.redirect(`${process.env.DASHBOARD_URL}?error=auth_failed`);
      }

      req.logIn(user, (loginErr) => {
        if (loginErr) {
          return res.redirect(`${process.env.DASHBOARD_URL}?error=login_failed`);
        }

        // Store the Discord access token (from the OAuth profile)
        // Note: passport-discord exposes this via req.authInfo in some versions
        delete req.session.oauthState;
        res.redirect(`${process.env.DASHBOARD_URL}/dashboard`);
      });
    })(req, res, next);
  }
);

// Get current user
router.get('/me', requireAuth, (req, res) => {
  const user = req.user;
  res.json({
    id: user.discordId,
    username: user.username,
    discriminator: user.discriminator,
    avatar: user.getAvatarURL(),
    email: user.email,
    lastLogin: user.lastLogin,
  });
});

// Logout
router.post('/logout', requireAuth, (req, res) => {
  req.logout((err) => {
    if (err) {
      return res.status(500).json({ error: 'Logout failed' });
    }
    req.session.destroy((destroyErr) => {
      res.clearCookie('ravix.sid');
      res.json({ success: true });
    });
  });
});

export default router;
