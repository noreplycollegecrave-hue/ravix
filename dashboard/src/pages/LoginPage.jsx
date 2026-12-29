import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';
import { authApi, isApiConfigured } from '../services/api.js';

const CLIENT_ID = import.meta.env.VITE_DISCORD_CLIENT_ID || '1587481707974758575';
const BOT_INVITE_URL = `https://discord.com/api/oauth2/authorize?client_id=${CLIENT_ID}&permissions=8&scope=bot%20applications.commands`;

export default function LoginPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  const urlParams = new URLSearchParams(window.location.search);
  const error = urlParams.get('error');

  useEffect(() => {
    // Do NOT bounce back to /servers if redirected here with an error (prevents /login <-> /servers loop)
    if (!loading && user && !error) navigate('/servers');
  }, [user, loading, error, navigate]);

  return (
    <div className="min-h-screen bg-dark flex items-center justify-center relative overflow-hidden bg-mesh">
      {/* Background blobs */}
      <div className="absolute top-20 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
      <div className="absolute bottom-20 right-1/4 w-80 h-80 bg-cyan/5 rounded-full blur-3xl" />
      <div className="absolute top-1/2 left-10 w-64 h-64 bg-pink/5 rounded-full blur-3xl" />

      <div className="relative z-10 w-full max-w-md px-6">
        {/* Card */}
        <div className="card p-8 text-center shadow-glow-purple">
          {/* Mascot */}
          <div className="relative inline-block mb-6">
            <img
              src="/ravix-logo.jpg"
              alt="RAVIX Cyber Fox Logo"
              className="w-24 h-24 rounded-2xl object-cover ring-2 ring-primary/60 shadow-glow-purple animate-float"
            />
          </div>

          {/* Brand */}
          <h1 className="font-brand text-4xl text-text-primary tracking-widest mb-2">RAVIX</h1>
          <p className="text-text-muted text-sm mb-1">All-in-One Discord Gaming Platform</p>
          <p className="gradient-text text-sm font-medium mb-8">Play Together. Level Up Together.</p>

          {/* Error message */}
          {(error || !isApiConfigured) && (
            <div className="bg-error/10 border border-error/20 rounded-xl p-3 mb-5 text-sm text-error text-left">
              {!isApiConfigured || error === 'api_not_configured' ? (
                <>
                  <p className="font-semibold mb-1">Backend API not connected yet</p>
                  <p className="text-xs text-text-muted">
                    Deploy the RAVIX API server (<code className="text-text-primary">npm run start:api</code>) on an HTTPS host and set{' '}
                    <code className="text-text-primary">VITE_API_URL</code> in Vercel Project Settings → Environment Variables, then redeploy.
                  </p>
                </>
              ) : error === 'invalid_state' ? (
                'Authentication failed: invalid state. Please try again.'
              ) : error === 'session_expired' ? (
                'Your Discord session expired. Please click Continue with Discord again.'
              ) : (
                'Authentication failed. Please try again.'
              )}
            </div>
          )}

          {/* Login button */}
          {isApiConfigured ? (
            <a
              href={authApi.loginUrl}
              className="flex items-center justify-center gap-3 w-full bg-[#5865F2] hover:bg-[#4752C4] text-white font-semibold py-3.5 px-6 rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl hover:-translate-y-0.5"
            >
              <svg width="22" height="22" viewBox="0 0 71 55" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M60.1045 4.8978C55.5792 2.8214 50.7265 1.2916 45.6527 0.41542C45.5603 0.39851 45.468 0.440769 45.4204 0.525289C44.7963 1.6353 44.105 3.0834 43.6209 4.2216C38.1637 3.4046 32.7345 3.4046 27.3892 4.2216C26.905 3.0581 26.1886 1.6353 25.5617 0.525289C25.5141 0.443589 25.4218 0.40133 25.3294 0.41542C20.2584 1.2888 15.4057 2.8186 10.8776 4.8978C10.8384 4.9147 10.8048 4.9429 10.7825 4.9795C1.57795 18.7309 -0.943561 32.1443 0.293408 45.3914C0.299005 45.4562 0.335386 45.5182 0.385761 45.5576C6.45866 50.0174 12.3413 52.7249 18.1147 54.5195C18.2071 54.5477 18.305 54.5139 18.3638 54.4378C19.7295 52.5728 20.9469 50.6063 21.9907 48.5383C22.0523 48.4172 21.9935 48.2735 21.8676 48.2256C19.9366 47.4931 18.0979 46.6 16.3292 45.5858C16.1893 45.5041 16.1781 45.304 16.3068 45.2082C16.679 44.9293 17.0513 44.6391 17.4067 44.3461C17.471 44.2926 17.5606 44.2813 17.6362 44.3151C29.2558 49.6202 41.8354 49.6202 53.3179 44.3151C53.3935 44.2785 53.4831 44.2898 53.5502 44.3433C53.9057 44.6363 54.2779 44.9293 54.6529 45.2082C54.7816 45.304 54.7732 45.5041 54.6333 45.5858C52.8646 46.6197 51.0259 47.4931 49.0921 48.2228C48.9662 48.2707 48.9102 48.4172 48.9718 48.5383C50.038 50.6034 51.2554 52.5699 52.5959 54.435C52.6519 54.5139 52.7526 54.5477 52.845 54.5195C58.6464 52.7249 64.529 50.0174 70.6019 45.5576C70.6551 45.5182 70.6887 45.459 70.6943 45.3942C72.1747 30.0791 68.2147 16.7757 60.1968 4.9823C60.1772 4.9429 60.1437 4.9147 60.1045 4.8978Z" fill="white"/>
              </svg>
              Continue with Discord
            </a>
          ) : (
            <a
              href={BOT_INVITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-3 w-full bg-[#5865F2] hover:bg-[#4752C4] text-white font-semibold py-3.5 px-6 rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl hover:-translate-y-0.5"
            >
              Add RAVIX to Discord
            </a>
          )}

          {/* Features preview */}
          <div className="mt-8 grid grid-cols-3 gap-3">
            {[
              { emoji: '🎮', label: 'Gaming' },
              { emoji: '💰', label: 'Economy' },
              { emoji: '🛡️', label: 'Moderation' },
            ].map((f) => (
              <div key={f.label} className="bg-surface rounded-xl p-3 border border-border">
                <div className="text-2xl mb-1">{f.emoji}</div>
                <div className="text-xs text-text-muted">{f.label}</div>
              </div>
            ))}
          </div>
        </div>

        <p className="text-center text-xs text-text-muted mt-6">
          By signing in you agree to manage only servers you own or administer.{' '}
          <Link to="/" className="text-primary hover:underline">Back to home</Link>
        </p>
      </div>
    </div>
  );
}
