import { ModelRecord } from '../domain.types';

export function estimateTokens(text = ''): number {
  if (!text) {
    return 0;
  }

  return Math.max(1, Math.ceil(text.length / 4));
}

export function estimateCost(tokens: number, model?: ModelRecord): number {
  if (!model) {
    return 0;
  }

  const price =
    ((model.inputPricePer1M ?? 0) + (model.outputPricePer1M ?? 0)) / 2;
  return Number(((tokens / 1_000_000) * price).toFixed(6));
}
