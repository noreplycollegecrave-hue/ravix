// ============================================================
// RAVIX AI — Configurable Token Cost Estimator & Budget Check
// ============================================================

export function estimateCostUsd({
  inputTokens = 0,
  outputTokens = 0,
  inputPricePer1k = Number(process.env.AI_INPUT_PRICE_PER_1K || 0),
  outputPricePer1k = Number(process.env.AI_OUTPUT_PRICE_PER_1K || 0),
}) {
  const cost =
    (Math.max(0, inputTokens) / 1000) * Math.max(0, inputPricePer1k) +
    (Math.max(0, outputTokens) / 1000) * Math.max(0, outputPricePer1k);
  return Number(cost.toFixed(6));
}

export function isWithinTokenBudget({ usedTokens = 0, limit = 0 }) {
  if (!limit || limit <= 0) return true;
  return usedTokens < limit;
}
