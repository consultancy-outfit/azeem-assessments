import models from "@/data/models.json";
import prompts from "@/data/prompts.json";
import agents from "@/data/agents.json";
import type { AgentTemplate, ModelRecord, PromptTemplate } from "@/store/types";

export function getFallbackModels() {
  return models as ModelRecord[];
}

export function getFallbackTemplates() {
  return prompts as PromptTemplate[];
}

export function getFallbackAgents() {
  return agents as AgentTemplate[];
}
