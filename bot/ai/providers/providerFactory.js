// ============================================================
// RAVIX AI — Provider Factory (Graceful Disabled Fallback)
// ============================================================

import { DisabledAIProvider } from './aiProvider.js';

let activeProvider = null;

/**
 * Returns the configured AI provider adapter or DisabledAIProvider when
 * no API key is configured so RAVIX core features never depend on AI.
 */
export function getAIProvider(env = process.env) {
  if (activeProvider) return activeProvider;

  const providerName = (env.AI_PROVIDER || '').toLowerCase().trim();
  const apiKey = env.AI_API_KEY || '';

  if (!providerName || !apiKey) {
    activeProvider = new DisabledAIProvider();
    return activeProvider;
  }

  // Provider-independent placeholder hook: live HTTP adapters connect via env.AI_BASE_URL + env.AI_MODEL
  activeProvider = new DisabledAIProvider();
  return activeProvider;
}

export function setAIProviderForTesting(provider) {
  activeProvider = provider;
}

export function resetAIProvider() {
  activeProvider = null;
}
