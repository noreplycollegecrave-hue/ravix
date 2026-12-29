import { useState, useEffect } from 'react';
import { guildsApi, unwrapData } from '../services/api.js';

export function useGuild(guildId) {
  const [guild, setGuild] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!guildId) return;
    setLoading(true);
    setError(null);

    Promise.all([guildsApi.get(guildId), guildsApi.stats(guildId)])
      .then(([guildRes, statsRes]) => {
        const g = unwrapData(guildRes);
        const s = unwrapData(statsRes);
        if (!g) {
          setError('Backend API is not connected.');
          return;
        }
        setGuild(g);
        setStats(s);
      })
      .catch((err) => setError(err.response?.data?.error?.message || err.response?.data?.error || 'Failed to load guild'))
      .finally(() => setLoading(false));
  }, [guildId]);

  return { guild, stats, loading, error };
}

export function useGuilds() {
  const [guilds, setGuilds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    guildsApi.list()
      .then((res) => {
        const data = unwrapData(res);
        if (Array.isArray(data)) {
          setGuilds(data);
        } else {
          setGuilds([]);
          setError('Backend API is not connected. Set VITE_API_URL in Vercel and deploy the RAVIX API server.');
        }
      })
      .catch((err) => setError(err.response?.data?.error?.message || err.response?.data?.error || 'Failed to load servers'))
      .finally(() => setLoading(false));
  }, []);

  return { guilds, loading, error };
}
