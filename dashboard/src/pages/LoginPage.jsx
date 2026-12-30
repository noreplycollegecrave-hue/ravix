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
    if (!loading && user && !error) navigate('/servers');
  }, [user, loading, error, navigate]);

  return (
    <div className="min-h-screen bg-[#0B0B0F] text-[#EDEDEF] grid grid-cols-1 lg:grid-cols-12">
      {/* Left: Clean Auth Panel */}
      <div className="lg:col-span-5 flex flex-col justify-between px-8 py-10 sm:px-14 border-r border-[#1E1E29]">
        <Link to="/" className="flex items-center gap-2.5 w-fit">
          <img
            src="/ravix-logo.jpg"
            alt="RAVIX logo"
            className="w-8 h-8 rounded-lg object-cover border border-[#2A2A3B]"
          />
          <span className="font-heading text-base font-semibold tracking-tight text-white">
            RAVIX
          </span>
        </Link>

        <div className="max-w-sm w-full mx-auto py-16">
          <h1 className="font-heading text-2xl font-semibold tracking-tight text-white mb-2">
            Sign in to the dashboard
          </h1>
          <p className="text-sm text-[#8E8EA0] mb-8">
            Use your Discord account to manage servers where you have administrator permissions.
          </p>

          {(error || !isApiConfigured) && (
            <div className="bg-error/10 border border-error/25 rounded-lg p-3.5 mb-5 text-sm text-error">
              {!isApiConfigured || error === 'api_not_configured' ? (
                <>
                  <p className="font-semibold mb-1">Backend API not connected yet</p>
                  <p className="text-xs text-[#A1A1AA]">
                    Deploy the RAVIX API server (<code className="text-white">npm run start:api</code>) on HTTPS and set{' '}
                    <code className="text-white">VITE_API_URL</code> in Vercel, then redeploy.
                  </p>
                </>
              ) : error === 'invalid_state' ? (
                'Authentication failed: invalid state. Please try again.'
              ) : error === 'session_expired' ? (
                'Your Discord session expired. Please sign in again.'
              ) : (
                'Authentication failed. Please try again.'
              )}
            </div>
          )}

          {isApiConfigured ? (
            <a
              href={authApi.loginUrl}
              className="flex items-center justify-center gap-2.5 w-full bg-[#5865F2] hover:bg-[#4752C4] text-white text-sm font-medium py-3 px-5 rounded-lg transition-colors"
            >
              <svg width="18" height="18" viewBox="0 0 71 55" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <path d="M60.1045 4.8978C55.5792 2.8214 50.7265 1.2916 45.6527 0.41542C45.5603 0.39851 45.468 0.440769 45.4204 0.525289C44.7963 1.6353 44.105 3.0834 43.6209 4.2216C38.1637 3.4046 32.7345 3.4046 27.3892 4.2216C26.905 3.0581 26.1886 1.6353 25.5617 0.525289C25.5141 0.443589 25.4218 0.40133 25.3294 0.41542C20.2584 1.2888 15.4057 2.8186 10.8776 4.8978C10.8384 4.9147 10.8048 4.9429 10.7825 4.9795C1.57795 18.7309 -0.943561 32.1443 0.293408 45.3914C0.299005 45.4562 0.335386 45.5182 0.385761 45.5576C6.45866 50.0174 12.3413 52.7249 18.1147 54.5195C18.2071 54.5477 18.305 54.5139 18.3638 54.4378C19.7295 52.5728 20.9469 50.6063 21.9907 48.5383C22.0523 48.4172 21.9935 48.2735 21.8676 48.2256C19.9366 47.4931 18.0979 46.6 16.3292 45.5858C16.1893 45.5041 16.1781 45.304 16.3068 45.2082C16.679 44.9293 17.0513 44.6391 17.4067 44.3461C17.471 44.2926 17.5606 44.2813 17.6362 44.3151C29.2558 49.6202 41.8354 49.6202 53.3179 44.3151C53.3935 44.2785 53.4831 44.2898 53.5502 44.3433C53.9057 44.6363 54.2779 44.9293 54.6529 45.2082C54.7816 45.304 54.7732 45.5041 54.6333 45.5858C52.8646 46.6197 51.0259 47.4931 49.0921 48.2228C48.9662 48.2707 48.9102 48.4172 48.9718 48.5383C50.038 50.6034 51.2554 52.5699 52.5959 54.435C52.6519 54.5139 52.7526 54.5477 52.845 54.5195C58.6464 52.7249 64.529 50.0174 70.6019 45.5576C70.6551 45.5182 70.6887 45.459 70.6943 45.3942C72.1747 30.0791 68.2147 16.7757 60.1968 4.9823C60.1772 4.9429 60.1437 4.9147 60.1045 4.8978Z" fill="white" />
              </svg>
              Continue with Discord
            </a>
          ) : (
            <a
              href={BOT_INVITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center w-full bg-[#5865F2] hover:bg-[#4752C4] text-white text-sm font-medium py-3 px-5 rounded-lg transition-colors"
            >
              Add RAVIX to Discord
            </a>
          )}

          <p className="text-xs text-[#6B6B80] mt-5 leading-relaxed">
            OAuth2 sessions are stored server-side in HTTP-only cookies. Access tokens never touch browser storage.
          </p>
        </div>

        <Link to="/" className="text-xs text-[#8E8EA0] hover:text-white transition-colors w-fit">
          ← Back to home
        </Link>
      </div>

      {/* Right: Clean Editorial Visual Panel */}
      <div className="hidden lg:flex lg:col-span-7 flex-col justify-between p-14 bg-[#0F0F16]">
        <div className="text-xs font-mono uppercase tracking-[0.16em] text-[#6B6B80]">
          Play Together. Level Up Together.
        </div>

        <div className="max-w-xl">
          <div className="rounded-xl overflow-hidden border border-[#242433] mb-8">
            <img
              src="/ravix-banner.jpg"
              alt="RAVIX Cyber Fox banner"
              className="w-full h-auto object-cover"
            />
          </div>
          <div className="grid grid-cols-3 gap-6 border-t border-[#1E1E29] pt-6">
            <div>
              <p className="font-mono text-sm text-white">64</p>
              <p className="text-xs text-[#8E8EA0] mt-0.5">Slash commands</p>
            </div>
            <div>
              <p className="font-mono text-sm text-white">Guild-isolated</p>
              <p className="text-xs text-[#8E8EA0] mt-0.5">Strict OAuth2 scope</p>
            </div>
            <div>
              <p className="font-mono text-sm text-white">Real-time</p>
              <p className="text-xs text-[#8E8EA0] mt-0.5">Socket.IO live feed</p>
            </div>
          </div>
        </div>

        <p className="text-xs text-[#6B6B80]">RAVIX Control Panel</p>
      </div>
    </div>
  );
}
