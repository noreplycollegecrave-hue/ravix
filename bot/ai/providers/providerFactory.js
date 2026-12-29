// ============================================================
// RAVIX AI — Provider Factory (OpenAI-Compatible HTTP + Safe Fallback)
// ============================================================

import { AIProvider, DisabledAIProvider } from './aiProvider.js';

let activeProvider = null;

/**
 * Provider-independent OpenAI-compatible HTTP chat completions adapter.
 * Activated ONLY when AI_PROVIDER, AI_API_KEY, and AI_MODEL are explicitly set.
 */
export class OpenAICompatibleProvider extends AIProvider {
  constructor({ apiKey, baseUrl = 'https://api.openai.com/v1', model = 'gpt-4o-mini', providerName = 'openai-compatible' } = {}) {
    super(providerName);
    this.apiKey = apiKey;
    this.baseUrl = String(baseUrl).replace(/\/+$/, '');
    this.model = model;
  }

  isAvailable() {
    return super.isAvailable() && Boolean(this.apiKey && this.model && this.baseUrl);
  }

  async generateText({ systemPrompt = '', messages = [], maxTokens = 512, temperature = 0.6 } = {}) {
    if (!this.isAvailable()) {
      const err = new Error('AI provider is not fully configured.');
      err.code = 'AI_DISABLED';
      throw err;
    }

    const formatted = [];
    if (systemPrompt) formatted.push({ role: 'system', content: systemPrompt });
    for (const m of messages) {
      formatted.push({ role: m.role || 'user', content: String(m.content || '') });
    }

    const res = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        messages: formatted,
        max_tokens: maxTokens,
        temperature,
      }),
    });

    if (!res.ok) {
      const err = new Error(`AI provider HTTP error: ${res.status}`);
      err.code = 'AI_PROVIDER_ERROR';
      err.status = res.status;
      throw err;
    }

    const data = await res.json();
    const content = data?.choices?.[0]?.message?.content ?? '';
    return {
      text: content,
      model: data?.model || this.model,
      usage: {
        inputTokens: data?.usage?.prompt_tokens ?? 0,
        outputTokens: data?.usage?.completion_tokens ?? 0,
      },
    };
  }
}

/**
 * Returns the configured AI provider adapter or DisabledAIProvider when
 * no API key is configured so RAVIX core features never depend on AI.
 */
export function getAIProvider(env = process.env) {
  if (activeProvider) return activeProvider;

  const providerName = (env.AI_PROVIDER || '').toLowerCase().trim();
  const apiKey = env.AI_API_KEY || '';
  const model = env.AI_MODEL || '';
  const baseUrl = env.AI_BASE_URL || 'https://api.openai.com/v1';

  if (!providerName || !apiKey || !model) {
    activeProvider = new DisabledAIProvider();
    return activeProvider;
  }

  activeProvider = new OpenAICompatibleProvider({
    apiKey,
    baseUrl,
    model,
    providerName,
  });
  return activeProvider;
}

export function setAIProviderForTesting(provider) {
  activeProvider = provider;
}

export function resetAIProvider() {
  activeProvider = null;
}
