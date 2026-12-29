import { useState, useEffect } from 'react';
import { guildsApi } from '../services/api.js';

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
        setGuild(guildRes.data);
        setStats(statsRes.data);
      })
      .catch((err) => setError(err.response?.data?.error || 'Failed to load guild'))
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
      .then((res) => setGuilds(res.data))
      .catch((err) => setError(err.response?.data?.error || 'Failed to load servers'))
      .finally(() => setLoading(false));
  }, []);

  return { guilds, loading, error };
}
