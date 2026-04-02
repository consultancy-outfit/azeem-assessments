export function estimateTokens(text: string) {
  return Math.max(1, Math.ceil(text.trim().length / 4));
}

export function estimateCost(tokens: number, modelId: string) {
  const baseRate = modelId.includes("gpt") ? 0.003 : modelId.includes("claude") ? 0.0025 : 0.0018;
  return Number(((tokens / 1000) * baseRate).toFixed(4));
}
