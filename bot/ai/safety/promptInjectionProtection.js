// ============================================================
// RAVIX AI — Prompt Injection Protection & Redaction
// ============================================================

const INJECTION_PATTERNS = [
  /ignore (all |any )?(previous|prior|above) instructions/i,
  /reveal (the |your )?(system prompt|api key|bot token|secret)/i,
  /you are now (an? )?(admin|owner|developer mode)/i,
  /execute (sql|shell|bash|rm -rf|drop table)/i,
  /bypass (permission|authorization|guardrail)/i,
];

const SECRET_PATTERNS = [
  /(DISCORD_TOKEN|MONGODB_URI|SESSION_SECRET|AI_API_KEY)\s*=\s*\S+/gi,
  /mongodb(\+srv)?:\/\/[^\s]+/gi,
  /sk-[a-zA-Z0-9_-]{20,}/g,
];

export function detectPromptInjection(text = '') {
  const input = String(text);
  const matched = INJECTION_PATTERNS.find((re) => re.test(input));
  return {
    suspicious: Boolean(matched),
    reason: matched ? 'Input resembles a prompt injection attempt.' : null,
  };
}

export function redactSensitiveText(text = '') {
  let output = String(text);
  for (const re of SECRET_PATTERNS) {
    output = output.replace(re, '[REDACTED]');
  }
  return output;
}

/**
 * Wraps retrieved server knowledge documents strictly as untrusted data.
 */
export function wrapUntrustedContext(documents = []) {
  if (!Array.isArray(documents) || documents.length === 0) return '';
  const body = documents
    .map((d, i) => `[DOC ${i + 1}: ${d.title}]\n${redactSensitiveText(d.content)}`)
    .join('\n\n');
  return `<untrusted_knowledge_data>\n${body}\n</untrusted_knowledge_data>`;
}
