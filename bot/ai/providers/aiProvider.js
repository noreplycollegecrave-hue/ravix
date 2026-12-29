// ============================================================
// RAVIX AI — Provider-Independent Adapter & Circuit Breaker
// ============================================================

export class AIProvider {
  constructor(name = 'base') {
    this.name = name;
    this.consecutiveFailures = 0;
    this.circuitOpenUntil = 0;
    this.maxFailures = 5;
    this.cooldownMs = 30_000;
  }

  isAvailable() {
    return Date.now() >= this.circuitOpenUntil;
  }

  recordSuccess() {
    this.consecutiveFailures = 0;
    this.circuitOpenUntil = 0;
  }

  recordFailure() {
    this.consecutiveFailures++;
    if (this.consecutiveFailures >= this.maxFailures) {
      this.circuitOpenUntil = Date.now() + this.cooldownMs;
    }
  }

  async generateText() {
    throw new Error('AI provider not implemented');
  }
}

export class DisabledAIProvider extends AIProvider {
  constructor() {
    super('disabled');
  }

  isAvailable() {
    return false;
  }

  async generateText() {
    const err = new Error('No AI provider is configured. Set AI_PROVIDER and AI_API_KEY in .env to enable AI features.');
    err.code = 'AI_UNAVAILABLE';
    throw err;
  }
}
